/**
 * Veritabanı adresini bulur. Vercel'in Neon / Supabase / Postgres entegrasyonları değişkene
 * farklı adlar (ve isteğe bağlı önekler) verebildiği için yaygın adların hepsine bakılır.
 */
export function resolveDatabaseUrl(env: Record<string, string | undefined> = process.env): string | undefined {
  const direct = env.DATABASE_URL || env.POSTGRES_URL || env.POSTGRES_PRISMA_URL || env.NEON_DATABASE_URL;
  if (direct && direct.startsWith('postgres')) return direct;
  for (const [k, v] of Object.entries(env)) {
    if (v && v.startsWith('postgres') && /(DATABASE_URL|POSTGRES_URL)$/.test(k) && !/UNPOOLED|NON_POOLING/.test(k)) return v;
  }
  return undefined;
}
