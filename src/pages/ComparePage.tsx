import React, { useEffect, useState } from 'react';
import { Bookmark, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import { ToolLogo } from '../components/ToolCard.tsx';
import { Button, Select } from '../components/ui/primitives.tsx';
import type { AiTool, ToolGuide } from '../types/index.ts';

interface ComparedEntry {
  tool: AiTool;
  guide: ToolGuide | null;
}

const QUICK_PRESETS = [
  { label: 'ChatGPT vs Claude vs Gemini', slugs: ['chatgpt', 'claude', 'google-gemini'] },
  { label: 'Cursor vs GitHub Copilot vs Windsurf', slugs: ['cursor', 'github-copilot', 'windsurf'] },
  { label: 'Midjourney vs FLUX vs Ideogram', slugs: ['midjourney', 'flux', 'ideogram'] },
  { label: 'n8n vs Zapier vs Make', slugs: ['n8n', 'zapier', 'make'] },
];

export function ComparePage() {
  const { compareSlugs, setCompareSlugs, navigate, firebaseUser, setAuthModalOpen, notify } = useApp();
  const [allTools, setAllTools] = useState<AiTool[]>([]);
  const [compared, setCompared] = useState<ComparedEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const slot1 = compareSlugs[0] || 'chatgpt';
  const slot2 = compareSlugs[1] || 'claude';
  const slot3 = compareSlugs[2] || '';

  useEffect(() => {
    fetch('/api/tools?limit=200')
      .then((r) => r.json())
      .then((data) => setAllTools(data.tools ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const slugs = [slot1, slot2, slot3].filter(Boolean);
    if (slugs.length < 2) {
      setCompared([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetch(`/api/compare?slugs=${encodeURIComponent(slugs.join(','))}`)
      .then((r) => r.json())
      .then((data) => setCompared(data.items ?? []))
      .catch(() => setCompared([]))
      .finally(() => setLoading(false));
  }, [slot1, slot2, slot3]);

  const updateSlot = (index: number, value: string) => {
    const next = [slot1, slot2, slot3];
    next[index] = value;
    setCompareSlugs(next.filter((v, idx) => idx < 2 || Boolean(v)));
  };

  const handleSaveComparison = async () => {
    if (!firebaseUser) {
      setAuthModalOpen(true);
      notify('Sign in to save comparisons to your account.');
      return;
    }
    setSaving(true);
    try {
      const res = await authFetch('/api/compare/save', {
        method: 'POST',
        body: JSON.stringify({ toolSlugs: [slot1, slot2, slot3].filter(Boolean) }),
      });
      if (!res.ok) throw new Error('Failed to save comparison');
      notify('Comparison saved to your database history.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save comparison.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Compare AI Tools
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Select two or three AI tools to compare capabilities, ease of use, pricing, advantages, and trade-offs side by side.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleSaveComparison} disabled={saving}>
          <Bookmark className="h-3.5 w-3.5" />
          {saving ? 'Saving...' : 'Save Comparison'}
        </Button>
      </div>

      {/* Quick Comparison Presets */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Popular comparisons:</span>
        {QUICK_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => setCompareSlugs(preset.slugs)}
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-sky-500/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Tool Selectors */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
            Tool 1
          </label>
          <Select value={slot1} onChange={(e) => updateSlot(0, e.target.value)}>
            {allTools.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name} ({t.categoryName})
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
            Tool 2
          </label>
          <Select value={slot2} onChange={(e) => updateSlot(1, e.target.value)}>
            {allTools.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name} ({t.categoryName})
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
            Tool 3 (Optional)
          </label>
          <Select value={slot3} onChange={(e) => updateSlot(2, e.target.value)}>
            <option value="">None (Compare 2 tools)</option>
            {allTools.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name} ({t.categoryName})
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Comparison Matrix */}
      {loading ? (
        <div className="mt-6 h-96 animate-pulse rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#10131C]" />
      ) : compared.length >= 2 ? (
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C]">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="w-48 p-4 text-xs font-semibold text-slate-500 dark:text-slate-400 align-top">
                  Dimension
                </th>
                {compared.map(({ tool }) => (
                  <th key={tool.slug} className="p-4 align-top border-l border-slate-100 dark:border-slate-800/80">
                    <div className="flex items-center gap-3">
                      <ToolLogo tool={tool} size="sm" />
                      <div>
                        <button
                          type="button"
                          onClick={() => navigate(`/tools/${tool.slug}`)}
                          className="font-display text-base font-bold text-slate-900 dark:text-white hover:text-sky-500 cursor-pointer"
                        >
                          {tool.name}
                        </button>
                        <p className="text-xs font-normal text-slate-500 dark:text-slate-400">
                          {tool.developer}
                        </p>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              <tr>
                <td className="p-4 font-medium text-slate-700 dark:text-slate-300 align-top">Main Purpose</td>
                {compared.map(({ tool }) => (
                  <td key={tool.slug} className="p-4 text-slate-600 dark:text-slate-300 align-top border-l border-slate-100 dark:border-slate-800/80">
                    {tool.mainUseCase}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-slate-700 dark:text-slate-300 align-top">Key Features</td>
                {compared.map(({ tool, guide }) => (
                  <td key={tool.slug} className="p-4 text-slate-600 dark:text-slate-300 align-top border-l border-slate-100 dark:border-slate-800/80">
                    <ul className="list-disc pl-4 space-y-1 text-xs">
                      {(guide?.keyFeatures ?? []).slice(0, 4).map((f, idx) => (
                        <li key={idx}>{f}</li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-slate-700 dark:text-slate-300 align-top">Difficulty / Ease of Use</td>
                {compared.map(({ tool }) => (
                  <td key={tool.slug} className="p-4 text-slate-600 dark:text-slate-300 align-top border-l border-slate-100 dark:border-slate-800/80">
                    {tool.difficulty}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-slate-700 dark:text-slate-300 align-top">Pricing & Free Plan</td>
                {compared.map(({ tool }) => (
                  <td key={tool.slug} className="p-4 text-slate-600 dark:text-slate-300 align-top border-l border-slate-100 dark:border-slate-800/80">
                    <p className="font-medium text-slate-900 dark:text-white">{tool.pricing}</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{tool.pricingDetails}</p>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-slate-700 dark:text-slate-300 align-top">Target Audience</td>
                {compared.map(({ tool }) => (
                  <td key={tool.slug} className="p-4 text-slate-600 dark:text-slate-300 align-top border-l border-slate-100 dark:border-slate-800/80">
                    {tool.targetUsers.join(', ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-slate-700 dark:text-slate-300 align-top">Advantages</td>
                {compared.map(({ tool, guide }) => (
                  <td key={tool.slug} className="p-4 text-slate-600 dark:text-slate-300 align-top border-l border-slate-100 dark:border-slate-800/80">
                    <ul className="list-disc pl-4 space-y-1 text-xs">
                      {(guide?.advantages ?? []).map((a, idx) => (
                        <li key={idx}>{a}</li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-slate-700 dark:text-slate-300 align-top">Limitations</td>
                {compared.map(({ tool, guide }) => (
                  <td key={tool.slug} className="p-4 text-slate-600 dark:text-slate-300 align-top border-l border-slate-100 dark:border-slate-800/80">
                    <ul className="list-disc pl-4 space-y-1 text-xs">
                      {(guide?.limitations ?? []).map((l, idx) => (
                        <li key={idx}>{l}</li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-slate-700 dark:text-slate-300 align-top">Best Use Cases</td>
                {compared.map(({ tool, guide }) => (
                  <td key={tool.slug} className="p-4 text-slate-600 dark:text-slate-300 align-top border-l border-slate-100 dark:border-slate-800/80">
                    <ul className="list-disc pl-4 space-y-1 text-xs">
                      {(guide?.bestUseCases ?? []).map((b, idx) => (
                        <li key={idx}>{b}</li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-slate-700 dark:text-slate-300 align-top">Links</td>
                {compared.map(({ tool }) => (
                  <td key={tool.slug} className="p-4 align-top border-l border-slate-100 dark:border-slate-800/80">
                    <div className="flex flex-wrap gap-2">
                      <Button variant="secondary" size="sm" onClick={() => navigate(`/tools/${tool.slug}`)}>
                        Open Guide
                      </Button>
                      <a
                        href={tool.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-3 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                      >
                        Official <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
