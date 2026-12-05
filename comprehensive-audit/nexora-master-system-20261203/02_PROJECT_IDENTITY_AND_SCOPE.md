# 02 — PROJECT IDENTITY AND SCOPE

- **Repository:** `ntrungz0704/Nexora` (`main` = `867da3bd648d07b5a3438165106e99a462183485`)
- **Business Identity:** Single-Vendor Hardware E-Commerce & Store Management System (strictly ONE store; no multi-vendor marketplace, no external sellers, no seller commissions/payouts).
- **Actors:**
  - `GUEST`: Anonymous visitor (not a DB role; owns `guest_session_id` cart).
  - `CUSTOMER`: Registered buyer (`UserRole.CUSTOMER`).
  - `STAFF`: Internal operations (`UserRole.STAFF`, shares `/admin` routes strictly bounded by RBAC).
  - `ADMIN`: Store administrator (`UserRole.ADMIN`).
- **Locked Tech Stack:** React 19 + TypeScript + Vite + Tailwind CSS + TanStack Query + React Hook Form + Zod (`apps/web`); Node.js + Express + TypeScript + Prisma ORM + MySQL 8.4 (`apps/api`); npm workspaces (`packages/shared`, `packages/config`); Vitest, Supertest, Playwright, GitHub Actions (`ci.yml`).
