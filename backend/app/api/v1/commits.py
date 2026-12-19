import json
import time
import uuid
from collections import defaultdict
from datetime import datetime

import redis.asyncio as aioredis
from fastapi import APIRouter, Depends, HTTPException, Query
from langchain_core.messages import HumanMessage, SystemMessage
from sqlalchemy import desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_org
from app.core.config import get_settings
from app.db.session import get_db
from app.models.commit import Commit, CommitAnalysis, DeveloperIdentity
from app.models.github import Repository
from app.models.organization import Organization
from app.schemas.repository import CommitAnalysisOut, CommitOut, DeveloperActivityOut
from app.services.ai.llm_provider import get_chat_model, parse_json_response

router = APIRouter(prefix="/commits", tags=["Commits & Developers"])

_EXEC_SUMMARY_CACHE: dict[str, tuple[float, dict]] = {}
_EXEC_SUMMARY_TTL_SECONDS = 600.0
_EXEC_SUMMARY_MAX_ENTRIES = 200


@router.get("", response_model=list[CommitOut])
async def list_commits(
    repository_id: uuid.UUID | None = Query(default=None),
    risk_level: str | None = Query(default=None),
    developer_login: str | None = Query(default=None),
    start_date: datetime | None = Query(default=None),
    end_date: datetime | None = Query(default=None),
    limit: int = Query(default=30, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> list[CommitOut]:
    stmt = (
        select(Commit, Repository.full_name)
        .join(Repository, Repository.id == Commit.repository_id)
        .options(selectinload(Commit.analysis))
        .where(Commit.organization_id == org.id)
        .order_by(desc(Commit.committed_at))
        .limit(limit)
        .offset(offset)
    )
    if repository_id:
        stmt = stmt.where(Commit.repository_id == repository_id)
    if developer_login:
        stmt = stmt.where(Commit.author_github_login == developer_login)
    if start_date is not None:
        stmt = stmt.where(Commit.committed_at >= start_date)
    if end_date is not None:
        stmt = stmt.where(Commit.committed_at <= end_date)
    if risk_level:
        levels = [lvl.strip() for lvl in risk_level.split(",") if lvl.strip()]
        stmt = stmt.join(CommitAnalysis, CommitAnalysis.commit_id == Commit.id).where(
            CommitAnalysis.risk_level.in_(levels)
        )

    result = await db.execute(stmt)
    items: list[CommitOut] = []
    for commit, repo_name in result.all():
        items.append(
            CommitOut(
                id=commit.id,
                repository_id=commit.repository_id,
                repository_name=repo_name,
                sha=commit.sha,
                message=commit.message,
                branch=commit.branch,
                html_url=commit.html_url,
                author_name=commit.author_name,
                author_email=commit.author_email,
                author_github_login=commit.author_github_login,
                verified_signature=commit.verified_signature,
                committed_at=commit.committed_at,
                files_changed=commit.files_changed or [],
                additions=commit.additions,
                deletions=commit.deletions,
                analysis_status=commit.analysis_status,
                analysis=CommitAnalysisOut.model_validate(commit.analysis) if commit.analysis else None,
            )
        )
    return items


@router.get("/developers", response_model=list[DeveloperActivityOut])
async def list_developer_activity(
    start_date: datetime | None = Query(default=None),
    end_date: datetime | None = Query(default=None),
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> list[DeveloperActivityOut]:
    """Return verified developer identities with commit counts, code volume, and focus areas (no N+1)."""
    devs_result = await db.execute(
        select(DeveloperIdentity).where(DeveloperIdentity.organization_id == org.id)
    )
    devs = devs_result.scalars().all()
    if not devs:
        return []

    commit_filters = [Commit.organization_id == org.id, Commit.developer_id.is_not(None)]
    if start_date is not None:
        commit_filters.append(Commit.committed_at >= start_date)
    if end_date is not None:
        commit_filters.append(Commit.committed_at <= end_date)

    stats_result = await db.execute(
        select(
            Commit.developer_id,
            func.count(Commit.id),
            func.coalesce(func.sum(Commit.additions), 0),
            func.coalesce(func.sum(Commit.deletions), 0),
            func.max(Commit.committed_at),
        )
        .where(*commit_filters)
        .group_by(Commit.developer_id)
    )
    stats_by_dev = {
        row[0]: (int(row[1] or 0), int(row[2] or 0), int(row[3] or 0), row[4])
        for row in stats_result.all()
    }

    focus_result = await db.execute(
        select(Commit.developer_id, CommitAnalysis.developer_focus)
        .join(Commit, Commit.id == CommitAnalysis.commit_id)
        .where(*commit_filters, CommitAnalysis.developer_focus.is_not(None))
        .distinct()
    )
    focus_by_dev: dict[uuid.UUID, list[str]] = defaultdict(list)
    for dev_id, focus in focus_result.all():
        if focus and len(focus_by_dev[dev_id]) < 5:
            focus_by_dev[dev_id].append(focus)

    output: list[DeveloperActivityOut] = []
    for dev in devs:
        commit_count, additions, deletions, last_active = stats_by_dev.get(dev.id, (0, 0, 0, None))
        if (start_date is not None or end_date is not None) and commit_count == 0:
            continue

        output.append(
            DeveloperActivityOut(
                id=dev.id,
                github_login=dev.github_login,
                display_name=dev.display_name,
                email=dev.email,
                avatar_url=dev.avatar_url,
                is_verified=dev.is_verified,
                commit_count=commit_count,
                additions=additions,
                deletions=deletions,
                recent_focus=focus_by_dev.get(dev.id, []),
                last_active_at=last_active,
            )
        )

    output.sort(key=lambda d: d.commit_count, reverse=True)
    return output


@router.get("/executive-summary")
async def get_executive_summary(
    start_date: datetime | None = Query(default=None),
    end_date: datetime | None = Query(default=None),
    repository_id: uuid.UUID | None = Query(default=None),
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Return a combined executive summary across all commits + per-developer summaries."""
    stmt = (
        select(Commit)
        .options(selectinload(Commit.analysis))
        .where(Commit.organization_id == org.id)
        .order_by(desc(Commit.committed_at))
        .limit(200)
    )
    if repository_id is not None:
        stmt = stmt.where(Commit.repository_id == repository_id)
    if start_date is not None:
        stmt = stmt.where(Commit.committed_at >= start_date)
    if end_date is not None:
        stmt = stmt.where(Commit.committed_at <= end_date)

    result = await db.execute(stmt)
    commits = result.scalars().all()

    if not commits:
        return {
            "total_commits": 0,
            "active_developers": 0,
            "overall_summary": None,
            "developer_summaries": [],
        }

    dev_groups: dict[str, dict] = defaultdict(
        lambda: {
            "developer_key": "",
            "author_name": "",
            "github_login": None,
            "is_verified": False,
            "commit_count": 0,
            "additions": 0,
            "deletions": 0,
            "focus_areas": set(),
            "items": [],
        }
    )

    all_features_added: list[str] = []
    all_bugs_fixed: list[str] = []
    risk_rank = {"low": 1, "medium": 2, "high": 3, "critical": 4}
    highest_risk = "low"

    for c in commits:
        key = c.author_github_login or c.author_name
        grp = dev_groups[key]
        grp["developer_key"] = key
        grp["author_name"] = c.author_name
        grp["github_login"] = c.author_github_login
        if c.verified_signature:
            grp["is_verified"] = True
        grp["commit_count"] += 1
        grp["additions"] += c.additions
        grp["deletions"] += c.deletions

        summary_text = c.analysis.plain_english_summary if c.analysis else c.message
        impact_text = c.analysis.business_impact if c.analysis else ""
        grp["items"].append(f"- {summary_text}" + (f" (Impact: {impact_text})" if impact_text else ""))

        if c.analysis:
            if c.analysis.developer_focus:
                grp["focus_areas"].add(c.analysis.developer_focus)
            all_features_added.extend(c.analysis.features_added or [])
            all_bugs_fixed.extend(c.analysis.bugs_fixed or [])
            if risk_rank.get(c.analysis.risk_level, 1) > risk_rank.get(highest_risk, 1):
                highest_risk = c.analysis.risk_level

    cache_key = (
        f"repomind:exec_summary:{org.id}:{repository_id or 'all'}:"
        f"{start_date.isoformat() if start_date else 'none'}:"
        f"{end_date.isoformat() if end_date else 'none'}:{len(commits)}:{commits[0].sha[:8]}"
    )

    now_mono = time.monotonic()
    mem_hit = _EXEC_SUMMARY_CACHE.get(cache_key)
    if mem_hit and (now_mono - mem_hit[0]) < _EXEC_SUMMARY_TTL_SECONDS:
        return mem_hit[1]

    cached = None
    redis_client = None
    try:
        redis_client = aioredis.from_url(
            get_settings().REDIS_URL,
            socket_connect_timeout=0.5,
            socket_timeout=0.5,
        )
        cached = await redis_client.get(cache_key)
    except Exception:
        redis_client = None
    if cached:
        try:
            if redis_client:
                await redis_client.aclose()
        except Exception:
            pass
        parsed_cached = json.loads(cached)
        _EXEC_SUMMARY_CACHE[cache_key] = (now_mono, parsed_cached)
        return parsed_cached

    sorted_devs = sorted(dev_groups.values(), key=lambda d: d["commit_count"], reverse=True)

    # Synthesize combined + per-developer executive summaries via LLM with clean fallback
    overall_summary_text = ""
    overall_impact_text = ""
    llm_dev_map: dict[str, str] = {}

    try:
        dev_prompt_blocks = []
        for d in sorted_devs:
            dev_prompt_blocks.append(
                f"Developer: {d['author_name']} (@{d['github_login'] or d['author_name']}) "
                f"[{d['commit_count']} commits]\n" + "\n".join(d["items"][:15])
            )

        system_prompt = (
            "You are RepoMind AI writing an executive project digest for a non-technical CEO/Manager. "
            "Synthesize ALL commits below into one cohesive project-wide summary (never list individual commit SHAs) "
            "and a concise summary per developer.\n"
            "Respond ONLY with valid JSON:\n"
            "{\n"
            '  "overall_summary": "3-5 sentence plain-English synthesis of everything built, modified, and fixed across all commits",\n'
            '  "overall_business_impact": "1-2 sentences on overall product/business impact",\n'
            '  "developer_summaries": {\n'
            '    "<developer_key>": "2-3 sentence plain-English summary of what this developer accomplished"\n'
            "  }\n"
            "}"
        )
        user_prompt = (
            f"Total Commits: {len(commits)} across {len(sorted_devs)} developer(s).\n"
            "Developer keys to use in developer_summaries: "
            + ", ".join(d["developer_key"] for d in sorted_devs)
            + "\n\n"
            + "\n\n".join(dev_prompt_blocks)[:7000]
        )
        model, _ = get_chat_model(temperature=0.1)
        resp = model.invoke([SystemMessage(content=system_prompt), HumanMessage(content=user_prompt)])
        parsed = parse_json_response(str(resp.content))
        overall_summary_text = parsed.get("overall_summary", "")
        overall_impact_text = parsed.get("overall_business_impact", "")
        llm_dev_map = parsed.get("developer_summaries", {}) or {}
    except Exception:
        pass

    if not overall_summary_text:
        combined_items = [item.lstrip("- ") for d in sorted_devs for item in d["items"][:3]]
        overall_summary_text = " ".join(combined_items[:4])
    if not overall_impact_text:
        overall_impact_text = (
            f"{len(commits)} commit(s) delivered across {len(sorted_devs)} contributor(s) "
            f"with an overall {highest_risk} risk profile."
        )

    developer_summaries = []
    for d in sorted_devs:
        dev_key = d["developer_key"]
        fallback_dev_summary = " ".join(item.lstrip("- ") for item in d["items"][:3])
        developer_summaries.append(
            {
                "author_name": d["author_name"],
                "github_login": d["github_login"],
                "is_verified": d["is_verified"],
                "commit_count": d["commit_count"],
                "additions": d["additions"],
                "deletions": d["deletions"],
                "focus_areas": sorted(d["focus_areas"]),
                "summary": llm_dev_map.get(dev_key) or fallback_dev_summary,
            }
        )

    payload = {
        "total_commits": len(commits),
        "active_developers": len(sorted_devs),
        "overall_summary": {
            "summary": overall_summary_text,
            "business_impact": overall_impact_text,
            "risk_level": highest_risk,
            "features_added": list(dict.fromkeys(all_features_added))[:8],
            "bugs_fixed": list(dict.fromkeys(all_bugs_fixed))[:8],
        },
        "developer_summaries": developer_summaries,
    }

    if len(_EXEC_SUMMARY_CACHE) >= _EXEC_SUMMARY_MAX_ENTRIES:
        oldest_key = min(_EXEC_SUMMARY_CACHE, key=lambda k: _EXEC_SUMMARY_CACHE[k][0])
        _EXEC_SUMMARY_CACHE.pop(oldest_key, None)
    _EXEC_SUMMARY_CACHE[cache_key] = (time.monotonic(), payload)

    if redis_client:
        try:
            await redis_client.setex(cache_key, 300, json.dumps(payload))
        except Exception:
            pass
        finally:
            try:
                await redis_client.aclose()
            except Exception:
                pass

    return payload


@router.get("/{commit_id}", response_model=CommitOut)
async def get_commit_detail(
    commit_id: uuid.UUID,
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> CommitOut:
    result = await db.execute(
        select(Commit, Repository.full_name)
        .join(Repository, Repository.id == Commit.repository_id)
        .options(selectinload(Commit.analysis))
        .where(Commit.id == commit_id, Commit.organization_id == org.id)
    )
    row = result.first()
    if not row:
        raise HTTPException(status_code=404, detail="Commit not found")
    commit, repo_name = row
    return CommitOut(
        id=commit.id,
        repository_id=commit.repository_id,
        repository_name=repo_name,
        sha=commit.sha,
        message=commit.message,
        branch=commit.branch,
        html_url=commit.html_url,
        author_name=commit.author_name,
        author_email=commit.author_email,
        author_github_login=commit.author_github_login,
        verified_signature=commit.verified_signature,
        committed_at=commit.committed_at,
        files_changed=commit.files_changed or [],
        additions=commit.additions,
        deletions=commit.deletions,
        analysis_status=commit.analysis_status,
        analysis=CommitAnalysisOut.model_validate(commit.analysis) if commit.analysis else None,
    )
