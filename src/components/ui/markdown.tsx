// Yönetim panelinde düzenlenen metinler için küçük ve güvenli Markdown işleyici
// (HTML enjekte edilmez). Destek: ## / ### başlık, - liste, > alıntı, **kalın**, [bağlantı](url)
import React from 'react';

function inline(s: string, key: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[(.+?)\]\((\/[^)\s]*|https?:\/\/[^)\s]+)\)/g;
  let last = 0; let m: RegExpExecArray | null; let i = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    if (m[1]) out.push(<strong key={`${key}b${i++}`}>{m[1]}</strong>);
    else out.push(<a key={`${key}a${i++}`} href={m[3]} rel={m[3].startsWith('http') ? 'noopener noreferrer' : undefined}>{m[2]}</a>);
    last = re.lastIndex;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

export function Markdown({ text }: { text: string }) {
  const blocks = text.replace(/\r/g, '').split(/\n{2,}/);
  return (
    <div className="prose-zk">
      {blocks.map((b, i) => {
        const k = `m${i}`;
        if (b.startsWith('### ')) return <h3 key={k}>{inline(b.slice(4), k)}</h3>;
        if (b.startsWith('## ')) return <h2 key={k}>{inline(b.slice(3), k)}</h2>;
        if (b.startsWith('> ')) return <blockquote key={k}>{inline(b.replace(/^> ?/gm, ''), k)}</blockquote>;
        if (/^- /m.test(b) && b.split('\n').every((l) => l.startsWith('- '))) {
          return <ul key={k}>{b.split('\n').map((l, j) => <li key={j}>{inline(l.slice(2), `${k}${j}`)}</li>)}</ul>;
        }
        return <p key={k}>{b.split('\n').flatMap((l, j) => (j ? [<br key={`${k}br${j}`} />, ...inline(l, `${k}${j}`)] : inline(l, `${k}${j}`)))}</p>;
      })}
    </div>
  );
}
