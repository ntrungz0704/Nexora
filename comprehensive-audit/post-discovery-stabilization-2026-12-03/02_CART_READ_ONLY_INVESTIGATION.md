# 02 — CART READ-ONLY INVESTIGATION (`DEF-RT-16` / `carts.id = 230`)

## Root Cause (Verified in Source)

- **Router / Controller:** `GET /api/v1/cart` (`apps/api/src/modules/cart/cart.routes.ts:11`, `cart.controller.ts:50-53`) invokes `cartService.getCartSummary(userId, guestSessionId)`.
- **Service (`apps/api/src/modules/cart/cart.service.ts:172-182`):**
  - Line `173`: `if (!userId && !guestSessionId)` returns an empty summary without DB write.
  - **Line `181` (Defect):** When `guestSessionId` (or `userId`) IS present — which the frontend always supplies for guests (`guest_...`) — `getCartSummary()` calls `this.getOrCreateCart(userId, guestSessionId)` (`lines 112-163`), which executes `this.prisma.cart.create(...)` (`line 126` or `line 148`).
- **Why it created `carts.id = 228` & `230`:** `git log` on `cart.service.ts` shows the `WAVE-4A` `DEF-RT-16` fix was never merged into `main`. Every new guest browser visit hitting `GET /api/v1/cart` creates a physical empty row in `carts`.

## Answers to Investigation Checklist

1. **Does GET actually create a cart?** **YES**, when `guestSessionId` or `userId` is passed and no row exists yet.
2. **Exact code path:** `cart.routes.ts:11` -> `cart.controller.ts:53` -> `cart.service.ts:181` -> `getOrCreateCart()` (`line 148`).
3. **Duplicate carts on refresh/retry?** No duplicate for the _same_ `guest_session_id` (unique constraint + `P2002` catch), but each new anonymous browser session creates an orphan empty `carts` row.
4. **Does Guest Cart Merge break if GET stops creating empty rows?** **NO** — `addItem()` (`line 297`) calls `getOrCreateCart()` on actual writes, and `mergeGuestCart()` gracefully no-ops when guest cart does not exist.

## Proposed Minimal Remediation (Awaiting Owner Approval)

- **File:** `apps/api/src/modules/cart/cart.service.ts`
- **Change:** In `getCartSummary()`, replace `getOrCreateCart()` with read-only `findUnique({ where: userId ? { userId } : { guestSessionId } })`; if `null`, return `{ items: [], totalItems: 0, subtotal: '0' }` with zero DB writes. Keep `getOrCreateCart()` only on mutating operations (`addItem`, etc.).
- **Acceptance Criteria:** Repeated `GET /api/v1/cart` calls with a new `x-guest-session-id` or new user return `200` empty summary with `0` rows inserted into `carts`; `POST /cart/items` still creates the cart and items normally.
