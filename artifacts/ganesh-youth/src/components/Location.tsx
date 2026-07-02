import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, ExternalLink } from 'lucide-react';

export function Location() {
  const mapsUrl = 'https://maps.app.goo.gl/Qjdye9uPwnEhsYv17';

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
          <p className="text-xl font-serif text-foreground/80">
            Team JSRFYA — Ganesh Pandal
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative w-full rounded-xl overflow-hidden shadow-2xl border-4 border-secondary"
        >
          {/* Decorative corners */}
          <div className="absolute top-3 left-3 w-8 h-8 border-t-2 border-l-2 border-accent z-10" />
          <div className="absolute top-3 right-3 w-8 h-8 border-t-2 border-r-2 border-accent z-10" />
          <div className="absolute bottom-3 left-3 w-8 h-8 border-b-2 border-l-2 border-accent z-10" />
          <div className="absolute bottom-3 right-3 w-8 h-8 border-b-2 border-r-2 border-accent z-10" />

          <iframe
            title="Mandapam Location"
            src="https://maps.google.com/maps?q=17.6793,83.2135&z=16&output=embed"
            width="100%"
            height="420"
            style={{ border: 0, display: 'block' }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-3 bg-primary text-primary-foreground font-serif text-lg rounded-lg border border-primary hover:bg-primary/90 transition-colors shadow-md"
          >
            <MapPin size={20} />
            Open in Google Maps
            <ExternalLink size={16} />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
