import { Composer, InlineKeyboard } from 'grammy';
import type { BotContext } from '../types.js';
import { listRecentMedia } from '../../services/media.js';

// Callback-data contract for the admin menu. Everything is prefixed `admin:`
// and routed by the single handler below.
const CB_HOME = 'admin:home';
const CB_MEDIA = 'admin:media';
const CB_LINKS = 'admin:links';
const CB_STATS = 'admin:stats';
const CB_ADS = 'admin:ads';
const CB_UPLOAD = 'admin:media:upload';
const CB_RECENT = 'admin:media:recent';

function mainMenuKeyboard(): InlineKeyboard {
  return new InlineKeyboard()
    .text('📁 Media', CB_MEDIA)
    .text('🔗 Links', CB_LINKS)
    .row()
    .text('📊 Stats', CB_STATS)
    .text('📢 Ads', CB_ADS);
}

function backKeyboard(): InlineKeyboard {
  return new InlineKeyboard().text('« Back to menu', CB_HOME);
}

function mediaKeyboard(): InlineKeyboard {
  return new InlineKeyboard()
    .text('➕ Upload', CB_UPLOAD)
    .row()
    .text('📋 Recent', CB_RECENT)
    .text('« Back', CB_HOME);
}

const MENU_TEXT = '🛠 *Admin panel*\nChoose a section:';
const MEDIA_TEXT = '📁 *Media*\nUpload new files or view recent ones.';

const SECTION_TEXT: Record<string, string> = {
  [CB_LINKS]: '🔗 *Links*\nCreate and manage secure links _(arrives M4–M6)_.',
  [CB_STATS]: '📊 *Stats*\nUsers, link usage, popular content _(arrives M8)_.',
  [CB_ADS]: '📢 *Ads*\nCreate ad posts and broadcast them _(arrives M9–M10)_.',
};

/** Sends the main menu as a fresh message (entry point for /admin). */
export async function sendMainMenu(ctx: BotContext): Promise<void> {
  await ctx.reply(MENU_TEXT, { parse_mode: 'Markdown', reply_markup: mainMenuKeyboard() });
}

/** Registers the menu navigation callbacks on an admin-only composer. */
export function registerMenu(admin: Composer<BotContext>): void {
  admin.callbackQuery(/^admin:/, async (ctx) => {
    const data = ctx.callbackQuery.data;

    if (data === CB_UPLOAD) {
      await ctx.answerCallbackQuery();
      await ctx.conversation.enter('upload');
      return;
    }

    await ctx.answerCallbackQuery();

    if (data === CB_HOME) {
      await safeEdit(ctx, MENU_TEXT, mainMenuKeyboard());
      return;
    }
    if (data === CB_MEDIA) {
      await safeEdit(ctx, MEDIA_TEXT, mediaKeyboard());
      return;
    }
    if (data === CB_RECENT) {
      const recent = await listRecentMedia(10);
      const body =
        recent.length === 0
          ? '_(No files yet.)_'
          : recent
              .map((f) => `• \`${f.shortId}\` — ${f.fileType}${f.fileName ? ` (${f.fileName})` : ''}`)
              .join('\n');
      await safeEdit(ctx, `📋 *Recent files*\n${body}`, mediaKeyboard());
      return;
    }
    const text = SECTION_TEXT[data];
    if (text) await safeEdit(ctx, text, backKeyboard());
  });
}

/** editMessageText can fail on very old messages; fall back to a reply. */
async function safeEdit(ctx: BotContext, text: string, keyboard: InlineKeyboard): Promise<void> {
  try {
    await ctx.editMessageText(text, { parse_mode: 'Markdown', reply_markup: keyboard });
  } catch {
    await ctx.reply(text, { parse_mode: 'Markdown', reply_markup: keyboard });
  }
}
