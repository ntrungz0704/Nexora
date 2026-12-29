import { describe, expect, it } from 'vitest';
import { isDesktopPcProduct } from '../src/features/storefront/pcProductClassification';

function makeProduct(slug: string | null | undefined) {
  return {
    category:
      slug === undefined
        ? undefined
        : slug === null
          ? null
          : { id: 1, name: slug, slug },
  } as Parameters<typeof isDesktopPcProduct>[0];
}

describe('WP-CLEAN-03: isDesktopPcProduct classification', () => {
  it('includes valid PC category slugs (positive cases)', () => {
    expect(isDesktopPcProduct(makeProduct('pc'))).toBe(true);
    expect(isDesktopPcProduct(makeProduct('pc-nexora'))).toBe(true);
    expect(isDesktopPcProduct(makeProduct('pc-gaming'))).toBe(true);
    expect(isDesktopPcProduct(makeProduct('pc-techpilot'))).toBe(true);
    expect(isDesktopPcProduct(makeProduct('  PC-NEXORA  '))).toBe(true);
  });

  it('excludes non-PC components and accessories (negative cases)', () => {
    const excludedSlugs = [
      'o-cung',
      'storage',
      'tan-nhiet',
      'cooling',
      'ram',
      'vga',
      'cpu',
      'mainboard',
      'case',
      'nguon',
      'psu',
      'chuot',
      'mouse',
      'ban-phim',
      'keyboard',
      'tai-nghe',
      'headset',
      'laptop',
      'laptop-gaming',
      'man-hinh',
      'pc-linh-kien',
      'linh-kien-pc',
    ];
    for (const slug of excludedSlugs) {
      expect(isDesktopPcProduct(makeProduct(slug))).toBe(false);
    }
  });

  it('handles missing, empty, null, or unknown category metadata (edge cases)', () => {
    expect(isDesktopPcProduct(makeProduct(undefined))).toBe(false);
    expect(isDesktopPcProduct(makeProduct(null))).toBe(false);
    expect(isDesktopPcProduct(makeProduct(''))).toBe(false);
    expect(isDesktopPcProduct(makeProduct('   '))).toBe(false);
    expect(isDesktopPcProduct(makeProduct('unknown-slug'))).toBe(false);
  });
});
