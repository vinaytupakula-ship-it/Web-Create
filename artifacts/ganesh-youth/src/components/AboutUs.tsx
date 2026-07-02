import React from 'react';
import { motion } from 'framer-motion';

export function AboutUs() {
  return (
    <section className="py-24 px-4 bg-card/50 border-y border-secondary/20 relative">
      <div className="max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-3xl md:text-5xl font-serif text-accent mb-8">Our Mission</h2>
          <div className="flex items-center justify-center gap-4 mb-8">
            <div className="h-[1px] w-12 bg-secondary" />
            <span className="text-2xl text-secondary">ॐ</span>
            <div className="h-[1px] w-12 bg-secondary" />
          </div>
          <p className="text-lg md:text-xl text-foreground/80 leading-relaxed font-sans font-light">
            The Jai Shree Ram Friends Youth Association (Team JSRFYA) is a passionate community of young devotees united in their love for Lord Ganesha and our cultural heritage. We come together to celebrate Ganesh Chaturthi with grandeur and devotion, serve our community, and keep our traditions alive across generations. Together, we are one family — bound by faith, friendship, and festivity.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
