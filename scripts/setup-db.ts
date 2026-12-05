import { connect } from './db';
import { execSync } from 'node:child_process';

async function main() {
  const { migrate, close } = await connect();
  await migrate();
  console.log('Şema güncel.');
  await close();
  execSync('npx tsx scripts/seed.ts', { stdio: 'inherit' });
}
main().catch((e) => { console.error(e); process.exit(1); });
