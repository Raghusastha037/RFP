# Task 1 Research Notes: Libraries and Test Tools

> **Note:** Comparing at least 3 options per category as required by the bootcamp rules.

## 1. Frontend Build Tool & Routing
| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| **React + Vite + React Router** | Instant HMR, clean SPA setup, zero SSR overhead when paired with a separate Python API, simple Vitest integration. | No built-in SSR (not needed for this internal app). | **Picked** |
| **Next.js** | Full-stack framework with SSR/RSC, file-based routing. | Unnecessary Node server layer when Python/FastAPI already owns all API, DB, and agent logic. | Rejected |
| **Create React App (CRA)** | Familiar older React setup. | Deprecated/unmaintained, slow Webpack builds. | Rejected |

**Why:** React + Vite keeps the frontend focused, fast to build in Docker, and easy to proxy `/api` requests to the Python backend.

---

## 2. Python Web Framework
| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| **FastAPI** | Built-in Pydantic validation (ideal for strict JSON output & 400 error checks in later tasks), async support, automatic OpenAPI docs, clean dependency injection. | Slightly newer than Flask/Django. | **Picked** |
| **Flask** | Minimal, flexible, very simple for small routes. | Requires extra extensions for schema validation, typing, and OpenAPI docs. | Rejected |
| **Django + DRF** | Batteries-included ORM, admin, and auth. | Heavyweight conventions and built-in ORM conflicts with keeping SQL/migrations explicit and small per task. | Rejected |

**Why:** FastAPI gives us clean routing, Pydantic validation for agent schemas and API payloads, and straightforward dependency injection for auth and database sessions.

---

## 3. Python Database Access & Migrations
| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| **SQLAlchemy 2.0 + Alembic** | Industry standard ORM + query builder, full Postgres `JSONB` support, explicit versioned migrations with `upgrade` and `downgrade` rollback support. | Requires configuring Alembic `env.py`. | **Picked** |
| **Raw `psycopg` + custom SQL files** | Total SQL control, zero ORM magic. | Boilerplate for mapping rows and tracking migration rollback state manually. | Rejected |
| **Tortoise ORM + Aerich** | Async-first Django-like API. | Smaller ecosystem and less mature migration rollback tooling than Alembic. | Rejected |

**Why:** SQLAlchemy + Alembic meets the rule that every task adds its own reversible migration while letting us write explicit database-level queries (paging, search, JSONB).

---

## 4. Unit Testing Tools
### Backend
| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| **pytest + pytest-cov** | Concise syntax, powerful fixtures, clean coverage reports via `pytest-cov`, works seamlessly with FastAPI `TestClient`. | External dependency (not stdlib). | **Picked** |
| **unittest (stdlib)** | Built into Python, zero install. | Verbose `TestCase` boilerplate, less ergonomic fixtures/parametrization. | Rejected |
| **nose2** | Extends `unittest`. | Largely superseded by `pytest` with smaller community support. | Rejected |

### Frontend
| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| **Vitest + React Testing Library** | Shares Vite config and transforms, very fast, built-in v8 coverage, encourages testing user-visible behavior. | Tied to Vite ecosystem. | **Picked** |
| **Jest + React Testing Library** | Widely used standard. | Slower, requires extra Babel/ESM configuration alongside Vite. | Rejected |
| **Mocha + Chai** | Flexible test runner + assertions. | Requires wiring DOM environment, mocking, and coverage separately. | Rejected |
