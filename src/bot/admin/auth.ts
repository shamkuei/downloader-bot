import type { MiddlewareFn } from 'grammy';
import { env } from '../../config/env.js';
import type { BotContext } from '../types.js';

/** True if the update's sender is in the ADMIN_USER_IDS allowlist. */
export function isAdmin(ctx: BotContext): boolean {
  const id = ctx.from?.id;
  return id != null && env.isAdmin(id);
}

/** Middleware that short-circuits non-admins from admin-only routes. */
export const requireAdmin: MiddlewareFn<BotContext> = async (ctx, next) => {
  if (!isAdmin(ctx)) {
    await ctx.reply('⛔ Not authorized.');
    return;
  }
  return next();
};
