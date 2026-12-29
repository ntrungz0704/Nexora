# WP-CLEAN-01 — Safe Cleanup Plan

## 1. SAFE_TO_REMOVE

- No destructive file removals performed in this pass to protect historical migrations, product images, and active fallbacks.

## 2. SAFE_TO_CONSOLIDATE / SAFE_TO_UPDATE

- **`CLN-01`:** Fix `pcProducts` category filter in `apps/web/src/features/storefront/ProductCatalogSection.tsx` to match `pc`, `pc-nexora`, `pc-gaming`, `pc-techpilot`, or `/\bpc\b/i`.

## 3. OWNER_APPROVAL_REQUIRED

- **`CLN-05` (`origin/kim` @ `547d627`):** Review 5 Prisma migrations before merging into `main`.
- **Untracked diagram files:** Decide whether to commit or archive `docs/database/use-case*.drawio` and `docs/architecture/wp-doc-arch-01/`.

## 4. KEEP

- **`CLN-06`:** `GoogleAuthUnavailableButton.tsx` (active runtime fallback).
- **`CLN-07`:** All historical `prisma/migrations/*` files.
- All 3 official account roles (`CUSTOMER`, `STAFF`, `ADMIN`) and Single-Vendor boundaries.
