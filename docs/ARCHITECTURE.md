# RepoMind AI — System Architecture

## 1. Overview
RepoMind AI is a multi-tenant SaaS platform that translates low-level Git commits, code diffs, and repository architecture into plain-English business intelligence for non-technical managers, CEOs, and project managers. Every explanation is grounded in verifiable evidence (`commit_sha`, `file_path`, `line_start`–`line_end`, and verified GitHub commit metadata).

## 2. High-Level Architecture

```
+-----------------------+       HTTPS / REST       +------------------------+
|  Next.js Frontend     | <----------------------> |  FastAPI Backend       |
|  (TypeScript, TW CSS) |                          |  (Async Python 3.12)   |
+-----------------------+                          +-----------+------------+
                                                               |
         +-----------------------------------------------------+
         |                     |                               |
         v                     v                               v
+----------------+   +-------------------+          +---------------------+
| PostgreSQL 16  |   | Redis 7 + Celery  |          | Qdrant Vector DB    |
| (Multi-Tenant  |   | (Async Workers &  |          | (Code & Diff RAG    |
|  Relational DB)|   |  Beat Scheduler)  |          |  with Org Filtering)|
+----------------+   +---------+---------+          +----------+----------+
                               |                               ^
                               v                               |
                  +--------------------------+                 |
                  |  LangGraph Orchestrator  |-----------------+
                  |  - Commit Analyzer Graph |
                  |  - Manager Chat Graph    |
                  |  - Report Generator      |
                  +------------+-------------+
                               |
          +--------------------+--------------------+
          |                                         |
          v                                         v
+-------------------+                     +-------------------+
| OpenAI / Gemini   |                     | Langfuse          |
| LLMs & Embeddings |                     | Tracing & Eval    |
+-------------------+                     +-------------------+
```

## 3. Multi-Tenant Data Isolation
- Every tenant-owned resource (`Repository`, `GitHubInstallation`, `Commit`, `CommitAnalysis`, `DeveloperIdentity`, `CodeChunk`, `Report`, `ChatSession`) carries an `organization_id` foreign key.
- Users belong to organizations via `OrgMembership` (`owner`, `admin`, `member`, `viewer`).
- All FastAPI dependencies (`get_current_org`) enforce membership verification before any DB query or Qdrant search.
- Qdrant queries **always** include a mandatory `FieldCondition(key="organization_id", match=MatchValue(value=str(org_id)))` filter so vector retrieval can never leak across tenants.
- Sensitive OAuth tokens are encrypted at rest using Fernet (`ENCRYPTION_KEY`) before persistence.

## 4. GitHub App OAuth & Webhook Pipeline
1. **Authorization**: Users sign in via Email/Password or GitHub OAuth. To connect repositories, users install the RepoMind AI GitHub App on their personal account or GitHub Organization.
2. **Token Management**: The backend signs a short-lived RS256 JWT using `GITHUB_APP_ID` and `GITHUB_PRIVATE_KEY`, and exchanges it for scoped **Installation Access Tokens** (valid 1 hour, refreshed automatically).
3. **Webhook Ingestion**:
   - `POST /api/v1/webhooks/github` verifies `X-Hub-Signature-256` using `HMAC-SHA256` with `GITHUB_WEBHOOK_SECRET`.
   - `X-GitHub-Delivery` is stored in `webhook_deliveries` for idempotency (preventing duplicate processing on GitHub retries).
   - `push` events enqueue `process_push_event` in Celery; `installation` and `installation_repositories` events sync repository access.

## 5. Code Intelligence (Tree-sitter + Dependency Analysis + Qdrant RAG)
- **AST Parsing (`ast_parser.py`)**: Uses `tree-sitter` grammars (Python, TypeScript, JavaScript, Go) to extract semantic symbols (`function`, `class`, `method`, `interface`), exact line spans, docstrings, and `import` dependency edges.
- **Vector Indexing (`repo_indexer.py`, `vector_store.py`)**: Each AST symbol chunk is embedded (OpenAI `text-embedding-3-small` or Gemini `text-embedding-004`) and upserted into Qdrant with payload metadata (`organization_id`, `repository_id`, `file_path`, `symbol_name`, `symbol_type`, `line_start`, `line_end`, `imports`).
- **Incremental Updates**: On every `push`, only modified files are re-parsed and re-indexed in Qdrant, keeping index state fresh with minimal latency.

## 6. LangGraph AI Orchestration & Langfuse Evaluation
- **Commit Analyzer Graph (`commit_analyzer_graph.py`)**:
  1. `fetch_commit_context`: Loads commit diff, changed files, and verified author metadata (GitHub login, email verification, GPG/commit signature status).
  2. `retrieve_code_context`: Queries Qdrant for related AST symbols and dependency context in the repository.
  3. `analyze_business_impact`: Generates structured JSON containing:
     - `plain_english_summary`
     - `features_added` / `features_modified`
     - `bugs_fixed`
     - `business_impact` & `risk_level` (`low`, `medium`, `high`, `critical`)
     - `evidence_citations` (`commit_sha`, `file_path`, `line_start`, `line_end`, `snippet_summary`)
  4. `evaluate_and_store`: Validates citation grounding (verifying cited files exist in the commit/RAG context) and logs quality scores + token usage to **Langfuse**.
- **Manager Chat Graph (`chat_graph.py`)**:
  - Classifies intent (commit history, developer contributions, codebase architecture, or general).
  - Combines PostgreSQL structured queries (commits, analyses, developers) with Qdrant semantic search.
  - Synthesizes a clear, non-technical answer with clickable evidence cards.

## 7. AWS Production Deployment
Located in `infra/aws/`:
- **ECS Fargate**: Separate services for `backend` (FastAPI), `celery-worker`, `celery-beat`, and `frontend` (Next.js) behind an Application Load Balancer (ALB) with ACM TLS.
- **RDS PostgreSQL 16**: Multi-AZ relational storage.
- **ElastiCache Redis**: Celery broker/backend and rate-limiting cache.
- **Qdrant Cloud / ECS Service**: Dedicated vector storage with EBS persistence.
- **Secrets Manager**: Stores `SECRET_KEY`, `ENCRYPTION_KEY`, `GITHUB_PRIVATE_KEY`, LLM keys, and DB credentials.
