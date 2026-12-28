# WP-LC-01 — Internal Live Chat, External Contact Channels & Address Management Audit

- **Repository:** `ntrungz0704/Nexora`
- **Branch:** `feat/live-chat-address-management`
- **Base Commit:** `fbed843` (`fe(checkout): cho phep dat hang khong can dang nhap bo ep login`)
- **Date:** `2026-12-28`
- **Status:** `PASS` (Audit Complete — No DB mutations, `main` untouched)

---

## 1. Root Cause: Pre-filled Default Address on New Accounts

- **Finding:** There is **NO** backend default address creation in `apps/api/src/**` (no `Quận 1` or `TP. Hồ Chí Minh` in backend auth/registration/Google OAuth).
- **Actual Root Cause:** Hardcoded initial React state in **`apps/web/src/features/checkout/CheckoutPage.tsx`**:
  - Line 27: `useState('TP. Hồ Chí Minh')`
  - Line 28: `useState('Quận 1')`
- **Impact:** Every user (including newly registered accounts and guests) sees `TP. Hồ Chí Minh` / `Quận 1` pre-filled at checkout even before adding an address.
- **Remediation (`WP-ADDR-01`):** Initialize `city` and `district` to `''` and require explicit customer selection/entry (plus standardize to Vietnam's post-01/07/2025 two-tier administrative structure: Province/City → Ward/Commune/Special Zone).

---

## 2. Existing Database Models (`prisma/schema.prisma`)

- **Reusable existing models:** `User`, `CustomerAddress` (line 113), `Order` (line 331), `AuditLog` (line 310), `Notification` (line 487), `StoreSetting` (line 300).
- **Existing AI chat models:** `AiAssistantLog` (line 568), `ProductAiChatHistory` (line 586).
- **Missing for Internal Live Chat:** `ChatConversation`, `ChatMessage`, `ChatReadState` (and `ChatAuditLog` or reuse `AuditLog`).

---

## 3. Realtime Infrastructure Audit

- **Finding:** No `socket.io` / `ws` / WebSocket server currently exists in `apps/api/src/`.
- **Recommendation (`WP-LC-02` / `WP-LC-03`):**
  - Store all messages in MySQL via Prisma before returning success.
  - Add a Socket.IO layer (or controlled REST polling fallback) authenticated with JWT / signed guest session cookie, verifying conversation ownership on every event.

---

## 4. Role & Authorization Policy (Preserved)

- **Official DB Roles:** `CUSTOMER`, `STAFF`, `ADMIN` (no `GUEST` DB role).
- **`CUSTOMER`:** Own conversations & addresses only (strict IDOR checks).
- **`STAFF`:** Operational access to `/admin/chat` (inbox, assign, reply, status transitions) and `/admin/orders` shipping snapshots.
- **`ADMIN`:** Strictly **READ-ONLY** (may view chat statistics/history only; cannot send replies or mutate records).

---

## 5. External Contact Channels

- Combine internal **Live Chat** (primary) with **Zalo**, **Hotline** (`tel:`), and **Messenger** in a single floating contact menu sourced from centralized configuration (no hardcoded fake links).

---

## 6. Next Work Packages

1. **`WP-ADDR-01`:** Remove hardcoded `TP. Hồ Chí Minh` / `Quận 1` defaults from `CheckoutPage.tsx` and confirm registration flows create zero fake addresses.
2. **`WP-LC-02`:** Add Prisma models (`ChatConversation`, `ChatMessage`) via forward-only migration tested on isolated MySQL 8.4.
3. **`WP-LC-03`:** Realtime transport + auth/ownership validation + rate limiting.
4. **`WP-LC-04..06`:** Customer Live Chat widget, `/admin/chat` STAFF inbox, and unified external contact menu.
5. **`WP-ADDR-02..04`:** Vietnam 2025+ administrative master data (Province → Ward/Commune), autocomplete + manual fallback, and admin order address display (`Copy` + `Open in Google Maps`).

---

## 7. Git & Database Safety Confirmation

- Zero Prisma migrations executed.
- Zero existing customer data modified.
- `main` branch was NOT touched.
