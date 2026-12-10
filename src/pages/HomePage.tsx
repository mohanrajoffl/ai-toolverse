import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Check, Compass, Copy, Search, Workflow } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ToolCard } from '../components/ToolCard.tsx';
import { Button, Input } from '../components/ui/primitives.tsx';
import type { AiTool, LearningPath, PromptTemplate } from '../types/index.ts';

type DiscoveryTab =
  | 'popular'
  | 'trending'
  | 'recent'
  | 'beginner'
  | 'advanced'
  | 'students'
  | 'developers';

const DISCOVERY_TABS: Array<{ id: DiscoveryTab; label: string }> = [
  { id: 'popular', label: 'Popular AI Tools' },
  { id: 'trending', label: 'Trending AI Tools' },
  { id: 'recent', label: 'Recently Added' },
  { id: 'beginner', label: 'Beginner-Friendly' },
  { id: 'advanced', label: 'Advanced AI Tools' },
  { id: 'students', label: 'For Students' },
  { id: 'developers', label: 'For Developers' },
];

const FEATURED_WORKFLOWS = [
  {
    title: 'Research to Visual Presentation',
    audience: 'Students & Researchers',
    summary:
      'Discover peer-reviewed papers, anchor study notes strictly to your PDFs, and turn findings into clear visual decks.',
    steps: [
      { slug: 'consensus', name: 'Consensus', role: 'Find peer-reviewed evidence' },
      { slug: 'notebooklm', name: 'NotebookLM', role: 'Synthesize PDFs with citations' },
      { slug: 'napkin-ai', name: 'Napkin AI', role: 'Generate concept diagrams' },
      { slug: 'gamma', name: 'Gamma', role: 'Build final slide deck' },
    ],
  },
  {
    title: 'Spec to Full-Stack Web App',
    audience: 'Developers & Founders',
    summary:
      'Plan product architecture, scaffold UI components rapidly, and iterate across your entire codebase cleanly.',
    steps: [
      { slug: 'claude', name: 'Claude', role: 'Draft architecture & PRD' },
      { slug: 'v0', name: 'v0', role: 'Prototype React + shadcn UI' },
      { slug: 'cursor', name: 'Cursor', role: 'Implement multi-file backend & tests' },
      { slug: 'github-copilot', name: 'GitHub Copilot', role: 'Review pull requests' },
    ],
  },
  {
    title: 'Autonomous Knowledge & Ops Pipeline',
    audience: 'AI Engineers & Ops Teams',
    summary:
      'Index internal documentation into a RAG assistant, automate triggers, and monitor quality over time.',
    steps: [
      { slug: 'dify', name: 'Dify', role: 'Build hybrid RAG knowledge base' },
      { slug: 'n8n', name: 'n8n', role: 'Connect webhooks & human approvals' },
      { slug: 'weights-biases', name: 'Weights & Biases', role: 'Track prompt & eval regressions' },
    ],
  },
];

