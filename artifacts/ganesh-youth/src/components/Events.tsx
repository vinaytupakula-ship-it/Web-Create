import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, Calendar, Star } from 'lucide-react';

// ──────────────────────────────────────────────
// Update this date each year before Ganesh Chaturthi
// 2026: August 17  |  2027: September 5
// ──────────────────────────────────────────────
const GANESH_CHATURTHI_DATE = new Date('2026-08-17T07:00:00');

function useCountdown(target: Date) {
  const calc = () => {
    const now = new Date();
    const diff = target.getTime() - now.getTime();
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

const events = [
  {
    icon: '🌅',
    title: 'Pratah Pooja',
    subtitle: 'Morning Prayers',
    timings: [
      { label: 'Suprabhata Seva', time: '5:30 AM' },
      { label: 'Abhishekam', time: '6:00 AM' },
      { label: 'Alankara Darshanam', time: '7:00 AM' },
    ],
  },
  {
    icon: '☀️',
    title: 'Madhyahna Pooja',
    subtitle: 'Noon Rituals',
    timings: [
      { label: 'Maha Aarti', time: '12:00 PM' },
      { label: 'Naivedyam', time: '12:30 PM' },
      { label: 'Prasad Vitaranam', time: '1:00 PM' },
    ],
  },
  {
    icon: '🍛',
    title: 'Annadanam',
    subtitle: 'Sacred Community Meal',
    timings: [
      { label: 'Annadanam Starts', time: '12:00 PM' },
      { label: 'Open to All Devotees', time: 'All Day' },
      { label: 'Evening Annadanam', time: '6:00 PM' },
    ],
  },
  {
    icon: '🌙',
    title: 'Sandhya Pooja',
    subtitle: 'Evening Prayers & Aarti',
    timings: [
      { label: 'Sandhya Aarti', time: '7:00 PM' },
      { label: 'Bhajan & Kirtan', time: '7:30 PM' },
      { label: 'Cultural Programs', time: '8:00 PM' },
    ],
  },
  {
    icon: '🌊',
    title: 'Nimarjanam',
    subtitle: 'Ganesh Visarjan',
    timings: [
      { label: 'Final Aarti', time: '9:00 AM' },
      { label: 'Shobha Yatra (Procession)', time: '10:00 AM' },
      { label: 'Visarjan', time: '11:00 AM' },
    ],
  },
];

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
            August 17, 2026 — Bappa is coming!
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

        {/* Events grid */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-serif text-accent mb-2">Festival Events</h2>
          <p className="text-muted-foreground">Programme schedule for Ganesh Chaturthi celebrations</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event, index) => (
            <motion.div
              key={event.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="bg-background rounded-xl border-2 border-secondary/30 shadow-md overflow-hidden hover:border-secondary transition-colors"
            >
              <div className="bg-primary/10 border-b border-secondary/20 px-6 py-4 flex items-center gap-3">
                <span className="text-3xl">{event.icon}</span>
                <div>
                  <h3 className="font-serif text-xl text-accent font-bold leading-tight">{event.title}</h3>
                  <p className="text-sm text-muted-foreground font-sans">{event.subtitle}</p>
                </div>
              </div>
              <div className="px-6 py-4 space-y-3">
                {event.timings.map((t) => (
                  <div key={t.label} className="flex items-center justify-between border-b border-dashed border-secondary/20 pb-2 last:border-0">
                    <span className="text-sm font-sans text-foreground/80 flex items-center gap-2">
                      <Clock size={13} className="text-secondary flex-shrink-0" />
                      {t.label}
                    </span>
                    <span className="text-sm font-serif font-bold text-primary whitespace-nowrap ml-2">{t.time}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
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
