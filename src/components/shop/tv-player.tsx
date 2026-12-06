'use client';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IconClose, IconPlay } from '@/components/ui/icons';
import { VIDEO_CATEGORIES } from '@/lib/constants';
import type { VideoItem } from '@/components/home/sections';

export function TvBrowser({ videos, initial }: { videos: VideoItem[]; initial?: number }) {
  const [cat, setCat] = useState<string | null>(null);
  const [playing, setPlaying] = useState<VideoItem | null>(videos.find((v) => v.id === initial) ?? null);
  const list = cat ? videos.filter((v) => v.category === cat) : videos;
  return (
    <>
      <div className="no-scrollbar mb-10 flex gap-2 overflow-x-auto">
        <button onClick={() => setCat(null)} className={`label shrink-0 border px-4 py-2.5 ${!cat ? 'border-bone bg-bone text-ink' : 'border-bone/25 hover:border-bone'}`}>Tümü</button>
        {Object.entries(VIDEO_CATEGORIES).map(([k, l]) => <button key={k} onClick={() => setCat(k)} className={`label shrink-0 border px-4 py-2.5 ${cat === k ? 'border-bone bg-bone text-ink' : 'border-bone/25 hover:border-bone'}`}>{l}</button>)}
      </div>
      {list.length === 0 ? <p className="display py-20 text-center text-4xl text-bone/40 md:text-6xl">BU KATEGORİDE HENÜZ YAYIN YOK.</p> : (
        <div className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((v) => (
            <button key={v.id} onClick={() => setPlaying(v)} className="group text-left">
              <div className="frame-metal relative aspect-video overflow-hidden bg-coal">
                <span className="label absolute left-3 top-3 z-10 bg-ink/80 px-2 py-1">BÖLÜM {String(videos.length - videos.indexOf(v)).padStart(2, '0')}</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {(v.thumbnail || v.youtubeId) && <img src={v.thumbnail || `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-100" />}
                <span className="absolute inset-0 flex items-center justify-center"><span className="flex h-14 w-14 items-center justify-center rounded-full border border-bone/60 bg-ink/50 backdrop-blur-sm transition-transform group-hover:scale-110"><IconPlay /></span></span>
                {v.duration && <span className="label absolute bottom-2 right-2 bg-ink px-1.5 py-0.5">{v.duration}</span>}
              </div>
              <p className="label mt-4 text-silver">{VIDEO_CATEGORIES[v.category] ?? v.category}</p>
              <p className="mt-1 font-display text-2xl uppercase">{v.title}</p>
            </button>
          ))}
        </div>
      )}
      <AnimatePresence>
        {playing && (
          <motion.div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label={playing.title}>
            <button onClick={() => setPlaying(null)} className="absolute right-4 top-4 p-2" aria-label="Kapat"><IconClose className="h-7 w-7" /></button>
            <motion.div className="w-full max-w-6xl" initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} transition={{ ease: [0.2, 0.8, 0.2, 1], duration: 0.5 }}>
              <div className="aspect-video bg-ink">
                {playing.youtubeId ? (
                  <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${playing.youtubeId}?autoplay=1&rel=0&modestbranding=1`} title={playing.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
                ) : playing.videoUrl ? <video className="h-full w-full" src={playing.videoUrl} controls autoPlay playsInline /> : null}
              </div>
              <p className="display mt-5 text-4xl">{playing.title}</p>
              {playing.description && <p className="mt-2 max-w-2xl text-bone/70">{playing.description}</p>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