export function HomePage() {
  const { navigate, stats, notify, setExploreQuery } = useApp();
  const [searchInput, setSearchInput] = useState('');
  const [activeTab, setActiveTab] = useState<DiscoveryTab>('popular');
  const [tabTools, setTabTools] = useState<AiTool[]>([]);
  const [loadingTools, setLoadingTools] = useState(true);
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [prompts, setPrompts] = useState<PromptTemplate[]>([]);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingTools(true);
    fetch(`/api/tools?section=${activeTab}&limit=6`)
      .then((r) => r.json())
      .then((data) => {
        if (active) setTabTools(data.tools ?? []);
      })
      .catch(() => {
        if (active) setTabTools([]);
      })
      .finally(() => {
        if (active) setLoadingTools(false);
      });
    return () => {
      active = false;
    };
  }, [activeTab]);

  useEffect(() => {
    fetch('/api/learning-paths')
      .then((r) => r.json())
      .then((data) => setPaths((data.paths ?? []).slice(0, 3)))
      .catch(() => {});

    fetch('/api/prompts')
      .then((r) => r.json())
      .then((data) => setPrompts((data.prompts ?? []).filter((p: PromptTemplate) => p.isPopular).slice(0, 3)))
      .catch(() => {});
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim();
    setExploreQuery({ search: q || undefined });
    navigate('/explore', q ? { search: q } : undefined);
  };

  const copyPrompt = async (prompt: PromptTemplate) => {
    try {
      await navigator.clipboard.writeText(prompt.promptText);
      setCopiedSlug(prompt.slug);
      notify(`Copied "${prompt.title}" to clipboard.`);
      setTimeout(() => setCopiedSlug(null), 1800);
    } catch {
      notify('Unable to copy automatically. Select and copy the prompt text.', 'error');
    }
  };

  return (
    <div>
      {/* HERO SECTION */}
      <section className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#090B10]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-sm font-medium text-sky-600 dark:text-sky-400">
                Discover. Learn. Build. Master AI.
              </p>
              <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl leading-[1.12] text-balance max-w-2xl">
                Master Every AI Tool. Turn Knowledge Into Skills.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                Discover powerful AI tools, understand how they work, learn practical workflows and
                build real-world projects with AI.
              </p>

              <form onSubmit={handleHeroSearch} className="mt-8 flex flex-col gap-3 sm:flex-row sm:max-w-xl">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search ChatGPT, Claude, Gemini, Cursor, Midjourney..."
                    className="h-11 pl-10"
                    aria-label="Search AI tools"
                  />
                </div>
                <Button type="submit" variant="primary" size="lg">
                  Explore AI Tools
                </Button>
              </form>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => navigate('/paths')}
                >
                  Start Learning
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => navigate('/mentor')}
                >
                  Ask TOOLVERSE AI Mentor
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-64 sm:h-80 lg:h-full min-h-[300px] overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_ai_toolverse_1796898104022.jpg"
                    alt="Precision optical glass prisms refracting structured light paths representing AI learning"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-sky-950 p-8 text-center">
                    <Compass className="h-12 w-12 text-sky-400" />
                    <p className="mt-4 font-display text-lg font-semibold text-white">AI TOOLVERSE University</p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-6">
                  <p className="text-xs font-medium text-sky-300">Structured AI Tools University</p>
                  <p className="mt-1 text-sm text-slate-100">
                    Step-by-step tutorials, verified prompts, and 3-tier practical projects for every tool.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-COLUMN DATABASE STATISTICS STRIP */}
          <div className="mt-12 grid grid-cols-2 gap-4 border-t border-slate-200 dark:border-slate-800/80 pt-8 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#10131C] px-5 py-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total AI Tools</p>
              <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {stats ? stats.totalTools : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#10131C] px-5 py-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Learning Guides</p>
              <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {stats ? stats.learningGuides : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#10131C] px-5 py-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Categories</p>
              <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {stats ? stats.categories : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#10131C] px-5 py-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Learning Paths</p>
              <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {stats ? stats.learningPaths : '—'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: CURATED DISCOVERY COLLECTIONS (Popular, Trending, Recent, Beginner, Advanced, Students, Developers) */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Discover Tools by Goal & Skill Level
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Switch views to inspect popular, trending, recently added, beginner, advanced, student, and developer recommendations.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate('/explore')}>
            View All Tools
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-[#10131C] p-1.5">
          {DISCOVERY_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={
                  active
                    ? 'rounded-lg bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-900 dark:text-white shadow-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors'
                    : 'rounded-lg px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors'
                }
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {loadingTools
            ? Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-56 animate-pulse rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#10131C]"
                />
              ))
            : tabTools.map((tool) => <ToolCard key={tool.slug} tool={tool} />)}
        </div>
      </section>

      {/* SECTION 2: AI LEARNING PATHS */}
      <section className="border-y border-slate-200/80 dark:border-slate-800/80 bg-slate-50/60 dark:bg-[#0C0F17]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                AI Learning Paths
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Structured roadmaps taking you from foundational concepts to production engineering and agentic systems.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate('/paths')}>
              All 5 Learning Paths
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {paths.map((p) => (
              <article
                key={p.slug}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900">
                  <img
                    src={p.coverImage}
                    alt={`${p.title} visual illustration`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>{p.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span>{p.estimatedHours} hrs</span>
                      <span aria-hidden="true">·</span>
                      <span>{p.lessons.length} lessons</span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white">
                      {p.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">
                      {p.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                    <Button variant="secondary" size="sm" className="w-full" onClick={() => navigate('/paths')}>
                      <BookOpen className="h-4 w-4" />
                      Open Roadmap
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: POPULAR PROMPT TEMPLATES */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Popular Prompt Templates
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Battle-tested prompt structures you can copy and adapt immediately across coding, research, and study.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate('/prompts')}>
            Browse Prompt Library
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {prompts.map((prompt) => (
            <article
              key={prompt.slug}
              className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{prompt.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{prompt.difficulty}</span>
                </div>
                <h3 className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-white">
                  {prompt.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                  {prompt.description}
                </p>
                <pre className="mt-4 max-h-28 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090B10] p-3 text-xs font-mono text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                  {prompt.promptText}
                </pre>
              </div>
              <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {prompt.compatibleTools.slice(0, 3).join(', ')}
                </span>
                <Button variant="secondary" size="sm" onClick={() => copyPrompt(prompt)}>
                  {copiedSlug === prompt.slug ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedSlug === prompt.slug ? 'Copied' : 'Copy'}
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 4: FEATURED AI WORKFLOWS */}
      <section className="border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/60 dark:bg-[#0C0F17]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Featured AI Workflows
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Combine specialized AI tools in sequence to complete real-world deliverables end to end.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate('/compare')}>
              Compare Tools Side-by-Side
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {FEATURED_WORKFLOWS.map((wf) => (
              <div
                key={wf.title}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-6"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{wf.audience}</span>
                  <Workflow className="h-4 w-4 text-sky-500" />
                </div>
                <h3 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {wf.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                  {wf.summary}
                </p>

                <ol className="mt-5 space-y-2.5 border-t border-slate-100 dark:border-slate-800/80 pt-4">
                  {wf.steps.map((step, idx) => (
                    <li key={step.slug} className="flex items-center justify-between gap-3 text-sm">
                      <button
                        type="button"
                        onClick={() => navigate(`/tools/${step.slug}`)}
                        className="text-left hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
                      >
                        <span className="font-mono text-xs text-slate-400 mr-2 tabular-nums">
                          0{idx + 1}.
                        </span>
                        <span className="font-medium text-slate-900 dark:text-slate-100">{step.name}</span>
                        <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                          — {step.role}
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
