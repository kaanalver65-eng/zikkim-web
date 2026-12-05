import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

/**
 * Yönetim panelinden yüklenen dosyalar varsayılan olarak .data/uploads klasörüne yazılır
 * ve /media/... adresinden sunulur. Sunucusuz ortamlarda (Vercel vb.) dosya sistemi kalıcı
 * olmadığından bu fonksiyonu Supabase Storage / S3 / R2 ile değiştirin (README).
 */
export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || './.data/uploads');
const ALLOWED: Record<string, string> = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/svg+xml': 'svg', 'image/gif': 'gif',
  'image/x-icon': 'ico', 'image/vnd.microsoft.icon': 'ico', 'video/mp4': 'mp4', 'video/webm': 'webm',
};
export const MAX_UPLOAD = 25 * 1024 * 1024;

export async function saveUpload(file: File): Promise<string> {
  const ext = ALLOWED[file.type];
  if (!ext) throw new Error(`Desteklenmeyen dosya türü: ${file.type || 'bilinmiyor'}`);
  if (file.size > MAX_UPLOAD) throw new Error('Dosya 25 MB sınırını aşıyor.');
  const buf = Buffer.from(await file.arrayBuffer());
  if (ext === 'svg') {
    const txt = buf.toString('utf8');
    if (/<script|on\w+\s*=|javascript:|<foreignObject/i.test(txt)) throw new Error('SVG dosyası güvenli değil (script/olay içeriyor).');
  }
  const name = `${Date.now().toString(36)}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
  // Vercel Blob bağlıysa (BLOB_READ_WRITE_TOKEN ya da OIDC ile BLOB_STORE_ID otomatik gelir) dosyalar oraya yazılır.
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) {
    const { put } = await import('@vercel/blob');
    const pathname = `uploads/${name}`;
    // Blob deposu "Public" ise doğrudan CDN adresi, "Private" ise /media/b/... üzerinden sunulur.
    if (process.env.BLOB_ACCESS !== 'private') {
      try {
        const r = await put(pathname, buf, { access: 'public', contentType: file.type });
        return r.url;
      } catch (e) {
        if (!/private|access/i.test((e as Error).message)) throw e;
      }
    }
    await put(pathname, buf, { access: 'private', contentType: file.type });
    return `/media/b/${pathname}`;
  }
  if (process.env.VERCEL) throw new Error('Vercel\'de görsel yüklemek için Storage > Blob deposu bağlanmalı.');
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
  return `/media/${name}`;
}
