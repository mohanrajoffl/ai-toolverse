import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, authFetch, logOut } from '../lib/firebase.ts';
import type { PlatformStats, UserDashboardData, UserProfile } from '../types/index.ts';

export type RoutePath =
  | '/'
  | '/explore'
  | '/paths'
  | '/prompts'
  | '/mentor'
  | '/compare'
  | '/dashboard'
  | '/admin'
  | `/tools/${string}`;

interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'error';
}

interface AppContextValue {
  route: string;
  navigate: (to: string, searchParams?: Record<string, string>) => void;
  exploreQuery: { search?: string; category?: string; difficulty?: string; pricing?: string; targetUser?: string };
  setExploreQuery: React.Dispatch<
    React.SetStateAction<{ search?: string; category?: string; difficulty?: string; pricing?: string; targetUser?: string }>
  >;
  compareSlugs: string[];
  setCompareSlugs: React.Dispatch<React.SetStateAction<string[]>>;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  stats: PlatformStats | null;
  geminiConfigured: boolean;
  refreshStats: () => Promise<void>;
  firebaseUser: User | null;
  authLoading: boolean;
  profile: UserProfile | null;
  dashboard: UserDashboardData | null;
  refreshAccount: () => Promise<void>;
  signOutUser: () => Promise<void>;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  toggleFavouriteItem: (itemType: 'tool' | 'prompt', itemSlug: string) => Promise<void>;
  toggleProgressItem: (itemType: 'tool' | 'lesson', itemSlug: string, completed: boolean) => Promise<void>;
  notify: (text: string, tone?: 'info' | 'error') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<string>(() => window.location.pathname || '/');
  const [exploreQuery, setExploreQuery] = useState<{
    search?: string;
    category?: string;
    difficulty?: string;
    pricing?: string;
    targetUser?: string;
  }>(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      search: params.get('search') || undefined,
      category: params.get('category') || undefined,
      difficulty: params.get('difficulty') || undefined,
      pricing: params.get('pricing') || undefined,
      targetUser: params.get('targetUser') || undefined,
    };
  });

  const [compareSlugs, setCompareSlugs] = useState<string[]>(['chatgpt', 'claude', 'google-gemini']);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('toolverse_theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState(true);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [dashboard, setDashboard] = useState<UserDashboardData | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, tone: 'info' | 'error' = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    localStorage.setItem('toolverse_theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const navigate = useCallback((to: string, searchParams?: Record<string, string>) => {
    let url = to;
    if (searchParams && Object.keys(searchParams).length > 0) {
      const sp = new URLSearchParams();
      Object.entries(searchParams).forEach(([k, v]) => {
        if (v) sp.set(k, v);
      });
      const qs = sp.toString();
      if (qs) url += `?${qs}`;
      if (to === '/explore') {
        setExploreQuery({
          search: searchParams.search || undefined,
          category: searchParams.category || undefined,
          difficulty: searchParams.difficulty || undefined,
          pricing: searchParams.pricing || undefined,
          targetUser: searchParams.targetUser || undefined,
        });
      }
    } else if (to === '/explore') {
      // Preserve existing query if navigating plain or let user clear manually
    }
    window.history.pushState({}, '', url);
    setRoute(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPop = () => {
      setRoute(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const refreshStats = useCallback(async () => {
    try {
      const res = await fetch('/api/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
        setGeminiConfigured(Boolean(data.geminiConfigured));
      }
    } catch {
      // Non-fatal; handled in page views
    }
  }, []);

  const refreshAccount = useCallback(async () => {
    if (!auth.currentUser) {
      setProfile(null);
      setDashboard(null);
      return;
    }
    try {
      const res = await authFetch('/api/me');
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile);
        setDashboard(data.dashboard);
      }
    } catch (err) {
      console.error('Failed to sync account:', err);
    }
  }, []);

  useEffect(() => {
    refreshStats();
  }, [refreshStats]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthLoading(false);
      if (user) {
        await refreshAccount();
      } else {
        setProfile(null);
        setDashboard(null);
      }
    });
    return () => unsub();
  }, [refreshAccount]);

  const signOutUser = useCallback(async () => {
    await logOut();
    setProfile(null);
    setDashboard(null);
    notify('Signed out of AI TOOLVERSE.');
  }, [notify]);

  const toggleFavouriteItem = useCallback(
    async (itemType: 'tool' | 'prompt', itemSlug: string) => {
      if (!auth.currentUser) {
        setAuthModalOpen(true);
        notify('Sign in to bookmark tools and save favourite prompts.');
        return;
      }
      try {
        const res = await authFetch('/api/favourites/toggle', {
          method: 'POST',
          body: JSON.stringify({ itemType, itemSlug }),
        });
        if (!res.ok) throw new Error('Failed to save favourite');
        const data = await res.json();
        await refreshAccount();
        notify(data.favourited ? 'Saved to your favourites.' : 'Removed from favourites.');
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Unable to update bookmark.', 'error');
      }
    },
    [notify, refreshAccount],
  );

  const toggleProgressItem = useCallback(
    async (itemType: 'tool' | 'lesson', itemSlug: string, completed: boolean) => {
      if (!auth.currentUser) {
        setAuthModalOpen(true);
        notify('Sign in to track your learning progress.');
        return;
      }
      try {
        const res = await authFetch('/api/progress', {
          method: 'POST',
          body: JSON.stringify({ itemType, itemSlug, completed }),
        });
        if (!res.ok) throw new Error('Failed to update progress');
        await refreshAccount();
        notify(completed ? 'Marked as completed.' : 'Marked as incomplete.');
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Unable to save progress.', 'error');
      }
    },
    [notify, refreshAccount],
  );

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        exploreQuery,
        setExploreQuery,
        compareSlugs,
        setCompareSlugs,
        theme,
        toggleTheme,
        stats,
        geminiConfigured,
        refreshStats,
        firebaseUser,
        authLoading,
        profile,
        dashboard,
        refreshAccount,
        signOutUser,
        authModalOpen,
        setAuthModalOpen,
        toggleFavouriteItem,
        toggleProgressItem,
        notify,
      }}
    >
      {children}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={
                t.tone === 'error'
                  ? 'rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/95 px-4 py-2.5 text-sm text-red-900 dark:text-red-100 shadow-lg'
                  : 'rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131722] px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 shadow-lg'
              }
            >
              {t.text}
            </div>
          ))}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
