import { pgTable, serial, bigint, text, boolean, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';

/**
 * Anyone who has interacted with the bot: admins (uploaded/managed content)
 * and end users (opened a deep link). Telegram IDs are stored with bigint
 * mode 'number' (safe for Telegram's current ID space) for ergonomic use.
 */
export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    telegramId: bigint('telegram_id', { mode: 'number' }).notNull(),
    username: text('username'),
    firstName: text('first_name'),
    lastName: text('last_name'),
    languageCode: text('language_code'),
    isBot: boolean('is_bot').notNull().default(false),
    isAdmin: boolean('is_admin').notNull().default(false),
    isBlocked: boolean('is_blocked').notNull().default(false),
    blockedAt: timestamp('blocked_at', { withTimezone: true }),
    firstSeenAt: timestamp('first_seen_at', { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('users_telegram_id_idx').on(t.telegramId)],
);
