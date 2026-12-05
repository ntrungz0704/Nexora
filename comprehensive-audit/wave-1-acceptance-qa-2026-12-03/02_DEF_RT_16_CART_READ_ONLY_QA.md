# 02 — DEF-RT-16 CART READ-ONLY QA

- **Unit Verification (`apps/api/tests/def_rt_16_cart_read_only.unit.test.ts`):** **6/6 PASS** (`7ms`) — verifies `getCartSummary()` never calls `prisma.cart.create` on guest/customer/concurrent GETs, preserves `401 UNAUTHORIZED` on invalid `userId`, and keeps `addItem()` write path creating carts.
- **Guest Cart Merge (`apps/web/tests/m6_1_guest_cart_merge.test.tsx`):** **23/23 PASS** (`393ms`).
- **GitHub CI MySQL 8.4 Integration Suite (`47118156171`):** **PASS** (`1m23s`).
- **Live Local Browser/DB:** `BLOCKED` locally due to `nexora-mysql` port `3306` conflict with XAMPP.
