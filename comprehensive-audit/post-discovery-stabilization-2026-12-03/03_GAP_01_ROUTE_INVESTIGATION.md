# 03 — GAP-01 `/catalog` ROUTE INVESTIGATION

## Findings

- **Source of `/catalog` link:** Storefront hero/sidebar banners (`PromoCards.tsx:53` renders `linkUrl: b.linkUrl || '/search'`) store `link_url = '/catalog'` in the `banners` DB table (`GET /api/v1/catalog/banners`).
- **Router (`apps/web/src/routes/AppRoutes.tsx`):** Defines `/search`, `/home/search`, `/category/:slug`, `/product/detail/:slug`, `/product/:slug`, but **no `/catalog` route**, so `/catalog` falls through to `*` (`NotFoundPage` — "Không tìm thấy trang").

## Proposed Minimal Remediation (Awaiting Owner Approval)

- **File:** `apps/web/src/routes/AppRoutes.tsx`
- **Change:** Add `<Route path="/catalog" element={<Navigate to="/search" replace />} />` alongside `/home/search` so all banner links and bookmarks to `/catalog` resolve cleanly to the Search/Catalog page without mutating Business DB.
- **Test Plan:** Add Vitest + RTL routing test verifying `/catalog` renders `SearchPage` cleanly without `NotFoundPage`.
