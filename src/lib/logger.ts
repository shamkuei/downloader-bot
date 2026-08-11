import pino from 'pino';
import { env } from '../config/env.js';

/**
 * Single process-wide logger. `redact` hides any field literally named like a
 * secret so we never log a raw access token (we only store hashes anyway).
 */
export const logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    paths: [
      '*.token',
      '*.BOT_TOKEN',
      'token',
      'rawToken',
      '*.rawToken',
      '*.DATABASE_URL',
      'DATABASE_URL',
    ],
    censor: '[REDACTED]',
  },
  base: { service: 'downloader-bot' },
});
