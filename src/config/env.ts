import 'dotenv/config';
import { z } from 'zod';

const parsed = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    LOG_LEVEL: z.string().default('info'),

    // Database
    DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

    // Telegram bot
    BOT_TOKEN: z.string().min(1, 'BOT_TOKEN is required'),
    BOT_USERNAME: z
      .string()
      .min(1, 'BOT_USERNAME is required')
      .transform((v) => v.replace(/^@/, '')),
    BOT_MODE: z.enum(['polling', 'webhook']).default('polling'),

    // Webhook (used when BOT_MODE=webhook)
    WEBHOOK_URL: z.string().url().optional(),
    WEBHOOK_SECRET_PATH: z
      .string()
      .min(8, 'WEBHOOK_SECRET_PATH must be at least 8 chars')
      .optional(),
    WEBHOOK_PORT: z.coerce.number().int().positive().default(8423),

    // Admin allowlist (comma-separated Telegram user IDs)
    ADMIN_USER_IDS: z
      .string()
      .min(1, 'ADMIN_USER_IDS is required (comma-separated Telegram user IDs)')
      .transform((v) =>
        v
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .map((s) => s.trim()),
      ),

    // Defaults
    DEFAULT_AUTO_DELETE_SECONDS: z.coerce.number().int().positive().default(86_400),
    AUTO_DELETE_SWEEPER_INTERVAL_MS: z.coerce.number().int().positive().default(3_000),

    // Ad broadcaster
    AD_BROADCAST_RATE_PER_SEC: z.coerce.number().int().positive().default(25),
    AD_BROADCAST_BATCH_SIZE: z.coerce.number().int().positive().default(100),
    AD_BROADCAST_MAX_ATTEMPTS: z.coerce.number().int().positive().default(4),

    // Optional bearer token protecting the Express /status endpoint
    STATUS_TOKEN: z.string().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.BOT_MODE === 'webhook') {
      if (!val.WEBHOOK_URL) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'WEBHOOK_URL is required when BOT_MODE=webhook',
          path: ['WEBHOOK_URL'],
        });
      }
      if (!val.WEBHOOK_SECRET_PATH) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'WEBHOOK_SECRET_PATH is required when BOT_MODE=webhook',
          path: ['WEBHOOK_SECRET_PATH'],
        });
      }
    }
  })
  .parse(process.env);

export const env = {
  ...parsed,
  /** Build a deep link for a raw access token. */
  deepLink: (token: string) => `https://t.me/${parsed.BOT_USERNAME}?start=${token}`,
  /** Webhook route mounted at /tg/<WEBHOOK_SECRET_PATH>. */
  webhookRoute: () => `/tg/${parsed.WEBHOOK_SECRET_PATH ?? 'webhook'}`,
  isAdmin: (telegramId: string | number) =>
    parsed.ADMIN_USER_IDS.includes(String(telegramId)),
} as const;

export type Env = typeof env;
