'use client';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Logo } from '@/components/ui/logo';

/** Oturum başına bir kez gösterilen kısa marka açılışı. Hareketi azalt tercihinde gösterilmez. */
export function LoadingScreen() {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (reduce) return;
    try { if (sessionStorage.getItem('zk-intro')) return; sessionStorage.setItem('zk-intro', '1'); } catch { return; }
    setShow(true);
    const t = setTimeout(() => setShow(false), 1500);
    return () => clearTimeout(t);
  }, [reduce]);
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="fixed inset-0 z-[200] flex items-center justify-center bg-ink" onClick={() => setShow(false)}
          exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.7, ease: [0.7, 0, 0.2, 1] }}>
          <div className="w-[70vw] max-w-[640px] overflow-hidden">
            <motion.div initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}>
              <Logo className="aspect-[2.94/1] w-full text-bone" />
            </motion.div>
          </div>
          <motion.p className="label absolute bottom-10 text-bone/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            NORMAL OLMAK SUSATIR.
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
