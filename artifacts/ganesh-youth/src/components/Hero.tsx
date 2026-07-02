import React from 'react';
import { motion } from 'framer-motion';

export function Hero() {
  return (
    <section className="relative min-h-[90vh] flex flex-col items-center justify-center px-4 py-20 text-center overflow-hidden">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="mb-8"
      >
        <div className="w-32 h-32 md:w-48 md:h-48 rounded-full border-4 border-secondary flex items-center justify-center bg-card shadow-2xl mx-auto mb-6">
          <span className="text-6xl md:text-8xl text-primary font-serif">ॐ</span>
        </div>
      </motion.div>

      <motion.h1 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold text-accent mb-6 leading-tight"
      >
        Ganesh Youth<br/>Association
      </motion.h1>

      <motion.div 
        initial={{ opacity: 0, width: 0 }}
        animate={{ opacity: 1, width: "100px" }}
        transition={{ duration: 1, delay: 0.6 }}
        className="h-1 bg-secondary mx-auto mb-8"
      />

      <motion.p 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.8 }}
        className="text-lg md:text-2xl text-muted-foreground font-sans max-w-2xl mx-auto italic"
      >
        A sacred digital home celebrating devotion, community, and the blessings of Lord Ganesha.
      </motion.p>
    </section>
  );
}
