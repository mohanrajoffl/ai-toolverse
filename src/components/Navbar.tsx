import React, { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { Button } from './ui/primitives.tsx';

export function Navbar() {
  const {
    route,
    navigate,
    firebaseUser,
    profile,
    theme,
    toggleTheme,
    signOutUser,
    setAuthModalOpen,
  } = useApp();

  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const navItems = [
    { label: 'Explore', path: '/explore' },
    { label: 'Paths', path: '/paths' },
    { label: 'Prompts', path: '/prompts' },
    { label: 'Compare', path: '/compare' },
    { label: 'AI Mentor', path: '/mentor' },
  ];

  const isAdmin = profile?.role === 'admin' || profile?.role === 'super_admin';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#090B10]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
        >
          AI TOOLVERSE
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
          {navItems.map((item) => {
            const active = route === item.path || (item.path === '/explore' && route.startsWith('/tools/'));
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path);
                }}
                className={
                  active
                    ? 'text-slate-950 dark:text-white underline underline-offset-8 decoration-sky-500 decoration-2 whitespace-nowrap shrink-0 transition-colors'
                    : 'hover:text-slate-950 dark:hover:text-white hover:underline underline-offset-8 decoration-slate-400/50 whitespace-nowrap shrink-0 transition-colors'
                }
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {firebaseUser ? (
            <div className="relative">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setAccountOpen((o) => !o)}
                aria-expanded={accountOpen}
                className="whitespace-nowrap shrink-0"
              >
                {profile?.displayName || firebaseUser.displayName || 'Dashboard'}
              </Button>

              {accountOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setAccountOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 z-50 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-1.5 shadow-xl">
                    <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800/80">
                      <p className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                        {profile?.displayName || firebaseUser.displayName || 'Learner'}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {firebaseUser.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        navigate('/dashboard');
                      }}
                      className="w-full text-left px-3 py-2 text-sm rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
                    >
                      Learning Dashboard
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          navigate('/admin');
                        }}
                        className="w-full text-left px-3 py-2 text-sm rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
                      >
                        Admin Console
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        toggleTheme();
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
                    >
                      <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
                      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </button>
                    <div className="my-1 border-t border-slate-100 dark:border-slate-800/80" />
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        signOutUser();
                      }}
                      className="w-full text-left px-3 py-2 text-sm rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setAuthModalOpen(true)}
              className="whitespace-nowrap shrink-0"
            >
              Sign In
            </Button>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090B10] px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.path}
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigate(item.path);
              }}
              className="block w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60"
            >
              {item.label}
            </button>
          ))}
          {firebaseUser && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigate('/dashboard');
              }}
              className="block w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60"
            >
              Learning Dashboard
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigate('/admin');
              }}
              className="block w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60"
            >
              Admin Console
            </button>
          )}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
            >
              <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
