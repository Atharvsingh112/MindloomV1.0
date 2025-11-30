'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  FileText, 
  Type, 
  Video, 
  CreditCard, 
  HelpCircle, 
  Brain,
  Network,
  Timer,
  Search,
  Settings,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cn } from '@/lib/utils';

const menuItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/summarize/document', label: 'Document Summary', icon: FileText },
  { href: '/summarize/text', label: 'Text Summary', icon: Type },
  { href: '/summarize/youtube', label: 'YouTube Summary', icon: Video },
  { href: '/flashcards', label: 'Flashcards', icon: CreditCard },
  { href: '/quiz', label: 'Quiz Generator', icon: HelpCircle },
  { href: '/mindmap', label: 'Mind Maps', icon: Brain },
  { href: '/diagram', label: 'Diagrams', icon: Network },
  { href: '/pomodoro', label: 'Pomodoro Timer', icon: Timer },
  { href: '/search', label: 'Knowledge Search', icon: Search },
  { href: '/profile', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarOpen, setSidebarOpen } = useStore();

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-50 h-full w-64 bg-[#11141A] border-r border-[#4F5D75]/30 transition-transform duration-300 lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-[#4F5D75]/30">
            <Link href="/dashboard" className="text-xl font-heading font-bold gradient-text">
              Mindloom
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-[#A9B0B8] hover:text-[#E6EEF3]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    if (window.innerWidth < 1024) {
                      setSidebarOpen(false);
                    }
                  }}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                    isActive
                      ? "bg-[#00E6A8]/20 text-[#00E6A8] border border-[#00E6A8]/30"
                      : "text-[#A9B0B8] hover:bg-[#0A0B10] hover:text-[#E6EEF3]"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-[#4F5D75]/30">
            <form action="/api/auth/signout" method="GET">
              <button
                type="submit"
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-[#A9B0B8] hover:bg-[#0A0B10] hover:text-[#E6EEF3] transition-colors w-full text-left"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-medium">Sign Out</span>
              </button>
            </form>
          </div>
        </div>
      </aside>
    </>
  );
}

