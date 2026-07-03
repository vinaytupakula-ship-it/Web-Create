import React, { useRef } from 'react';
import { Hero } from '@/components/Hero';
import { AboutUs } from '@/components/AboutUs';
import { Events } from '@/components/Events';
import { Gallery } from '@/components/Gallery';
import { Socials } from '@/components/Socials';
import { Location } from '@/components/Location';
import { Donation } from '@/components/Donation';
import { Leaderboard } from '@/components/Leaderboard';
import { LadduSection } from '@/components/LadduSection';
import { Footer } from '@/components/Footer';
import { MusicPlayer } from '@/components/MusicPlayer';

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={containerRef} className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Decorative Om */}
      <div className="fixed inset-0 pointer-events-none flex items-center justify-center opacity-[0.03] text-[40vw] text-primary font-serif select-none z-0">
        ॐ
      </div>

      <div className="relative z-10">
        <Hero />
        <AboutUs />
        <Events />
        <Gallery />
        <Socials />
        <Location />
        <Donation />
        <Leaderboard />
        <LadduSection />
        <Footer />
        <MusicPlayer />
      </div>
    </div>
  );
}
