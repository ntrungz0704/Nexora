# WP-LC-02 — Internal Live Chat Architecture

- **Repository:** `ntrungz0704/Nexora`
- **Branch:** `trung`
- **Date:** `2026-12-28`
- **Status:** `PASS` (Design finalized — ready for isolated MySQL 8.4 migration in `WP-LC-03`)

## 1. Product Model

- Primary channel: **Internal Website Live Chat** (`CUSTOMER` & `GUEST` ↔ `STAFF`).
- External supplementary channels (Zalo, Hotline `1900 1234`, Messenger): centralized config only; hide when unconfigured.
- Roles: `CUSTOMER` (own conversations), `GUEST` (signed session token, no DB `GUEST` role), `STAFF` (operational `/admin/chat`), `ADMIN` (strictly read-only).

## 2. Conversation Lifecycle

- States: `OPEN` → `ASSIGNED` → `PENDING` → `RESOLVED` → `CLOSED`.
- Customer/Guest can create `OPEN` conversation and reply to `OPEN`/`ASSIGNED`/`PENDING`.
- `STAFF` can assign, reply, and transition status.
- `ADMIN` cannot send messages, assign, or change status (`403 ADMIN_READ_ONLY`).

## 3. Transport Strategy

- Persist every message to MySQL via Prisma **before** broadcasting/returning success.
- Use controlled incremental polling (`GET /api/v1/chat/conversations/:id/messages?after=<id>`) as initial zero-dependency transport, with optional Socket.IO upgrade behind the same auth/ownership service.

## 4. API Contract (`/api/v1/chat`)

- `POST /conversations` — create or reuse active conversation (CUSTOMER/GUEST)
- `GET /conversations/mine` — list caller's conversations
- `GET /conversations/:id/messages` — paginated history (ownership verified)
- `POST /conversations/:id/messages` — send message (persisted first, sanitized plain text)
- `GET /admin/conversations` — STAFF inbox (ADMIN read-only)
- `PATCH /admin/conversations/:id/assign` — STAFF only
- `PATCH /admin/conversations/:id/status` — STAFF only
