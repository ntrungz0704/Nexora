# 26 — FUTURE AND DEFERRED SCOPE

Features documented in architectural/design specs or Owner diagrams that are explicitly **NOT implemented** yet (awaiting Owner phase approval):

1. **Procurement & MWAC Costing (`NCC / PO / GRN / Stock Adjustments`):** Tables (`suppliers`, `purchase_orders`, `goods_receipts`, `product_cost_states`, `stock_adjustments`) do not exist in `prisma/schema.prisma`.
2. **Financial & Profitability Analytics (`SellerMargin` 6-tab module):** Strictly deferred module (`APPROVED_FUTURE`), NOT a multi-vendor role.
3. **Granular STAFF RBAC Matrix (`permissions`, `role_permissions`, `user_permissions`):** Deferred; currently `STAFF` shares `/admin` with route/action guards.
4. **Customer After-Sales Enhancements (`Warranty Serial Lookup`, `AI Chat History UI`, `VAT Invoice Print`):** Documented in diagrams as `[CODE CHƯA LÀM]`.
5. **Trade-in & Showroom Locator (`TradeInPage.tsx`, `StoresPage.tsx`):** Currently `UI_ONLY` informational/estimator pages without backend persistence.
