import { pgEnum } from 'drizzle-orm/pg-core';

/** Kind of media a stored file represents. */
export const fileType = pgEnum('file_type', [
  'photo',
  'video',
  'document',
  'audio',
  'voice',
  'animation',
  'video_note',
  'sticker',
  'other',
]);

/** Carrier medium of an advertising post. `text` = no media. */
export const adMediaType = pgEnum('ad_media_type', [
  'text',
  'photo',
  'video',
  'document',
  'animation',
]);

/** Lifecycle of an ad broadcast campaign. */
export const campaignStatus = pgEnum('campaign_status', [
  'queued',
  'sending',
  'completed',
  'failed',
  'partially_completed',
]);

/** Per-recipient outcome of an ad delivery attempt. */
export const deliveryStatus = pgEnum('delivery_status', [
  'queued',
  'sent',
  'failed',
  'blocked',
  'skipped',
]);

/** Analytics event recorded when a link/file is accessed. */
export const accessEventType = pgEnum('access_event_type', [
  'link_opened',
  'file_delivered',
  'file_failed',
]);
