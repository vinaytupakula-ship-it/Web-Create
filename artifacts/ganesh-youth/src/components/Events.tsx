import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, Calendar } from 'lucide-react';

// ──────────────────────────────────────────────
// Update this date each year before Ganesh Chaturthi
// 2026: September 14  |  2027: September 5
// ──────────────────────────────────────────────
const GANESH_CHATURTHI_DATE = new Date('2026-09-14T07:00:00');

const BASE = import.meta.env.BASE_URL;

type EventRow = { id: number; eventType: string; label: string; time: string; sortOrder: number };

const EVENT_META: Record<string, { icon: string; title: string; subtitle: string }> = {
  pooja:      { icon: '🪔', title: 'Pooja Timing',  subtitle: 'Daily Pooja Schedule' },
  annadanam:  { icon: '🍛', title: 'Annadanam',     subtitle: 'Sacred Community Meal' },
  nimarjanam: { icon: '🌊', title: 'Nimarjanam',    subtitle: 'Ganesh Visarjan' },
};

const EVENT_ORDER = ['pooja', 'annadanam', 'nimarjanam'];

function groupEvents(rows: EventRow[]) {
  const map: Record<string, EventRow[]> = {};
  for (const row of rows) {
    if (!map[row.eventType]) map[row.eventType] = [];
    map[row.eventType].push(row);
  }
  return EVENT_ORDER.filter((k) => map[k]).map((k) => ({ type: k, rows: map[k] }));
}

function useCountdown(target: Date) {
  const calc = () => {
    const diff = target.getTime() - Date.now();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    };
  };
  const [time, setTime] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setTime(calc()), 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

function CountdownBox({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="bg-primary text-primary-foreground rounded-xl w-20 h-20 md:w-24 md:h-24 flex items-center justify-center shadow-lg border-2 border-secondary">
        <span className="text-3xl md:text-4xl font-serif font-bold tabular-nums">
          {String(value).padStart(2, '0')}
        </span>
      </div>
      <span className="mt-2 text-xs md:text-sm text-muted-foreground font-sans uppercase tracking-widest">{label}</span>
    </div>
  );
}

export function Events() {
  const { days, hours, minutes, seconds } = useCountdown(GANESH_CHATURTHI_DATE);
  const [events, setEvents] = useState<EventRow[]>([]);

  useEffect(() => {
    fetch(`${BASE}api/events`)
      .then((r) => r.json())
      .then((rows: EventRow[]) => setEvents(rows))
      .catch(() => {});
  }, []);

  const groups = groupEvents(events);

  return (
    <section className="py-24 px-4 bg-card border-y border-secondary/20">
      <div className="max-w-6xl mx-auto">

        {/* Countdown */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <h2 className="text-3xl md:text-5xl font-serif text-accent mb-3">Ganesh Chaturthi 2026</h2>
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="h-[1px] w-12 bg-secondary" />
            <Calendar className="text-secondary" size={22} />
            <div className="h-[1px] w-12 bg-secondary" />
          </div>
          <p className="text-muted-foreground mb-10 font-serif text-lg">
            September 14, 2026 — Bappa is coming!
          </p>
          <div className="flex items-start justify-center gap-4 md:gap-8">
            <CountdownBox value={days} label="Days" />
            <span className="text-4xl font-serif text-secondary mt-5">:</span>
            <CountdownBox value={hours} label="Hours" />
            <span className="text-4xl font-serif text-secondary mt-5">:</span>
            <CountdownBox value={minutes} label="Minutes" />
            <span className="text-4xl font-serif text-secondary mt-5">:</span>
            <CountdownBox value={seconds} label="Seconds" />
          </div>
        </motion.div>

        {/* Divider */}
        <div className="flex items-center justify-center gap-4 mb-16">
          <div className="h-[1px] flex-1 bg-secondary/30" />
          <span className="text-3xl text-secondary font-serif">ॐ</span>
          <div className="h-[1px] flex-1 bg-secondary/30" />
        </div>

        {/* Event cards */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-serif text-accent mb-2">Festival Events</h2>
          <p className="text-muted-foreground">Programme schedule for Ganesh Chaturthi celebrations</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {groups.map(({ type, rows }, index) => {
            const meta = EVENT_META[type] ?? { icon: '📋', title: type, subtitle: '' };
            const hasAnyTime = rows.some((r) => r.time.trim() !== '');
            return (
              <motion.div
                key={type}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.12, duration: 0.5 }}
                className="bg-background rounded-xl border-2 border-secondary/30 shadow-md overflow-hidden hover:border-secondary transition-colors"
              >
                <div className="bg-primary/10 border-b border-secondary/20 px-6 py-4 flex items-center gap-3">
                  <span className="text-3xl">{meta.icon}</span>
                  <div>
                    <h3 className="font-serif text-xl text-accent font-bold leading-tight">{meta.title}</h3>
                    <p className="text-sm text-muted-foreground font-sans">{meta.subtitle}</p>
                  </div>
                </div>
                <div className="px-6 py-4 space-y-3">
                  {rows.map((row) => (
                    <div key={row.id} className="flex items-center justify-between border-b border-dashed border-secondary/20 pb-2 last:border-0">
                      <span className="text-sm font-sans text-foreground/80 flex items-center gap-2">
                        <Clock size={13} className="text-secondary flex-shrink-0" />
                        {row.label}
                      </span>
                      <span className="text-sm font-serif font-bold text-primary whitespace-nowrap ml-2">
                        {row.time.trim() || <span className="text-muted-foreground font-sans font-normal text-xs italic">TBA</span>}
                      </span>
                    </div>
                  ))}
                  {!hasAnyTime && (
                    <p className="text-xs text-muted-foreground italic font-sans text-center pt-1">
                      Timings will be announced soon
                    </p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-muted-foreground text-sm mt-8 italic font-sans"
        >
          Timings are approximate and may vary. Follow our Instagram for live updates.
        </motion.p>
      </div>
    </section>
  );
}
