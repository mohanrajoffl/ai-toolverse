import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

export function Footer() {
  const { navigate, theme, toggleTheme, profile, setAuthModalOpen, firebaseUser } = useApp();
  const isAdmin = profile?.role === 'admin' || profile?.role === 'super_admin';

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#090B10]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3 md:col-span-2">
            <p className="font-display text-base font-bold text-slate-900 dark:text-white">
              AI TOOLVERSE
            </p>
            <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Discover. Learn. Build. Master AI. Practical learning guides, prompt engineering templates,
              structured roadmaps, and guided workflows for students, builders, and engineers.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                <span>{theme === 'dark' ? 'Light Theme' : 'Dark Theme'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-medium text-slate-900 dark:text-slate-100">Platform</p>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400">
              <li>
                <button type="button" onClick={() => navigate('/explore')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">
                  AI Tools Explorer
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/paths')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">
                  Learning Paths
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/prompts')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">
                  Prompt Library
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/compare')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">
                  Compare Tools
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-medium text-slate-900 dark:text-slate-100">Workspace</p>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400">
              <li>
                <button type="button" onClick={() => navigate('/mentor')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">
                  TOOLVERSE AI Mentor
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (firebaseUser ? navigate('/dashboard') : setAuthModalOpen(true))}
                  className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Learner Dashboard
                </button>
              </li>
              {isAdmin && (
                <li>
                  <button type="button" onClick={() => navigate('/admin')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">
                    Admin Console
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-200 dark:border-slate-800/80 pt-6 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} AI TOOLVERSE. Educational AI Catalog & Learning Platform.</p>
          <p>Starter catalog curated for clarity — verify vendor pricing and privacy terms on official sites.</p>
        </div>
      </div>
    </footer>
  );
}
