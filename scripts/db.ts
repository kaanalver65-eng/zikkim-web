// Komut satırı betikleri için bağlantı (server-only içermez)
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { drizzle as drizzlePg } from 'drizzle-orm/postgres-js';
import { migrate as migratePglite } from 'drizzle-orm/pglite/migrator';
import { migrate as migratePg } from 'drizzle-orm/postgres-js/migrator';
import { PGlite } from '@electric-sql/pglite';
import postgres from 'postgres';
import * as schema from '../src/db/schema';
import fs from 'node:fs';
import { resolveDatabaseUrl } from '../src/lib/db-url';

export function loadEnv() {
  for (const f of ['.env.local', '.env']) {
    if (!fs.existsSync(f)) continue;
    for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^"|"$/g, '');
    }
  }
}

export async function connect() {
  loadEnv();
  const url = resolveDatabaseUrl();
  if (url && url.startsWith('postgres')) {
    const client = postgres(url, { max: 1, prepare: false });
    const db = drizzlePg(client, { schema });
    return { db: db as any, migrate: () => migratePg(db, { migrationsFolder: './drizzle' }), close: () => client.end() };
  }
  if (process.env.VERCEL) throw new Error(`Vercel build: veritabanı adresi bulunamadı (DATABASE_URL / POSTGRES_URL). Storage sekmesinden Neon Postgres'i bu projeye bağlayıp yeniden deploy edin. Görülen değişkenler: ${Object.keys(process.env).filter((k) => /DATABASE|POSTGRES|PG/.test(k)).join(', ') || 'yok'}`);
  fs.mkdirSync('./.data', { recursive: true });
  const client = new PGlite(process.env.PGLITE_DIR || './.data/pglite');
  const db = drizzlePglite(client, { schema });
  return { db: db as any, migrate: () => migratePglite(db, { migrationsFolder: './drizzle' }), close: () => client.close() };
}
