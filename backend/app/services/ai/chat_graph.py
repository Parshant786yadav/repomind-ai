import uuid
from typing import Any, TypedDict

from langchain_core.messages import HumanMessage, SystemMessage
from langgraph.graph import END, StateGraph
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.logging import get_logger
from app.models.commit import Commit
from app.services.ai.llm_provider import (
    embed_query,
    get_chat_model,
    get_langfuse_client,
    parse_json_response,
)
from app.services.intelligence.vector_store import QdrantVectorStore

logger = get_logger(__name__)


class ChatGraphState(TypedDict):
    organization_id: str
    repository_id: str | None
    question: str
    chat_history: list[dict[str, str]]
    commit_context: list[dict[str, Any]]
    code_context: list[dict[str, Any]]
    answer: str
    evidence_citations: list[dict[str, Any]]
    trace_id: str | None


def _retrieve_code_rag(state: ChatGraphState) -> ChatGraphState:
    """Search Qdrant for code symbols relevant to the manager's question."""
    hits: list[dict[str, Any]] = []
    try:
        vec = embed_query(state["question"])
        store = QdrantVectorStore()
        repo_uuid = uuid.UUID(state["repository_id"]) if state.get("repository_id") else None
        hits = store.search(
            organization_id=uuid.UUID(state["organization_id"]),
            repository_id=repo_uuid,
            query_vector=vec,
            limit=8,
        )
    except Exception as exc:
        logger.warning("chat_rag_failed", error=str(exc))

    state["code_context"] = hits
    return state


def _synthesize_answer(state: ChatGraphState) -> ChatGraphState:
    """Generate a plain-English, evidence-backed response for the manager."""
    model, model_name = get_chat_model(temperature=0.2)
    langfuse = get_langfuse_client()
    trace_id: str | None = None

    commits_text = "\n\n".join(
        f"Commit {c['sha'][:8]} by {c['author_name']} (@{c['author_login']}) on {c['committed_at']}:\n"
        f"Message: {c['message']}\n"
        f"Summary: {c['summary']}\n"
        f"Business Impact: {c['business_impact']}\n"
        f"Files: {', '.join(c['files_changed'][:10])}"
        for c in state["commit_context"]
    )

    code_text = "\n\n".join(
        f"[{h.get('repository_name')}] {h.get('file_path')}:{h.get('line_start')}-{h.get('line_end')} "
        f"({h.get('symbol_type')} {h.get('symbol_name')})\n{h.get('code_excerpt', '')[:500]}"
        for h in state["code_context"]
    )

    history_text = "\n".join(
        f"{m['role'].upper()}: {m['content']}" for m in state["chat_history"][-6:]
    )

    system_prompt = (
        "You are RepoMind AI, an executive assistant helping non-technical managers, CEOs, and PMs "
        "understand software engineering progress, developer contributions, and codebase behavior.\n"
        "Answer in clear, jargon-free English. Always cite specific commits, files, and line numbers "
        "in evidence_citations whenever you reference code or changes. If the provided context does not "
        "contain enough information, say so honestly.\n\n"
        "Respond ONLY with valid JSON:\n"
        "{\n"
        '  "answer": "Clear markdown-formatted answer for the manager",\n'
        '  "evidence_citations": [\n'
        '    {"commit_sha": "optional sha", "file_path": "path/to/file", "line_start": 1, "line_end": 20, "snippet_summary": "why this is relevant"}\n'
        "  ]\n"
        "}"
    )

    user_prompt = (
        f"Conversation History:\n{history_text}\n\n"
        f"Manager Question: {state['question']}\n\n"
        f"--- RECENT COMMITS & ANALYSES ---\n{commits_text[:7000]}\n\n"
        f"--- RELEVANT CODEBASE SYMBOLS (AST + RAG) ---\n{code_text[:5000]}"
    )

    trace = None
    if langfuse:
        trace = langfuse.trace(
            name="manager_chat",
            metadata={"organization_id": state["organization_id"]},
        )
        trace_id = trace.id

    response = model.invoke([SystemMessage(content=system_prompt), HumanMessage(content=user_prompt)])
    parsed = parse_json_response(str(response.content))

    if trace:
        trace.generation(
            name="synthesize_answer",
            model=model_name,
            input=state["question"],
            output=parsed.get("answer", "")[:2000],
        )
        langfuse.flush()

    state["answer"] = parsed.get("answer", str(response.content))
    state["evidence_citations"] = parsed.get("evidence_citations", [])
    state["trace_id"] = trace_id
    return state


def _build_chat_graph():
    workflow = StateGraph(ChatGraphState)
    workflow.add_node("retrieve_code_rag", _retrieve_code_rag)
    workflow.add_node("synthesize_answer", _synthesize_answer)
    workflow.set_entry_point("retrieve_code_rag")
    workflow.add_edge("retrieve_code_rag", "synthesize_answer")
    workflow.add_edge("synthesize_answer", END)
    return workflow.compile()


_CHAT_GRAPH = _build_chat_graph()


async def run_manager_chat(
    db: AsyncSession,
    organization_id: uuid.UUID,
    question: str,
    chat_history: list[dict[str, str]],
    repository_id: uuid.UUID | None = None,
) -> tuple[str, list[dict[str, Any]], str | None]:
    """Query recent commit intelligence + Qdrant RAG and return answer + evidence citations."""
    stmt = (
        select(Commit)
        .options(selectinload(Commit.analysis))
        .where(Commit.organization_id == organization_id)
        .order_by(desc(Commit.committed_at))
        .limit(25)
    )
    if repository_id is not None:
        stmt = stmt.where(Commit.repository_id == repository_id)

    result = await db.execute(stmt)
    commits = result.scalars().all()

    commit_context = [
        {
            "sha": c.sha,
            "message": c.message,
            "author_name": c.author_name,
            "author_login": c.author_github_login or "unknown",
            "committed_at": c.committed_at.isoformat(),
            "files_changed": c.files_changed or [],
            "summary": c.analysis.plain_english_summary if c.analysis else c.message,
            "business_impact": c.analysis.business_impact if c.analysis else "Pending analysis",
        }
        for c in commits
    ]

    initial_state: ChatGraphState = {
        "organization_id": str(organization_id),
        "repository_id": str(repository_id) if repository_id else None,
        "question": question,
        "chat_history": chat_history,
        "commit_context": commit_context,
        "code_context": [],
        "answer": "",
        "evidence_citations": [],
        "trace_id": None,
    }

    final_state = _CHAT_GRAPH.invoke(initial_state)
    return (
        final_state["answer"],
        final_state["evidence_citations"],
        final_state.get("trace_id"),
    )
