# 04 — SYSTEM ARCHITECTURE

Nexora follows a **Modular Monolith** architecture inside an npm workspaces monorepo:

- **Apps:** `apps/web` (React 19 SPA), `apps/api` (Express REST API).
- **Packages:** `packages/shared` (Zod DTOs & validation schemas shared across FE/BE), `packages/config` (TS/ESLint/env helpers).
- **Persistence:** `prisma/schema.prisma` -> MySQL 8.4 LTS.

```mermaid
flowchart LR
  User["Browser (React 19 + Vite + TanStack Query)"] -->|"REST JSON (/api/v1/*)"| API["Express Modular Monolith (11 Routers)"]
  API -->|"Zod Schemas"| Shared["@nexora/shared"]
  API -->|"Prisma Client (ACID Transactions)"| MySQL[("MySQL 8.4 (27 Tables)")]
```

## Architecture Assessment

- **Strengths:** Clean Modular Monolith separation (`routes -> controller -> service -> prisma`), shared Zod contracts, zero circular dependencies, strict financial `DECIMAL` usage.
- **Technical Debt:** `AdminDashboardPage.tsx` exceeds `6,500` lines, producing a `1,234.70 kB` main JS chunk (>500 kB Vite warning) and heavy monolithic component coupling.
