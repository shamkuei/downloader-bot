import { relations } from 'drizzle-orm';
import { users } from './users.js';
import { mediaFiles } from './media-files.js';
import { links } from './links.js';
import { linkFiles } from './link-files.js';
import { accessEvents } from './access-events.js';
import { ads } from './ads.js';
import { adCampaigns, adDeliveries } from './campaigns.js';
import { pendingDeletions } from './pending-deletions.js';

export * from './enums.js';
export * from './users.js';
export * from './media-files.js';
export * from './links.js';
export * from './link-files.js';
export * from './access-events.js';
export * from './ads.js';
export * from './campaigns.js';
export * from './pending-deletions.js';

// --- Relations ---

export const usersRelations = relations(users, ({ many }) => ({
  uploadedMedia: many(mediaFiles),
  createdLinks: many(links),
  accessEvents: many(accessEvents),
  createdAds: many(ads),
  createdCampaigns: many(adCampaigns),
  adDeliveries: many(adDeliveries),
}));

export const mediaFilesRelations = relations(mediaFiles, ({ one, many }) => ({
  uploadedBy: one(users, {
    fields: [mediaFiles.uploadedById],
    references: [users.id],
  }),
  links: many(linkFiles),
  accessEvents: many(accessEvents),
  adPosts: many(ads),
}));

export const linksRelations = relations(links, ({ one, many }) => ({
  createdBy: one(users, {
    fields: [links.createdById],
    references: [users.id],
  }),
  files: many(linkFiles),
  accessEvents: many(accessEvents),
  pendingDeletions: many(pendingDeletions),
}));

export const linkFilesRelations = relations(linkFiles, ({ one }) => ({
  link: one(links, {
    fields: [linkFiles.linkId],
    references: [links.id],
  }),
  mediaFile: one(mediaFiles, {
    fields: [linkFiles.mediaFileId],
    references: [mediaFiles.id],
  }),
}));

export const accessEventsRelations = relations(accessEvents, ({ one }) => ({
  link: one(links, {
    fields: [accessEvents.linkId],
    references: [links.id],
  }),
  user: one(users, {
    fields: [accessEvents.userId],
    references: [users.id],
  }),
  mediaFile: one(mediaFiles, {
    fields: [accessEvents.mediaFileId],
    references: [mediaFiles.id],
  }),
}));

export const adsRelations = relations(ads, ({ one, many }) => ({
  createdBy: one(users, {
    fields: [ads.createdById],
    references: [users.id],
  }),
  mediaFile: one(mediaFiles, {
    fields: [ads.mediaFileId],
    references: [mediaFiles.id],
    relationName: 'ad_media',
  }),
  campaigns: many(adCampaigns),
}));

export const adCampaignsRelations = relations(adCampaigns, ({ one, many }) => ({
  ad: one(ads, {
    fields: [adCampaigns.adId],
    references: [ads.id],
  }),
  createdBy: one(users, {
    fields: [adCampaigns.createdById],
    references: [users.id],
  }),
  deliveries: many(adDeliveries),
}));

export const adDeliveriesRelations = relations(adDeliveries, ({ one }) => ({
  campaign: one(adCampaigns, {
    fields: [adDeliveries.campaignId],
    references: [adCampaigns.id],
  }),
  user: one(users, {
    fields: [adDeliveries.userId],
    references: [users.id],
  }),
}));

export const pendingDeletionsRelations = relations(pendingDeletions, ({ one }) => ({
  link: one(links, {
    fields: [pendingDeletions.linkId],
    references: [links.id],
  }),
}));

// --- Row types (used across services) ---

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type MediaFile = typeof mediaFiles.$inferSelect;
export type NewMediaFile = typeof mediaFiles.$inferInsert;
export type Link = typeof links.$inferSelect;
export type NewLink = typeof links.$inferInsert;
export type LinkFile = typeof linkFiles.$inferSelect;
export type AccessEvent = typeof accessEvents.$inferSelect;
export type Ad = typeof ads.$inferSelect;
export type NewAd = typeof ads.$inferInsert;
export type AdCampaign = typeof adCampaigns.$inferSelect;
export type NewAdCampaign = typeof adCampaigns.$inferInsert;
export type AdDelivery = typeof adDeliveries.$inferSelect;
export type PendingDeletion = typeof pendingDeletions.$inferSelect;
export type NewPendingDeletion = typeof pendingDeletions.$inferInsert;
