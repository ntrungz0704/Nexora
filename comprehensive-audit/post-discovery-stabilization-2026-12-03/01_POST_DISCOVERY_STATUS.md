# 01 — POST-DISCOVERY STATUS

- **Baseline:** `main` & `origin/main` = `867da3bd648d07b5a3438165106e99a462183485`
- **Execution Mode:** Strict Investigation, Verification & Stabilization Planning (zero source edits, zero Business DB writes, zero Git mutations).
- **Summary Conclusions:**
  - **Confirmed Defect (`GAP-02 / DEF-RT-16` active on `main`):** `GET /api/v1/cart` (`cart.service.ts:181`) still calls `getOrCreateCart` whenever `guestSessionId` or `userId` is provided, creating empty `carts` rows (`id = 228`, `id = 230`).
  - **Confirmed Defect (`GAP-01`):** `banners.link_url = '/catalog'` (rendered by `PromoCards.tsx:53`) hits the `*` `NotFoundPage` in `AppRoutes.tsx`.
  - **Confirmed Defect (`TD-03`):** Below `375px` (`320x700`), `.product-card__compare-btn` (`right: 50px`) overlaps `.product-card__badge--promo` (`ProductCard.tsx:175-255`).
  - **Blocked Check:** `TEST_DATABASE_URL` (`127.0.0.1:3307/nexora_test`) has no running Docker container (`docker ps` shows only `nexora-api`, `nexora-web`, `nexora-mysql` on `3306`, with `nexora-mysql` restarting due to port `3306` conflict with XAMPP).
