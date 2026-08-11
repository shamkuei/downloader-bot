import { pgTable, serial, bigint, integer, timestamp, index } from 'drizzle-orm/pg-core';
import { links } from './links.js';

/**
 * The auto-delete sweeper's work queue: every protected message the bot sends is
 * recorded here and deleted by `deleteMessage` once `delete_at` passes. Indexed
 * on `delete_at` for efficient due-row scans; survives process restarts.
 */
export const pendingDeletions = pgTable(
  'pending_deletions',
  {
    id: serial('id').primaryKey(),
    chatId: bigint('chat_id', { mode: 'number' }).notNull(),
    messageId: integer('message_id').notNull(),
    deleteAt: timestamp('delete_at', { withTimezone: true }).notNull(),
    linkId: integer('link_id').references(() => links.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('pending_deletions_delete_at_idx').on(t.deleteAt)],
);
