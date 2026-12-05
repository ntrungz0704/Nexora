# 08 — REMEDIATION BACKLOG

| Priority | ID          | Issue                                                                              | Target Files                                | Approval Needed |
| -------- | ----------- | ---------------------------------------------------------------------------------- | ------------------------------------------- | --------------- |
| **P1**   | `DEF-RT-16` | `GET /api/v1/cart` creates empty `carts` rows for guests (`id=228, 230`)           | `apps/api/src/modules/cart/cart.service.ts` | Owner Sign-off  |
| **P1**   | `GAP-01`    | Banner link `/catalog` hits `NotFoundPage`                                         | `apps/web/src/routes/AppRoutes.tsx`         | Owner Sign-off  |
| **P1**   | `QA-DB-01`  | Provision & run `nexora_test` on `127.0.0.1:3307` for `19` API DB + `2` E2E suites | Docker Compose / Test DB env                | Owner Action    |
| **P3**   | `TD-03`     | `320x700` `.product-card__compare-btn` overlaps `.product-card__badge--promo`      | `ProductCard.tsx`, `style.css`              | Owner Sign-off  |
| **P2**   | `TD-01`     | Split `AdminDashboardPage.tsx` (`6,585` LOC) & add route `React.lazy` splitting    | `AppRoutes.tsx`, `features/admin/*`         | Owner Sign-off  |
