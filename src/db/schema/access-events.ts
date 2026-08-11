import { pgTable, serial, integer, timestamp, index } from 'drizzle-orm/pg-core';
import { links } from './links.js';
import { users } from './users.js';
import { mediaFiles } from './media-files.js';
import { accessEventType } from './enums.js';

/** Raw analytics stream; aggregated by the analytics service into stats. */
export const accessEvents = pgTable(
  'access_events',
  {
    id: serial('id').primaryKey(),
    linkId: integer('link_id').references(() => links.id, { onDelete: 'cascade' }),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    mediaFileId: integer('media_file_id').references(() => mediaFiles.id, {
      onDelete: 'set null',
    }),
    eventType: accessEventType('event_type').notNull(),
    occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('access_events_link_time_idx').on(t.linkId, t.occurredAt),
    index('access_events_file_time_idx').on(t.mediaFileId, t.occurredAt),
    index('access_events_time_idx').on(t.occurredAt),
  ],
);
