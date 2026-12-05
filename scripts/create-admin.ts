import { connect } from './db';
import * as s from '../src/db/schema';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';

async function main() {
  const [email, password] = process.argv.slice(2);
  if (!email || !password || password.length < 10) {
    console.error('Kullanım: npm run admin:create -- e-posta@ornek.com "en-az-10-karakterlik-sifre"');
    process.exit(1);
  }
  const { db, close } = await connect();
  const e = email.trim().toLowerCase();
  const hash = await bcrypt.hash(password, 12);
  const [u] = await db.select().from(s.users).where(eq(s.users.email, e));
  if (u) await db.update(s.users).set({ role: 'admin', passwordHash: hash }).where(eq(s.users.id, u.id));
  else await db.insert(s.users).values({ email: e, name: 'Yönetici', role: 'admin', passwordHash: hash, kvkkAckAt: new Date() });
  console.log(`Yönetici hazır: ${e}`);
  await close();
}
main();
