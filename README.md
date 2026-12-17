# Signal78 — RFP Module & Brain

End-to-end RFP workspace and Agency Brain application built with React (Vite), Python (FastAPI), PostgreSQL, and MinIO.

## Fresh Clone Setup

1. Clone the repository and enter the project directory:
   ```bash
   git clone <repo-url>
   cd RFP
   ```
2. Create your local environment file from the example:
   ```bash
   cp .env.example .env
   ```
3. Start all four services (`frontend`, `backend`, `postgres`, `minio`):
   ```bash
   docker compose up -d --build
   ```
   On startup, the backend runs Alembic migrations (`alembic upgrade head`) and seeds the admin user from `.env` (`ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`).
   To run the seed command manually:
   ```bash
   docker compose exec backend python -m app.seed
   ```
4. Open the services in your browser:
   - Frontend: http://localhost:5173 (sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`)
   - Backend health check: http://localhost:8000/health
   - MinIO Console: http://localhost:9001 (credentials from `.env`: `MINIO_ROOT_USER` / `MINIO_ROOT_PASSWORD`)

To stop the services while keeping database and MinIO volumes intact:
```bash
docker compose down
```

---

## Why MinIO Locally & Moving to Amazon S3

### Why we use MinIO for local development
MinIO provides an Amazon S3-compatible object storage API inside a local Docker container. Using it locally lets us develop and run our real upload, download, and deletion flows (including Playwright end-to-end tests) with the exact same S3 client library (`boto3`), bucket structure, and object keys we would use in production—without needing an AWS account, internet access, IAM keys, or paying cloud storage costs.

### What would change to store files in Amazon S3 instead
Because our storage layer talks to an S3-compatible API, switching from MinIO to Amazon S3 requires configuration and infrastructure changes rather than rewriting upload/download logic:
1. **Endpoint URL:** Remove the custom local `MINIO_ENDPOINT` override so the S3 SDK uses standard AWS S3 regional endpoints.
2. **Credentials & IAM:** Replace `MINIO_ROOT_USER` and `MINIO_ROOT_PASSWORD` with an AWS IAM Role (recommended for ECS/EKS/EC2) or `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` scoped to the target buckets.
3. **Region & Buckets:** Configure `AWS_REGION`, provision the S3 buckets in AWS (with encryption at rest and private access policies), and configure bucket CORS rules if direct browser uploads are used.
4. **TLS & Compose:** Use HTTPS (`use_ssl=True`) and omit the local `minio` container from production deployments.

---

## Tests

Run the full test suite (backend unit tests, frontend unit tests, and Playwright E2E tests against the live Docker Compose stack) and write coverage reports to `./coverage/`:
```bash
./test.sh
```

### Coverage Summary
- **Backend coverage:** 93.0% (187 / 201 statements, 7 unit tests)
- **Frontend coverage:** 97.0% lines/statements (287 / 296 lines, 5 unit tests)
- **Playwright E2E tests:** 4 passed
