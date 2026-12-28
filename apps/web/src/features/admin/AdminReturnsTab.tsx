import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ReturnRequestDto, UpdateReturnStatusInput } from '@nexora/shared';
import { AdminApiError, fetchAdminResource } from './adminApiError';

type ReturnStatus = ReturnRequestDto['status'];

const ALLOWED_TRANSITIONS: Record<ReturnStatus, ReturnStatus[]> = {
  PENDING: ['APPROVED', 'REJECTED'],
  APPROVED: ['PROCESSING', 'REJECTED'],
  PROCESSING: ['COMPLETED', 'REJECTED'],
  REJECTED: [],
  COMPLETED: [],
};

const STATUS_LABELS: Record<ReturnStatus, string> = {
  PENDING: 'Chờ duyệt',
  APPROVED: 'Đã duyệt',
  PROCESSING: 'Đang xử lý',
  COMPLETED: 'Hoàn tất',
  REJECTED: 'Đã từ chối',
};

const STATUS_BADGE_CLASSES: Record<ReturnStatus, string> = {
  PENDING: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  APPROVED: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300',
  PROCESSING: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300',
  COMPLETED: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  REJECTED: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
};

interface AdminReturnsListResponse {
  returns: ReturnRequestDto[];
  total: number;
  page: number;
  limit: number;
}

interface AdminReturnsTabProps {
  apiBase: string;
  authHeaders: () => Record<string, string>;
  isAdmin: boolean;
  onUnauthorized?: () => void;
}

