'use client';
import { motion } from 'framer-motion';
import { Logo } from './logo';
import { NazarEye } from './ornaments';

export function MemberCard({ name, no, since }: { name: string; no: number; since: string }) {
  return (
    <motion.div initial={{ rotateX: 30, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
      className="frame-metal relative aspect-[1.586/1] w-full max-w-md overflow-hidden bg-ink p-6 text-bone shadow-[0_30px_60px_-20px_rgba(0,0,0,.7)]">
      <div aria-hidden className="cini-pattern absolute inset-0 opacity-[0.14]" />
      <NazarEye className="absolute right-6 top-1/2 h-12 w-12 -translate-y-1/2" />
      <div className="relative flex items-start justify-between"><Logo className="h-8 w-[118px] text-bone" /><span className="label text-silver">CEMİYET ÜYESİ</span></div>
      <p className="display absolute bottom-16 left-6 text-5xl tracking-[0.06em]">N° {String(no).padStart(6, '0')}</p>
      <div className="absolute bottom-5 left-6 right-6 flex justify-between label text-silver">
        <span>{name.toLocaleUpperCase('tr-TR')}</span><span>{new Date(since).getFullYear()}&apos;DEN BERİ</span>
      </div>
    </motion.div>
  );
}
