# 05 — RESPONSIVE `TD-03` ANALYSIS (`320px` CARD BADGE OVERLAP)

## Root Cause (`ProductCard.tsx` + `style.css`)

- In `apps/web/src/features/storefront/ProductCard.tsx`:
  - Discount badge (`.product-card__badge--promo`, lines `175-190`) is positioned at `top: 12px; left: 12px; z-index: 5;`.
  - Compare button (`.product-card__compare-btn`, lines `238-255`) is positioned via inline style at `top: 12px; right: 50px; width: 32px; height: 32px; z-index: 5;`.
- At viewport `320x700`, 2-column `.products-grid` yields card width `133.6px`. The compare button (`x=51.6..83.6`) overlaps the right side of the discount badge (`right=85`). From `375px`+ (`161.2px` card width), they do not overlap.

## Proposed Minimal Remediation (Awaiting Owner Approval)

- Move `.product-card__compare-btn` & `.product-card__wishlist-btn` inline layout rules into CSS classes (or add `@media (max-width: 374px)` rules with `top: 46px; right: 12px;` for `.product-card__compare-btn` and slightly tighter `28px` touch-friendly pills) so left badge and right buttons stack cleanly on `320px` without hiding any content or altering desktop (`1440px`).
