'use client';

import { Menu, Moon, Sun } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Button } from './ui/button';
import Link from 'next/link';

export function Navbar() {
  const { sidebarOpen, setSidebarOpen, theme, setTheme } = useStore();

  return (
    <nav className="sticky top-0 z-30 w-full border-b border-[#4F5D75]/30 bg-[#11141A]/80 backdrop-blur-sm">
      <div className="flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden"
          >
            <Menu className="w-5 h-5" />
          </Button>
          <Link href="/dashboard" className="text-xl font-heading font-bold gradient-text hidden sm:block">
            Mindloom
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </Button>
        </div>
      </div>
    </nav>
  );
}

