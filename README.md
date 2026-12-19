# RepoMind AI

**RepoMind AI** is a production-ready, multi-tenant SaaS platform that translates GitHub commits, code diffs, and repository architecture into plain-English business intelligence for non-technical managers, CEOs, and project managers—backed by verifiable commit, file, and line-number evidence.

## Key Capabilities
- **GitHub App OAuth & Webhooks**: Connect public and private repositories securely; receive real-time `push` and `installation` events with HMAC-SHA256 signature verification and idempotent delivery tracking.
- **Code Intelligence (AST + RAG)**: Parses Python, TypeScript, JavaScript, and Go using Tree-sitter to extract functions, classes, methods, line spans, and import dependencies, indexed into Qdrant with strict `organization_id` tenant isolation.
- **LangGraph AI Orchestration**:
  - **Commit Analyzer Graph**: Combines commit diffs, verified developer metadata, and Qdrant RAG context to generate plain-English summaries, added/modified features, bug fixes, business impact, risk level, and evidence citations.
  - **Manager AI Chat**: Answers questions about project history, developer contributions, and code changes with clickable file & line references.
  - **Daily & Weekly Reports**: Automated Celery Beat + on-demand executive activity reports.
- **AI Observability & Evaluation**: Integrated with Langfuse for trace logging and automated evidence-grounding evaluation scores.

## Project Structure
```
├── backend/
│   ├── alembic/                 # PostgreSQL schema migrations
│   ├── app/
│   │   ├── api/v1/              # FastAPI routers (auth, github, webhooks, repositories, commits, chat, reports)
│   │   ├── core/                # Config, JWT/Fernet/HMAC security, structlog logging
│   │   ├── db/                  # SQLAlchemy 2.0 async & sync sessions
│   │   ├── models/              # Multi-tenant ORM models
│   │   ├── schemas/             # Pydantic v2 request/response schemas
│   │   ├── services/
│   │   │   ├── ai/              # LangGraph workflows, OpenAI/Gemini provider, Langfuse eval
│   │   │   ├── github/          # GitHub App JWT, OAuth, REST client
│   │   │   └── intelligence/    # Tree-sitter AST parser, Qdrant vector store, repo indexer
│   │   └── workers/             # Celery app, background tasks, Beat schedule
│   └── tests/                   # Pytest unit tests
├── frontend/                    # Next.js (App Router) + TypeScript + Tailwind CSS dashboard
├── infra/aws/                   # AWS ECS Fargate task definition & deployment guide
├── docs/ARCHITECTURE.md         # Detailed system architecture
└── docker-compose.yml           # Full local stack (Postgres, Redis, Qdrant, Backend, Celery, Frontend)
```

## Quick Start (Docker Compose)
1. Copy `.env.example` to `.env` and fill in your `GITHUB_*` and `OPENAI_API_KEY` / `GEMINI_API_KEY` credentials:
   ```bash
   cp .env.example .env
   ```
2. Start all services:
   ```bash
   docker compose up --build
   ```
3. Access the platform:
   - **Frontend Dashboard**: http://localhost:3000
   - **FastAPI Docs**: http://localhost:8000/docs
   - **Qdrant Dashboard**: http://localhost:6333/dashboard
