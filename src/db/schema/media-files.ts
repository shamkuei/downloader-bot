import { pgTable, serial, integer, text, timestamp, index } from 'drizzle-orm/pg-core';
import { users } from './users.js';
import { fileType } from './enums.js';

/**
 * A media object uploaded by an admin. We store Telegram's persistent
 * `telegram_file_id` (valid for this bot forever) plus `file_unique_id` for
 * cross-bot dedup detection, and re-send by file_id on delivery.
 */
export const mediaFiles = pgTable(
  'media_files',
  {
    id: serial('id').primaryKey(),
    /** Short base36 label shown to the admin. */
    shortId: text('short_id').notNull().unique(),
    telegramFileId: text('telegram_file_id').notNull(),
    fileUniqueId: text('file_unique_id').notNull(),
    fileType: fileType('file_type').notNull(),
    fileName: text('file_name'),
    mimeType: text('mime_type'),
    fileSize: integer('file_size'),
    caption: text('caption'),
    width: integer('width'),
    height: integer('height'),
    duration: integer('duration'),
    uploadedById: integer('uploaded_by_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('media_files_created_at_idx').on(t.createdAt)],
);
