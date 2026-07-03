import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import staticLogo from '@assets/Screenshot_20260628-170330_Instagram-01-removebg-preview_1783011086350.png';

const BASE = import.meta.env.BASE_URL;

export function Hero() {
  const [logoSrc, setLogoSrc] = useState<string>(staticLogo);
  const [orgName, setOrgName] = useState<string>('');

  useEffect(() => {
    fetch(`${BASE}api/config`)
      .then((r) => r.json())
      .then((cfg: Record<string, string>) => {
        if (cfg['logo']) setLogoSrc(`${BASE}api/uploads/${cfg['logo']}`);
        if (cfg['orgName']) setOrgName(cfg['orgName']);
      })
      .catch(() => {});
  }, []);

  const mainName = orgName ? orgName.split('\n')[0] : 'Jai Shree Ram';
  const subName  = orgName ? orgName.split('\n')[1] ?? '' : 'Friends Youth Association';

  return (
    <section className="relative min-h-[90vh] flex flex-col items-center justify-center px-4 py-20 text-center overflow-hidden">
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="mb-8"
      >
        <div className="w-44 h-44 md:w-60 md:h-60 rounded-full border-4 border-secondary flex items-center justify-center bg-card shadow-2xl mx-auto mb-6">
          <img
            src={logoSrc}
            alt="Association Logo"
            className="w-full h-full object-contain rounded-full"
            onError={() => setLogoSrc(staticLogo)}
          />
        </div>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold text-accent mb-2 leading-tight"
      >
        {mainName}
      </motion.h1>
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.45 }}
        className="text-2xl md:text-4xl font-serif font-semibold text-primary mb-2 leading-tight"
      >
        {subName}
      </motion.h2>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.55 }}
        className="text-base md:text-lg text-muted-foreground font-mono tracking-widest mb-6 uppercase"
      >
        @team_jsrfya
      </motion.p>

      <motion.div
        initial={{ opacity: 0, width: 0 }}
        animate={{ opacity: 1, width: "120px" }}
        transition={{ duration: 1, delay: 0.65 }}
        className="h-1 bg-secondary mx-auto mb-8"
      />

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.8 }}
        className="text-lg md:text-2xl text-muted-foreground font-sans max-w-2xl mx-auto italic"
      >
        Devotion, community & celebrations — united in the blessings of Lord Ganesha.
      </motion.p>
    </section>
  );
}
