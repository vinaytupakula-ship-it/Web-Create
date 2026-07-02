import React from 'react';
import { motion } from 'framer-motion';
import { Crown, Medal } from 'lucide-react';
import { useListDonations, getListDonationsQueryKey } from '@workspace/api-client-react';

export function Leaderboard() {
  const { data: donations = [], isLoading } = useListDonations({
    query: { queryKey: getListDonationsQueryKey() }
  });

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Crown className="text-yellow-500 fill-yellow-500/20" size={24} />;
      case 1:
        return <Medal className="text-gray-400 fill-gray-400/20" size={24} />;
      case 2:
        return <Medal className="text-amber-700 fill-amber-700/20" size={24} />;
      default:
        return <span className="text-muted-foreground font-serif font-bold text-lg w-6 text-center">{index + 1}</span>;
    }
  };

  return (
    <section className="py-24 px-4 bg-background relative overflow-hidden">
      <div className="absolute right-0 top-0 translate-x-1/3 -translate-y-1/3 opacity-[0.02] text-[40vw] text-primary font-serif select-none pointer-events-none">
        ॐ
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-serif text-accent mb-4">Devoted Donors</h2>
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="h-[1px] w-12 bg-secondary" />
            <span className="text-xl text-secondary">ॐ</span>
            <div className="h-[1px] w-12 bg-secondary" />
          </div>
          <p className="text-muted-foreground">Honoring those who support our community.</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-20 bg-card rounded-lg animate-pulse border border-secondary/20" />
            ))}
          </div>
        ) : donations.length === 0 ? (
          <div className="text-center p-12 bg-card rounded-xl border border-secondary/20">
            <p className="text-xl text-muted-foreground font-serif">Be the first to show your devotion.</p>
          </div>
        ) : (
          <motion.div 
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-50px" }}
            className="space-y-4"
          >
            {donations.map((donation, index) => (
              <motion.div 
                key={donation.id}
                variants={item}
                className="flex items-center justify-between p-4 md:p-6 bg-card rounded-xl border border-secondary/30 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden"
              >
                {/* Subtle highlight for top 3 */}
                {index < 3 && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-secondary to-primary" />
                )}
                
                <div className="flex items-center gap-4 md:gap-6">
                  <div className="w-12 h-12 rounded-full bg-background flex items-center justify-center border border-secondary/50 shrink-0">
                    {getRankIcon(index)}
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-lg md:text-xl text-foreground group-hover:text-primary transition-colors">{donation.name}</h3>
                    {donation.message && (
                      <p className="text-sm text-muted-foreground italic max-w-xs md:max-w-md truncate">"{donation.message}"</p>
                    )}
                  </div>
                </div>
                
                <div className="text-right">
                  <span className="font-serif font-bold text-xl md:text-2xl text-accent">₹{donation.amount}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
