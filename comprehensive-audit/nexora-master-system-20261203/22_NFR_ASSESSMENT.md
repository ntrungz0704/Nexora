# 22 — NFR ASSESSMENT

- **Performance & Bundle Size:** `npm run build -w @nexora/web` succeeds in `428ms`, but `dist/assets/index-*.js` is `1,234.70 kB` (`309.30 kB` gzip) — triggers Vite's `> 500 kB` warning because routes & `AdminDashboardPage.tsx` are eagerly bundled without `React.lazy`.
- **Responsive Design (`DEF-RT-07`):** Verified via live browser across 8 viewports (`320`–`1440px`): **`0px` page horizontal overflow**, grid density `4 / 3 / 2` cols. Remaining P3 overlap: at `320x700` only, `.product-card__compare-btn` overlaps `.product-card__badge--promo`.
- **Maintainability:** `AdminDashboardPage.tsx` (`~6,585` lines) is oversized; extracting `AdminReturnsTab.tsx` sets the pattern for extracting the remaining 11 tabs.
- **Reliability:** DB ACID transactions protect stock/order consistency; TanStack Query error handling (`DEF-RT-15`) eliminates fake `0đ` / fake empty states on API failure.
