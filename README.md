# FastAPI + Strawberry GraphQL + SQLAlchemy Boilerplate

A production-ready boilerplate combining **FastAPI**, **Strawberry GraphQL**, and **async SQLAlchemy** with PostgreSQL. Uses **uv** for dependency and environment management.

## Project Structure

```
BoilerPlate/
├── pyproject.toml          # uv deps, Python 3.14
├── .python-version         # 3.14
├── .gitignore
├── Dockerfile              # uv-based image
├── docker-compose.yml      # app + postgres 16
├── alembic.ini
├── main.py                 # production entry
├── main_dev.py             # dev entry (loads .env.dev)
├── load_env.py
├── populate.py             # drop/create tables
├── test.py                 # test runner entry
├── envs/
│   ├── .env                # docker/production
│   ├── .env.dev            # local dev
│   └── .env.test           # test db
├── alembic/
│   ├── README
│   ├── env.py
│   ├── script.py.mako
│   └── versions/
├── src/
│   ├── app.py              # FastAPI + Strawberry GraphQL router
│   └── graphql/
│       ├── core/config.py          # pydantic-settings
│       ├── db/session.py           # async SQLAlchemy engine + session
│       ├── models/                 # User, StickyNotes ORM models
│       ├── scalars/                # Strawberry GraphQL types
│       ├── fragments/              # Union response types
│       ├── helpers/helper.py       # field selection utilities
│       ├── resolvers/              # async CRUD resolvers
│       └── schemas/                # Query + Mutation root types
└── tests/
    ├── conftest.py
    ├── load_test_env.py
    └── graphql/
        ├── db.py                   # test session override
        ├── queries.py
        ├── mutations.py
        └── test_user_stickynotes.py  # 12 integration tests
```

## Getting Started

### Local Development

```bash
uv sync                           # install dependencies
brew install postgresql@15        # if you do not have a local postgres
brew services start postgresql@15
/opt/homebrew/opt/postgresql@15/bin/createdb -U adeleinrodriguez graphql_db 2>&1
uv run python main_dev.py         # start dev server (needs local postgres)

# If you want to run the backend server only via uvicorn
uv run uvicorn src.app:create_app --factory --host localhost --port 8000 --reload --env-file envs/.env.dev  
```

### Docker

```bash
docker compose up -d --build
```
.envn file is the production/Docker config. It binds to 0.0.0.0 and connects to the Postgres container (db_graphql).
GraphQL playground will be at `http://localhost:5000/graphql`.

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
| Package Mgmt  | uv                           |
| Deployment    | Docker                       |

## Key Features

- **Full GraphQL CRUD** — queries and mutations for Users and StickyNotes
- **Strawberry union types** — typed success/error responses (e.g. `AddUser | UserExists`)
- **Selective field loading** — only queries DB columns requested in the GraphQL query
- **Async throughout** — async engine, sessions, resolvers, and asyncpg driver
- **Auto camelCase** — Python snake_case maps to GraphQL camelCase automatically
- **Environment separation** — `.env`, `.env.dev`, `.env.test` for production, dev, and test