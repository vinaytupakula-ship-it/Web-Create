import React from 'react';

export function Footer() {
  const year = new Date().getFullYear();
  
  return (
    <footer className="bg-card text-foreground py-12 px-4 border-t border-secondary border-dashed">
      <div className="max-w-6xl mx-auto flex flex-col items-center text-center space-y-6">
        <div className="text-5xl text-primary font-serif mb-2">ॐ</div>
        
        <div>
          <h2 className="text-2xl font-serif text-accent font-bold tracking-wide">Ganesh Youth Association</h2>
          <p className="text-muted-foreground mt-2 font-sans font-light">Devotion • Community • Heritage</p>
        </div>
        
        <div className="h-[1px] w-24 bg-secondary/50 my-4" />
        
        <p className="text-sm text-muted-foreground font-sans">
          &copy; {year} Ganesh Youth Association. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
