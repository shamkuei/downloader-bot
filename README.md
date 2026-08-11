# downloader-bot

A Telegram content-downloader bot. An admin uploads media (video, images, documents, …),
packages it into **secure, tokenized deep links**, and end users receive the content **only**
by opening that deep link in Telegram. Each link is configurable (enable/disable, expiry,
max uses, auto-delete, forward-control). The bot also tracks **analytics** and supports
**advertising broadcasts** with proper rate-limit handling.

## Stack

- Node.js 20+ / TypeScript (strict, ESM)
- Express.js (Telegram webhook, `/health`, `/status`)
- grammY (bot framework; conversations + session for the admin panel)
- Drizzle ORM + postgres-js, PostgreSQL 16
- Vitest for unit tests

## Setup

1. **Install deps**
   ```bash
   pnpm install
   ```
2. **Database** — point `DATABASE_URL` at a Postgres 16 instance.
   - Local dev here uses the host Postgres: `postgresql://aliz@127.0.0.1:5432/downloader_bot`
     (create the DB once: `psql -h 127.0.0.1 -U aliz -d postgres -c 'create database downloader_bot;'`).
   - Elsewhere: `docker compose up -d postgres`.
3. **Configure** `.env` (copy from `.env.example`): set `BOT_TOKEN`, `BOT_USERNAME`, and
   `ADMIN_USER_IDS` (your Telegram user ID — find it via `@userinfobot`).
4. **Run migrations**
   ```bash
   pnpm db:push   # dev
   # or: pnpm db:generate && pnpm db:migrate   # reviewed SQL migrations
   ```
5. **Dev server**
   ```bash
   pnpm dev       # BOT_MODE=polling by default
   curl localhost:8423/health   # -> {"ok":true,...}
   ```

## Scripts

| Script | Purpose |
| --- | --- |
| `pnpm dev` | Run via `tsx watch` (polling) |
| `pnpm build` / `pnpm start` | Compile to `dist/` and run in production (webhook) |
| `pnpm typecheck` | `tsc --noEmit` over src + tests |
| `pnpm db:push` / `db:generate` / `db:migrate` / `db:studio` | Drizzle Kit |
| `pnpm test` / `pnpm test:watch` | Vitest |

## Status

Incremental build in progress — see `~/.claude/plans/build-a-telegram-content-proud-wombat.md`.
