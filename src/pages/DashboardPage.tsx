import React, { useEffect, useState } from 'react';
import { Award, Bookmark, CheckCircle2, Clock, Flame } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ToolCard } from '../components/ToolCard.tsx';
import { Button } from '../components/ui/primitives.tsx';
import type { LearningPath } from '../types/index.ts';

export function DashboardPage() {
  const {
    firebaseUser,
    profile,
    dashboard,
    navigate,
    setAuthModalOpen,
    toggleFavouriteItem,
  } = useApp();
  const [paths, setPaths] = useState<LearningPath[]>([]);

  useEffect(() => {
    fetch('/api/learning-paths')
      .then((r) => r.json())
      .then((data) => setPaths(data.paths ?? []))
      .catch(() => {});
  }, []);

  if (!firebaseUser) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
          Learner Dashboard
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Sign in to track your AI learning streak, completed tool tutorials, saved prompts, and learning path progress.
        </p>
        <Button className="mt-6" variant="primary" onClick={() => setAuthModalOpen(true)}>
          Sign In to View Dashboard
        </Button>
      </div>
    );
  }

  const completedToolsCount = dashboard?.completedToolSlugs.length ?? 0;
  const completedLessonsCount = dashboard?.completedLessonSlugs.length ?? 0;
  const savedToolsCount = dashboard?.favouriteTools.length ?? 0;
  const savedPromptsCount = dashboard?.favouritePrompts.length ?? 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      {/* Header & Streak */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {profile?.displayName || firebaseUser.displayName || 'Learner'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {profile?.email || firebaseUser.email} · Role: {profile?.role ?? 'student'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {profile?.role && (profile.role === 'admin' || profile.role === 'super_admin') && (
            <Button variant="secondary" size="sm" onClick={() => navigate('/admin')}>
              Open Admin Console
            </Button>
          )}
          <Button variant="primary" size="sm" onClick={() => navigate('/explore')}>
            Explore More Tools
          </Button>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Learning Streak</span>
            <Flame className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {profile?.learningStreak ?? 1} day{(profile?.learningStreak ?? 1) === 1 ? '' : 's'}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Completed Tool Guides</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {completedToolsCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Path Lessons Completed</span>
            <Award className="h-4 w-4 text-sky-500" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {completedLessonsCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Saved Bookmarks</span>
            <Bookmark className="h-4 w-4 text-sky-500" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {savedToolsCount + savedPromptsCount}
          </p>
        </div>
      </div>

      {/* Certificate Readiness Banner */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <Award className="h-6 w-6 text-sky-500 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Learning Path Milestones & Certificate Readiness
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Complete any full AI Learning Path below to qualify for future verifiable completion certificates.
              </p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => navigate('/paths')}>
            Continue Paths
          </Button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {paths.slice(0, 3).map((p) => {
            const done = p.lessons.filter((l) =>
              dashboard?.completedLessonSlugs.includes(`${p.slug}:${l.lessonOrder}`),
            ).length;
            const total = p.lessons.length || 1;
            const pct = Math.round((done / total) * 100);
            return (
              <div
                key={p.slug}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#090B10] p-4"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>{p.difficulty}</span>
                  <span>{pct}% complete</span>
                </div>
                <p className="mt-1 font-medium text-sm text-slate-900 dark:text-white">{p.title}</p>
                <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-sky-500" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Saved AI Tools */}
      <section>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Saved AI Tools ({savedToolsCount})
        </h2>
        {dashboard && dashboard.favouriteTools.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {dashboard.favouriteTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-6 text-sm text-slate-500 dark:text-slate-400">
            You have not bookmarked any AI tools yet. Visit the Explorer to save your go-to tools.
          </div>
        )}
      </section>

      {/* Favourite Prompts */}
      <section>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Favourite Prompts ({savedPromptsCount})
        </h2>
        {dashboard && dashboard.favouritePrompts.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {dashboard.favouritePrompts.map((p) => (
              <div
                key={p.slug}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-sm text-slate-900 dark:text-white">{p.title}</p>
                  <button
                    type="button"
                    onClick={() => toggleFavouriteItem('prompt', p.slug)}
                    className="text-xs text-slate-500 hover:text-red-500 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{p.category} · {p.difficulty}</p>
                <pre className="mt-3 rounded-lg bg-slate-50 dark:bg-[#090B10] p-3 text-xs font-mono text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                  {p.promptText}
                </pre>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-6 text-sm text-slate-500 dark:text-slate-400">
            No saved prompt templates yet. Browse the Prompt Library to save your favourites.
          </div>
        )}
      </section>

      {/* Recently Viewed & Completed Tools */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <section>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-400" /> Recently Viewed Tools
          </h2>
          <div className="mt-4 space-y-2.5">
            {dashboard && dashboard.recentlyViewedTools.length > 0 ? (
              dashboard.recentlyViewedTools.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => navigate(`/tools/${t.slug}`)}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] px-4 py-3 text-left hover:border-sky-500/50 transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{t.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t.categoryName} · {t.pricing}</p>
                  </div>
                  <span className="text-xs font-medium text-sky-600 dark:text-sky-400">Open Guide</span>
                </button>
              ))
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">Open any tool guide to track your reading history.</p>
            )}
          </div>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Completed Tutorials
          </h2>
          <div className="mt-4 space-y-2.5">
            {dashboard && dashboard.completedTools.length > 0 ? (
              dashboard.completedTools.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => navigate(`/tools/${t.slug}`)}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] px-4 py-3 text-left hover:border-sky-500/50 transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{t.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t.categoryName} · {t.difficulty}</p>
                  </div>
                  <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Completed</span>
                </button>
              ))
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">Mark any tool guide as completed to see it here.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
