import crypto from 'node:crypto';
import { AppError } from '../../common/errors.js';

export type ChatStatus = 'OPEN' | 'ASSIGNED' | 'PENDING' | 'RESOLVED' | 'CLOSED';
export type ChatSender = 'CUSTOMER' | 'GUEST' | 'STAFF' | 'SYSTEM';

export interface ChatActor {
  role: 'CUSTOMER' | 'GUEST' | 'STAFF' | 'ADMIN';
  userId?: number;
  guestSessionHash?: string;
}

export const CHAT_MESSAGE_MAX_LENGTH = Number(process.env.CHAT_MESSAGE_MAX_LENGTH || 2000);

export function hashGuestSessionToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken.trim()).digest('hex');
}

export function generateConversationCode(): string {
  return `LC-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
}

export function sanitizePlainTextMessage(raw: unknown): string {
  if (typeof raw !== 'string') {
    throw new AppError(400, 'INVALID_MESSAGE', 'Nội dung tin nhắn phải là chuỗi văn bản.');
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new AppError(400, 'EMPTY_MESSAGE', 'Nội dung tin nhắn không được để trống.');
  }
  if (trimmed.length > CHAT_MESSAGE_MAX_LENGTH) {
    throw new AppError(
      400,
      'MESSAGE_TOO_LONG',
      `Nội dung tin nhắn vượt quá giới hạn ${CHAT_MESSAGE_MAX_LENGTH} ký tự.`,
    );
  }
  return trimmed;
}

export function deriveSenderType(actor: ChatActor): ChatSender {
  if (actor.role === 'ADMIN') {
    throw new AppError(
      403,
      'ADMIN_READ_ONLY',
      'Tài khoản ADMIN chỉ có quyền xem, không được gửi tin nhắn hỗ trợ.',
    );
  }
  if (actor.role === 'STAFF') return 'STAFF';
  if (actor.role === 'CUSTOMER') return 'CUSTOMER';
  return 'GUEST';
}

export function assertCanAccessConversation(
  actor: ChatActor,
  conversation: { customerId: number | null; guestSessionHash: string | null },
): void {
  if (actor.role === 'STAFF' || actor.role === 'ADMIN') {
    return;
  }
  if (actor.role === 'CUSTOMER') {
    if (actor.userId && conversation.customerId === actor.userId) {
      return;
    }
    throw new AppError(403, 'FORBIDDEN', 'Bạn không có quyền truy cập hội thoại này.');
  }
  if (actor.role === 'GUEST') {
    if (actor.guestSessionHash && conversation.guestSessionHash === actor.guestSessionHash) {
      return;
    }
    throw new AppError(403, 'FORBIDDEN', 'Phiên khách không có quyền truy cập hội thoại này.');
  }
  throw new AppError(403, 'FORBIDDEN', 'Không có quyền truy cập hội thoại.');
}

const ALLOWED_STAFF_STATUS_TRANSITIONS = new Set<ChatStatus>([
  'OPEN',
  'ASSIGNED',
  'PENDING',
  'RESOLVED',
  'CLOSED',
]);

export function assertStaffCanMutate(actor: ChatActor): void {
  if (actor.role === 'ADMIN') {
    throw new AppError(
      403,
      'ADMIN_READ_ONLY',
      'Tài khoản ADMIN chỉ có quyền xem, không được thực hiện thao tác vận hành Live Chat.',
    );
  }
  if (actor.role !== 'STAFF') {
    throw new AppError(403, 'FORBIDDEN', 'Chỉ nhân viên vận hành (STAFF) mới có quyền này.');
  }
}

export function validateChatStatus(status: unknown): ChatStatus {
  if (typeof status !== 'string' || !ALLOWED_STAFF_STATUS_TRANSITIONS.has(status as ChatStatus)) {
    throw new AppError(400, 'INVALID_CHAT_STATUS', 'Trạng thái hội thoại không hợp lệ.');
  }
  return status as ChatStatus;
}
