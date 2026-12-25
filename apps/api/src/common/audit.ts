import type { Prisma, PrismaClient } from '@prisma/client';

export type AuditDbClient = Pick<PrismaClient, 'auditLog'>;

export interface AuditLogInput {
  actorId?: number | null;
  action: string;
  entityType: string;
  entityId?: string | number | bigint | null;
  metadata?: Record<string, unknown> | null;
}

const SENSITIVE_KEY_PATTERN = /password|secret|token|authorization|cookie/i;

function sanitizeAuditValue(value: unknown, depth = 0): unknown {
  if (depth > 6) {
    return '[Truncated]';
  }
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === 'bigint') {
    return value.toString();
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeAuditValue(item, depth + 1));
  }
  if (typeof value === 'object') {
    const output: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        output[key] = '[REDACTED]';
      } else if (entry !== undefined) {
        output[key] = sanitizeAuditValue(entry, depth + 1);
      }
    }
    return output;
  }
  return value;
}

export async function recordAuditLog(db: AuditDbClient, input: AuditLogInput): Promise<void> {
  const entityId = input.entityId != null ? String(input.entityId).slice(0, 100) : null;
  const sanitized =
    input.metadata && Object.keys(input.metadata).length > 0
      ? (sanitizeAuditValue(input.metadata) as Prisma.InputJsonValue)
      : undefined;

  try {
    await db.auditLog.create({
      data: {
        actorId: input.actorId ?? null,
        action: input.action.slice(0, 100),
        entityType: input.entityType.slice(0, 80),
        entityId,
        ...(sanitized !== undefined ? { metadata: sanitized } : {}),
      },
    });
  } catch (error) {
    console.error(
      '[Nexora AuditLog Error]',
      error instanceof Error ? error.message : 'Unknown error',
    );
  }
}
