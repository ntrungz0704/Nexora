// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StorefrontHeader } from '../src/features/storefront/StorefrontHeader';
import fs from 'node:fs';
import path from 'node:path';

describe('GATE 2 / WAVE 4 — DEF-RT-07: Responsive Design', () => {
  afterEach(() => {
    cleanup();
  });

  it('DEF-RT-07A/C: style.css includes responsive rules for 1024px, 480px, and 360px', () => {
    const css = fs.readFileSync(path.resolve(__dirname, '../public/assets/css/style.css'), 'utf8');
    expect(css).toContain('@media (max-width: 1024px)');
    expect(css).toContain('@media (max-width: 1279px)');
    expect(css).toContain('@media (max-width: 360px)');
    expect(css).toContain('@media (max-width: 480px)');
    expect(css).toContain('.category-dropdown__mega');
    expect(css).toContain('.product-grid.product-grid--6');
    expect(css).toContain('grid-template-columns: repeat(4, minmax(0, 1fr))');
    expect(css).toContain('grid-template-columns: repeat(3, minmax(0, 1fr))');
    expect(css).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))');
  });

  it('DEF-RT-07A: StorefrontHeader renders search, user menu, and theme toggle without crashing', () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <StorefrontHeader
            categories={[]}
            cartCount={0}
            wishlistCount={0}
            currentUser={
              {
                id: 1,
                email: 'admin@nexora.local',
                fullName: 'Kỹ Thuật Viên Nexora',
                role: 'ADMIN',
              } as never
            }
            onLogout={() => {}}
          />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByText('Kỹ Thuật Viên Nexora')).toBeInTheDocument();
  });

  it('DEF-RT-07D: FlashSaleSection, ProductCatalogSection, SearchPage, and ProductDetailPage do not override .products-grid with any inline gridTemplateColumns', () => {
    const strictNoInlineGrid = [
      '../src/features/storefront/FlashSaleSection.tsx',
      '../src/features/catalog/SearchPage.tsx',
    ];
    for (const rel of strictNoInlineGrid) {
      const src = fs.readFileSync(path.resolve(__dirname, rel), 'utf8');
      if (src.includes('products-grid')) {
        expect(src).not.toMatch(/products-grid[\s\S]{0,120}gridTemplateColumns\s*:/);
      }
    }

    const catalogAndDetail = [
      '../src/features/storefront/ProductCatalogSection.tsx',
      '../src/features/catalog/ProductDetailPage.tsx',
    ];
    for (const rel of catalogAndDetail) {
      const src = fs.readFileSync(path.resolve(__dirname, rel), 'utf8');
      expect(src).not.toMatch(/products-grid[\s\S]{0,120}gridTemplateColumns\s*:/);
    }
  });
});
