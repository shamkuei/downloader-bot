import type { Conversation } from '@grammyjs/conversations';
import type { BotContext } from '../types.js';
import { ensureUser } from '../../services/users.js';
import { classifyMedia, hasMedia, storeMedia } from '../../services/media.js';

/**
 * Admin upload flow. Receives any number of media messages, stores each, and
 * exits on /done or a plain-text message. All DB writes go through
 * `conversation.external(...)` because conversations replay on each new update.
 */
export async function uploadConversation(
  conversation: Conversation<BotContext, BotContext>,
  ctx: BotContext,
): Promise<void> {
  await ctx.reply(
    [
      '📤 Send the media to store — photo, video, document, audio, voice,',
      'animation, video note, or sticker.',
      '',
      'You can send multiple files. When done, send /done or any plain text.',
    ].join('\n'),
  );

  const uploader = await conversation.external(() => ensureUser(ctx.from!));
  let stored = 0;

  for (;;) {
    const next = await conversation.wait();
    const msg = next.message;

    const isDoneCommand = msg?.text?.trim() === '/done';
    const isTextOnly = !!msg?.text && !hasMedia(msg);
    if (isDoneCommand || isTextOnly) break;

    if (!msg) {
      await next.reply('Send a media file, or /done to finish.').catch(() => undefined);
      continue;
    }

    const media = classifyMedia(msg);
    if (!media) {
      await next
        .reply('⚠️ No supported media in that message. Try again or send /done.')
        .catch(() => undefined);
      continue;
    }

    try {
      // `media` is narrowed to MediaInput here and stays narrowed in the closure.
      const saved = await conversation.external(() => storeMedia(media, uploader.id));
      await next
        .reply(`✅ Stored as \`${saved.shortId}\` (${saved.fileType}).`)
        .catch(() => undefined);
      stored++;
    } catch {
      await next
        .reply('⚠️ Could not store that file. Try again or send /done.')
        .catch(() => undefined);
    }
  }

  await ctx.reply(`📦 Upload finished — ${stored} file(s) stored.`);
}
