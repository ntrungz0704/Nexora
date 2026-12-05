# 14 — API ENDPOINT CATALOG

`11` routers, `112` endpoints mounted under `/api/v1/`:

- `admin/admin.routes.ts`: `49` endpoints (`dashboard/summary`, `products`, `categories`, `orders`, `inventory`, `coupons`, `flash-sales`, `banners`, `posts`, `brands`, `users`, `reviews`, `returns`).
- `profile/profile.routes.ts`: `16` endpoints (profile, password, addresses, notifications, customer returns).
- `catalog/catalog.routes.ts`: `8+` endpoints (categories, banners, brands, products, flash-sale, featured, detail, reviews).
- `marketing/marketing.routes.ts`: `6` endpoints (coupons, validate, active flash sale, posts, public reviews).
- `auth/auth.routes.ts`: `5` endpoints (`login`, `register`, `forgot-password`, `reset-password`, `me`).
- `cart/cart.routes.ts`: `5` endpoints (`GET /`, `POST /items`, `PATCH /items/:id`, `DELETE /items/:id`, `POST /merge`).
- `order/order.routes.ts`: `5` endpoints (`POST /`, `GET /track`, `GET /detail/:code`, `GET /my-orders`, `POST /:code/cancel`).
- `ai/ai.routes.ts`: `4` endpoints (`chatbot/query`, `assistant/survey`, `compare`, `product-chat`).
- `wishlist/wishlist.routes.ts`: `4` endpoints (`/`, `/count`, `toggle`, `DELETE /:productId`).
- `system/system.routes.ts`: `3` endpoints (`/health`, `/system/meta`, `/system/echo-check`).
- `payment/payment.routes.ts`: `2` endpoints (`GET /vnpay/callback`, `POST /simulate`).