export const AdminReturnsTab: React.FC<AdminReturnsTabProps> = ({
  apiBase,
  authHeaders,
  isAdmin,
  onUnauthorized,
}) => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<'ALL' | ReturnStatus>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);
  const [selectedReturnId, setSelectedReturnId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [notes, setNotes] = useState('');
  const [resellableMap, setResellableMap] = useState<Record<number, boolean>>({});
  const [actionFeedback, setActionFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const listQuery = useQuery<AdminReturnsListResponse, AdminApiError>({
    queryKey: ['admin-returns', statusFilter, page, debouncedSearch],
    retry: false,
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: '10',
      });
      if (statusFilter !== 'ALL') {
        params.set('status', statusFilter);
      }
      if (debouncedSearch) {
        params.set('search', debouncedSearch);
      }
      return fetchAdminResource<AdminReturnsListResponse>(
        `${apiBase}/admin/returns?${params.toString()}`,
        authHeaders(),
        (json) => {
          const data = (json?.data ?? json) as Partial<AdminReturnsListResponse> | undefined;
          return {
            returns: Array.isArray(data?.returns) ? data.returns : [],
            total: typeof data?.total === 'number' ? data.total : 0,
            page: typeof data?.page === 'number' ? data.page : page,
            limit: typeof data?.limit === 'number' ? data.limit : 10,
          };
        },
        onUnauthorized,
      );
    },
  });

  const detailQuery = useQuery<ReturnRequestDto, AdminApiError>({
    queryKey: ['admin-return-detail', selectedReturnId],
    enabled: selectedReturnId !== null,
    retry: false,
    queryFn: () =>
      fetchAdminResource<ReturnRequestDto>(
        `${apiBase}/admin/returns/${selectedReturnId}`,
        authHeaders(),
        (json) => (json?.data ?? json) as ReturnRequestDto,
        onUnauthorized,
      ),
  });

  const updateStatusMutation = useMutation<
    ReturnRequestDto,
    AdminApiError,
    { id: number; payload: UpdateReturnStatusInput }
  >({
    mutationFn: async ({ id, payload }) => {
      const res = await fetch(`${apiBase}/admin/returns/${id}/status`, {
        method: 'PATCH',
        headers: {
          ...authHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      let json: Record<string, unknown> | null;
      try {
        json = (await res.json()) as Record<string, unknown>;
      } catch {
        json = null;
      }
      if (!res.ok) {
        const errObj = json?.error as Record<string, unknown> | undefined;
        const msg =
          (typeof errObj?.message === 'string' && errObj.message) ||
          (typeof json?.message === 'string' && json.message) ||
          `Không thể cập nhật trạng thái (HTTP ${res.status}).`;
        throw new AdminApiError(res.status, msg);
      }
      return (json?.data ?? json) as ReturnRequestDto;
    },
    onSuccess: (updated) => {
      setActionFeedback({
        type: 'success',
        message: `Đã cập nhật yêu cầu ${updated.returnCode} sang trạng thái ${STATUS_LABELS[updated.status]}.`,
      });
      setRejectionReason('');
      setNotes('');
      void queryClient.invalidateQueries({ queryKey: ['admin-returns'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-return-detail', updated.id] });
    },
    onError: (err) => {
      setActionFeedback({
        type: 'error',
        message: err.message || 'Cập nhật trạng thái thất bại.',
      });
    },
  });

  const filteredReturns = listQuery.data?.returns ?? [];

  const totalPages = Math.max(1, Math.ceil((listQuery.data?.total ?? 0) / 10));
  const detail = detailQuery.data;
  const allowedNext = detail ? (ALLOWED_TRANSITIONS[detail.status] ?? []) : [];

  const handleTransition = (nextStatus: ReturnStatus) => {
    if (!detail || isAdmin) return;
    if (nextStatus === 'REJECTED' && !rejectionReason.trim()) {
      setActionFeedback({
        type: 'error',
        message: 'Vui lòng nhập lý do từ chối trước khi xác nhận.',
      });
      return;
    }
    setActionFeedback(null);
    const payload: UpdateReturnStatusInput = {
      status: nextStatus,
      ...(nextStatus === 'REJECTED' ? { rejectionReason: rejectionReason.trim() } : {}),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
      ...(nextStatus === 'COMPLETED' && detail.items
        ? {
            items: detail.items.map((it) => ({
              returnItemId: it.id,
              isResellable: resellableMap[it.id] ?? false,
            })),
          }
        : {}),
    };
    updateStatusMutation.mutate({ id: detail.id, payload });
  };

  return (
    <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-[#E5E7EB] dark:border-[#1E293B] admin-card-surface space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-extrabold text-lg text-[#1F2937] dark:text-[#F9FAFB] admin-text-title">
            Quản lý yêu cầu đổi / trả hàng
          </h3>
          <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
            Theo dõi, kiểm tra điều kiện và xử lý yêu cầu đổi trả theo quy trình chuẩn.
          </p>
        </div>
        {isAdmin && (
          <span className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-semibold border border-emerald-200 dark:border-emerald-800">
            Chế độ chỉ xem (STAFF thực hiện duyệt / từ chối)
          </span>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'PENDING', 'APPROVED', 'PROCESSING', 'COMPLETED', 'REJECTED'] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  statusFilter === st
                    ? 'bg-[#0A5BFF] text-white'
                    : 'bg-[#F3F4F6] dark:bg-[#1E293B] text-[#374151] dark:text-[#CBD5E1] hover:bg-gray-200 dark:hover:bg-slate-700'
                }`}
              >
                {st === 'ALL' ? 'Tất cả' : STATUS_LABELS[st]}
              </button>
            ),
          )}
        </div>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Tìm mã đổi trả, mã đơn, khách hàng..."
          className="w-full sm:w-64 px-3.5 py-2 rounded-xl border border-[#E5E7EB] dark:border-[#334155] bg-[#F9FAFB] dark:bg-[#0F172A] text-xs focus:outline-none focus:ring-2 focus:ring-[#0A5BFF]"
        />
      </div>

      {/* Error Banner */}
      {listQuery.isError && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950/50 p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-red-800 dark:text-red-200"
        >
          <div>
            <p className="font-bold">
              {listQuery.error?.message || 'Không thể tải danh sách yêu cầu đổi trả.'}
            </p>
            <p className="text-xs opacity-80 mt-0.5">
              Lỗi tải dữ liệu — không hiển thị danh sách rỗng giả.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void listQuery.refetch()}
            className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-colors"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E5E7EB] dark:border-[#1E293B] text-[#6B7280] dark:text-[#94A3B8]">
              <th className="py-3 px-3 font-bold">Mã đổi trả</th>
              <th className="py-3 px-3 font-bold">Mã đơn hàng</th>
              <th className="py-3 px-3 font-bold">Khách hàng</th>
              <th className="py-3 px-3 font-bold">Lý do</th>
              <th className="py-3 px-3 font-bold">Trạng thái</th>
              <th className="py-3 px-3 font-bold text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1E293B]">
            {listQuery.isLoading ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-[#6B7280] dark:text-[#94A3B8]">
                  Đang tải danh sách yêu cầu đổi trả...
                </td>
              </tr>
            ) : listQuery.isError ? null : filteredReturns.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-[#6B7280] dark:text-[#94A3B8]">
                  Chưa có yêu cầu đổi trả nào phù hợp.
                </td>
              </tr>
            ) : (
              filteredReturns.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-[#F9FAFB] dark:hover:bg-[#1E293B]/60 transition-colors"
                >
                  <td className="py-3 px-3 font-bold text-[#0A5BFF]">{item.returnCode}</td>
                  <td className="py-3 px-3 font-semibold">{item.orderCode || item.orderId}</td>
                  <td className="py-3 px-3">
                    <div className="font-semibold">
                      {item.customerName || `User #${item.userId}`}
                    </div>
                    {item.customerEmail && (
                      <div className="text-[11px] text-[#6B7280]">{item.customerEmail}</div>
                    )}
                  </td>
                  <td className="py-3 px-3 max-w-xs truncate">{item.reason}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${STATUS_BADGE_CLASSES[item.status]}`}
                    >
                      {STATUS_LABELS[item.status]}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedReturnId(item.id);
                        setActionFeedback(null);
                        setRejectionReason('');
                        setNotes('');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#F3F4F6] dark:bg-[#1E293B] hover:bg-[#0A5BFF] hover:text-white font-semibold transition-colors"
                    >
                      Xem chi tiết
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2 pt-2 text-xs">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#334155] disabled:opacity-40"
          >
            Trước
          </button>
          <span>
            Trang {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#334155] disabled:opacity-40"
          >
            Sau
          </button>
        </div>
      )}

      {/* Detail Modal */}
      {selectedReturnId !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-[#111827] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 border border-[#E5E7EB] dark:border-[#1E293B] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#1E293B] pb-3">
              <h4 className="font-extrabold text-base">
                Chi tiết yêu cầu đổi trả {detail ? `— ${detail.returnCode}` : ''}
              </h4>
              <button
                type="button"
                onClick={() => setSelectedReturnId(null)}
                className="px-2.5 py-1 rounded-lg text-xs font-bold hover:bg-gray-100 dark:hover:bg-slate-800"
              >
                Đóng
              </button>
            </div>

            {detailQuery.isLoading ? (
              <p className="text-xs text-[#6B7280] py-6 text-center">Đang tải chi tiết...</p>
            ) : detailQuery.isError ? (
              <div
                role="alert"
                className="rounded-xl border border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950/50 p-4 text-xs text-red-800 dark:text-red-200 flex items-center justify-between"
              >
                <span>{detailQuery.error?.message || 'Không thể tải chi tiết yêu cầu.'}</span>
                <button
                  type="button"
                  onClick={() => void detailQuery.refetch()}
                  className="px-3 py-1 rounded-lg bg-red-600 text-white font-semibold"
                >
                  Thử lại
                </button>
              </div>
            ) : detail ? (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F9FAFB] dark:bg-[#0F172A] p-4 rounded-xl">
                  <div>
                    <span className="text-[#6B7280]">Đơn hàng:</span>{' '}
                    <strong>{detail.orderCode || detail.orderId}</strong>
                  </div>
                  <div>
                    <span className="text-[#6B7280]">Trạng thái:</span>{' '}
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${STATUS_BADGE_CLASSES[detail.status]}`}
                    >
                      {STATUS_LABELS[detail.status]}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#6B7280]">Khách hàng:</span>{' '}
                    <strong>{detail.customerName || `User #${detail.userId}`}</strong>
                  </div>
                  <div>
                    <span className="text-[#6B7280]">Lý do:</span> <strong>{detail.reason}</strong>
                  </div>
                  {detail.rejectionReason && (
                    <div className="sm:col-span-2 text-rose-600 dark:text-rose-400">
                      <span>Lý do từ chối:</span> <strong>{detail.rejectionReason}</strong>
                    </div>
                  )}
                </div>

                {/* Items */}
                {detail.items && detail.items.length > 0 && (
                  <div className="space-y-2">
                    <p className="font-bold">Sản phẩm yêu cầu đổi/trả:</p>
                    <div className="divide-y divide-[#E5E7EB] dark:divide-[#1E293B] border border-[#E5E7EB] dark:border-[#1E293B] rounded-xl">
                      {detail.items.map((it) => (
                        <div key={it.id} className="p-3 flex items-center justify-between gap-3">
                          <div>
                            <div className="font-semibold">{it.productName}</div>
                            <div className="text-[11px] text-[#6B7280]">
                              SL: {it.quantity} — Phương án: {it.resolution}
                            </div>
                          </div>
                          {detail.status === 'PROCESSING' && !isAdmin && (
                            <label className="flex items-center gap-1.5 text-[11px] font-semibold">
                              <input
                                type="checkbox"
                                checked={resellableMap[it.id] ?? false}
                                onChange={(e) =>
                                  setResellableMap((prev) => ({
                                    ...prev,
                                    [it.id]: e.target.checked,
                                  }))
                                }
                              />
                              Có thể bán lại
                            </label>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Audit Logs */}
                {detail.auditLogs && detail.auditLogs.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="font-bold">Lịch sử xử lý:</p>
                    <ul className="space-y-1 text-[11px] text-[#6B7280] dark:text-[#94A3B8]">
                      {detail.auditLogs.map((log) => (
                        <li key={log.id}>
                          • {log.fromStatus ?? 'NEW'} → <strong>{log.toStatus}</strong>
                          {log.notes ? ` (${log.notes})` : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {actionFeedback && (
                  <div
                    role="alert"
                    className={`p-3 rounded-xl text-xs font-semibold ${
                      actionFeedback.type === 'success'
                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
                    }`}
                  >
                    {actionFeedback.message}
                  </div>
                )}

                {/* Admin Actions */}
                {!isAdmin && allowedNext.length > 0 && (
                  <div className="space-y-3 border-t border-[#E5E7EB] dark:border-[#1E293B] pt-4">
                    {allowedNext.includes('REJECTED') && (
                      <input
                        type="text"
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="Lý do từ chối (bắt buộc nếu từ chối)..."
                        className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] dark:border-[#334155] bg-[#F9FAFB] dark:bg-[#0F172A] text-xs"
                      />
                    )}
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ghi chú nội bộ (tuỳ chọn)..."
                      className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] dark:border-[#334155] bg-[#F9FAFB] dark:bg-[#0F172A] text-xs"
                    />
                    <div className="flex flex-wrap gap-2 justify-end">
                      {allowedNext.includes('APPROVED') && (
                        <button
                          type="button"
                          disabled={updateStatusMutation.isPending}
                          onClick={() => handleTransition('APPROVED')}
                          className="px-4 py-2 rounded-xl bg-[#0A5BFF] hover:bg-[#0046D5] text-white font-bold disabled:opacity-50"
                        >
                          Duyệt yêu cầu
                        </button>
                      )}
                      {allowedNext.includes('PROCESSING') && (
                        <button
                          type="button"
                          disabled={updateStatusMutation.isPending}
                          onClick={() => handleTransition('PROCESSING')}
                          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold disabled:opacity-50"
                        >
                          Bắt đầu xử lý
                        </button>
                      )}
                      {allowedNext.includes('COMPLETED') && (
                        <button
                          type="button"
                          disabled={updateStatusMutation.isPending}
                          onClick={() => handleTransition('COMPLETED')}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-50"
                        >
                          Hoàn tất đổi/trả
                        </button>
                      )}
                      {allowedNext.includes('REJECTED') && (
                        <button
                          type="button"
                          disabled={updateStatusMutation.isPending}
                          onClick={() => handleTransition('REJECTED')}
                          className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold disabled:opacity-50"
                        >
                          Từ chối
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};
