import { Bot } from 'grammy';
import type { BotContext } from '../types.js';

/**
 * `/start` is the public entry point.
 *  - no payload: friendly "you need a link" message.
 *  - payload (a raw token): M5 will validate and deliver the linked files.
 */
export function registerStartHandler(bot: Bot<BotContext>): void {
  bot.command('start', async (ctx) => {
    const payload = typeof ctx.match === 'string' ? ctx.match.trim() : '';
    if (payload) {
      // M5: hash the token, look up the link, validate, and deliver files.
      await ctx.reply('🔎 Verifying your link… (content delivery arrives in M5).');
      return;
    }
    await ctx.reply(
      [
        '👋 This bot delivers content through secure links.',
        '',
        'If you have a link, tap it and it will open here.',
      ].join('\n'),
    );
  });
}
