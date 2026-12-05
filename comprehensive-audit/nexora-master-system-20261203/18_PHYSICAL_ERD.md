# 18 — PHYSICAL ERD

- **Physical MySQL Database (`nexora`):** `27` physical tables = `26` Prisma models + `_prisma_migrations`.
- **Migrations Applied (`8/8` matching `prisma/migrations/`):**
  1. `20261118162807_init_foundation`
  2. `20261118175000_rename_user_role_seller_to_staff`
  3. `20261119044649_init_storefront_and_catalog`
  4. `20261119070000_add_orders_coupons_inventory_ai_models`
  5. `20261122110000_add_reviews_moderation_and_unique`
  6. `20261122120000_fix_review_verified_purchase_default`
  7. `20261122140000_add_returns_workflow_and_order_delivered_at`
  8. `20261122160000_sanitize_unverified_delivered_at`
- **Prisma-to-MySQL Consistency:** 100% aligned (`0` unapplied migrations, `0` drift on tables/columns/decimals).
