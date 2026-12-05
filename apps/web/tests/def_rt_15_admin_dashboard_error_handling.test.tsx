// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AdminDashboardPage } from '../src/features/admin/AdminDashboardPage';
import { parseRetryAfterSeconds } from '../src/features/admin/adminApiError';
import { authService } from '../src/services/authService';

function makeJsonResponse(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

function renderDashboard() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <AdminDashboardPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const VALID_SUMMARY = {
  totalRevenue: 15500000,
  productsCount: 12,
  activeProductsCount: 10,
  totalUnitsInStock: 85,
  totalUnitsSold: 14,
  lowStockCount: 2,
  outOfStockCount: 1,
  pendingOrdersCount: 1,
  ordersCount: 5,
  revenueLast7Days: [],
  orderStatusBreakdown: {},
  recentOrders: [],
  lowStockProducts: [],
};

describe('GATE 2 / WAVE 1 — DEF-RT-15: AdminDashboard API Error Handling', () => {
  beforeEach(() => {
    vi.spyOn(authService, 'getCurrentUser').mockReturnValue({
      id: 1,
      email: 'admin@nexora.local',
      fullName: 'Admin',
      role: 'ADMIN',
    } as ReturnType<typeof authService.getCurrentUser>);
    vi.spyOn(authService, 'getToken').mockReturnValue('mock-admin-jwt');
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('AC-01: displays loading indicator (...) while summary is pending without showing 0đ', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(() => {}));
    renderDashboard();

    expect((await screen.findAllByText('...')).length).toBeGreaterThan(0);
    expect(screen.queryByText('0đ')).not.toBeInTheDocument();
  });

  it('AC-02: displays exact metrics when API succeeds with valid data', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/admin/dashboard/summary')) {
        return makeJsonResponse(200, { success: true, data: VALID_SUMMARY });
      }
      if (url.includes('/admin/orders')) {
        return makeJsonResponse(200, { success: true, data: { orders: [] } });
      }
      if (url.includes('/admin/products')) {
        return makeJsonResponse(200, { success: true, data: { products: [] } });
      }
      return makeJsonResponse(200, { success: true, data: [] });
    });

    renderDashboard();
    expect(await screen.findByText('15.500.000đ')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('AC-03: displays 0đ legitimately when API succeeds with zero revenue', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/admin/dashboard/summary')) {
        return makeJsonResponse(200, {
          success: true,
          data: { ...VALID_SUMMARY, totalRevenue: 0, productsCount: 0, activeProductsCount: 0 },
        });
      }
      return makeJsonResponse(200, { success: true, data: [] });
    });

    renderDashboard();
    expect(await screen.findByText('0đ')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('AC-04: handles HTTP 429 with Retry-After message, no 0đ fallback, and no infinite retry loop', async () => {
    let summaryCalls = 0;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/admin/dashboard/summary')) {
        summaryCalls++;
        return makeJsonResponse(
          429,
          { success: false, error: { code: 'RATE_LIMITED', message: '' } },
          { 'Retry-After': '45' },
        );
      }
      return makeJsonResponse(200, { success: true, data: [] });
    });

    renderDashboard();
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('429');
    expect(alert.textContent).toContain('45');
    expect(screen.getAllByText('--').length).toBeGreaterThan(0);
    expect(screen.queryByText('0đ')).not.toBeInTheDocument();
    expect(summaryCalls).toBe(1);
  });

  it('AC-05a: handles HTTP 500/503 with clear error alert and -- instead of 0đ', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/admin/dashboard/summary')) {
        return makeJsonResponse(503, {
          success: false,
          error: { code: 'SERVICE_UNAVAILABLE', message: 'Hệ thống tạm thời gián đoạn.' },
        });
      }
      return makeJsonResponse(200, { success: true, data: [] });
    });

    renderDashboard();
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('Hệ thống tạm thời gián đoạn.');
    expect(screen.getAllByText('--').length).toBeGreaterThan(0);
    expect(screen.queryByText('0đ')).not.toBeInTheDocument();
  });

  it('AC-05b: handles network error without showing 0đ', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));

    renderDashboard();
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('Không thể kết nối máy chủ quản trị');
    expect(screen.getAllByText('--').length).toBeGreaterThan(0);
    expect(screen.queryByText('0đ')).not.toBeInTheDocument();
  });

  it('AC-06: preserves valid summary data during partial failure when orders API returns 500', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/admin/dashboard/summary')) {
        return makeJsonResponse(200, { success: true, data: VALID_SUMMARY });
      }
      if (url.includes('/admin/orders')) {
        return makeJsonResponse(500, {
          success: false,
          error: { code: 'INTERNAL_ERROR', message: 'Lỗi tải danh sách đơn hàng.' },
        });
      }
      return makeJsonResponse(200, { success: true, data: [] });
    });

    renderDashboard();
    expect(await screen.findByText('15.500.000đ')).toBeInTheDocument();
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('Lỗi tải danh sách đơn hàng.');
  });

  it('AC-05c: manual retry recovers dashboard state after initial failure', async () => {
    let attempt = 0;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/admin/dashboard/summary')) {
        attempt++;
        if (attempt === 1) {
          return makeJsonResponse(500, {
            success: false,
            error: { code: 'INTERNAL_ERROR', message: 'Lỗi tạm thời.' },
          });
        }
        return makeJsonResponse(200, { success: true, data: VALID_SUMMARY });
      }
      return makeJsonResponse(200, { success: true, data: [] });
    });

    renderDashboard();
    await screen.findByRole('alert');
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));

    await waitFor(() => {
      expect(screen.getByText('15.500.000đ')).toBeInTheDocument();
    });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('B2: parseRetryAfterSeconds handles numeric, HTTP-date, past, negative, empty, and invalid values', () => {
    expect(parseRetryAfterSeconds('45')).toBe(45);
    expect(parseRetryAfterSeconds('0')).toBe(0);
    expect(parseRetryAfterSeconds(null)).toBeUndefined();
    expect(parseRetryAfterSeconds('')).toBeUndefined();
    expect(parseRetryAfterSeconds('-10')).toBeUndefined();
    expect(parseRetryAfterSeconds('not-a-date')).toBeUndefined();

    const futureDate = new Date(Date.now() + 30_000).toUTCString();
    const parsedFuture = parseRetryAfterSeconds(futureDate);
    expect(parsedFuture).toBeGreaterThanOrEqual(28);
    expect(parsedFuture).toBeLessThanOrEqual(31);

    const pastDate = new Date(Date.now() - 30_000).toUTCString();
    expect(parseRetryAfterSeconds(pastDate)).toBe(0);
  });

  it('B1: handles invalid JSON response body on HTTP 200 without falling back to 0đ', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      if (String(input).includes('/admin/dashboard/summary')) {
        return new Response('<html>502 Bad Gateway</html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
        });
      }
      return makeJsonResponse(200, { success: true, data: [] });
    });

    renderDashboard();
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('JSON');
    expect(screen.getAllByText('--').length).toBeGreaterThan(0);
    expect(screen.queryByText('0đ')).not.toBeInTheDocument();
  });

  it('B6a: calls authService.logout() on HTTP 401', async () => {
    const logoutSpy = vi.spyOn(authService, 'logout').mockImplementation(() => {});

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      if (String(input).includes('/admin/dashboard/summary')) {
        return makeJsonResponse(401, { success: false, error: { code: 'UNAUTHORIZED' } });
      }
      return makeJsonResponse(200, { success: true, data: [] });
    });

    renderDashboard();
    await waitFor(() => {
      expect(logoutSpy).toHaveBeenCalled();
    });
  });

  it('B6b: does NOT call authService.logout() on HTTP 403', async () => {
    const logoutSpy = vi.spyOn(authService, 'logout').mockImplementation(() => {});

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      if (String(input).includes('/admin/dashboard/summary')) {
        return makeJsonResponse(403, { success: false, error: { code: 'FORBIDDEN' } });
      }
      return makeJsonResponse(200, { success: true, data: [] });
    });

    renderDashboard();
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('403');
    expect(logoutSpy).not.toHaveBeenCalled();
  });

  it('B4: retries only failed categoriesQuery when summary succeeded', async () => {
    let summaryCalls = 0;
    let categoriesCalls = 0;

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/admin/dashboard/summary')) {
        summaryCalls++;
        return makeJsonResponse(200, { success: true, data: VALID_SUMMARY });
      }
      if (url.includes('/categories')) {
        categoriesCalls++;
        if (categoriesCalls === 1) {
          return makeJsonResponse(500, { success: false, error: { code: 'INTERNAL_ERROR' } });
        }
        return makeJsonResponse(200, { success: true, data: [] });
      }
      return makeJsonResponse(200, { success: true, data: [] });
    });

    renderDashboard();
    await screen.findByRole('alert');
    expect(screen.getByText('15.500.000đ')).toBeInTheDocument();
    expect(summaryCalls).toBe(1);
    expect(categoriesCalls).toBe(1);

    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
    expect(categoriesCalls).toBe(2);
    expect(summaryCalls).toBe(1);
  });

  it('Remediation B: shows -- on summary-only KPIs and exact productsCount (2) / activeProductsCount (1) when products succeeds', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/admin/dashboard/summary')) {
        return makeJsonResponse(500, { success: false, error: { code: 'INTERNAL_ERROR' } });
      }
      if (url.includes('/products')) {
        return makeJsonResponse(200, {
          success: true,
          data: {
            products: [
              { id: 1, name: 'P1', status: 'ACTIVE', price: 100, stockQuantity: 5 },
              { id: 2, name: 'P2', status: 'INACTIVE', price: 200, stockQuantity: 0 },
            ],
          },
        });
      }
      return makeJsonResponse(200, { success: true, data: [] });
    });

    renderDashboard();
    await screen.findByRole('alert');
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText(/1\s*mẫu/i)).toBeInTheDocument();
    // Card 1, 3, 4, 5 show '--' (totalRevenue, totalUnitsInStock, totalUnitsSold, lowStockCount, outOfStockCount)
    expect(screen.getAllByText('--').length).toBeGreaterThanOrEqual(5);
    expect(screen.queryByText('0đ')).not.toBeInTheDocument();
  });

  it.each([
    { tab: 'Thương hiệu', endpoint: '/brands' },
    { tab: 'Mã giảm giá', endpoint: '/coupons' },
    { tab: 'Flash Sale', endpoint: '/flash-sales' },
    { tab: 'Banner', endpoint: '/banners' },
    { tab: 'Bài viết', endpoint: '/posts' },
    { tab: 'Khách hàng', endpoint: '/users' },
    { tab: 'Đánh giá', endpoint: '/reviews' },
  ])(
    'Remediation A: $tab ($endpoint) shows error alert on 500 and recovers on targeted retry',
    async ({ tab, endpoint }) => {
      let targetCalls = 0;
      let summaryCalls = 0;

      vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
        const url = String(input);
        if (url.includes('/admin/dashboard/summary')) {
          summaryCalls++;
          return makeJsonResponse(200, { success: true, data: VALID_SUMMARY });
        }
        if (url.includes(endpoint)) {
          targetCalls++;
          if (targetCalls === 1) {
            return makeJsonResponse(500, {
              success: false,
              error: { code: 'INTERNAL_ERROR', message: `Lỗi ${endpoint}` },
            });
          }
          return makeJsonResponse(200, { success: true, data: [] });
        }
        return makeJsonResponse(200, { success: true, data: [] });
      });

      renderDashboard();
      await screen.findByText('15.500.000đ');
      fireEvent.click(screen.getByRole('button', { name: new RegExp(tab, 'i') }));

      const alert = await screen.findByRole('alert');
      expect(alert.textContent).toContain(endpoint);
      expect(targetCalls).toBe(1);

      fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
      await waitFor(() => {
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      });
      expect(targetCalls).toBe(2);
      expect(summaryCalls).toBe(1);
    },
  );

  it('Remediation A2: Sản phẩm tab shows brandsQuery error banner on 500 and retries ONLY /brands', async () => {
    let brandsCalls = 0;
    let productsCalls = 0;
    let summaryCalls = 0;

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/admin/dashboard/summary')) {
        summaryCalls++;
        return makeJsonResponse(200, { success: true, data: VALID_SUMMARY });
      }
      if (url.includes('/products')) {
        productsCalls++;
        return makeJsonResponse(200, { success: true, data: { products: [] } });
      }
      if (url.includes('/brands')) {
        brandsCalls++;
        if (brandsCalls === 1) {
          return makeJsonResponse(500, {
            success: false,
            error: { code: 'INTERNAL_ERROR', message: 'Lỗi /brands' },
          });
        }
        return makeJsonResponse(200, { success: true, data: [] });
      }
      return makeJsonResponse(200, { success: true, data: [] });
    });

    renderDashboard();
    await screen.findByText('15.500.000đ');
    fireEvent.click(screen.getByRole('button', { name: /Sản phẩm/i }));

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('/brands');
    expect(brandsCalls).toBe(1);
    const productsBeforeRetry = productsCalls;

    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
    expect(brandsCalls).toBe(2);
    expect(productsCalls).toBe(productsBeforeRetry);
    expect(summaryCalls).toBe(1);
  });

  it('Empty vs Error (Reviews): HTTP 500 shows error alert without empty-state message, and HTTP 200 [] shows empty-state without error alert', async () => {
    let shouldFail = true;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/admin/dashboard/summary')) {
        return makeJsonResponse(200, { success: true, data: VALID_SUMMARY });
      }
      if (url.includes('/reviews')) {
        if (shouldFail) {
          return makeJsonResponse(500, {
            success: false,
            error: { code: 'INTERNAL_ERROR', message: 'Lỗi /reviews' },
          });
        }
        return makeJsonResponse(200, { success: true, data: [] });
      }
      return makeJsonResponse(200, { success: true, data: [] });
    });

    renderDashboard();
    await screen.findByText('15.500.000đ');
    fireEvent.click(screen.getByRole('button', { name: /Đánh giá/i }));

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('/reviews');
    expect(screen.queryByText('Chưa có đánh giá nào phù hợp.')).not.toBeInTheDocument();

    shouldFail = false;
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Chưa có đánh giá nào phù hợp.')).toBeInTheDocument();
  });
});
