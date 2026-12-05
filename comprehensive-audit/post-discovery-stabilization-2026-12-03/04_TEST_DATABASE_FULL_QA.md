# 04 — TEST DATABASE FULL QA

## Environment Verification

- `.env` defines:
  - `DATABASE_URL=mysql://[REDACTED]@127.0.0.1:3306/nexora` (Business DB)
  - `TEST_DATABASE_URL=mysql://[REDACTED]@127.0.0.1:3307/nexora_test` (Isolated Test DB)
- `docker ps` output shows **no container running on port `3307`** (`nexora-mysql` on `3306` is also currently `Restarting` due to port `3306` collision with XAMPP).

## Execution Status

- **Safe Non-DB Suites (Already Verified on `867da3bd`):**
  - `npm run lint`: **PASS** (`0` errors)
  - `npm run typecheck`: **PASS**
  - `npx vitest run` (`17` Web files + `2` API pure unit files = `19` files): **198/198 PASS**
  - `npm run build -w @nexora/web`: **PASS** (`428ms`)
- **DB-Dependent API Integration (`19` files in `apps/api/tests/`) & Playwright E2E (`2` specs in `tests/e2e/`):**
  - **Status:** **`BLOCKED`** — Port `3307` (`nexora_test`) is not active; per strict governance, API integration tests must NOT be executed against Business DB `nexora` (`3306`).
