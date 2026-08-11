import { pgTable, serial, integer, text, boolean, timestamp, uniqueIndex, index } from 'drizzle-orm/pg-core';
import { users } from './users.js';

/**
 * A secure access link. Only `token_hash` (SHA-256 of the raw token) is stored;
 * the raw token is returned to the admin once and embedded in the deep link.
 *
 * Defaults per spec: auto_delete ON, forwarding ON (protect_content=false).
 */
export const links = pgTable(
  'links',
  {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    tokenHash: text('token_hash').notNull(),
    enabled: boolean('enabled').notNull().default(true),
    /** null = never expires. */
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    /** null = unlimited uses. */
    maxUses: integer('max_uses'),
    useCount: integer('use_count').notNull().default(0),
    forwardEnabled: boolean('forward_enabled').notNull().default(true),
    autoDeleteEnabled: boolean('auto_delete_enabled').notNull().default(true),
    autoDeleteAfterSeconds: integer('auto_delete_after_seconds').notNull().default(86400),
    createdById: integer('created_by_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    lastUsedAt: timestamp('last_used_at', { withTimezone: true }),
  },
  (t) => [
    uniqueIndex('links_token_hash_idx').on(t.tokenHash),
    index('links_created_at_idx').on(t.createdAt),
  ],
);
