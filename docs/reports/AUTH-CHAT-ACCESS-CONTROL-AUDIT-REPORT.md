# Auth & Live Chat Access Control Audit Report

- **Repository:** `ntrungz0704/Nexora`
- **Branch:** `trung`
- **Baseline Commit:** `d0e5cdf` (`origin/main` = `a000f1e`)
- **Date:** `2026-12-29`
- **Executive Verdict:** `PASS_WITH_LIMITATIONS`

## A. Audited Layers

| Layer                           | File(s)                                                                                       | Status            | Notes                                                                                                                                                                                |
| ------------------------------- | --------------------------------------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Frontend `/admin/chat` Guard    | `apps/web/src/features/admin/AdminChatPage.tsx`                                               | `PASS`            | Unauthenticated → `/auth/login?redirect=/admin/chat`; `CUSTOMER` → `/`; `STAFF` operational; `ADMIN` read-only. All hooks execute before early returns.                              |
| Frontend `/auth/login` Redirect | `apps/web/src/features/auth/LoginPage.tsx`                                                    | `PASS`            | Logged-in `ADMIN`/`STAFF` → `/admin`; `CUSTOMER` → `/`. Hooks placed before early returns (`rules-of-hooks` PASS).                                                                   |
| Backend Chat Authorization      | `apps/api/src/modules/chat/chat.routes.ts`, `chat.service.ts`                                 | `PASS`            | Server-side identity resolution; `requireAuth(['STAFF', 'ADMIN'])` on inbox; `ADMIN_READ_ONLY` blocks send/assign/status (`403`); IDOR protection via `assertCanAccessConversation`. |
| Backend Admin RBAC              | `apps/api/src/modules/admin/admin.routes.ts`                                                  | `PASS`            | `ADMIN_READ_ONLY` blocks all mutations (`403`).                                                                                                                                      |
| Database Schema & Tables        | `prisma/schema.prisma`, `prisma/migrations/20261229114300_add_live_chat_tables/migration.sql` | `PASS`            | `chat_conversations` & `chat_messages` created with `onDelete: Restrict` and composite indexes.                                                                                      |
| Realtime WebSocket / Socket.IO  | `apps/api/src/`                                                                               | `NOT IMPLEMENTED` | Currently uses REST + incremental polling (`?after=<id>`). No Socket.IO server exists.                                                                                               |

## B. Authorization Matrix

| Role       | Storefront                      | `/admin` & `/admin/chat` | `/api/v1/chat/admin/*`         |
| ---------- | ------------------------------- | ------------------------ | ------------------------------ |
| `GUEST`    | Allowed (Checkout + Guest Chat) | Denied (redirect login)  | `401`                          |
| `CUSTOMER` | Allowed                         | Denied (redirect `/`)    | `403`                          |
| `STAFF`    | Allowed per policy              | Allowed (Operational)    | Read + Reply + Assign + Status |
| `ADMIN`    | Allowed per policy              | Allowed (`READ-ONLY`)    | Read only (`403` on mutations) |

## C. Executed Security Test Results

Command: `npx vitest run apps/api/tests/wp_lc_03_chat.unit.test.ts apps/api/tests/wp_rbac_01_admin_readonly.unit.test.ts apps/api/tests/wp_auth_02_otp.unit.test.ts`

- Exit code: **`0`**
- `wp_rbac_01_admin_readonly.unit.test.ts`: **`4/4 PASS`** (`197ms`)
- `wp_auth_02_otp.unit.test.ts`: **`3/3 PASS`** (`39ms`)
- `wp_lc_03_chat.unit.test.ts`: **`5/5 PASS`** (`12ms`)
- Total: **`12/12 PASS`**

## D. Remaining Limitations

- WebSocket/Socket.IO realtime transport is **NOT IMPLEMENTED** (REST API + incremental polling is active).
- Remaining 3 legacy CI tests (`m6_5_customer_integration_qa`, `admin_settings_audit`, `po_bug_02`) still assert pre-change behavior and remain queued for update.
