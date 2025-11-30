import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  ispaid: boolean;
}

interface Usage {
  document_summary: number;
  youtube_summary: number;
  flashcards: number;
  mindmaps: number;
  diagrams: number;
}

interface AppState {
  user: User | null;
  usage: Usage | null;
  theme: 'dark' | 'light';
  sidebarOpen: boolean;
  confirmationSuccess: boolean;
  setUser: (user: User | null) => void;
  setUsage: (usage: Usage) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setConfirmationSuccess: (ok: boolean) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      usage: null,
      theme: 'dark',
      sidebarOpen: true,
      confirmationSuccess: false,
      setUser: (user) => set({ user }),
      setUsage: (usage) => set({ usage }),
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setConfirmationSuccess: (ok) => set({ confirmationSuccess: ok }),
    }),
    {
      name: 'mindloom-storage',
      partialize: (state) => ({
        user: state.user,
        usage: state.usage,
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
        confirmationSuccess: state.confirmationSuccess,
      }),
    }
  )
);
