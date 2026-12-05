'use client';
import { motion } from 'framer-motion';
import { Logo } from './logo';

export function MemberCard({ name, no, since }: { name: string; no: number; since: string }) {
  return (
    <motion.div initial={{ rotateX: 30, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
      className="grain relative aspect-[1.586/1] w-full max-w-md overflow-hidden bg-blood p-6 text-paper shadow-[0_30px_60px_-20px_rgba(0,0,0,.7)]">
      <div className="flex items-start justify-between"><Logo className="h-7 w-24 text-paper" /><span className="label">CEMİYET ÜYESİ</span></div>
      <p className="display absolute bottom-16 left-6 text-6xl tracking-wider">NO. {String(no).padStart(6, '0')}</p>
      <div className="absolute bottom-5 left-6 right-6 flex justify-between label text-paper/80">
        <span>{name.toLocaleUpperCase('tr-TR')}</span><span>{new Date(since).getFullYear()}&apos;DEN BERİ</span>
      </div>
    </motion.div>
  );
}
