# WP-ADDR-02 — Checkout Address & Administrative Data Audit

- **Repository:** `ntrungz0704/Nexora`
- **Branch:** `feat/live-chat-address-management`
- **Baseline:** `f5d888f` (WP-ADDR-01)
- **Date:** `2026-12-28`

## 1. Frontend Findings

- `apps/web/src/features/checkout/CheckoutPage.tsx` previously rendered a hardcoded 5-city `<select>` (`TP. Hồ Chí Minh`, `Hà Nội`, `Đà Nẵng`, `Cần Thơ`, `Hải Phòng`) with no empty placeholder option, and a `Quận / Huyện *` input field using placeholder `Quận 1`.

## 2. Backend & Database Compatibility

- Backend order creation accepts `city` and `district` strings and snapshots shipping details on `Order` without mutating historical orders or creating fake `CustomerAddress` records for guests.
- No Prisma schema changes or migrations were performed in `WP-ADDR-02`.

## 3. Administrative Data Gap

- An officially verified, versioned JSON dataset of all 34 post-01/07/2025 provinces/municipalities and their wards/communes/special zones is **not yet bundled** in the repository.
- Per policy (do not fabricate ward lists or keep only 5 cities), `CheckoutPage.tsx` now uses manual input for both `Tỉnh / Thành phố *` and `Phường / Xã / Đặc khu *`, disabling ward input until province/city is entered and clearing ward when province/city changes.
