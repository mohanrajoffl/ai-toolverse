import React, { useEffect, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ToolCard } from '../components/ToolCard.tsx';
import { Button, Input, Select } from '../components/ui/primitives.tsx';
import type { AiTool } from '../types/index.ts';

const EXPLORER_CATEGORIES = [
  'All',
  'AI Chatbots',
  'AI Coding',
  'AI Image Generation',
  'AI Video Generation',
  'AI Audio Generation',
  'AI Writing',
  'AI Research',
  'AI Productivity',
  'AI Automation',
  'AI Agents',
  'AI Data Science',
  'AI Machine Learning',
  'AI UI/UX Design',
  'AI Presentations',
  'AI Education',
  'AI Marketing',
  'AI Business',
  'AI 3D Generation',
];

const DIFFICULTIES = ['All', 'Beginner', 'Intermediate', 'Advanced', 'Professional'];
const PRICING_OPTIONS = ['All', 'Free', 'Freemium', 'Paid', 'Open Source'];
const USER_GROUPS = [
  'All',
  'Students',
  'Developers',
  'AI Engineers',
  'Content Creators',
  'Researchers',
  'Business Owners',
];

export function ExplorePage() {
  const { exploreQuery, setExploreQuery } = useApp();
  const [search, setSearch] = useState(exploreQuery.search ?? '');
  const [category, setCategory] = useState(exploreQuery.category ?? 'All');
  const [difficulty, setDifficulty] = useState(exploreQuery.difficulty ?? 'All');
  const [pricing, setPricing] = useState(exploreQuery.pricing ?? 'All');
  const [targetUser, setTargetUser] = useState(exploreQuery.targetUser ?? 'All');
  const [tools, setTools] = useState<AiTool[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSearch(exploreQuery.search ?? '');
    setCategory(exploreQuery.category ?? 'All');
    setDifficulty(exploreQuery.difficulty ?? 'All');
    setPricing(exploreQuery.pricing ?? 'All');
    setTargetUser(exploreQuery.targetUser ?? 'All');
  }, [exploreQuery]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (category !== 'All') params.set('category', category);
        if (difficulty !== 'All') params.set('difficulty', difficulty);
        if (pricing !== 'All') params.set('pricing', pricing);
        if (targetUser !== 'All') params.set('targetUser', targetUser);

        const res = await fetch(`/api/tools?${params.toString()}`, { signal: controller.signal });
        if (!res.ok) throw new Error('Failed to load AI tools from database');
        const data = await res.json();
        setTools(data.tools ?? []);
      } catch (err: unknown) {
        if ((err as Error)?.name !== 'AbortError') {
          setError(err instanceof Error ? err.message : 'Unable to load tools.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, category, difficulty, pricing, targetUser]);

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setDifficulty('All');
    setPricing('All');
    setTargetUser('All');
    setExploreQuery({});
  };

  const hasFilters =
    Boolean(search.trim()) ||
    category !== 'All' ||
    difficulty !== 'All' ||
    pricing !== 'All' ||
    targetUser !== 'All';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            AI Tools Explorer
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Browse curated starter tools across chatbots, coding, media, automation, research, and machine learning.
          </p>
        </div>
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300 tabular-nums">
          {loading ? 'Searching database...' : `${tools.length} tools matched`}
        </p>
      </div>

      {/* Filter Bar */}
      <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tools, tasks..."
              className="pl-9"
              aria-label="Filter tools by keyword"
            />
          </div>

          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
          >
            {EXPLORER_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </Select>

          <Select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            aria-label="Filter by difficulty"
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                Difficulty: {d}
              </option>
            ))}
          </Select>

          <Select
            value={pricing}
            onChange={(e) => setPricing(e.target.value)}
            aria-label="Filter by pricing"
          >
            {PRICING_OPTIONS.map((p) => (
              <option key={p} value={p}>
                Pricing: {p}
              </option>
            ))}
          </Select>

          <Select
            value={targetUser}
            onChange={(e) => setTargetUser(e.target.value)}
            aria-label="Filter by user role"
          >
            {USER_GROUPS.map((u) => (
              <option key={u} value={u}>
                For: {u}
              </option>
            ))}
          </Select>
        </div>

        {hasFilters && (
          <div className="mt-3 flex items-center justify-end border-t border-slate-100 dark:border-slate-800/80 pt-3">
            <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </Button>
          </div>
        )}
      </div>

      {/* Results Grid */}
      {error && (
        <div className="mt-6 rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, idx) => (
            <div
              key={idx}
              className="h-56 animate-pulse rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#10131C]"
            />
          ))}
        </div>
      ) : tools.length === 0 ? (
        <div className="mt-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-10 text-center">
          <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            No matching AI tools found
          </p>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Try clearing one or more filters or broadening your search query.
          </p>
          <Button type="button" variant="secondary" size="sm" className="mt-4" onClick={resetFilters}>
            Clear All Filters
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      )}
    </div>
  );
}
