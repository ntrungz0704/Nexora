# WP-DB-01 — Independent Prisma Migration Audit & Database Safety Review

- **Verdict:** **`CHANGES_REQUIRED`** _(Hold `origin/kim` pending isolated MySQL 8.4 dry-run, FK type verification, and Owner review — do NOT merge directly into `main`)_
- **Base (`origin/main`):** `d9b7b6e`
- **Audited Branch (`origin/kim`):** `547d627`
- **Merge Base:** `a2925e4a13efd7f78f5f77b64abfd4e5d86ce339`
- **Audit Branch:** `audit/wp-db-01-prisma-migration-review` (documentation-only; zero DB/schema/migration edits)

## 1. Migration Inventory (`origin/kim`)

|  #  | Migration Directory                                                   | Key SQL Operations                                                                                                                                                                       |     Risk     |                                         Verdict                                         |
| :-: | :-------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------: | :-------------------------------------------------------------------------------------: |
|  1  | `20261224153000_harden_schema_constraints_and_relations`              | Adds FKs on `ai_assistant_logs`, `product_ai_chat_histories`; drops & recreates FKs on `inventory_logs`, `return_requests` (`CASCADE` → `RESTRICT`); adds `orders.coupon_id` FK.         |   **HIGH**   |                   `FAIL` _(Needs orphan/type check on populated DB)_                    |
|  2  | `20261224154500_add_performance_indexes`                              | Additive index statements (no destructive `DROP`/`DELETE`).                                                                                                                              |   **LOW**    |                 `PASS WITH LIMITATIONS` _(Locking not runtime-tested)_                  |
|  3  | `20261224155500_drop_redundant_indexes`                               | `DROP INDEX idx_posts_slug_published` on `posts`; `DROP INDEX idx_coupons_code_active` on `coupons`.                                                                                     |  **MEDIUM**  |                                 `PASS WITH LIMITATIONS`                                 |
|  4  | `20261224160500_optimize_unsigned_ints_and_url_lengths`               | `MODIFY COLUMN` signed `INT` → `INTEGER UNSIGNED` on counters (`cart_items`, `order_items`, `flash_sale_items`, `coupons`, `posts`, `ai_assistant_logs`); URL lengths → `VARCHAR(1000)`. |   **HIGH**   |                     `FAIL` _(Table rebuild & negative-value risk)_                      |
|  5  | `20261224162000_add_payment_transactions_cost_states_and_scalability` | `ALTER TABLE orders`, `ALTER TABLE products`; `CREATE TABLE payment_transactions` (`id`/`order_id` `BIGINT UNSIGNED`), `CREATE TABLE product_cost_states` (`product_id` `INT UNSIGNED`). | **CRITICAL** | `FAIL` _(Must verify `orders.id` signed/size compatibility to prevent MySQL errno 150)_ |

## 2. Summary of Findings

- **CRITICAL (`1`):** `payment_transactions.order_id` is declared `BIGINT UNSIGNED` — on an existing DB where `orders.id` is `INT`, FK creation fails with MySQL errno `150`.
- **HIGH (`2`):** `CASCADE` → `RESTRICT` FK replacements & `INT` → `INTEGER UNSIGNED` conversions can fail on orphaned/negative rows and lock populated tables.
- **MEDIUM (`1`):** Dropping `idx_posts_slug_published` and `idx_coupons_code_active` removes composite indexes without query-plan benchmarks.
- **LOW (`1`):** Additive performance indexes (`20261224154500`).

## 3. Database Safety & Verification Evidence

- **Zero real/shared DB mutations performed.** No `prisma migrate deploy/dev/reset/db push` executed.
- **Runtime MySQL dry-run:** `NOT RUN` (read-only audit scope).
- **Mandatory before merging `origin/kim`:**
  1. Clone current MySQL 8.4 DB to an isolated staging database and run all 5 migrations end-to-end.
  2. Verify `orders.id` / `products.id` / `users.id` column types match every FK declaration in migrations 1 and 5.
  3. Rebase `origin/kim` onto latest `main` (`d9b7b6e`) in a separate PR and re-run full integration + security tests.
