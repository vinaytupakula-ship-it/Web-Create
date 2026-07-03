import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pause, Play } from 'lucide-react';

const YOUTUBE_VIDEO_ID = 're88S-5fpmA';

export function MusicPlayer() {
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YT.Player | null>(null);
  const triedAutoplay = useRef(false);

  // Start the YouTube player once it's ready
  const tryAutoplay = () => {
    if (!playerRef.current || triedAutoplay.current) return;
    triedAutoplay.current = true;
    try {
      playerRef.current.setVolume(85);
      playerRef.current.playVideo();
      setPlaying(true);
      setAutoplayBlocked(false);
    } catch {
      setAutoplayBlocked(true);
    }
  };

  // If autoplay was blocked, play on first user interaction
  useEffect(() => {
    if (!autoplayBlocked) return;
    const handler = () => {
      if (!playerRef.current || playing) return;
      playerRef.current.setVolume(85);
      playerRef.current.playVideo();
      setPlaying(true);
      setAutoplayBlocked(false);
    };
    window.addEventListener('click', handler, { once: true });
    window.addEventListener('touchstart', handler, { once: true });
    window.addEventListener('scroll', handler, { once: true, passive: true });
    return () => {
      window.removeEventListener('click', handler);
      window.removeEventListener('touchstart', handler);
      window.removeEventListener('scroll', handler);
    };
  }, [autoplayBlocked, playing]);

  useEffect(() => {
    if (!containerRef.current) return;

    const initPlayer = () => {
      if (!containerRef.current) return;
      playerRef.current = new window.YT.Player(containerRef.current, {
        videoId: YOUTUBE_VIDEO_ID,
        playerVars: {
          autoplay: 1,
          controls: 0,
          loop: 1,
          playlist: YOUTUBE_VIDEO_ID,
          modestbranding: 1,
          rel: 0,
          iv_load_policy: 3,
          mute: 0,
        },
        events: {
          onReady: (event) => {
            setReady(true);
            event.target.setVolume(85);
            event.target.playVideo();
            // Give a moment; if still not playing, mark blocked
            setTimeout(() => {
              const state = playerRef.current?.getPlayerState?.();
              if (state !== 1 /* PLAYING */) {
                setAutoplayBlocked(true);
              } else {
                setPlaying(true);
              }
            }, 1500);
          },
          onStateChange: (event) => {
            setPlaying(event.data === 1 /* YT.PlayerState.PLAYING */);
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(tag);
      (window as any).onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      try { playerRef.current?.destroy(); } catch {}
    };
  }, []);

  const toggle = () => {
    if (!playerRef.current) return;
    setAutoplayBlocked(false);
    if (playing) {
      playerRef.current.pauseVideo();
    } else {
      playerRef.current.setVolume(85);
      playerRef.current.playVideo();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      {/* Hidden YouTube iframe */}
      <div
        ref={containerRef}
        className="absolute opacity-0 pointer-events-none"
        style={{ width: 1, height: 1 }}
      />

      {/* "Tap to play" prompt shown when autoplay is blocked */}
      <AnimatePresence>
        {autoplayBlocked && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="bg-primary text-primary-foreground rounded-xl px-4 py-2 shadow-lg text-sm font-serif whitespace-nowrap"
          >
            🎵 Tap anywhere to play music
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
