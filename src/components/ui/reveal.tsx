'use client';
import { motion } from 'framer-motion';

export function Reveal({ children, delay = 0, className = '', y = 40 }: { children: React.ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }} transition={{ duration: 0.8, delay, ease: [0.2, 0.8, 0.2, 1] }}>
      {children}
    </motion.div>
  );
}

/** Büyük başlıkları satır satır maskeden yukarı kaydırarak açar.
 *  Görünürlük üst öğede izlenir (kırpılmış satırlar IntersectionObserver'a görünmez). */
export function SplitHeading({ lines, className = '', as = 'h2' }: { lines: string[]; className?: string; as?: 'h1' | 'h2' }) {
  const Tag = as === 'h1' ? motion.h1 : motion.h2;
  return (
    <Tag className={className} aria-label={lines.join(' ')} initial="hidden" whileInView="show" viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}>
      {lines.map((l, i) => (
        <span key={i} className="-mb-[0.22em] -mt-[0.3em] block overflow-hidden pb-[0.22em] pt-[0.3em]" aria-hidden>
          <motion.span className="block" variants={{ hidden: { y: '105%' }, show: { y: 0, transition: { duration: 0.9, ease: [0.2, 0.8, 0.2, 1] } } }}>{l}</motion.span>
        </span>
      ))}
    </Tag>
  );
}
