import { Router, type Request, type Response, type NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { optionalAuth, requireAuth } from '../auth/auth.middleware.js';
import { AppError } from '../../common/errors.js';
import { sendSuccess } from '../../common/http.js';
import {
  assertCanAccessConversation,
  assertStaffCanMutate,
  deriveSenderType,
  generateConversationCode,
  hashGuestSessionToken,
  sanitizePlainTextMessage,
  validateChatStatus,
  type ChatActor,
} from './chat.service.js';

const prisma = new PrismaClient();

function resolveActor(req: Request): ChatActor {
  if (req.user) {
    if (req.user.role === 'ADMIN') return { role: 'ADMIN', userId: Number(req.user.sub) };
    if (req.user.role === 'STAFF') return { role: 'STAFF', userId: Number(req.user.sub) };
    return { role: 'CUSTOMER', userId: Number(req.user.sub) };
  }
  const guestToken = req.header('x-guest-chat-session')?.trim();
  if (guestToken && guestToken.length >= 16) {
    return { role: 'GUEST', guestSessionHash: hashGuestSessionToken(guestToken) };
  }
  throw new AppError(401, 'UNAUTHORIZED', 'Vui lòng đăng nhập hoặc cung cấp phiên khách hợp lệ.');
}

export function createChatRouter(): Router {
  const router = Router();

  // Create or reuse active conversation for CUSTOMER / GUEST
  router.post(
    '/conversations',
    optionalAuth(),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const actor = resolveActor(req);
        if (actor.role === 'ADMIN') {
          throw new AppError(403, 'ADMIN_READ_ONLY', 'ADMIN chỉ xem, không thể tạo hội thoại mới.');
        }

        const whereOwner =
          actor.role === 'CUSTOMER'
            ? { customerId: actor.userId }
            : { guestSessionHash: actor.guestSessionHash };

        const existing = await prisma.chatConversation.findFirst({
          where: {
            ...whereOwner,
            status: { in: ['OPEN', 'ASSIGNED', 'PENDING'] },
          },
          orderBy: { lastMessageAt: 'desc' },
        });

        if (existing) {
          sendSuccess(res, { conversation: existing });
          return;
        }

        const created = await prisma.chatConversation.create({
          data: {
            conversationCode: generateConversationCode(),
            customerId: actor.role === 'CUSTOMER' ? actor.userId : null,
            guestSessionHash: actor.role === 'GUEST' ? actor.guestSessionHash : null,
            status: 'OPEN',
          },
        });
        sendSuccess(res, { conversation: created }, 201);
      } catch (err) {
        next(err);
      }
    },
  );

  // List caller's own conversations
  router.get(
    '/conversations/mine',
    optionalAuth(),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const actor = resolveActor(req);
        if (actor.role !== 'CUSTOMER' && actor.role !== 'GUEST') {
          sendSuccess(res, { conversations: [] });
          return;
        }
        const conversations = await prisma.chatConversation.findMany({
          where:
            actor.role === 'CUSTOMER'
              ? { customerId: actor.userId }
              : { guestSessionHash: actor.guestSessionHash },
          orderBy: { lastMessageAt: 'desc' },
          take: 50,
        });
        sendSuccess(res, { conversations });
      } catch (err) {
        next(err);
      }
    },
  );

  // Paginated message history (supports incremental polling via ?after=<id>)
  router.get(
    '/conversations/:id/messages',
    optionalAuth(),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const actor = resolveActor(req);
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          throw new AppError(400, 'INVALID_ID', 'Mã hội thoại không hợp lệ.');
        }

        const conversation = await prisma.chatConversation.findUnique({ where: { id } });
        if (!conversation) {
          throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy hội thoại.');
        }
        assertCanAccessConversation(actor, conversation);

        const afterId = req.query.after ? Number(req.query.after) : undefined;
        const messages = await prisma.chatMessage.findMany({
          where: {
            conversationId: id,
            ...(afterId && Number.isInteger(afterId) ? { id: { gt: afterId } } : {}),
          },
          orderBy: { id: 'asc' },
          take: 100,
        });
        sendSuccess(res, { messages });
      } catch (err) {
        next(err);
      }
    },
  );

  // Send message (persists to DB before returning success)
  router.post(
    '/conversations/:id/messages',
    optionalAuth(),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const actor = resolveActor(req);
        const senderType = deriveSenderType(actor);
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          throw new AppError(400, 'INVALID_ID', 'Mã hội thoại không hợp lệ.');
        }
        const content = sanitizePlainTextMessage(req.body?.content);

        const conversation = await prisma.chatConversation.findUnique({ where: { id } });
        if (!conversation) {
          throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy hội thoại.');
        }
        assertCanAccessConversation(actor, conversation);

        const message = await prisma.$transaction(async (tx) => {
          const msg = await tx.chatMessage.create({
            data: {
              conversationId: id,
              senderType,
              senderId: actor.role === 'GUEST' ? null : (actor.userId ?? null),
              content,
            },
          });
          await tx.chatConversation.update({
            where: { id },
            data: { lastMessageAt: msg.createdAt },
          });
          return msg;
        });

        sendSuccess(res, { message }, 201);
      } catch (err) {
        next(err);
      }
    },
  );

  // STAFF inbox (ADMIN read-only permitted)
  router.get(
    '/admin/conversations',
    requireAuth(['STAFF', 'ADMIN']),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const statusParam = req.query.status ? validateChatStatus(req.query.status) : undefined;
        const conversations = await prisma.chatConversation.findMany({
          where: statusParam ? { status: statusParam } : undefined,
          orderBy: { lastMessageAt: 'desc' },
          take: 100,
        });
        sendSuccess(res, { conversations });
      } catch (err) {
        next(err);
      }
    },
  );

  // STAFF assign conversation (ADMIN blocked)
  router.patch(
    '/admin/conversations/:id/assign',
    requireAuth(['STAFF', 'ADMIN']),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const actor = resolveActor(req);
        assertStaffCanMutate(actor);
        const id = Number(req.params.id);
        const updated = await prisma.chatConversation.update({
          where: { id },
          data: { assignedStaffId: actor.userId, status: 'ASSIGNED' },
        });
        sendSuccess(res, { conversation: updated });
      } catch (err) {
        next(err);
      }
    },
  );

  // STAFF update conversation status (ADMIN blocked)
  router.patch(
    '/admin/conversations/:id/status',
    requireAuth(['STAFF', 'ADMIN']),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const actor = resolveActor(req);
        assertStaffCanMutate(actor);
        const id = Number(req.params.id);
        const nextStatus = validateChatStatus(req.body?.status);
        const updated = await prisma.chatConversation.update({
          where: { id },
          data: {
            status: nextStatus,
            closedAt: nextStatus === 'CLOSED' ? new Date() : null,
          },
        });
        sendSuccess(res, { conversation: updated });
      } catch (err) {
        next(err);
      }
    },
  );

  return router;
}
