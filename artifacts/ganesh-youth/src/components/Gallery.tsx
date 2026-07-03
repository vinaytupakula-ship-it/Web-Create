import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import img1 from '@assets/IMG-20260628-WA0007_1783011086521.jpg';
import img2 from '@assets/IMG-20260628-WA0008_1783011086582.jpg';
import img3 from '@assets/IMG-20260628-WA0011_1783011086618.jpg';
import img4 from '@assets/IMG-20260628-WA0012_1783011086656.jpg';

const BASE = import.meta.env.BASE_URL;

type GalleryItem = { id: number; filename: string; originalName: string; mimeType: string };
type Photo = { src: string; caption: string; isVideo?: boolean };

const staticPhotos: Photo[] = [
  { src: img1, caption: 'Ganapati Bappa — Majestic Darshan' },
  { src: img2, caption: 'Ganesh Chaturthi Celebrations' },
  { src: img3, caption: 'Bappa with Blessings' },
  { src: img4, caption: 'Divine Presence — Team JSRFYA' },
];

export function Gallery() {
  const [selected, setSelected] = useState<number | null>(null);
  const [uploaded, setUploaded] = useState<Photo[]>([]);

  useEffect(() => {
    fetch(`${BASE}api/gallery`)
      .then((r) => r.json())
      .then((items: GalleryItem[]) => {
        setUploaded(items.map((item) => ({
          src: `${BASE}api/uploads/${item.filename}`,
          caption: item.originalName.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '),
          isVideo: item.mimeType.startsWith('video/'),
        })));
      })
      .catch(() => {});
  }, []);

  const allPhotos = [...staticPhotos, ...uploaded];

  return (
    <section className="py-24 px-4 bg-background">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-5xl font-serif text-accent mb-4">Ganapati Darshan</h2>
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="h-[1px] w-12 bg-secondary" />
            <span className="text-2xl text-secondary">ॐ</span>
            <div className="h-[1px] w-12 bg-secondary" />
          </div>
          <p className="text-muted-foreground text-lg">Blessed moments from our Ganesh Chaturthi celebrations.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {allPhotos.map((photo, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (index % 8) * 0.1, duration: 0.6 }}
              whileHover={{ scale: 1.03 }}
              onClick={() => setSelected(index)}
              className="relative rounded-xl overflow-hidden border-2 border-secondary/40 shadow-lg cursor-pointer aspect-[3/4] group"
            >
              {photo.isVideo ? (
                <video src={photo.src} className="w-full h-full object-cover" muted playsInline />
              ) : (
                <img src={photo.src} alt={photo.caption} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                <p className="text-white font-serif text-sm leading-snug">{photo.caption}</p>
              </div>
              {photo.isVideo && (
                <div className="absolute top-2 right-2 bg-black/60 rounded-full w-8 h-8 flex items-center justify-center">
                  <span className="text-white text-xs">▶</span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selected !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-2xl w-full rounded-2xl overflow-hidden border-4 border-secondary shadow-2xl"
            >
              {allPhotos[selected].isVideo ? (
                <video src={allPhotos[selected].src} className="w-full max-h-[80vh]" controls autoPlay />
              ) : (
                <img src={allPhotos[selected].src} alt={allPhotos[selected].caption} className="w-full object-contain max-h-[80vh]" />
              )}
              <div className="bg-card px-6 py-4 text-center">
                <p className="font-serif text-accent text-lg">{allPhotos[selected].caption}</p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="absolute top-3 right-3 bg-black/60 text-white rounded-full w-9 h-9 flex items-center justify-center text-xl hover:bg-black/80 transition-colors"
              >
                ✕
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
