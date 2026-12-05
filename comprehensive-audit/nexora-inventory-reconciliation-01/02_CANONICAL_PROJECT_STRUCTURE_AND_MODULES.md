# 02 — CANONICAL PROJECT STRUCTURE AND MODULES

- **Workspaces (`4`):** `apps/api` (`@nexora/api`), `apps/web` (`@nexora/web`), `packages/config` (`@nexora/config`), `packages/shared` (`@nexora/shared`).
- **Backend Modules (`11` router modules + `1` email helper):** `system`, `catalog`, `auth`, `profile`, `cart`, `wishlist`, `order` (incl. `return.*`), `payment`, `marketing`, `ai`, `admin`, `email`.
- **Frontend Feature Modules (`18`):** `admin`, `ai`, `auth`, `cart`, `catalog`, `checkout`, `compare`, `errors`, `info`, `news`, `orderTracking`, `pcBuilder`, `policy`, `profile`, `storefront`, `stores`, `system`, `tradeIn`, `wishlist`.
- **Status Classification:** `13` full-stack `IMPLEMENTED` modules, `2` `PARTIALLY_IMPLEMENTED` (`ai`, `admin/returns UI`), `1` `PROPOSED`/`DEFERRED` (`SellerMargin`).
