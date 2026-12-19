import uuid
from typing import Any, TypedDict

from langchain_core.messages import HumanMessage, SystemMessage
from langgraph.graph import END, StateGraph
from sqlalchemy.orm import Session

from app.core.logging import get_logger
from app.models.commit import Commit, CommitAnalysis
from app.services.ai.llm_provider import (
    embed_query,
    get_chat_model,
    get_langfuse_client,
    parse_json_response,
)
from app.services.intelligence.vector_store import QdrantVectorStore

logger = get_logger(__name__)


class CommitAnalysisState(TypedDict):
    organization_id: str
    repository_id: str
    repository_name: str
    commit_id: str
    commit_sha: str
    commit_message: str
    author_name: str
    author_login: str
    verified_signature: bool
    files_changed: list[str]
    diff_excerpt: str
    rag_context: list[dict[str, Any]]
    analysis_result: dict[str, Any]
    model_used: str
    trace_id: str | None
    evaluation_score: float


def _retrieve_code_context(state: CommitAnalysisState) -> CommitAnalysisState:
    """Retrieve related AST symbols & dependencies from Qdrant for context."""
    rag_hits: list[dict[str, Any]] = []
    try:
        query_text = f"{state['commit_message']}\nFiles: {', '.join(state['files_changed'][:10])}"
        vec = embed_query(query_text)
        store = QdrantVectorStore()
        rag_hits = store.search(
            organization_id=uuid.UUID(state["organization_id"]),
            repository_id=uuid.UUID(state["repository_id"]),
            query_vector=vec,
            limit=6,
        )
    except Exception as exc:
        logger.warning("rag_context_retrieval_failed", commit_sha=state["commit_sha"], error=str(exc))

    state["rag_context"] = rag_hits
    return state


def _analyze_business_impact(state: CommitAnalysisState) -> CommitAnalysisState:
    """Use LLM to translate code diff + RAG context into plain-English business intelligence."""
    model, model_name = get_chat_model(temperature=0.1)
    langfuse = get_langfuse_client()
    trace_id: str | None = None

    rag_formatted = "\n\n".join(
        f"[{h.get('file_path')}:{h.get('line_start')}-{h.get('line_end')}] "
        f"({h.get('symbol_type')} {h.get('symbol_name')})\n{h.get('code_excerpt', '')[:350]}"
        for h in state["rag_context"][:4]
    )

    system_prompt = (
        "You are RepoMind AI, an executive engineering intelligence analyst. "
        "Your audience is non-technical CEOs, product managers, and engineering leaders. "
        "Translate technical Git commits and code diffs into crystal-clear plain English. "
        "Avoid jargon where possible, explain what changed, what functionality was added or modified, "
        "what bugs were fixed, and the potential business impact. "
        "Every claim MUST be backed by evidence_citations referencing exact file_path and line_start/line_end "
        "from the diff or repository context.\n\n"
        "Respond ONLY with valid JSON matching this schema:\n"
        "{\n"
        '  "plain_english_summary": "2-4 sentence clear summary for a non-technical manager",\n'
        '  "features_added": ["..."],\n'
        '  "features_modified": ["..."],\n'
        '  "bugs_fixed": ["..."],\n'
        '  "business_impact": "1-2 sentences on user/revenue/reliability/security impact",\n'
        '  "risk_level": "low | medium | high | critical",\n'
        '  "developer_focus": "Short 2-4 word area label e.g. Payment Checkout, Auth Security",\n'
        '  "evidence_citations": [\n'
        '    {"commit_sha": "...", "file_path": "...", "line_start": 1, "line_end": 10, "snippet_summary": "..."}\n'
        "  ]\n"
        "}"
    )

    user_prompt = (
        f"Repository: {state['repository_name']}\n"
        f"Commit SHA: {state['commit_sha']}\n"
        f"Author: {state['author_name']} (GitHub: @{state['author_login']}, Verified Signature: {state['verified_signature']})\n"
        f"Commit Message: {state['commit_message']}\n"
        f"Files Changed: {', '.join(state['files_changed'])}\n\n"
        f"--- DIFF EXCERPT ---\n{state['diff_excerpt'][:3000]}\n\n"
        f"--- RELATED REPOSITORY CODE CONTEXT (AST + RAG) ---\n{rag_formatted[:1800]}"
    )

    trace = None
    if langfuse:
        trace = langfuse.trace(
            name="commit_analysis",
            metadata={
                "organization_id": state["organization_id"],
                "repository": state["repository_name"],
                "commit_sha": state["commit_sha"],
            },
        )
        trace_id = trace.id

    response = model.invoke([SystemMessage(content=system_prompt), HumanMessage(content=user_prompt)])
    parsed = parse_json_response(str(response.content))

    if trace:
        trace.generation(
            name="analyze_business_impact",
            model=model_name,
            input=user_prompt[:2000],
            output=str(response.content)[:2000],
        )

    state["analysis_result"] = parsed
    state["model_used"] = model_name
    state["trace_id"] = trace_id
    return state


