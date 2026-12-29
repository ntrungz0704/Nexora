import type { ProductDto } from '@nexora/shared';

export const PC_CATEGORY_SLUGS = new Set(['pc', 'pc-nexora', 'pc-gaming', 'pc-techpilot']);

/**
 * Authoritative classification helper for the "PC Gaming & Đồng Bộ" storefront section.
 * Relies strictly on verified category slugs rather than substring/name regex matching
 * so components (SSD PCIe, liquid cooling, RAM, GPU, CPU, motherboard, case, PSU)
 * and accessories containing the word "PC" (e.g. "Chuột PC Gaming") are never misclassified.
 */
export function isDesktopPcProduct(product: Pick<ProductDto, 'category'>): boolean {
  const slug = (product.category?.slug || '').trim().toLowerCase();
  if (!slug) return false;
  return PC_CATEGORY_SLUGS.has(slug);
}
