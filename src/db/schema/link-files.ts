import { pgTable, integer, primaryKey, index } from 'drizzle-orm/pg-core';
import { links } from './links.js';
import { mediaFiles } from './media-files.js';

/** Join table: a link packages one or more media files, delivered in order. */
export const linkFiles = pgTable(
  'link_files',
  {
    linkId: integer('link_id')
      .notNull()
      .references(() => links.id, { onDelete: 'cascade' }),
    mediaFileId: integer('media_file_id')
      .notNull()
      .references(() => mediaFiles.id, { onDelete: 'restrict' }),
    orderIndex: integer('order_index').notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.linkId, t.mediaFileId] }),
    index('link_files_link_order_idx').on(t.linkId, t.orderIndex),
  ],
);
