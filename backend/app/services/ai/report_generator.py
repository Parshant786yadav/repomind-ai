import uuid
from collections import defaultdict
from datetime import datetime, timedelta, timezone

from langchain_core.messages import HumanMessage, SystemMessage
from sqlalchemy import desc
from sqlalchemy.orm import Session, selectinload

from app.core.logging import get_logger
from app.models.commit import Commit
from app.models.report import Report
from app.services.ai.llm_provider import get_chat_model, parse_json_response

logger = get_logger(__name__)


def generate_activity_report(
    db: Session,
    organization_id: uuid.UUID,
    period_type: str = "weekly",
    repository_id: uuid.UUID | None = None,
) -> Report:
    """Aggregate analyzed commits over a daily/weekly window into an executive report."""
    now = datetime.now(timezone.utc)
    delta = timedelta(days=1) if period_type == "daily" else timedelta(days=7)
    period_start = now - delta

    query = (
        db.query(Commit)
        .options(selectinload(Commit.analysis))
        .filter(
            Commit.organization_id == organization_id,
            Commit.committed_at >= period_start,
        )
        .order_by(desc(Commit.committed_at))
    )
    if repository_id is not None:
        query = query.filter(Commit.repository_id == repository_id)

    commits = query.limit(100).all()

    dev_stats: dict[str, dict] = defaultdict(lambda: {"developer": "", "commits": 0, "focus_areas": set()})
    commit_summaries: list[str] = []
    evidence_pool: list[dict] = []

    for c in commits:
        login = c.author_github_login or c.author_name
        dev_stats[login]["developer"] = f"{c.author_name} (@{login})"
        dev_stats[login]["commits"] += 1
        if c.analysis:
            if c.analysis.developer_focus:
                dev_stats[login]["focus_areas"].add(c.analysis.developer_focus)
            commit_summaries.append(
                f"- [{c.sha[:7]}] ({login}) {c.analysis.plain_english_summary} "
                f"| Impact: {c.analysis.business_impact} | Risk: {c.analysis.risk_level}"
            )
            for cit in (c.analysis.evidence_citations or [])[:2]:
                evidence_pool.append(cit)
        else:
            commit_summaries.append(f"- [{c.sha[:7]}] ({login}) {c.message}")

    dev_contributions = [
        {
            "developer": d["developer"],
            "commits": d["commits"],
            "focus_areas": sorted(d["focus_areas"]),
        }
        for d in sorted(dev_stats.values(), key=lambda x: x["commits"], reverse=True)
    ]

    if not commits:
        report = Report(
            organization_id=organization_id,
            repository_id=repository_id,
            period_type=period_type,
            period_start=period_start,
            period_end=now,
            title=f"{period_type.capitalize()} Engineering Activity Report ({period_start.strftime('%b %d')} - {now.strftime('%b %d')})",
            executive_summary="No commits were recorded during this reporting window.",
            highlights=[],
            bugs_fixed_summary=[],
            developer_contributions=[],
            risk_alerts=[],
            evidence_citations=[],
            commit_count=0,
        )
        db.add(report)
        db.commit()
        db.refresh(report)
        return report

    model, _ = get_chat_model(temperature=0.1)
    system_prompt = (
        "You are RepoMind AI generating an executive engineering report for non-technical leaders. "
        "Synthesize the commits below into clear business outcomes.\n"
        "Respond ONLY with valid JSON:\n"
        "{\n"
        '  "title": "Concise executive report title",\n'
        '  "executive_summary": "3-5 sentence overview of progress, value delivered, and stability",\n'
        '  "highlights": ["Key feature or milestone shipped"],\n'
        '  "bugs_fixed_summary": ["Key bug fixed in plain English"],\n'
        '  "risk_alerts": ["Any high/critical risk or attention area, empty list if none"]\n'
        "}"
    )
    user_prompt = (
        f"Period: {period_type} ({period_start.date()} to {now.date()})\n"
        f"Total Commits: {len(commits)}\n\n"
        + "\n".join(commit_summaries[:60])
    )

    resp = model.invoke([SystemMessage(content=system_prompt), HumanMessage(content=user_prompt)])
    parsed = parse_json_response(str(resp.content))

    report = Report(
        organization_id=organization_id,
        repository_id=repository_id,
        period_type=period_type,
        period_start=period_start,
        period_end=now,
        title=parsed.get("title", f"{period_type.capitalize()} Engineering Report"),
        executive_summary=parsed.get("executive_summary", ""),
        highlights=parsed.get("highlights", []),
        bugs_fixed_summary=parsed.get("bugs_fixed_summary", []),
        developer_contributions=dev_contributions,
        risk_alerts=parsed.get("risk_alerts", []),
        evidence_citations=evidence_pool[:15],
        commit_count=len(commits),
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report
