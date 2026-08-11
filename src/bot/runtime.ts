import { bot } from './index.js';
import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';

/** Initialize the bot, publish commands, and begin receiving updates. */
export async function startBot(): Promise<void> {
  // Validate the token + populate botInfo (used for deep-link username later).
  await bot.init();
  logger.info(
    { username: bot.botInfo?.username, id: bot.botInfo?.id },
    'bot initialized',
  );

  await bot.api.setMyCommands([
    { command: 'admin', description: 'Open the admin panel' },
    { command: 'start', description: 'Open a content link' },
  ]);

  if (env.BOT_MODE === 'webhook') {
    const url = `${env.WEBHOOK_URL}${env.webhookRoute()}`;
    await bot.api.setWebhook(url, {
      secret_token: env.WEBHOOK_SECRET_PATH,
      drop_pending_updates: false,
    });
    logger.info({ url }, 'webhook registered with Telegram (updates via Express)');
    return;
  }

  await bot.start({
    allowed_updates: ['message', 'callback_query', 'edited_message'],
    onStart: (botInfo) =>
      logger.info({ username: botInfo.username }, 'bot started (long polling)'),
  });
}

export async function stopBot(): Promise<void> {
  await bot.stop();
  logger.info('bot stopped');
}
