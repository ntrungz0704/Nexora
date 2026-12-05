# 15 — BACKEND SERVICE CATALOG

12 service modules under `apps/api/src/modules/`:

1. `admin` (`admin.service.ts`) — Metrics aggregation, Admin CRUD, inventory logs/adjustments.
2. `ai` (`ai.service.ts`) — Gemini integration with graceful deterministic hardware recommendation fallback when `GEMINI_API_KEY` is absent; logs to `AiAssistantLog` / `ProductAiChatHistory`.
3. `auth` (`auth.service.ts`) — Argon2/bcrypt verification, JWT issue, reset token generation.
4. `cart` (`cart.service.ts`) — Guest/Customer cart resolution, ownership enforcement, stock validation, guest-to-customer merge.
5. `catalog` (`catalog.service.ts`, `review.service.ts`) — Product visibility filtering, category/brand soft-delete safety, verified purchase reviews.
6. `email` (`email.service.ts`) — SMTP/Resend transport with dev console fallback (`DEF-RT-04`).
7. `marketing` (`marketing.service.ts`) — Active flash sales, coupon validation, posts.
8. `order` (`order.service.ts`, `return.service.ts`) — Checkout transaction, stock deduction, cancellation, Return state machine & stock restoration.
9. `payment` (`payment.service.ts`) — VNPay HMAC-SHA512 generation & callback verification.
10. `profile` (`profile.service.ts`) — Profile/address CRUD, default address toggle, notifications.
11. `system` (`system.service.ts`) — Health & DB connectivity diagnostics.
12. `wishlist` (`wishlist.service.ts`) — Unique `(userId, productId)` toggle/list.
