#!/usr/bin/env bash
set -euo pipefail

if [ ! -f .env ]; then
  echo "Missing .env file. Run: cp .env.example .env"
  exit 1
fi

mkdir -p coverage

echo "==> Starting application stack..."
docker compose up -d --build --renew-anon-volumes --wait

echo "==> Running backend unit tests with coverage..."
docker compose exec -T -e USE_FAKE_EXTERNAL_SERVICES=true backend \
  pytest --cov=app --cov-report=term-missing --cov-report=html:coverage --cov-report=json:coverage/coverage.json
rm -rf coverage/backend
cp -R backend/coverage coverage/backend

echo "==> Running frontend unit tests with coverage..."
docker compose exec -T frontend npm run test:coverage
rm -rf coverage/frontend
cp -R frontend/coverage coverage/frontend

echo "==> Running Playwright E2E tests..."
docker compose --profile test build playwright
docker compose --profile test run --rm playwright
rm -rf coverage/playwright
if [ -d e2e/playwright-report ]; then
  cp -R e2e/playwright-report coverage/playwright
fi

echo "==> All tests passed! Coverage reports written to ./coverage/"
