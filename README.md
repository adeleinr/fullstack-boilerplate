# FastAPI + Strawberry GraphQL + Next.js Boilerplate

A production-ready fullstack boilerplate combining **FastAPI**, **Strawberry GraphQL**, **async SQLAlchemy** with PostgreSQL, and **Next.js** with TypeScript. Uses **uv** for backend and **npm** for frontend dependency management.

## Project Structure

```
BoilerPlate/
├── pyproject.toml              # uv deps, Python 3.14
├── .python-version             # 3.14
├── .gitignore
├── Dockerfile                  # uv-based backend image
├── docker-compose.yml          # backend + frontend + postgres 16
├── alembic.ini
├── main.py                     # production entry
├── main_dev.py                 # dev entry (loads .env.dev)
├── load_env.py
├── populate.py                 # drop/create tables
├── test.py                     # test runner entry
├── envs/
│   ├── .env                    # docker/production
│   ├── .env.dev                # local dev
│   └── .env.test               # test db
├── alembic/
│   ├── env.py
│   ├── script.py.mako
│   └── versions/
├── src/
│   ├── app.py                  # FastAPI + Strawberry GraphQL router
│   ├── core/config.py          # pydantic-settings
│   ├── db/session.py           # async SQLAlchemy engine + session
│   ├── models/                 # User, StickyNotes ORM models
│   ├── helpers/helper.py       # field selection utilities
│   └── graphql/
│       ├── scalars/            # Strawberry GraphQL types
│       ├── fragments/          # Union response types
│       ├── resolvers/          # async CRUD resolvers
│       └── schemas/            # Query + Mutation root types
├── frontend/
│   ├── Dockerfile              # multi-stage Node 20 image
│   ├── codegen.ts              # GraphQL Codegen config
│   ├── next.config.ts
│   ├── package.json
│   └── src/
│       ├── app/
│       │   ├── layout.tsx      # root layout with Apollo Provider
│       │   └── page.tsx        # demo dashboard
│       ├── lib/
│       │   ├── apollo-client.ts
│       │   └── apollo-provider.tsx
│       └── graphql/
│           ├── operations/     # .graphql query + mutation files
│           └── generated/      # auto-generated types (do not edit)
└── tests/
    ├── conftest.py
    ├── db.py                   # test session override
    ├── load_test_env.py
    └── graphql/
        ├── queries.py
        ├── mutations.py
        └── test_user_stickynotes.py
```

## Getting Started

### Prerequisites

```bash
# Backend
uv sync                           # install Python dependencies

# Frontend
cd frontend && npm install        # install Node dependencies
```

### Database Setup (first time only)

```bash
brew install postgresql@15
brew services start postgresql@15
/opt/homebrew/opt/postgresql@15/bin/createdb -U adeleinrodriguez project_db
```

### Local Development (all servers)

```bash
# 1. Start PostgreSQL (if not already running)
brew services start postgresql@15

# 2. Start the backend (Terminal 1)
uv run uvicorn src.app:create_app --factory --host localhost --port 8000 --reload --env-file envs/.env.dev

# 3. Generate frontend types (one-time, backend must be running)
cd frontend && npm run codegen

# 4. Start the frontend (Terminal 2)
cd frontend && npm run dev
```

Once running:
- Backend GraphQL playground: http://localhost:8000/graphql
- Frontend: http://localhost:3000

### Docker (all servers, single command)

```bash
docker compose up -d --build
```

This starts PostgreSQL, the backend, and the frontend together.
- Backend GraphQL playground: http://localhost:5000/graphql
- Frontend: http://localhost:3000

### Running Tests

```bash
uv sync --dev              # install dev dependencies
uv run python test.py
```

### Alembic Migrations

```bash
uv run alembic revision --autogenerate -m "migration message"
uv run alembic upgrade head
```

## Tech Stack

| Component     | Technology                   |
|---------------|------------------------------|
| Web Framework | FastAPI + Uvicorn            |
| GraphQL       | Strawberry                   |
| Database ORM  | Async SQLAlchemy             |
| Database      | PostgreSQL                   |
| Migrations    | Alembic                      |
| Testing       | pytest (async)               |
| Package Mgmt  | uv (backend), npm (frontend) |
| Deployment    | Docker                       |
| Frontend      | Next.js + TypeScript         |
| Styling       | Tailwind CSS                 |
| GraphQL Client| Apollo Client                |
| Codegen       | GraphQL Code Generator       |

## Server Concurrency

By default, uvicorn runs **1 worker process** with a **single-threaded async event loop**. Concurrency comes from `async`/`await`, not threads — all resolvers and database sessions in this project are async.

If any synchronous (`def` instead of `async def`) endpoints are added, Starlette runs them in a thread pool defaulting to **40 threads** (AnyIO's default).

To scale with multiple worker processes:

```bash
uv run uvicorn src.app:create_app --factory --workers 4
```

Or use Gunicorn as a process manager with uvicorn workers.

## Key Features

- **Full GraphQL CRUD** — queries and mutations for Users and StickyNotes
- **Strawberry union types** — typed success/error responses (e.g. `AddUser | UserExists`)
- **Selective field loading** — only queries DB columns requested in the GraphQL query
- **Async throughout** — async engine, sessions, resolvers, and asyncpg driver
- **Auto camelCase** — Python snake_case maps to GraphQL camelCase automatically
- **Environment separation** — `.env`, `.env.dev`, `.env.test` for production, dev, and test

## Frontend (Next.js)

The frontend is a Next.js app in `frontend/` with Apollo Client connecting to the GraphQL backend via a proxy rewrite (no CORS needed).

### Local Development

```bash
# Terminal 1: Start the backend
uv run uvicorn src.app:create_app --factory --host localhost --port 8000 --env-file envs/.env.dev

# Terminal 2: Start the frontend
cd frontend
npm install
npm run codegen          # generate TypeScript types (backend must be running)
npm run dev              # http://localhost:3000
```

### GraphQL Codegen

Auto-generates typed document nodes from the backend schema. The backend must be running.

```bash
cd frontend
npm run codegen          # one-time generation
npm run codegen:watch    # watch mode
```

Generated files go to `frontend/src/graphql/generated/` and should not be edited manually.

### Frontend Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout with Apollo Provider
│   │   ├── page.tsx                # Demo dashboard
│   │   └── globals.css
│   ├── graphql/
│   │   ├── operations/
│   │   │   ├── queries.graphql     # Query operations
│   │   │   └── mutations.graphql   # Mutation operations
│   │   └── generated/              # Auto-generated (do not edit)
│   └── lib/
│       ├── apollo-client.ts        # Apollo Client singleton
│       └── apollo-provider.tsx     # React context provider
├── codegen.ts
├── Dockerfile
├── next.config.ts
└── package.json
```