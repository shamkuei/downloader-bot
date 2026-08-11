import type { Bot } from 'grammy';
import type { BotContext } from './types.js';

/**
 * Multi-step admin flows (upload, create/edit link, ads) are wired here as
 * grammY conversations. Each milestone adds its `createConversation` call.
 * Must run after `bot.use(conversations())`.
 */
export function registerConversations(_bot: Bot<BotContext>): void {
  // M3: bot.use(createConversation(uploadConversation, 'upload'));
}
