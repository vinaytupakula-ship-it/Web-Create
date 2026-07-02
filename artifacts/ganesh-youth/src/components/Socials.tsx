import React from 'react';
import { motion } from 'framer-motion';
import { Instagram, Facebook, Youtube, MessageCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';

const socials = [
  {
    name: 'Instagram',
    handle: '@team_jsryfa',
    icon: Instagram,
    link: 'https://www.instagram.com/team_jsryfa?igsh=MTNpdmptbjFkZGRzbw==',
  },
  {
    name: 'Facebook',
    handle: 'Team JSRFYA',
    icon: Facebook,
    link: '#',
  },
  {
    name: 'YouTube',
    handle: 'Team JSRFYA',
    icon: Youtube,
    link: '#',
  },
  {
    name: 'WhatsApp',
    handle: 'Join Group',
    icon: MessageCircle,
    link: '#',
  },
];

export function Socials() {
  return (
    <section className="py-20 px-4 bg-card">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-5xl font-serif text-accent mb-4">Follow Us</h2>
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="h-[1px] w-12 bg-secondary" />
            <span className="text-xl text-secondary">ॐ</span>
            <div className="h-[1px] w-12 bg-secondary" />
          </div>
          <p className="text-muted-foreground">Stay connected — follow our celebrations, updates and events.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {socials.map((social, index) => (
            <motion.a
              href={social.link}
              key={social.name}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ scale: 1.05 }}
              className="block"
            >
              <Card className="p-8 flex flex-col items-center justify-center gap-3 border-secondary/30 bg-background/50 hover:bg-secondary/10 transition-colors h-full cursor-pointer">
                <social.icon size={40} className="text-primary" />
                <span className="font-serif text-lg font-medium text-foreground">{social.name}</span>
                <span className="text-xs text-muted-foreground font-mono">{social.handle}</span>
              </Card>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
