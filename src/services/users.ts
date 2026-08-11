import { sql } from 'drizzle-orm';
import { db } from '../db/client.js';
import { users, type User } from '../db/schema/index.js';
import { env } from '../config/env.js';

export interface FromInfo {
  id: number;
  is_bot?: boolean;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}

/**
 * Insert or update the user row for a Telegram `from`, keeping name/username
 * fresh and `is_admin` in sync with the env allowlist. Returns the row.
 */
export async function ensureUser(from: FromInfo): Promise<User> {
  const isAdmin = env.isAdmin(from.id);
  const [row] = await db
    .insert(users)
    .values({
      telegramId: from.id,
      isBot: from.is_bot ?? false,
      firstName: from.first_name ?? null,
      lastName: from.last_name ?? null,
      username: from.username ?? null,
      languageCode: from.language_code ?? null,
      isAdmin,
    })
    .onConflictDoUpdate({
      target: users.telegramId,
      set: {
        lastSeenAt: sql`now()`,
        isAdmin,
        username: from.username ?? null,
        firstName: from.first_name ?? null,
        lastName: from.last_name ?? null,
        languageCode: from.language_code ?? null,
      },
    })
    .returning();
  if (!row) throw new Error('ensureUser: no row returned');
  return row;
}

/** Look up a user by Telegram ID, or null if they've never interacted. */
export async function findUserByTelegramId(telegramId: number): Promise<User | undefined> {
  const [row] = await db.select().from(users).where(sql`${users.telegramId} = ${telegramId}`).limit(1);
  return row;
}

/** Mark a user blocked (e.g. after a 403 from Telegram) and record when. */
export async function markUserBlocked(userId: number): Promise<void> {
  await db
    .update(users)
    .set({ isBlocked: true, blockedAt: sql`now()` })
    .where(sql`${users.id} = ${userId}`);
}
