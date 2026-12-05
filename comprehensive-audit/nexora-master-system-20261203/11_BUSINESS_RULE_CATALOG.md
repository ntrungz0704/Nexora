# 11 — BUSINESS RULE CATALOG

| BR ID   | Rule                                                       | Implementation                                | DB Constraint                         | Test                                    |
| ------- | ---------------------------------------------------------- | --------------------------------------------- | ------------------------------------- | --------------------------------------- |
| `BR-01` | Single-vendor store only (no seller payouts)               | Verified across 12 modules                    | No seller tables                      | `seed_and_auth_credentials.test.ts`     |
| `BR-02` | Monetary values must use `DECIMAL`, never `FLOAT`/`DOUBLE` | `prisma/schema.prisma`                        | `0` FLOAT/DOUBLE columns in MySQL     | Verified via `information_schema`       |
| `BR-03` | Prevent negative stock on order/cart                       | `order.service.ts` / `cart.service.ts`        | `0` negative rows in MySQL            | `b01_order_product_eligibility.test.ts` |
| `BR-04` | Orders snapshot price & discount at checkout               | `OrderItem` stores `unitPrice`, `lineTotal`   | Snapshot columns on `order_items`     | `b01_order_product_eligibility.test.ts` |
| `BR-05` | Return eligibility: `DELIVERED` within 7 days              | `return.service.ts`                           | `delivered_at` sanitized in migration | `returns_state_machine.unit.test.ts`    |
| `BR-06` | Verified Purchase Review uniqueness                        | `review.service.ts` (`P2002`)                 | Unique `(user_id, product_id)`        | `review_p2002_isolation.unit.test.ts`   |
| `BR-07` | Admin Dashboard must never show fake `0` on API failure    | `adminApiError.ts` + `AdminDashboardPage.tsx` | N/A                                   | `def_rt_15` (`23/23` PASS)              |
