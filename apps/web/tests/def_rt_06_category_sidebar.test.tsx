// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CategorySidebar } from '../src/features/storefront/CategorySidebar';
import { StorefrontHome } from '../src/features/storefront/StorefrontHome';
import { storefrontService } from '../src/services/storefrontService';
import type { CategoryDto } from '@nexora/shared';

function makeCategory(overrides: Partial<CategoryDto>): CategoryDto {
  return {
    id: 1,
    name: 'Laptop',
    slug: 'laptop',
    icon: 'fa-solid fa-laptop',
    sortOrder: 1,
    isActive: true,
    ...overrides,
  } as CategoryDto;
}

describe('GATE 2 / WAVE 3 — DEF-RT-06: CategorySidebar Dynamic API Integration', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders API categories sorted by sortOrder, uses fallback icon, and navigates to /category/:slug', () => {
    const categories = [
      makeCategory({ id: 2, name: 'Danh mục mới', slug: 'danh-muc-moi', icon: '', sortOrder: 2 }),
      makeCategory({
        id: 1,
        name: 'Laptop',
        slug: 'laptop',
        icon: 'fa-solid fa-laptop',
        sortOrder: 1,
      }),
    ];

    const { container } = render(
      <MemoryRouter>
        <CategorySidebar categories={categories} />
      </MemoryRouter>,
    );

    const links = screen.getAllByRole('link');
    expect(links[0]).toHaveTextContent('Laptop');
    expect(links[0]).toHaveAttribute('href', '/category/laptop');
    expect(links[1]).toHaveTextContent('Danh mục mới');
    expect(links[1]).toHaveAttribute('href', '/category/danh-muc-moi');
    // Fallback icon applied when icon is empty
    expect(container.querySelector('.fa-folder')).toBeInTheDocument();
  });

  it('preserves Mega Menu when API category slug matches STATIC_MENU_TREE', () => {
    const categories = [makeCategory({ id: 1, name: 'Laptop', slug: 'laptop', sortOrder: 1 })];

    render(
      <MemoryRouter>
        <CategorySidebar categories={categories} />
      </MemoryRouter>,
    );

    const laptopLink = screen.getByRole('link', { name: /Laptop/i });
    fireEvent.mouseEnter(laptopLink.closest('.category-sidebar__row')!);
    expect(screen.getByText('Thương hiệu nổi bật')).toBeInTheDocument();
  });

  it('shows empty state without static fallback when API returns []', () => {
    render(
      <MemoryRouter>
        <CategorySidebar categories={[]} />
      </MemoryRouter>,
    );

    expect(screen.getByText('Chưa có danh mục sản phẩm nào.')).toBeInTheDocument();
    expect(screen.queryByText('PC Gaming')).not.toBeInTheDocument();
  });

  it('shows error alert with retry and no static fallback when isError is true', () => {
    const onRetry = vi.fn();
    render(
      <MemoryRouter>
        <CategorySidebar isError errorMessage="Lỗi tải danh mục" onRetry={onRetry} />
      </MemoryRouter>,
    );

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain('Lỗi tải danh mục');
    expect(screen.queryByText('Laptop')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders mobile drawer with close button and API categories when isStatic=false', () => {
    const onClose = vi.fn();
    const categories = [
      makeCategory({ id: 9, name: 'Phụ kiện mới', slug: 'phu-kien-moi', sortOrder: 1 }),
    ];

    render(
      <MemoryRouter>
        <CategorySidebar categories={categories} isStatic={false} onClose={onClose} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: /Phụ kiện mới/i })).toHaveAttribute(
      'href',
      '/category/phu-kien-moi',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Đóng danh mục' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('GATE 2 / WAVE 3 — DEF-RT-06: StorefrontHome Category Query Integration', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  function renderHome() {
    vi.spyOn(storefrontService, 'getProducts').mockResolvedValue({
      products: [],
      total: 0,
      page: 1,
      limit: 1000,
    } as never);
    vi.spyOn(storefrontService, 'getActiveFlashSale').mockResolvedValue(null as never);
    vi.spyOn(storefrontService, 'getBrands').mockResolvedValue([]);
    vi.spyOn(storefrontService, 'getPosts').mockResolvedValue([]);
    vi.spyOn(storefrontService, 'getPublicReviews').mockResolvedValue([]);

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    return render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <StorefrontHome />
        </MemoryRouter>
      </QueryClientProvider>,
    );
  }

  it('shows loading state while getCategories is pending and renders categories on success', async () => {
    let resolveCats!: (value: CategoryDto[]) => void;
    vi.spyOn(storefrontService, 'getCategories').mockImplementation(
      () =>
        new Promise<CategoryDto[]>((resolve) => {
          resolveCats = resolve;
        }),
    );

    renderHome();
    expect(await screen.findByText('Đang tải danh mục...')).toBeInTheDocument();

    resolveCats([makeCategory({ id: 10, name: 'Màn hình', slug: 'man-hinh', sortOrder: 1 })]);
    await waitFor(() => {
      const links = screen.getAllByRole('link', { name: /Màn hình/i });
      expect(links.some((l) => l.getAttribute('href') === '/category/man-hinh')).toBe(true);
    });
  });

  it('shows error alert on getCategories failure and recovers on retry', async () => {
    const getCatsSpy = vi
      .spyOn(storefrontService, 'getCategories')
      .mockRejectedValueOnce(new Error('Lỗi mạng danh mục'))
      .mockResolvedValueOnce([
        makeCategory({ id: 11, name: 'Bàn phím', slug: 'ban-phim', sortOrder: 1 }),
      ]);

    renderHome();
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('Lỗi mạng danh mục');
    expect(screen.queryByText('Chưa có danh mục sản phẩm nào.')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
    expect(getCatsSpy).toHaveBeenCalledTimes(2);
    expect(screen.getAllByRole('link', { name: /Bàn phím/i }).length).toBeGreaterThan(0);
  });

  it('shows empty state only when getCategories succeeds with []', async () => {
    vi.spyOn(storefrontService, 'getCategories').mockResolvedValue([]);

    renderHome();
    expect(await screen.findByText('Chưa có danh mục sản phẩm nào.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
