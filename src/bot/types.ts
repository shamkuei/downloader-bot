import type { Context, SessionFlavor } from 'grammy';
import type { ConversationFlavor } from '@grammyjs/conversations';

/** Per-user session data. Extended in later milestones as admin flows need it. */
export interface SessionData {
  // reserved
}

/** The bot's context flavor: base context + session + conversations. */
export type BotContext = Context & SessionFlavor<SessionData> & ConversationFlavor<Context>;
