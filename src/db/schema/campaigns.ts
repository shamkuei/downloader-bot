import {
  pgTable,
  serial,
  integer,
  text,
  timestamp,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core';
import { users } from './users.js';
import { ads } from './ads.js';
import { campaignStatus, deliveryStatus } from './enums.js';

/** A broadcast of one ad to an audience (all non-blocked users for now). */
export const adCampaigns = pgTable(
  'ad_campaigns',
  {
    id: serial('id').primaryKey(),
    adId: integer('ad_id')
      .notNull()
      .references(() => ads.id, { onDelete: 'cascade' }),
    status: campaignStatus('status').notNull().default('queued'),
    totalRecipients: integer('total_recipients').notNull().default(0),
    sentCount: integer('sent_count').notNull().default(0),
    failedCount: integer('failed_count').notNull().default(0),
    blockedCount: integer('blocked_count').notNull().default(0),
    startedAt: timestamp('started_at', { withTimezone: true }),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    errorMessage: text('error_message'),
    createdById: integer('created_by_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('ad_campaigns_status_idx').on(t.status),
    index('ad_campaigns_created_at_idx').on(t.createdAt),
  ],
);

/**
 * Per-recipient delivery row. unique(campaign, user) makes the broadcast
 * idempotent: the worker resumes by scanning `status='queued'` rows.
 */
export const adDeliveries = pgTable(
  'ad_deliveries',
  {
    id: serial('id').primaryKey(),
    campaignId: integer('campaign_id')
      .notNull()
      .references(() => adCampaigns.id, { onDelete: 'cascade' }),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    status: deliveryStatus('status').notNull().default('queued'),
    attemptCount: integer('attempt_count').notNull().default(0),
    lastErrorCode: integer('last_error_code'),
    lastErrorMessage: text('last_error_message'),
    sentAt: timestamp('sent_at', { withTimezone: true }),
  },
  (t) => [
    uniqueIndex('ad_deliveries_campaign_user_idx').on(t.campaignId, t.userId),
    index('ad_deliveries_campaign_status_idx').on(t.campaignId, t.status),
  ],
);
