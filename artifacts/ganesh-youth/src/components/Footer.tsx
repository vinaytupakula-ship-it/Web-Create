import React from 'react';
import { Instagram, Facebook, Youtube } from 'lucide-react';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-card text-foreground py-12 px-4 border-t border-secondary border-dashed">
      <div className="max-w-6xl mx-auto flex flex-col items-center text-center space-y-6">
        <div className="text-5xl text-primary font-serif mb-2">ॐ</div>

        <div>
          <h2 className="text-2xl font-serif text-accent font-bold tracking-wide">
            Jai Shree Ram Friends Youth Association
          </h2>
          <p className="text-muted-foreground mt-1 font-mono text-sm">@team_jsrfya</p>
          <p className="text-muted-foreground mt-2 font-sans font-light">Devotion • Community • Heritage</p>
        </div>

        <div className="flex items-center gap-6">
          <a
            href="https://www.instagram.com/team_jsryfa?igsh=MTNpdmptbjFkZGRzbw=="
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-primary transition-colors"
          >
            <Instagram size={22} />
          </a>
          <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
            <Facebook size={22} />
          </a>
          <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
            <Youtube size={22} />
          </a>
        </div>

        <div className="h-[1px] w-24 bg-secondary/50 my-4" />

        <p className="text-sm text-muted-foreground font-sans">
          &copy; {year} Jai Shree Ram Friends Youth Association. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
