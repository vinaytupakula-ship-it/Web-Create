import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music2, Pause, Play } from 'lucide-react';

const YOUTUBE_VIDEO_ID = 're88S-5fpmA';

export function MusicPlayer() {
  const [playing, setPlaying] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [ready, setReady] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const playerRef = useRef<YT.Player | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowHint(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;

    const loadYT = () => {
      if (!containerRef.current) return;
      playerRef.current = new window.YT.Player(containerRef.current, {
        videoId: YOUTUBE_VIDEO_ID,
        playerVars: {
          autoplay: 0,
          controls: 0,
          loop: 1,
          playlist: YOUTUBE_VIDEO_ID,
          modestbranding: 1,
          rel: 0,
          iv_load_policy: 3,
        },
        events: {
          onReady: () => setReady(true),
        },
      });
    };

    if (window.YT && window.YT.Player) {
      loadYT();
    } else {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(tag);
      (window as any).onYouTubeIframeAPIReady = loadYT;
    }

    return () => {
      try { playerRef.current?.destroy(); } catch {}
    };
  }, []);

  const toggle = () => {
    if (!playerRef.current) return;
    setShowHint(false);
    if (playing) {
      playerRef.current.pauseVideo();
      setPlaying(false);
    } else {
      playerRef.current.setVolume(85);
      playerRef.current.playVideo();
      setPlaying(true);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      {/* Hidden YouTube player */}
      <div
        ref={containerRef}
        className="absolute opacity-0 pointer-events-none"
        style={{ width: 1, height: 1 }}
      />

      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="bg-card border border-secondary/40 rounded-xl px-4 py-2 shadow-lg text-sm font-serif text-accent whitespace-nowrap"
          >
            🎵 Vakratunda Mahakaya
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggle}
        disabled={!ready}
        title={playing ? 'Pause music' : 'Play Vakratunda Mahakaya'}
        className="w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-xl border-2 border-secondary flex items-center justify-center hover:bg-accent transition-colors relative disabled:opacity-50"
      >
        {playing && (
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-secondary/50"
            animate={{ scale: [1, 1.45, 1], opacity: [0.7, 0, 0.7] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}
        {playing ? <Pause size={22} /> : <Play size={22} className="ml-0.5" />}
      </motion.button>
    </div>
  );
}

declare global {
  interface Window {
    YT: typeof YT;
    onYouTubeIframeAPIReady: () => void;
  }
}
