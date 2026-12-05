# 27 — DEFECT AND TECHNICAL DEBT REGISTER

## Closed / Merged in Gate 2 (on `main: 867da3bd`)

- `DEF-RT-15` (AdminDashboard API error handling): Fixed & Verified (`23/23` Vitest PASS).
- `DEF-RT-05` (Admin Returns UI): Fixed & Verified (`6/6` Vitest PASS).
- `DEF-RT-06` (CategorySidebar Dynamic API): Fixed & Verified (`8/8` Vitest PASS).
- `DEF-RT-07` (`A/B/C/D` Responsive Grid/Header + Inline style removal): Fixed & Browser-Verified (`0px` page overflow across 8 viewports).

## Open Technical Debt & Remaining Findings

- **`TD-01` (P2):** `AdminDashboardPage.tsx` (`~6,585` lines) oversized god-component; web JS bundle `1,234.70 kB` (>500 kB Vite limit).
- **`TD-02` (P2):** Sub-banner link `/catalog` routes to `*` (`NotFoundPage` — "Không tìm thấy trang"), observed during live Browser QA.
- **`TD-03` (P3):** At `320x700` only, `.product-card__compare-btn` overlaps `.product-card__badge--promo` (`clear` from `375px`+).
- **`TD-04` (P3):** `TradeInPage.tsx` & `StoresPage.tsx` are `UI_ONLY`; `VietQR` checkout option has no live payment gateway backend.
- **`TD-05` (P2):** Isolated Test DB & Playwright E2E regression suite not wired into automated CI yet.
