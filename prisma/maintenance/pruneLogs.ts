import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

/**
 * Log Retention / TTL Maintenance Script
 *
 * Prunes high-growth non-financial operational logs (AI logs & read notifications)
 * older than configurable retention windows using indexed `created_at` range scans.
 * Financial & audit ledgers (`inventory_logs`, `audit_logs`, `return_audit_logs`,
 * `payment_transactions`) are NEVER deleted by this script.
 *
 * Usage:
 *   DRY_RUN=true  npx tsx prisma/maintenance/pruneLogs.ts   (default: dry-run)
 *   DRY_RUN=false npx tsx prisma/maintenance/pruneLogs.ts   (execute deletion)
 */
const prisma = new PrismaClient();

const DRY_RUN = process.env.DRY_RUN !== 'false';
const AI_LOG_TTL_DAYS = Number(process.env.AI_LOG_TTL_DAYS || 90);
const NOTIFICATION_TTL_DAYS = Number(process.env.NOTIFICATION_TTL_DAYS || 180);

function cutoffDate(days: number): Date {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

async function main(): Promise<void> {
  const aiCutoff = cutoffDate(AI_LOG_TTL_DAYS);
  const notifCutoff = cutoffDate(NOTIFICATION_TTL_DAYS);

  const [aiLogsCount, productAiCount, readNotifCount] = await Promise.all([
    prisma.aiAssistantLog.count({ where: { createdAt: { lt: aiCutoff } } }),
    prisma.productAiChatHistory.count({ where: { createdAt: { lt: aiCutoff } } }),
    prisma.notification.count({ where: { isRead: true, createdAt: { lt: notifCutoff } } }),
  ]);

  console.log(`[Log Retention] Mode: ${DRY_RUN ? 'DRY_RUN (no rows deleted)' : 'EXECUTE'}`);
  console.log(
    `[Log Retention] Eligible rows -> ai_assistant_logs (${AI_LOG_TTL_DAYS}d): ${aiLogsCount}, product_ai_chat_histories (${AI_LOG_TTL_DAYS}d): ${productAiCount}, read notifications (${NOTIFICATION_TTL_DAYS}d): ${readNotifCount}`,
  );

  if (DRY_RUN) {
    return;
  }

  const [deletedAi, deletedProductAi, deletedNotifs] = await Promise.all([
    prisma.aiAssistantLog.deleteMany({ where: { createdAt: { lt: aiCutoff } } }),
    prisma.productAiChatHistory.deleteMany({ where: { createdAt: { lt: aiCutoff } } }),
    prisma.notification.deleteMany({ where: { isRead: true, createdAt: { lt: notifCutoff } } }),
  ]);

  console.log(
    `[Log Retention] Deleted -> ai_assistant_logs: ${deletedAi.count}, product_ai_chat_histories: ${deletedProductAi.count}, read notifications: ${deletedNotifs.count}`,
  );
}

main()
  .catch((err) => {
    console.error('[Log Retention] Failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
