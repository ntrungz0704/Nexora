export class AdminApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code?: string,
    public readonly retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = 'AdminApiError';
  }
}

export function parseRetryAfterSeconds(headerValue: string | null): number | undefined {
  if (!headerValue) return undefined;
  const trimmed = headerValue.trim();
  if (/^-\d+$/.test(trimmed)) return undefined;
  if (/^\d+$/.test(trimmed)) {
    const secs = Number(trimmed);
    return Number.isFinite(secs) && secs >= 0 ? secs : undefined;
  }
  const targetMs = Date.parse(trimmed);
  if (!Number.isNaN(targetMs)) {
    const diffSecs = Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));
    return diffSecs;
  }
  return undefined;
}

export async function fetchAdminResource<T>(
  url: string,
  headers: Record<string, string>,
  extractData: (json: Record<string, unknown>) => T,
  onUnauthorized?: () => void,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { headers });
  } catch {
    throw new AdminApiError(
      0,
      'Không thể kết nối máy chủ quản trị. Vui lòng kiểm tra mạng và thử lại.',
      'NETWORK_ERROR',
    );
  }

  if (res.status === 401) {
    onUnauthorized?.();
    throw new AdminApiError(
      401,
      'Phiên đăng nhập quản trị đã hết hạn. Vui lòng đăng nhập lại.',
      'UNAUTHORIZED',
    );
  }

  if (res.status === 403) {
    throw new AdminApiError(
      403,
      'Bạn không có quyền truy cập tài nguyên quản trị này (HTTP 403).',
      'FORBIDDEN',
    );
  }

  let json: Record<string, unknown> | null;
  try {
    json = (await res.json()) as Record<string, unknown>;
  } catch {
    json = null;
  }

  if (!res.ok) {
    const retryAfterSeconds =
      res.status === 429 ? parseRetryAfterSeconds(res.headers.get('Retry-After')) : undefined;
    const errObj = (json?.error as Record<string, unknown> | undefined) ?? undefined;
    const code = typeof errObj?.code === 'string' ? errObj.code : `HTTP_${res.status}`;
    const apiMsg =
      (typeof errObj?.message === 'string' && errObj.message) ||
      (typeof json?.message === 'string' && json.message) ||
      '';

    if (res.status === 429) {
      const waitNote =
        retryAfterSeconds !== undefined ? ` Vui lòng thử lại sau ${retryAfterSeconds} giây.` : '';
      throw new AdminApiError(
        429,
        apiMsg || `Hệ thống đang giới hạn tần suất truy cập (HTTP 429).${waitNote}`,
        code,
        retryAfterSeconds,
      );
    }

    throw new AdminApiError(
      res.status,
      apiMsg || `Lỗi máy chủ quản trị (HTTP ${res.status}). Không thể tải dữ liệu.`,
      code,
    );
  }

  if (json === null) {
    throw new AdminApiError(
      res.status,
      'Phản hồi từ máy chủ không hợp lệ (dữ liệu không đúng định dạng JSON).',
      'INVALID_RESPONSE',
    );
  }

  return extractData(json);
}
