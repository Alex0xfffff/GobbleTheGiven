import { useState, useEffect } from 'react';
import { ChefHat, BarChart2, Home, Sparkles } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Howl } from 'howler';

const clickSound = new Howl({
  src: ['https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3'], // Simple click
  volume: 0.5,
});

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const playClick = () => {
    // clickSound.play(); 
    // Commented out to avoid annoying auto-play issues, but structure is here
  };

  const navItems = [
    { href: '/', label: 'Главная', icon: Home },
    { href: '/stats', label: 'Статистика', icon: BarChart2 },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" onClick={playClick}>
            <div className="flex items-center gap-2 cursor-pointer group">
              <div className="bg-primary/10 p-2 rounded-full group-hover:bg-primary/20 transition-colors">
                <ChefHat className="h-6 w-6 text-primary" />
              </div>
              <span className="font-serif text-xl font-bold tracking-tight">ЖриЧеДали</span>
            </div>
          </Link>

          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} onClick={playClick}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    size="sm"
                    className={cn(
                      "gap-2 transition-all duration-300",
                      isActive && "bg-secondary text-secondary-foreground shadow-sm"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </Button>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 min-h-[calc(100vh-4rem)]">
        {children}
      </main>

      <footer className="border-t bg-muted/30 py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
          <p>© 2024 ЖриЧеДали. Готовь с умом.</p>
        </div>
      </footer>
    </div>
  );
}
