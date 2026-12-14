# 01. ROOT CAUSE INVESTIGATION (WAVE 2)

- **Branch:** `fix/wave-2-responsive-overflow` (from `eddd426639aca35c4e70f466193cd998654420ee`)
- **Target URL:** `http://localhost:5173/`
- **Date:** `2026-12-04`

## 1. Reproduction Steps

1. Start `npm run dev` against `nexora-mysql-test` (`127.0.0.1:3307`).
2. Open `http://localhost:5173/` in Chromium at `768x1024` (clean reload).
3. Scroll horizontally via wheel/trackpad: document scrolls `329.82px` horizontally (`clientWidth = 753.41px`, effective `scrollWidth = 1083.23px`).

## 2. Exact Root Cause & Overflowing Elements

### A. Primary Root Cause of `329.82px` Document Overflow (`600px`–`1024px`)

- **File:** `apps/web/src/features/storefront/ProductCatalogSection.tsx` (lines `1173–1175`)
- **Code:**
  ```tsx
  <div
    className="review-strip"
    style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}
  >
  ```
- **Mechanism:** `gridTemplateColumns: 'repeat(4, 1fr)'` is hardcoded as an inline style, forcing 4 columns at all viewports. Because `.review-card` items have intrinsic content width (~`193–278px`), 4 columns + `3 × 16px` gaps exceed the container width (`673.42px` at `768px`, `1009.55px` at `1024px`), pushing `.review-card` #3 (`right: 874.00px`) and `.review-card` #4 (`right: 1082.89px`) past `clientWidth` (`753.41px`), producing the exact **`329.48px` / `329.82px`** horizontal overflow.

### B. Secondary Header Overflow (`1024x768` & `320x700`)

- At `1024x768` (`clientWidth = 1009.55px`): `.header-actions` (`right: 1069.27px`), `.header-action--account` (`right: 1019.28px`), and `#themeToggle` (`right: 1069.27px`) overflow the right edge of `.site-header__inner` (`+59.72px`).
- At `320x700` (`clientWidth = 305.17px`): `.header-actions` (`right: 335.94px`) and `#themeToggle` (`right: 335.94px`) clip off the right edge.

## 3. Affected Viewport Range (Baseline Before Fix)

- `320x700` – `480x850`: Clipped overflow (`0px` wheel delta due to `overflow-x: hidden`, but `.header-actions` at `320px`, `.tab-btn`, `.review-card` #2–#4 exceed `clientWidth`).
- `600x900` – `1024x768`: Unclipped document horizontal overflow (`73.68px` to `478.07px`), with `768x1024` at **`329.82px`**.
- `1280x800` & `1440x900`: `0px` overflow (**PASS**).

## 4. Screenshot Evidence

- `768x1024` overflow screenshot: `C:/Users/ntrun/.gemini/antigravity/brain/cd80c284-7ab5-4086-8cae-2786005105df/browser_sandbox/screenshots/step_32_shot_1_vp_768x1024_review_overflow_clear.png`

## 5. Minimal Remediation Plan

1. **`apps/web/src/features/storefront/ProductCatalogSection.tsx`:** Remove the hardcoded inline `style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}` on `.review-strip` and style `.review-strip` in CSS with responsive grid columns (`1fr` on mobile `< 640px`, `repeat(2, minmax(0, 1fr))` on `640px–1023px`, `repeat(4, minmax(0, 1fr))` on `>= 1024px`).
2. **`apps/web/src/index.css`:** Ensure `.site-header__inner` and `.header-actions` shrink/gap cleanly at `320px` and `1024px` without exceeding `100%` container width.
3. **Regression Risks:** Low — desktop (`>= 1280px`) keeps the exact 4-column `.review-strip` and header layout.
