# 19 — DATABASE INTEGRITY REPORT (READ-ONLY)

Verified live against `nexora-mysql` (`SET SESSION TRANSACTION READ ONLY; START TRANSACTION WITH CONSISTENT SNAPSHOT`):

- **Physical Tables:** `27` | **Total Rows:** `847` (`839` business rows + `8` migration rows)
- **Baseline 846 Comparison:** `26/27` tables match SHA-256 checksums (`wave4a_rd01_diff_846.mjs`); `carts` increased by `+1` (`32 -> 33`).
- **Trace of `carts` Row 33:**
  - `id: 230`, `user_id: NULL`, `guest_session_id: guest_nr...`, `created_at: 2026-12-03 04:56:05.578 UTC`.
  - Root cause: Auto-created by `GET /api/v1/cart` during unauthenticated browser QA visit (`total_carts: 33`, `guest_carts_no_user: 31`).
- **Anomaly & Integrity Checks:**
  - `negative_stock`: `0`
  - `orphan_order_items`: `0`
  - `orphan_cart_items`: `0`
  - `orphan_reviews`: `0`
  - `orphan_returns`: `0`
  - `orphan_addresses`: `0`
  - `duplicate_skus`: `0`
  - `duplicate_order_codes`: `0`
  - `float_double_cols`: `0` (all money columns use `DECIMAL`)
