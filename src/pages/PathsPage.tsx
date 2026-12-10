import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Circle, Clock, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { Button } from '../components/ui/primitives.tsx';
import type { LearningPath } from '../types/index.ts';

export function PathsPage() {
  const { navigate, dashboard, toggleProgressItem } = useApp();
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>('ai-for-beginners');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/learning-paths')
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load learning paths');
        return res.json();
      })
      .then((data) => {
        const list: LearningPath[] = data.paths ?? [];
        setPaths(list);
        if (list[0]) setSelectedSlug(list[0].slug);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load learning paths.'))
      .finally(() => setLoading(false));
  }, []);

  const activePath = paths.find((p) => p.slug === selectedSlug) ?? paths[0] ?? null;
  const completedLessons = new Set(dashboard?.completedLessonSlugs ?? []);

  const getPathCompletion = (path: LearningPath) => {
    if (path.lessons.length === 0) return { done: 0, total: 0, pct: 0 };
    const done = path.lessons.filter((l) => completedLessons.has(`${path.slug}:${l.lessonOrder}`)).length;
    return {
      done,
      total: path.lessons.length,
      pct: Math.round((done / path.lessons.length) * 100),
    };
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-[#10131C]" />
        <div className="h-80 animate-pulse rounded-xl bg-slate-100 dark:bg-[#10131C]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          AI Learning Paths
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Follow structured step-by-step roadmaps with practical assignments, recommended tools, and saved progress.
        </p>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Path Selector Sidebar */}
        <aside className="lg:col-span-4 space-y-3">
          {paths.map((p) => {
            const prog = getPathCompletion(p);
            const active = activePath?.slug === p.slug;
            return (
              <button
                key={p.slug}
                type="button"
                onClick={() => setSelectedSlug(p.slug)}
                className={
                  active
                    ? 'w-full text-left rounded-xl border border-sky-500 bg-white dark:bg-[#10131C] p-4 transition-colors cursor-pointer'
                    : 'w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer'
                }
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>{p.difficulty} · {p.estimatedHours} hrs</span>
                  <span>{prog.done}/{prog.total} done</span>
                </div>
                <p className="mt-1.5 font-display text-base font-semibold text-slate-900 dark:text-white">
                  {p.title}
                </p>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full bg-sky-500 transition-all duration-300"
                    style={{ width: `${prog.pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </aside>

        {/* Active Learning Path Detail */}
        {activePath && (
          <main className="lg:col-span-8 space-y-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C]">
              <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                <div className="md:col-span-5 h-52 md:h-auto bg-slate-900">
                  <img
                    src={activePath.coverImage}
                    alt={`${activePath.title} roadmap artwork`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-6 md:col-span-7 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>{activePath.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {activePath.estimatedHours} hours
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{activePath.lessons.length} lessons</span>
                    </div>
                    <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
                      {activePath.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {activePath.description}
                    </p>
                    <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">Target audience: </span>
                      {activePath.targetAudience}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Recommended tools:</span>
                    {activePath.recommendedTools.map((toolSlug) => (
                      <button
                        key={toolSlug}
                        type="button"
                        onClick={() => navigate(`/tools/${toolSlug}`)}
                        className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline underline-offset-4 cursor-pointer"
                      >
                        {toolSlug}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Completion Certificate Milestone Notice */}
            {(() => {
              const prog = getPathCompletion(activePath);
              return (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] px-5 py-4">
                  <div className="flex items-center gap-3">
                    <Award className={`h-5 w-5 ${prog.pct === 100 ? 'text-emerald-500' : 'text-slate-400'}`} />
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {prog.pct === 100
                          ? `Roadmap Complete — ${activePath.title} Milestone Reached`
                          : `Path Progress: ${prog.pct}% (${prog.done} of ${prog.total} lessons completed)`}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Complete every lesson and assignment below to unlock completion status in your dashboard.
                      </p>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Lessons List */}
            <div className="space-y-4">
              {activePath.lessons.map((lesson) => {
                const lessonSlug = `${activePath.slug}:${lesson.lessonOrder}`;
                const isDone = completedLessons.has(lessonSlug);
                return (
                  <article
                    key={lesson.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-start gap-3.5">
                        <span className="mt-0.5 font-mono text-xs font-semibold text-slate-400 tabular-nums">
                          {String(lesson.lessonOrder).padStart(2, '0')}
                        </span>
                        <div>
                          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                            {lesson.title}
                          </h3>
                          <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                            {lesson.summary}
                          </p>
                        </div>
                      </div>

                      <Button
                        variant={isDone ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => toggleProgressItem('lesson', lessonSlug, !isDone)}
                      >
                        {isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                        {isDone ? 'Completed' : 'Mark Complete'}
                      </Button>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {lesson.content}
                    </p>

                    <div className="mt-4 flex flex-col gap-3 rounded-lg bg-slate-50 dark:bg-[#090B10] p-3.5 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        <span className="font-semibold text-slate-800 dark:text-slate-100">
                          Practical Assignment:{' '}
                        </span>
                        {lesson.practicalAssignment}
                      </p>
                      {lesson.relatedToolSlug && (
                        <button
                          type="button"
                          onClick={() => navigate(`/tools/${lesson.relatedToolSlug}`)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>Practice in {lesson.relatedToolSlug}</span>
                          <ExternalLink className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </main>
        )}
      </div>
    </div>
  );
}
