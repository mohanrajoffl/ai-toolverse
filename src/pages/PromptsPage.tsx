import React, { useEffect, useState } from 'react';
import { Bookmark, Check, Copy, Search } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { Button, Input } from '../components/ui/primitives.tsx';
import type { PromptTemplate } from '../types/index.ts';

const PROMPT_CATEGORIES = [
  'All',
  'Coding Prompts',
  'ChatGPT Prompts',
  'Resume Prompts',
  'Research Prompts',
  'Content Creation Prompts',
  'Image Generation Prompts',
  'Video Generation Prompts',
  'Business Prompts',
  'AI Agent Prompts',
  'Data Analysis Prompts',
];

export function PromptsPage() {
  const { dashboard, toggleFavouriteItem, notify } = useApp();
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [prompts, setPrompts] = useState<PromptTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category !== 'All') params.set('category', category);
        if (search.trim()) params.set('search', search.trim());
        const res = await fetch(`/api/prompts?${params.toString()}`, { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          setPrompts(data.prompts ?? []);
        }
      } catch {
        // Ignore aborts
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [category, search]);

  const copyPrompt = async (prompt: PromptTemplate) => {
    try {
      await navigator.clipboard.writeText(prompt.promptText);
      setCopiedSlug(prompt.slug);
      notify(`Copied "${prompt.title}" to clipboard.`);
      setTimeout(() => setCopiedSlug(null), 1800);
    } catch {
      notify('Select and copy the prompt text manually.', 'error');
    }
  };

  const favPromptSlugs = new Set(dashboard?.favouritePromptSlugs ?? []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Prompt Library
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Copy structured prompt templates across coding, research, media generation, resumes, and AI agents.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search prompts..."
            className="pl-9"
          />
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="mt-6 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-[#10131C] p-1.5">
        {PROMPT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={
              category === cat
                ? 'rounded-lg bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-900 dark:text-white shadow-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors'
                : 'rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors'
            }
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#10131C]"
            />
          ))}
        </div>
      ) : prompts.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-10 text-center">
          <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            No prompt templates match your query
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => {
              setCategory('All');
              setSearch('');
            }}
          >
            Show All Prompts
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {prompts.map((prompt) => {
            const isFav = favPromptSlugs.has(prompt.slug);
            return (
              <article
                key={prompt.slug}
                className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{prompt.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{prompt.difficulty}</span>
                      </div>
                      <h2 className="mt-1.5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                        {prompt.title}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavouriteItem('prompt', prompt.slug)}
                      aria-label={isFav ? 'Remove favourite prompt' : 'Save favourite prompt'}
                      className={
                        isFav
                          ? 'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-400 shrink-0 cursor-pointer'
                          : 'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white shrink-0 cursor-pointer'
                      }
                    >
                      <Bookmark className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{prompt.description}</p>

                  <pre className="mt-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090B10] p-3.5 text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                    {prompt.promptText}
                  </pre>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-3.5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Compatible: {prompt.compatibleTools.join(', ')}
                  </p>
                  <Button variant="secondary" size="sm" onClick={() => copyPrompt(prompt)}>
                    {copiedSlug === prompt.slug ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedSlug === prompt.slug ? 'Copied' : 'Copy Prompt'}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
