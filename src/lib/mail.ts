import 'server-only';

type Mail = { to: string; subject: string; text: string };

/**
 * E-posta gönderimi için tek nokta. Varsayılan "console" sağlayıcısı e-postaları
 * sunucu konsoluna yazar. Resend için MAIL_PROVIDER=resend ve RESEND_API_KEY girin.
 * Başka bir sağlayıcı (SES, Postmark, SMTP) bu fonksiyona eklenebilir.
 */
export async function sendMail(m: Mail) {
  const provider = process.env.MAIL_PROVIDER || 'console';
  const from = process.env.MAIL_FROM || 'ZIKKIM <merhaba@zikkim.com>';
  if (provider === 'resend' && process.env.RESEND_API_KEY) {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: m.to, subject: m.subject, text: m.text }),
    });
    if (!r.ok) console.error('[mail] gönderilemedi', await r.text());
    return;
  }
  console.log(`\n[mail:console] → ${m.to}\nKonu: ${m.subject}\n${m.text}\n`);
}
