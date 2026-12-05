# 09 — OWNER DECISIONS REQUIRED

1. **Approve Stabilization Wave 5 (`DEF-RT-16` + `GAP-01` + `TD-03`):**
   - Authorize minimal fix in `cart.service.ts` so `GET /api/v1/cart` is strictly read-only.
   - Authorize adding `/catalog` -> `/search` redirect in `AppRoutes.tsx`.
   - Authorize `320px` compare button / promo badge layout adjustment in `ProductCard.tsx` / `style.css`.
2. **Environment Decision (`3306` / `3307`):**
   - Stop XAMPP MySQL on `3306` so Docker `nexora-mysql` can run cleanly without restarting, and confirm starting an isolated `nexora-mysql-test` container on port `3307` (`TEST_DATABASE_URL`) so all `21` API DB suites and `2` Playwright E2E specs can execute safely.
3. **Approve Performance Refactor (`TD-01`):**
   - Authorize route-level `React.lazy` splitting in `AppRoutes.tsx` and phased tab extraction from `AdminDashboardPage.tsx`.
