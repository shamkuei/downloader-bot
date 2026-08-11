import { desc, sql } from 'drizzle-orm';
import type { Message } from 'grammy';
import { db } from '../db/client.js';
import { mediaFiles, type MediaFile } from '../db/schema/index.js';
import { generateShortId } from '../lib/id.js';
import { isUniqueViolation } from '../lib/db.js';

export type FileType =
  | 'photo'
  | 'video'
  | 'document'
  | 'audio'
  | 'voice'
  | 'animation'
  | 'video_note'
  | 'sticker'
  | 'other';

/** Normalized media extracted from a Telegram message (pure, no I/O). */
export interface MediaInput {
  fileType: FileType;
  telegramFileId: string;
  fileUniqueId: string;
  fileName?: string;
  mimeType?: string;
  fileSize?: number;
  width?: number;
  height?: number;
  duration?: number;
  caption?: string;
}

const MEDIA_FIELDS = [
  'photo',
  'video',
  'document',
  'audio',
  'voice',
  'animation',
  'video_note',
  'sticker',
] as const;

/** True if the message carries any media we know how to store. */
export function hasMedia(msg: Message): boolean {
  return MEDIA_FIELDS.some((f) => msg[f] != null);
}

/** Extract a normalized media descriptor from a message, or null if unsupported. */
export function classifyMedia(msg: Message): MediaInput | null {
  const caption = msg.caption;

  if (msg.photo && msg.photo.length > 0) {
    // Largest resolution is the last entry.
    const p = msg.photo[msg.photo.length - 1]!;
    return {
      fileType: 'photo',
      telegramFileId: p.file_id,
      fileUniqueId: p.file_unique_id,
      width: p.width,
      height: p.height,
      fileSize: p.file_size ?? undefined,
      caption,
    };
  }
  if (msg.video) {
    return {
      fileType: 'video',
      telegramFileId: msg.video.file_id,
      fileUniqueId: msg.video.file_unique_id,
      fileName: msg.video.file_name ?? undefined,
      mimeType: msg.video.mime_type ?? undefined,
      fileSize: msg.video.file_size ?? undefined,
      width: msg.video.width,
      height: msg.video.height,
      duration: msg.video.duration,
      caption,
    };
  }
  if (msg.animation) {
    return {
      fileType: 'animation',
      telegramFileId: msg.animation.file_id,
      fileUniqueId: msg.animation.file_unique_id,
      fileName: msg.animation.file_name ?? undefined,
      mimeType: msg.animation.mime_type ?? undefined,
      fileSize: msg.animation.file_size ?? undefined,
      width: msg.animation.width,
      height: msg.animation.height,
      duration: msg.animation.duration,
      caption,
    };
  }
  if (msg.audio) {
    return {
      fileType: 'audio',
      telegramFileId: msg.audio.file_id,
      fileUniqueId: msg.audio.file_unique_id,
      fileName: msg.audio.file_name ?? undefined,
      mimeType: msg.audio.mime_type ?? undefined,
      fileSize: msg.audio.file_size ?? undefined,
      duration: msg.audio.duration,
      caption,
    };
  }
  if (msg.document) {
    return {
      fileType: 'document',
      telegramFileId: msg.document.file_id,
      fileUniqueId: msg.document.file_unique_id,
      fileName: msg.document.file_name ?? undefined,
      mimeType: msg.document.mime_type ?? undefined,
      fileSize: msg.document.file_size ?? undefined,
      caption,
    };
  }
  if (msg.voice) {
    return {
      fileType: 'voice',
      telegramFileId: msg.voice.file_id,
      fileUniqueId: msg.voice.file_unique_id,
      mimeType: msg.voice.mime_type ?? undefined,
      duration: msg.voice.duration,
      caption,
    };
  }
  if (msg.video_note) {
    return {
      fileType: 'video_note',
      telegramFileId: msg.video_note.file_id,
      fileUniqueId: msg.video_note.file_unique_id,
      fileSize: msg.video_note.file_size ?? undefined,
      width: msg.video_note.length,
      height: msg.video_note.length,
      duration: msg.video_note.duration,
    };
  }
  if (msg.sticker) {
    return {
      fileType: 'sticker',
      telegramFileId: msg.sticker.file_id,
      fileUniqueId: msg.sticker.file_unique_id,
      width: msg.sticker.width,
      height: msg.sticker.height,
      fileSize: msg.sticker.file_size ?? undefined,
    };
  }
  return null;
}

/** Persist a media descriptor, generating a unique short_id with retry. */
export async function storeMedia(
  input: MediaInput,
  uploadedById: number,
): Promise<MediaFile> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const shortId = generateShortId();
    try {
      const [row] = await db
        .insert(mediaFiles)
        .values({ ...input, shortId, uploadedById })
        .returning();
      if (!row) throw new Error('storeMedia: insert returned no row');
      return row;
    } catch (err) {
      if (isUniqueViolation(err)) continue;
      throw err;
    }
  }
  throw new Error('storeMedia: could not generate a unique short_id');
}

/** Most recently uploaded files (for the Media → Recent view). */
export async function listRecentMedia(limit = 10): Promise<MediaFile[]> {
  return db
    .select()
    .from(mediaFiles)
    .orderBy(desc(mediaFiles.createdAt))
    .limit(limit);
}

/** Fetch the ordered media files attached to a link (used by delivery). */
export async function getMediaForLink(linkId: number): Promise<MediaFile[]> {
  const rows = await db
    .select({ f: mediaFiles })
    .from(mediaFiles)
    .innerJoin(
      sql`(select media_file_id, order_index from link_files where link_id = ${linkId}) lf`,
      sql`lf.media_file_id = ${mediaFiles.id}`,
    )
    .orderBy(sql`lf.order_index`);
  return rows.map((r) => r.f);
}
