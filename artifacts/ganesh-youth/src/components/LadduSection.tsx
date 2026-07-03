import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const BASE = import.meta.env.BASE_URL;

export function LadduSection() {
  const [weight, setWeight] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BASE}api/config/ladduWeight`)
      .then((r) => r.json())
      .then((d) => { setWeight(d.value ?? ''); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="py-20 px-4 bg-background relative overflow-hidden">
      <div className="absolute left-0 top-0 -translate-x-1/3 -translate-y-1/3 opacity-[0.025] text-[35vw] font-serif select-none pointer-events-none text-secondary">
        🪔
      </div>

      <div className="max-w-3xl mx-auto relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <h2 className="text-3xl md:text-5xl font-serif text-accent mb-3">
            This Year's Modak Prasad
          </h2>
          <div className="flex items-center justify-center gap-4 mb-8">
            <div className="h-[1px] w-12 bg-secondary" />
            <span className="text-3xl">🟡</span>
            <div className="h-[1px] w-12 bg-secondary" />
          </div>

          <p className="text-muted-foreground font-sans mb-10 max-w-lg mx-auto text-base">
            Bappa's favourite sweet — lovingly prepared as prasad for all devotees during Ganesh Chaturthi 2026.
          </p>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-block bg-card border-2 border-secondary/40 rounded-2xl shadow-xl px-12 py-10"
          >
            <p className="text-sm text-muted-foreground font-sans uppercase tracking-widest mb-3">Total Laddu Weight</p>

            {loading ? (
              <div className="h-14 w-48 bg-muted animate-pulse rounded-xl mx-auto" />
            ) : weight ? (
              <div>
                <p className="text-5xl md:text-6xl font-serif font-bold text-primary">{weight}</p>
                <p className="text-muted-foreground font-sans text-sm mt-2">Blessed by Lord Ganesha 🙏</p>
              </div>
            ) : (
              <div>
                <p className="text-3xl font-serif text-muted-foreground italic">To be announced</p>
                <p className="text-muted-foreground font-sans text-sm mt-2">Stay tuned for updates</p>
              </div>
            )}
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="mt-8 text-secondary font-serif text-xl"
          >
            ॐ गं गणपतये नमः
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