def _evaluate_grounding(state: CommitAnalysisState) -> CommitAnalysisState:
    """Evaluate evidence citation grounding and log quality score to Langfuse."""
    result = state["analysis_result"]
    citations = result.get("evidence_citations", [])
    known_files = set(state["files_changed"]) | {
        h.get("file_path", "") for h in state["rag_context"]
    }

    if not citations:
        score = 0.2
    else:
        grounded = sum(1 for c in citations if c.get("file_path") in known_files)
        score = round(grounded / len(citations), 2)

    state["evaluation_score"] = score

    langfuse = get_langfuse_client()
    if langfuse and state.get("trace_id"):
        try:
            langfuse.score(
                trace_id=state["trace_id"],
                name="evidence_grounding",
                value=score,
                comment=f"Verified {len(citations)} citations against commit & RAG files.",
            )
            langfuse.flush()
        except Exception as exc:
            logger.warning("langfuse_score_failed", error=str(exc))

    return state


def build_commit_analyzer_graph():
    workflow = StateGraph(CommitAnalysisState)
    workflow.add_node("retrieve_code_context", _retrieve_code_context)
    workflow.add_node("analyze_business_impact", _analyze_business_impact)
    workflow.add_node("evaluate_grounding", _evaluate_grounding)

    workflow.set_entry_point("retrieve_code_context")
    workflow.add_edge("retrieve_code_context", "analyze_business_impact")
    workflow.add_edge("analyze_business_impact", "evaluate_grounding")
    workflow.add_edge("evaluate_grounding", END)
    return workflow.compile()


_COMPILED_GRAPH = build_commit_analyzer_graph()


def analyze_commit_with_langgraph(db: Session, commit: Commit, repository_name: str) -> CommitAnalysis:
    """Run the LangGraph commit analysis pipeline and persist CommitAnalysis."""
    commit.analysis_status = "processing"
    db.commit()

    try:
        initial_state: CommitAnalysisState = {
            "organization_id": str(commit.organization_id),
            "repository_id": str(commit.repository_id),
            "repository_name": repository_name,
            "commit_id": str(commit.id),
            "commit_sha": commit.sha,
            "commit_message": commit.message,
            "author_name": commit.author_name,
            "author_login": commit.author_github_login or "unknown",
            "verified_signature": commit.verified_signature,
            "files_changed": commit.files_changed or [],
            "diff_excerpt": commit.raw_diff_excerpt or "",
            "rag_context": [],
            "analysis_result": {},
            "model_used": "",
            "trace_id": None,
            "evaluation_score": 0.0,
        }

        final_state = _COMPILED_GRAPH.invoke(initial_state)
        res = final_state["analysis_result"]

        citations = [
            {
                "commit_sha": c.get("commit_sha") or commit.sha,
                "file_path": c.get("file_path", ""),
                "line_start": c.get("line_start"),
                "line_end": c.get("line_end"),
                "snippet_summary": c.get("snippet_summary", ""),
            }
            for c in res.get("evidence_citations", [])
        ]

        existing = db.query(CommitAnalysis).filter(CommitAnalysis.commit_id == commit.id).first()
        if existing:
            analysis = existing
        else:
            analysis = CommitAnalysis(
                organization_id=commit.organization_id,
                commit_id=commit.id,
            )
            db.add(analysis)

        analysis.plain_english_summary = res.get("plain_english_summary", commit.message)
        analysis.features_added = res.get("features_added", [])
        analysis.features_modified = res.get("features_modified", [])
        analysis.bugs_fixed = res.get("bugs_fixed", [])
        analysis.business_impact = res.get("business_impact", "Internal code maintenance.")
        analysis.risk_level = res.get("risk_level", "low")
        analysis.developer_focus = res.get("developer_focus")
        analysis.evidence_citations = citations
        analysis.model_used = final_state["model_used"]
        analysis.langfuse_trace_id = final_state["trace_id"]
        analysis.evaluation_score = final_state["evaluation_score"]

        commit.analysis_status = "completed"
        commit.analysis_error = None
        db.commit()
        db.refresh(analysis)
        return analysis
    except Exception as exc:
        logger.exception("commit_analysis_failed", commit_sha=commit.sha, error=str(exc))
        commit.analysis_status = "failed"
        commit.analysis_error = str(exc)[:1000]
        db.commit()
        raise
