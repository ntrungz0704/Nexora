// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor, fireEvent, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { AdminReturnsTab } from '../src/features/admin/AdminReturnsTab';
import { AdminDashboardPage } from '../src/features/admin/AdminDashboardPage';
import { authService } from '../src/services/authService';

function makeJsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function renderReturnsTab(isAdmin = true) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <AdminReturnsTab
        apiBase="http://localhost:4000/api/v1"
        authHeaders={() => ({ Authorization: 'Bearer mock-jwt' })}
        isAdmin={isAdmin}
      />
    </QueryClientProvider>,
  );
}

const SAMPLE_RETURN = {
  id: 1,
  returnCode: 'RET-001',
  orderId: '100',
  orderCode: 'ORD-001',
  userId: 5,
  customerName: 'Nguyen Van A',
  customerEmail: 'a@nexora.local',
  reason: 'Sản phẩm lỗi màn hình',
  status: 'PENDING' as const,
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
  items: [
    {
      id: 10,
      returnRequestId: 1,
      orderItemId: 20,
      productId: 30,
      productName: 'Monitor 27 inch',
      quantity: 1,
      condition: 'DEFECTIVE',
      isResellable: false,
    },
  ],
  auditLogs: [
    {
      id: 1,
      returnRequestId: 1,
      actorId: 5,
      fromStatus: null,
      toStatus: 'PENDING' as const,
      note: 'Khách gửi yêu cầu',
      createdAt: '2026-12-01T10:00:00.000Z',
    },
  ],
};

describe('GATE 2 / WAVE 2 — DEF-RT-05: AdminReturnsTab', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('displays return requests list on HTTP 200', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      makeJsonResponse(200, {
        success: true,
        data: { returns: [SAMPLE_RETURN], total: 1, page: 1, limit: 10 },
      }),
    );

    renderReturnsTab(true);
    expect(await screen.findByText('RET-001')).toBeInTheDocument();
    expect(screen.getByText('ORD-001')).toBeInTheDocument();
    expect(screen.getByText('Nguyen Van A')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows error alert without empty-state on HTTP 500 and recovers on retry', async () => {
    let calls = 0;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      calls++;
      if (calls === 1) {
        return makeJsonResponse(500, {
          success: false,
          error: { code: 'INTERNAL_ERROR', message: 'Lỗi tải đổi trả' },
        });
      }
      return makeJsonResponse(200, {
        success: true,
        data: { returns: [], total: 0, page: 1, limit: 10 },
      });
    });

    renderReturnsTab(true);
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('Lỗi tải đổi trả');
    expect(screen.queryByText('Chưa có yêu cầu đổi trả nào phù hợp.')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Chưa có yêu cầu đổi trả nào phù hợp.')).toBeInTheDocument();
  });

  it('enforces state machine transitions, rejectionReason validation, and approves PENDING return', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/admin/returns/1/status') && init?.method === 'PATCH') {
        return makeJsonResponse(200, {
          success: true,
          data: { ...SAMPLE_RETURN, status: 'APPROVED' },
        });
      }
      if (url.includes('/admin/returns/1')) {
        return makeJsonResponse(200, { success: true, data: SAMPLE_RETURN });
      }
      return makeJsonResponse(200, {
        success: true,
        data: { returns: [SAMPLE_RETURN], total: 1, page: 1, limit: 10 },
      });
    });

    renderReturnsTab(true);
    await screen.findByText('RET-001');
    fireEvent.click(screen.getByRole('button', { name: 'Xem chi tiết' }));

    await screen.findByText('Monitor 27 inch');
    expect(screen.getByRole('button', { name: 'Duyệt yêu cầu' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Từ chối' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Hoàn tất đổi/trả' })).not.toBeInTheDocument();

    // Reject without reason -> client validation error, no PATCH
    fireEvent.click(screen.getByRole('button', { name: 'Từ chối' }));
    const errAlert = await screen.findByRole('alert');
    expect(errAlert.textContent).toContain('lý do từ chối');

    // Approve -> calls PATCH
    fireEvent.click(screen.getByRole('button', { name: 'Duyệt yêu cầu' }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        'http://localhost:4000/api/v1/admin/returns/1/status',
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify({ status: 'APPROVED' }),
        }),
      );
    });
  });

  it('hides mutation actions for non-ADMIN (read-only mode)', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/admin/returns/1')) {
        return makeJsonResponse(200, { success: true, data: SAMPLE_RETURN });
      }
      return makeJsonResponse(200, {
        success: true,
        data: { returns: [SAMPLE_RETURN], total: 1, page: 1, limit: 10 },
      });
    });

    renderReturnsTab(false);
    expect(await screen.findByText(/Chế độ chỉ xem/i)).toBeInTheDocument();
    await screen.findByText('RET-001');
    fireEvent.click(screen.getByRole('button', { name: 'Xem chi tiết' }));
    await screen.findByText('Monitor 27 inch');
    expect(screen.queryByRole('button', { name: 'Duyệt yêu cầu' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Từ chối' })).not.toBeInTheDocument();
  });

  it('P2: sends debounced server-side search param, resets page to 1, and reloads on clear', async () => {
    const requestedUrls: string[] = [];
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      requestedUrls.push(String(input));
      return makeJsonResponse(200, {
        success: true,
        data: { returns: [SAMPLE_RETURN], total: 1, page: 1, limit: 10 },
      });
    });

    renderReturnsTab(true);
    await screen.findByText('RET-001');

    const searchInput = screen.getByPlaceholderText('Tìm mã đổi trả, mã đơn, khách hàng...');
    fireEvent.change(searchInput, { target: { value: 'RET-002' } });

    await waitFor(() => {
      expect(requestedUrls.some((u) => u.includes('search=RET-002') && u.includes('page=1'))).toBe(
        true,
      );
    });

    fireEvent.change(searchInput, { target: { value: '' } });
    await waitFor(() => {
      const lastUrl = requestedUrls[requestedUrls.length - 1];
      expect(lastUrl).toContain('/admin/returns?');
      expect(lastUrl).not.toContain('search=');
    });
  });

  it('P1: renders AdminReturnsTab when clicking sidebar Đổi trả and on direct /admin/returns refresh', async () => {
    vi.spyOn(authService, 'getCurrentUser').mockReturnValue({
      id: 1,
      email: 'admin@nexora.local',
      fullName: 'Admin',
      role: 'ADMIN',
    } as ReturnType<typeof authService.getCurrentUser>);
    vi.spyOn(authService, 'getToken').mockReturnValue('mock-admin-jwt');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      makeJsonResponse(200, {
        success: true,
        data: { returns: [SAMPLE_RETURN], total: 1, page: 1, limit: 10 },
      }),
    );

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const { unmount } = render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/admin/dashboard']}>
          <AdminDashboardPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Đổi trả/i }));
    expect(await screen.findByText('Quản lý yêu cầu đổi / trả hàng')).toBeInTheDocument();
    unmount();

    // Direct refresh on /admin/returns
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/admin/returns']}>
          <AdminDashboardPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(await screen.findByText('Quản lý yêu cầu đổi / trả hàng')).toBeInTheDocument();
  });
});
