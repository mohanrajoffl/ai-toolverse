import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  GitCompare,
  Share2,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { optionalAuthFetch } from '../lib/firebase.ts';
import { ToolLogo } from '../components/ToolCard.tsx';
import { Button } from '../components/ui/primitives.tsx';
import type { AiTool, ToolGuide, ToolTutorial } from '../types/index.ts';

interface ToolDetailResponse {
  tool: AiTool;
  guide: ToolGuide | null;
  tutorial: ToolTutorial | null;
  prevTool: { slug: string; name: string } | null;
  nextTool: { slug: string; name: string } | null;
}

export function ToolDetailPage({ slug }: { slug: string }) {
  const {
    navigate,
    dashboard,
    toggleFavouriteItem,
    toggleProgressItem,
    setCompareSlugs,
    notify,
    refreshAccount,
    firebaseUser,
  } = useApp();

  const [data, setData] = useState<ToolDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    optionalAuthFetch(`/api/tools/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          throw new Error(errBody.error || 'Tool not found');
        }
        return res.json();
      })
      .then((json: ToolDetailResponse) => {
        if (active) {
          setData(json);
          if (firebaseUser) {
            refreshAccount();
          }
        }
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load tool guide.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, firebaseUser, refreshAccount]);

  const copyText = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      notify('Prompt copied to clipboard.');
      setTimeout(() => setCopiedIdx(null), 1800);
    } catch {
      notify('Could not copy automatically.', 'error');
    }
  };

  const sharePage = async () => {
    const shareUrl = `${window.location.origin}/tools/${slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      notify('Guide link copied to clipboard.');
    } catch {
      notify('Share URL: ' + shareUrl);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <div className="h-32 animate-pulse rounded-2xl bg-slate-100 dark:bg-[#10131C]" />
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100 dark:bg-[#10131C]" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Tool Guide Unavailable
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {error || 'We could not locate that AI tool in the database.'}
        </p>
        <Button className="mt-6" variant="secondary" onClick={() => navigate('/explore')}>
          Back to AI Tools Explorer
        </Button>
      </div>
    );
  }

  const { tool, guide, tutorial, prevTool, nextTool } = data;
  const isFavourited = dashboard?.favouriteToolSlugs.includes(tool.slug) ?? false;
  const isCompleted = dashboard?.completedToolSlugs.includes(tool.slug) ?? false;

  const sectionsNav = [
    { id: 'intro', label: 'A. Introduction' },
    { id: 'how-it-works', label: 'B. How It Works' },
    { id: 'guide', label: 'C. Step-by-Step' },
    { id: 'prompts', label: 'D. Prompt Guide' },
    { id: 'projects', label: 'E. Projects' },
    { id: 'pros-cons', label: 'F. Pros & Limits' },
    { id: 'related', label: 'G. Related Tools' },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/explore')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explorer
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={sharePage}>
            <Share2 className="h-3.5 w-3.5" />
            Share
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setCompareSlugs((prev) => {
                const rest = prev.filter((s) => s !== tool.slug);
                return [tool.slug, ...rest].slice(0, 3);
              });
              navigate('/compare');
            }}
          >
            <GitCompare className="h-3.5 w-3.5" />
            Compare
          </Button>
          <Button
            variant={isFavourited ? 'primary' : 'outline'}
            size="sm"
            onClick={() => toggleFavouriteItem('tool', tool.slug)}
          >
            <Bookmark className="h-3.5 w-3.5" fill={isFavourited ? 'currentColor' : 'none'} />
            {isFavourited ? 'Bookmarked' : 'Bookmark Guide'}
          </Button>
          <Button
            variant={isCompleted ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => toggleProgressItem('tool', tool.slug, !isCompleted)}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {isCompleted ? 'Completed' : 'Mark as Completed'}
          </Button>
        </div>
      </div>

      {/* Hero Header Card */}
      <header className="mt-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <ToolLogo tool={tool} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{tool.categoryName}</span>
                <span aria-hidden="true">·</span>
                <span>{tool.difficulty}</span>
                <span aria-hidden="true">·</span>
                <span>{tool.pricing}</span>
                <span aria-hidden="true">·</span>
                <span>By {tool.developer}</span>
              </div>
              <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {tool.name}
              </h1>
              <p className="mt-2 max-w-2xl text-base text-slate-600 dark:text-slate-300">
                {tool.tagline}
              </p>
            </div>
          </div>

          <a
            href={tool.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 text-sm font-medium text-white hover:bg-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap shrink-0 transition-colors"
          >
            <span>Open Official Site</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>

        {/* Section H: Progress indicator */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-800 pt-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            <span>Platforms: {tool.platforms.join(', ')}</span>
            <span aria-hidden="true">·</span>
            <span>For: {tool.targetUsers.join(', ')}</span>
          </div>
          <span className="font-medium tabular-nums text-slate-700 dark:text-slate-200">
            Learning Status: {isCompleted ? '100% Completed' : 'In Progress'}
          </span>
        </div>
      </header>

      {/* Jump Nav */}
      <nav
        aria-label="Guide sections"
        className="mt-6 flex items-center gap-2 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-2"
      >
        {sectionsNav.map((sec) => (
          <a
            key={sec.id}
            href={`#${sec.id}`}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
          >
            {sec.label}
          </a>
        ))}
      </nav>

      {/* SECTION A: TOOL INTRODUCTION */}
      {guide && (
        <section id="intro" className="mt-10 space-y-6">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            A. Tool Introduction
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">What is {tool.name}?</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{guide.whatIsIt}</p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">What problem does it solve?</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{guide.problemSolved}</p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Why should you use it?</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{guide.whyUseIt}</p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Who should use it?</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{guide.whoShouldUse}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5 grid grid-cols-1 gap-4 sm:grid-cols-3 text-sm">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Developer</p>
              <p className="mt-1 font-medium text-slate-900 dark:text-white">{tool.developer}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Pricing Breakdown</p>
              <p className="mt-1 text-slate-700 dark:text-slate-300">{tool.pricingDetails}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Platform Availability</p>
              <p className="mt-1 text-slate-700 dark:text-slate-300">{tool.platforms.join(', ')}</p>
            </div>
          </div>
        </section>
      )}

      {/* SECTION B: HOW DOES IT WORK */}
      {guide && (
        <section id="how-it-works" className="mt-12 space-y-6 border-t border-slate-200 dark:border-slate-800 pt-10">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            B. How Does It Work?
          </h2>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-6 space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Basic Working Principle</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {guide.workingPrinciple}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 border-t border-slate-100 dark:border-slate-800 pt-5">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Underlying Technology</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {guide.underlyingTech}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Model & Architecture Disclosure</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {guide.modelArchitecture}
                </p>
              </div>
            </div>
            <div className="border-t border-slate-100 dark:border-slate-800 pt-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Input & Output Process</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {guide.inputOutputProcess}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 border-t border-slate-100 dark:border-slate-800 pt-5">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Important Features</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
                  {guide.keyFeatures.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Real-World Applications</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
                  {guide.realWorldApps.map((appItem, i) => (
                    <li key={i}>{appItem}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION C: STEP-BY-STEP PRACTICAL GUIDE */}
      {tutorial && (
        <section id="guide" className="mt-12 space-y-6 border-t border-slate-200 dark:border-slate-800 pt-10">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            C. Step-by-Step Practical Guide
          </h2>
          <div className="space-y-4">
            {tutorial.steps.map((step) => (
              <div
                key={step.stepNumber}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 font-mono text-sm font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
                    {step.stepNumber}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {step.instruction}
                    </p>
                    <div className="mt-3 rounded-lg bg-slate-50 dark:bg-[#090B10] px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">Practical example: </span>
                      {step.example}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION D: PROMPT ENGINEERING GUIDE */}
      {tutorial && (
        <section id="prompts" className="mt-12 space-y-6 border-t border-slate-200 dark:border-slate-800 pt-10">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            D. Prompt Engineering Guide
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {tutorial.prompts.map((p, idx) => (
              <article
                key={idx}
                className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-sky-600 dark:text-sky-400">{p.level} Prompt</span>
                    <Button variant="secondary" size="sm" onClick={() => copyText(p.promptText, idx)}>
                      {copiedIdx === idx ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedIdx === idx ? 'Copied' : 'Copy Prompt'}
                    </Button>
                  </div>
                  <h3 className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-white">
                    {p.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-700 dark:text-slate-300">Purpose:</span> {p.purpose}
                  </p>
                  <pre className="mt-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090B10] p-3 text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                    {p.promptText}
                  </pre>
                  <div className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">Expected output: </span>
                      {p.expectedOutput}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">Why it works: </span>
                      {p.whyItWorks}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* SECTION E: PRACTICAL PROJECTS */}
      {tutorial && (
        <section id="projects" className="mt-12 space-y-6 border-t border-slate-200 dark:border-slate-800 pt-10">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            E. Practical Projects
          </h2>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {tutorial.projects.map((proj, idx) => (
              <article
                key={idx}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <p className="text-xs font-medium text-sky-600 dark:text-sky-400">{proj.level} Project</p>
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {proj.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{proj.objective}</p>

                  <div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Requirements</p>
                    <ul className="mt-1 list-disc pl-4 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                      {proj.requirements.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Implementation Steps</p>
                    <ol className="mt-1 list-decimal pl-4 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                      {proj.steps.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2 text-xs">
                  <p className="text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">Expected result: </span>
                    {proj.expectedResult}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Skills learned: </span>
                    {proj.skillsLearned.join(' · ')}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* SECTION F: ADVANTAGES & LIMITATIONS */}
      {guide && (
        <section id="pros-cons" className="mt-12 space-y-6 border-t border-slate-200 dark:border-slate-800 pt-10">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            F. Advantages, Limitations & Security
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5">
              <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">Key Advantages</h3>
              <ul className="mt-2 space-y-1.5 list-disc pl-5 text-sm text-slate-600 dark:text-slate-300">
                {guide.advantages.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5">
              <h3 className="text-sm font-semibold text-amber-700 dark:text-amber-400">Limitations</h3>
              <ul className="mt-2 space-y-1.5 list-disc pl-5 text-sm text-slate-600 dark:text-slate-300">
                {guide.limitations.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Best Use Cases</h3>
              <ul className="mt-2 space-y-1.5 list-disc pl-5 text-sm text-slate-600 dark:text-slate-300">
                {guide.bestUseCases.map((u, i) => (
                  <li key={i}>{u}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5">
              <h3 className="text-sm font-semibold text-red-700 dark:text-red-400">Common Mistakes to Avoid</h3>
              <ul className="mt-2 space-y-1.5 list-disc pl-5 text-sm text-slate-600 dark:text-slate-300">
                {guide.commonMistakes.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Security & Privacy Considerations</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {guide.securityPrivacy}
            </p>
          </div>
        </section>
      )}

      {/* SECTION G: RELATED AI TOOLS */}
      {guide && guide.relatedTools.length > 0 && (
        <section id="related" className="mt-12 space-y-6 border-t border-slate-200 dark:border-slate-800 pt-10">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            G. Related & Complementary AI Tools
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {guide.relatedTools.map((rel) => (
              <div
                key={rel.slug}
                className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5"
              >
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {rel.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">Key difference: </span>
                    {rel.difference}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">When to use: </span>
                    {rel.whenToUse}
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <Button variant="secondary" size="sm" onClick={() => navigate(`/tools/${rel.slug}`)}>
                    Open Guide
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setCompareSlugs([tool.slug, rel.slug]);
                      navigate('/compare');
                    }}
                  >
                    Compare
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION H: LESSON NAVIGATION */}
      <div className="mt-12 flex flex-col gap-3 border-t border-slate-200 dark:border-slate-800 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {prevTool && (
            <Button variant="outline" size="md" onClick={() => navigate(`/tools/${prevTool.slug}`)}>
              <ArrowLeft className="h-4 w-4" />
              Previous: {prevTool.name}
            </Button>
          )}
        </div>
        <Button
          variant={isCompleted ? 'primary' : 'secondary'}
          size="md"
          onClick={() => toggleProgressItem('tool', tool.slug, !isCompleted)}
        >
          <CheckCircle2 className="h-4 w-4" />
          {isCompleted ? 'Lesson Completed' : 'Complete & Save Progress'}
        </Button>
        <div>
          {nextTool && (
            <Button variant="outline" size="md" onClick={() => navigate(`/tools/${nextTool.slug}`)}>
              Next: {nextTool.name}
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
