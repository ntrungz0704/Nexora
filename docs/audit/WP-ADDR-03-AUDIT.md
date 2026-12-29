# WP-ADDR-03 — Audit & Compatibility Analysis

- **Repository:** `ntrungz0704/Nexora`
- **Branch:** `feat/live-chat-address-management`
- **Baseline:** `451a1e1` (WP-ADDR-02)
- **Date:** `2026-12-28`

## 1. Current State

- `apps/web/src/features/checkout/CheckoutPage.tsx` currently uses empty-initialized manual text inputs for **`Tỉnh / Thành phố *`** and **`Phường / Xã / Đặc khu *`**.
- Ward/commune input is disabled until `city` is non-empty and resets whenever `city` changes.

## 2. Backend `district` Field Compatibility

- Existing backend order creation and historical `Order` snapshots still store the second administrative field under the key `district` (no schema migration has been authorized).
- To preserve backward compatibility without silently corrupting historical meanings, a dedicated adapter layer should be introduced once the official 34-province / 3,321-commune dataset is verified.

## 3. Blocker for Automated Dataset Bundling

- Official legal sources (`Quyết định 19/2025/QĐ-TTg`, `19ttg.signed.pdf`) are referenced below, but a checksum-verified extraction containing all 34 provinces and all 3,321 commune-level units is not yet bundled in the repository.
- Per policy: **do not fabricate or approximate** administrative data to reach 34 / 3,321 counts.
