import 'server-only';
import { drizzle as drizzlePglite, type PgliteDatabase } from 'drizzle-orm/pglite';
import { drizzle as drizzlePg } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { PGlite } from '@electric-sql/pglite';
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
    const client = postgres(url, { max: 5, prepare: false, idle_timeout: 20, connect_timeout: 10 });
    return drizzlePg(client, { schema }) as unknown as DB;
  }
  if (process.env.VERCEL) throw new Error('Vercel üzerinde DATABASE_URL (Neon/Supabase PostgreSQL) tanımlanmalı.');
  const client = new PGlite(process.env.PGLITE_DIR || './.data/pglite');
  return drizzlePglite(client, { schema });
}

export const db: DB = g.__zkdb ?? (g.__zkdb = create());
export { schema };
