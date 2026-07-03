import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music, VolumeX, Volume2 } from 'lucide-react';

export function MusicPlayer() {
  const [playing, setPlaying] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const nodesRef = useRef<AudioNode[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => setShowHint(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  const buildAudio = useCallback(() => {
    const ctx = new AudioContext();
    ctxRef.current = ctx;

    // Master volume — very soft
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    masterRef.current = master;

    // Simple reverb via delay network
    const delay1 = ctx.createDelay(2);
    delay1.delayTime.value = 0.6;
    const delay2 = ctx.createDelay(2);
    delay2.delayTime.value = 1.2;
    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.25;
    master.connect(delay1);
    delay1.connect(delay2);
    delay2.connect(reverbGain);
    reverbGain.connect(ctx.destination);

    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.75;
    dryGain.connect(master);

    // Om frequencies — 136.1 Hz (cosmic Om) and harmonics
    const layers: Array<{ freq: number; type: OscillatorType; vol: number }> = [
      { freq: 136.1,  type: 'sine',     vol: 0.5  },  // Fundamental Om
      { freq: 272.2,  type: 'sine',     vol: 0.20 },  // Octave
      { freq: 204.15, type: 'sine',     vol: 0.12 },  // 3/2 harmonic
      { freq: 408.3,  type: 'sine',     vol: 0.06 },  // Upper harmonic
      { freq: 68.05,  type: 'sine',     vol: 0.30 },  // Sub bass Om
      { freq: 170.12, type: 'triangle', vol: 0.08 },  // Warmth
    ];

    const savedNodes: AudioNode[] = [master, delay1, delay2, reverbGain, dryGain];

    layers.forEach(({ freq, type, vol }, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.value = vol;

      // Very slow LFO per layer for organic "breathing" movement
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.04 + i * 0.007;
      lfoGain.gain.value = vol * 0.08;
      lfo.type = 'sine';
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);

      osc.connect(gain);
      gain.connect(dryGain);

      osc.start();
      lfo.start();

      savedNodes.push(osc, gain, lfo, lfoGain);
    });

    nodesRef.current = savedNodes;
    return { ctx, master };
  }, []);

  const startMusic = useCallback(() => {
    const { master } = buildAudio();
    const ctx = ctxRef.current!;
    // Fade in gently
    master.gain.setValueAtTime(0, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 3);
  }, [buildAudio]);

  const stopMusic = useCallback(() => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master) return;
    // Fade out then stop
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.5);
    setTimeout(() => {
      nodesRef.current.forEach((n) => {
        try { (n as OscillatorNode).stop?.(); } catch {}
        try { n.disconnect(); } catch {}
      });
      nodesRef.current = [];
      ctx.close();
      ctxRef.current = null;
      masterRef.current = null;
    }, 1600);
  }, []);

  const toggle = () => {
    setShowHint(false);
    if (playing) {
      stopMusic();
    } else {
      startMusic();
    }
    setPlaying((p) => !p);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="bg-card border border-secondary/40 rounded-xl px-4 py-2 shadow-lg text-sm font-serif text-accent whitespace-nowrap"
          >
            🎵 Play peaceful music
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggle}
        title={playing ? 'Pause music' : 'Play peaceful music'}
        className="w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-xl border-2 border-secondary flex items-center justify-center hover:bg-accent transition-colors relative"
      >
        {playing && (
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-secondary/50"
            animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          />
        )}
        {playing ? <Volume2 size={22} /> : <VolumeX size={22} />}
      </motion.button>
    </div>
  );
}
