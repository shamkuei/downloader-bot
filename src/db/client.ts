import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema/index.js';
import { env } from '../config/env.js';

/**
 * postgres-js connection pool. Used both for Drizzle and for raw SQL
 * (advisory locks, COPY-free bulk inserts) via `sql`.
 */
export const sql = postgres(env.DATABASE_URL, {
  max: 10,
  prepare: false,
});

export const db = drizzle(sql, { schema });

export { schema };
