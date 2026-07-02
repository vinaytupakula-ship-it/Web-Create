import React from 'react';
import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';

export function Location() {
  return (
    <section className="py-24 px-4 bg-background">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-5xl font-serif text-accent mb-4">Our Mandapam</h2>
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="h-[1px] w-8 bg-secondary" />
            <MapPin className="text-secondary" size={24} />
            <div className="h-[1px] w-8 bg-secondary" />
          </div>
          <p className="text-xl font-serif text-foreground/80">Sri Ganesh Mandapam, [Your City]</p>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative w-full aspect-video md:aspect-[21/9] bg-card border-4 border-secondary rounded-xl overflow-hidden shadow-xl flex items-center justify-center group"
        >
          {/* Decorative corners */}
          <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-accent" />
          <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-accent" />
          <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-accent" />
          <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-accent" />
          
          <div className="text-center">
            <MapPin size={48} className="mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-2xl font-serif text-muted-foreground">Location will be updated soon</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
