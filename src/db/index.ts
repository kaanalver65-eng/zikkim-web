import 'server-only';
import { drizzle as drizzlePglite, type PgliteDatabase } from 'drizzle-orm/pglite';
import { drizzle as drizzlePg } from 'drizzle-orm/postgres-js';
import * as schema from './schema';
import { resolveDatabaseUrl } from '@/lib/db-url';

/**
 * DATABASE_URL tanımlıysa gerçek PostgreSQL (Supabase, Neon, RDS...) kullanılır.
 * Tanımlı değilse .data/pglite klasöründe gömülü PostgreSQL (PGlite) çalışır;
 * böylece proje hiçbir harici servis kurmadan yerelde açılır. Şema aynıdır.
 */
type DB = PgliteDatabase<typeof schema>;

const g = globalThis as unknown as { __zkdb?: DB };

function create(): DB {
  const url = resolveDatabaseUrl();
  if (url && url.startsWith('postgres')) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const postgres = require('postgres');
    const client = postgres(url, { max: 10, prepare: false });
    return drizzlePg(client, { schema }) as unknown as DB;
  }
  if (process.env.VERCEL) throw new Error('Vercel üzerinde DATABASE_URL (Neon/Supabase PostgreSQL) tanımlanmalı.');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { PGlite } = require('@electric-sql/pglite');
  const client = new PGlite(process.env.PGLITE_DIR || './.data/pglite');
  return drizzlePglite(client, { schema });
}

export const db: DB = g.__zkdb ?? (g.__zkdb = create());
export { schema };
