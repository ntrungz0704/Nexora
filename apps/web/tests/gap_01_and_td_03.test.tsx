// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppRoutes } from '../src/routes/AppRoutes';
import { ProductCard } from '../src/features/storefront/ProductCard';
import fs from 'node:fs';
import path from 'node:path';

function LocationTracker() {
  const loc = useLocation();
  return <div data-testid="location-path">{loc.pathname}</div>;
}

describe('WAVE 1 — GAP-01 & TD-03 Regression Suite', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('GAP-01: direct navigation to /catalog redirects to /search instead of NotFoundPage', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ success: true, data: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    window.scrollTo = vi.fn();

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/catalog']}>
          <LocationTracker />
          <AppRoutes />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByTestId('location-path')).toHaveTextContent('/search');
    expect(screen.queryByText(/Không tìm thấy trang/i)).not.toBeInTheDocument();
  });

  it('TD-03: ProductCard delegates top/right positioning to CSS classes and style.css stacks compare btn at 320px', () => {
    const queryClient = new QueryClient();
    const { container } = render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <ProductCard
            product={
              {
                id: 1,
                name: 'Laptop Test',
                slug: 'laptop-test',
                sku: 'LT-01',
                price: '20000000',
                salePrice: '15000000',
                stockQuantity: 5,
                status: 'ACTIVE',
                isFeatured: true,
                isHot: false,
                thumbnailUrl: '/assets/images/placeholder.png',
                specs: null,
              } as never
            }
          />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    const compareBtn = container.querySelector('.product-card__compare-btn') as HTMLElement;
    const wishlistBtn = container.querySelector('.product-card__wishlist-btn') as HTMLElement;
    expect(compareBtn).toBeInTheDocument();
    expect(wishlistBtn).toBeInTheDocument();
    expect(compareBtn.style.top).toBe('');
    expect(compareBtn.style.right).toBe('');

    const css = fs.readFileSync(path.resolve(__dirname, '../public/assets/css/style.css'), 'utf8');
    expect(css).toContain('@media (max-width: 374px)');
    expect(css).toContain('top: 48px;');
  });
});
