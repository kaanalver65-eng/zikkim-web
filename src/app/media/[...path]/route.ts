import fs from 'node:fs/promises';
import path from 'node:path';
import { UPLOAD_DIR } from '@/lib/uploads';

const TYPES: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif', svg: 'image/svg+xml', gif: 'image/gif', ico: 'image/x-icon', mp4: 'video/mp4', webm: 'video/webm' };

export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const rel = (await params).path.join('/');
  if (!/^[a-z0-9-]+\.[a-z0-9]+$/i.test(rel)) return new Response('Bulunamadı', { status: 404 });
  const file = path.join(UPLOAD_DIR, rel);
  try {
    const buf = await fs.readFile(file);
    const ext = rel.split('.').pop()!.toLowerCase();
    return new Response(new Uint8Array(buf), { headers: {
      'Content-Type': TYPES[ext] ?? 'application/octet-stream', 'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox", 'X-Content-Type-Options': 'nosniff',
    } });
  } catch { return new Response('Bulunamadı', { status: 404 }); }
}
