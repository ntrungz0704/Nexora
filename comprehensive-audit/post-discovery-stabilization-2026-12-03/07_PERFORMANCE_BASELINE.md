# 07 — PERFORMANCE BASELINE (`main: 867da3bd`)

Measured from `npm run build -w @nexora/web` (`tsc -b tsconfig.json && vite build`):

- **Total Modules:** `293`
- **Build Time:** `428ms`
- **Assets Emitted (Single Eager Bundle — No Route Lazy Splitting):**
  - `dist/index.html`: `1.79 kB` (`0.76 kB` gzip)
  - `dist/assets/index-*.css`: `88.86 kB` (`14.50 kB` gzip)
  - `dist/assets/index-*.js`: `1,234.70 kB` (`309.30 kB` gzip) — triggers Vite `> 500 kB` chunk warning.
- **Largest Contributors:** `AdminDashboardPage.tsx` (`~6,585` LOC, eagerly imported in `AppRoutes.tsx` even for Storefront Guests!), chart/icon libraries, and catalog pages in a single main chunk.
- **Optimization Target:** Wrap `/admin*`, `/build-pc`, `/ai-assistant`, `/profile*` in `React.lazy()` + `Suspense` so Guest initial JS drops sharply (distinguishing initial storefront chunk vs lazy admin chunk).
