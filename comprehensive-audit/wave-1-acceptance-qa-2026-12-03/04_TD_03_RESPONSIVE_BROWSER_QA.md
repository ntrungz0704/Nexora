# 04 — TD-03 RESPONSIVE BROWSER QA

- **Automated Verification (`apps/web/tests/gap_01_and_td_03.test.tsx` & `def_rt_07_responsive.test.tsx`):** **PASS** — confirms `ProductCard` delegates `top`/`right` to CSS and `style.css` stacks `.product-card__compare-btn` at `top: 48px; right: 10px;` under `@media (max-width: 374px)`.
- **Live `localhost:5173` Browser Check:** `BLOCKED` for `ProductCard` overlap (`0` cards rendered due to `localhost:3000` HTTP `500` while `nexora-mysql` is restarting).
