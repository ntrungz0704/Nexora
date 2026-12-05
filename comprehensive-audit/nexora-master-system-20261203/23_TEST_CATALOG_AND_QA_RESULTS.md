# 23 — TEST CATALOG AND QA RESULTS

- **Total Test Files in Repository:** `40` (`21` API files in `apps/api/tests/`, `17` Web files in `apps/web/tests/`, `2` Playwright E2E specs in `tests/e2e/`).
- **Safe Quality Gates Verified on `main` (`867da3bd`):**
  - `npm run lint` (`eslint .`): **PASS** (`0` errors).
  - `npm run typecheck` (`@nexora/config`, `@nexora/shared`, `@nexora/api`, `@nexora/web`): **PASS**.
  - `npx vitest run` (all `17` Web test files + `2` API pure unit files = `19` files): **198/198 PASS** (`0` failed, `0` skipped, `38.84s`).
  - `npm run build -w @nexora/web`: **PASS** (`293 modules transformed`, `428ms`).
- **Blocked / Not Executed in Audit:** `19` MySQL integration API test files in `apps/api/tests/` and `2` Playwright specs in `tests/e2e/` were intentionally **NOT** run to obey the strict rule prohibiting test execution against the Business DB without a separate isolated test schema verified first.
