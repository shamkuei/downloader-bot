import { Bot, Composer, session } from 'grammy';
import { conversations } from '@grammyjs/conversations';
import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';
import type { BotContext, SessionData } from './types.js';
import { requireAdmin } from './admin/auth.js';
import { sendMainMenu, registerMenu } from './admin/menu.js';
import { registerStartHandler } from './handlers/start.js';
import { registerConversations } from './conversations.js';

export const bot = new Bot<BotContext>(env.BOT_TOKEN);

bot.catch((info) => {
  logger.error(
    { err: info.error, update_id: info.ctx?.update?.update_id },
    'unhandled bot error',
  );
});

// --- middleware: session + conversations (needed by M3+ admin flows) ---
bot.use(session({ initial: (): SessionData => ({}) }));
bot.use(conversations());
registerConversations(bot);

// --- public routes ---
registerStartHandler(bot);

// --- admin-only routes (guarded) ---
const admin = new Composer<BotContext>();
admin.use(requireAdmin);
admin.command('admin', async (ctx) => {
  await sendMainMenu(ctx);
});
registerMenu(admin);
bot.use(admin);
