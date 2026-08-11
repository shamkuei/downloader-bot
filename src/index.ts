import { webhookCallback } from 'grammy';
import type { RequestHandler } from 'express';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { createServer } from './server/express.js';
import { sql } from './db/client.js';
import { bot } from './bot/index.js';
import { startBot, stopBot } from './bot/runtime.js';

async function main(): Promise<void> {
  logger.info(
    { mode: env.BOT_MODE, username: env.BOT_USERNAME },
    'starting downloader-bot',
  );

  // Fail fast if the database is unreachable.
  const [{ now }] = await sql`select now()`;
  logger.info({ dbTime: now }, 'database connected');

  const webhookHandler =
    env.BOT_MODE === 'webhook'
      ? (webhookCallback(bot, 'express', {
          secretToken: env.WEBHOOK_SECRET_PATH,
        }) as unknown as RequestHandler)
      : undefined;

  const app = createServer({ webhookRoute: env.webhookRoute(), webhookHandler });
  const server = app.listen(env.WEBHOOK_PORT, () => {
    logger.info({ port: env.WEBHOOK_PORT }, 'http server listening');
  });

  await startBot();
  // TODO M7/M10: start the auto-delete sweeper and ad broadcaster jobs.

  let shuttingDown = false;
  const shutdown = (signal: string): void => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info({ signal }, 'shutting down');
    void stopBot().finally(() => {
      server.close(() => {
        void sql.end({ timeout: 5 }).then(() => process.exit(0));
      });
    });
    // Force-exit if graceful shutdown stalls.
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((err) => {
  logger.error({ err }, 'fatal startup error');
  process.exit(1);
});
