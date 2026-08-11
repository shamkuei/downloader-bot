import { pgTable, serial, integer, text, boolean, jsonb, timestamp } from 'drizzle-orm/pg-core';
import { users } from './users.js';
import { mediaFiles } from './media-files.js';
import { adMediaType } from './enums.js';

/** An inline keyboard button on an advertising post. URL must be http(s):// or tg://. */
export interface AdButton {
  text: string;
  url: string;
}

/**
 * An advertising post. Media creative reuses `media_files`; buttons are a small
 * JSONB array read/written together with the post.
 */
export const ads = pgTable('ads', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  mediaType: adMediaType('media_type').notNull(),
  /** Caption (for media) or body (for text-only). */
  text: text('text'),
  mediaFileId: integer('media_file_id').references(() => mediaFiles.id, {
    onDelete: 'set null',
  }),
  parseMode: text('parse_mode').notNull().default('HTML'),
  inlineKeyboard: jsonb('inline_keyboard').$type<AdButton[]>().notNull().default([]),
  enabled: boolean('enabled').notNull().default(true),
  createdById: integer('created_by_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
