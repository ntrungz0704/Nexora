# WP-CLEAN-03 — PC Product Classification Hardening & Regression Tests

- **Branch:** `test/wp-clean-03-pc-classification`
- **Base Commit:** `3bdd8fe` (`origin/chore/wp-clean-01-repository-cleanup` — dependent branch; requires WP-CLEAN-01 merged first)
- **Verdict:** **`PASS`**

## 1. Root Cause & Hardened Rule

- Previously, `ProductCatalogSection.tsx` used substring `.includes('pc')` and later a name regex fallback `/\bpc\b/i`, which could misclassify components (`SSD PCIe`, `Tản nhiệt nước`) or accessories containing standalone `"PC"` (e.g. `"Chuột PC Gaming"`).
- **Hardened Solution:** Extracted pure helper `isDesktopPcProduct()` in `apps/web/src/features/storefront/pcProductClassification.ts`, matching strictly against authoritative category slugs `['pc', 'pc-nexora', 'pc-gaming', 'pc-techpilot']` (trimmed & lowercased).
- Reused in both `activeTab === 'pc'` and `pcProducts` in `ProductCatalogSection.tsx` (zero duplication).

## 2. Unit Test Coverage (`apps/web/tests/wp_clean_03_pc_classification.test.ts`)

- Positive cases: `pc`, `pc-nexora`, `pc-gaming`, `pc-techpilot`, mixed-case with whitespace (`'  PC-NEXORA  '`).
- Negative cases: `o-cung`, `storage`, `tan-nhiet`, `cooling`, `ram`, `vga`, `cpu`, `mainboard`, `case`, `nguon`, `psu`, `chuot`, `mouse`, `ban-phim`, `keyboard`, `tai-nghe`, `headset`, `laptop`, `laptop-gaming`, `man-hinh`, `pc-linh-kien`, `linh-kien-pc`.
- Edge cases: `undefined`, `null`, `''`, `'   '`, `'unknown-slug'`.

## 3. Database & Scope Safety

- Zero Prisma schema, migration, seed, or database mutations.
- `origin/kim` untouched.
