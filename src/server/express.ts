import express, { type Express, type RequestHandler } from 'express';
import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';

export interface ServerOptions {
  /** Telegram mounts updates here in webhook mode (e.g. /tg/<secret>). */
  webhookRoute?: string;
  /** grammY `webhookCallback(bot, 'express')` handler, mounted at webhookRoute. */
  webhookHandler?: RequestHandler;
}

/** Builds the Express app: /health always; webhook route only in webhook mode. */
export function createServer(opts: ServerOptions = {}): Express {
  const app = express();
  app.use(express.json());

  if (opts.webhookRoute && opts.webhookHandler) {
    app.post(opts.webhookRoute, opts.webhookHandler);
    logger.info({ route: opts.webhookRoute }, 'telegram webhook mounted');
  }

  app.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'downloader-bot', mode: env.BOT_MODE });
  });

  app.use((req, res) => {
    logger.warn({ method: req.method, path: req.path }, 'unknown route');
    res.status(404).json({ ok: false, error: 'not found' });
  });

  return app;
}
