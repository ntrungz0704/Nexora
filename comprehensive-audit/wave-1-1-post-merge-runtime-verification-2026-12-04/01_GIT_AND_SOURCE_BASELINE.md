# 01 — GIT AND SOURCE BASELINE

- **Branch:** `main`
- **Local HEAD:** `eddd426639aca35c4e70f466193cd998654420ee`
- **`origin/main`:** `eddd426639aca35c4e70f466193cd998654420ee` (100% match)
- **PR #2 Commit (`eddd426`):** `fix(core): khac phuc def-rt-16 cart get read-only, gap-01 /catalog va td-03 badge 320px`
  - `apps/api/src/modules/cart/cart.service.ts` (`findCartIfExists()` + read-only `getCartSummary()`)
  - `apps/web/src/routes/AppRoutes.tsx` (`<Route path="/catalog" element={<Navigate to="/search" replace />} />`)
  - `apps/web/src/features/storefront/ProductCard.tsx` + `apps/web/public/assets/css/style.css` (`@media (max-width: 374px)` `.product-card__compare-btn` `top: 48px; right: 10px;`)
