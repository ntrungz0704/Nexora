# 30 — PRODUCT UPGRADE ROADMAP

1. **Immediate (Stabilization — P1):**
   - Fix `/catalog` sub-banner route (redirect or update link to `/search`).
   - Run full `apps/api/tests/*` (`21` suites) and `tests/e2e/` (`2` Playwright specs) against a verified isolated Test DB (`TEST_DATABASE_URL`) & CI pipeline.
2. **Short-Term (Engineering & Polish — P2/P3):**
   - Fix `320x700` `.product-card__compare-btn` vs `.product-card__badge--promo` overlap.
   - Code-split `AdminDashboardPage.tsx` into modular tab files (`AdminOrdersTab`, `AdminProductsTab`, etc.) with `React.lazy` to bring main bundle `< 500 kB`.
3. **Mid/Long-Term (Approved Future Evolution — Requires Owner Sign-off):**
   - Procurement & Costing (`NCC / PO / GRN / MWAC`) + `SellerMargin` 6-tab analytics.
   - Serial Warranty Lookup, VAT Invoice Print, AI Chat History Viewer, and proactive PC Builder compatibility engine.
