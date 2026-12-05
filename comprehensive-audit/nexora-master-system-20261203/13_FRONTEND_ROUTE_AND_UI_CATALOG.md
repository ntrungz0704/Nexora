# 13 — FRONTEND ROUTE AND UI CATALOG

- **Total `<Route>` definitions (`AppRoutes.tsx`):** `83` (canonical routes + SEO/Vietnamese aliases + `*` -> `NotFoundPage`).
- **Key Route Groups:**
  - Storefront: `/`, `/search`, `/category/:slug`, `/product/detail/:slug`, `/wishlist`, `/cart`, `/checkout`, `/checkout/success`, `/build-pc`, `/compare`, `/ai-assistant`, `/order-tracking`.
  - Informational (`UI_ONLY`): `/stores`, `/thu-cu-doi-moi`, `/about`, `/careers`, `/contact`, `/guide`, `/policy/*`.
  - Auth: `/login`, `/register`, `/forgot-password`, `/reset-password` (plus `/admin` unauthenticated redirect -> `/login`).
  - Profile: `/profile`, `/profile/orders`, `/profile/orders/:id`, `/profile/addresses`, `/profile/notifications`, `/profile/return`, `/profile/password`, `/profile/wishlist`.
  - Admin: `/admin`, `/admin/dashboard`, `/admin/orders`, `/admin/products`, `/admin/categories`, `/admin/brands`, `/admin/inventory`, `/admin/coupons`, `/admin/flash-sales`, `/admin/posts`, `/admin/users`, `/admin/reviews`, `/admin/returns` (handled via `AdminReturnsTab`), `/admin/settings`, `/admin/banners`.
- **Known UI Issue:** Sub-banner `/catalog` link hits `*` (`NotFoundPage` — "Không tìm thấy trang").
