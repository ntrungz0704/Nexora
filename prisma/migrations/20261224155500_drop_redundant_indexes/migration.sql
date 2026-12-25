-- ============================================================================
-- Migration: Drop Redundant Indexes Covered by Existing UNIQUE Constraints
-- ============================================================================

-- 1. posts.slug already has UNIQUE INDEX posts_slug_key(slug)
DROP INDEX `idx_posts_slug_published` ON `posts`;

-- 2. coupons.code already has UNIQUE INDEX coupons_code_key(code)
DROP INDEX `idx_coupons_code_active` ON `coupons`;
