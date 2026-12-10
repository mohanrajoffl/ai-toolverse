import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import { Button, Input, Select, Textarea } from '../components/ui/primitives.tsx';
import type { AiTool, PlatformStats, ToolCategory, UserProfile } from '../types/index.ts';

interface AdminOverviewData {
  stats: PlatformStats;
  users: UserProfile[];
  admins: Array<{ id: number; email: string; role: string }>;
}

export function AdminPage() {
  const { firebaseUser, profile, setAuthModalOpen, refreshStats, notify, navigate } = useApp();
  const [tab, setTab] = useState<'tools' | 'guides' | 'categories' | 'prompts' | 'paths' | 'users'>('tools');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [tools, setTools] = useState<AiTool[]>([]);
  const [categories, setCategories] = useState<ToolCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);

  // Add/Edit Tool Form
  const [toolForm, setToolForm] = useState({
    slug: '',
    name: '',
    developer: '',
    tagline: '',
    shortDescription: '',
    categoryName: 'AI Chatbots',
    difficulty: 'Beginner',
    pricing: 'Freemium',
    pricingDetails: '',
    mainUseCase: '',
    websiteUrl: 'https://',
    logoUrl: '',
    logoGlyph: '',
    accentColor: '#0EA5E9',
    isPopular: false,
    isTrending: false,
  });

  // Guide/Tutorial Editor
  const [guideForm, setGuideForm] = useState({
    slug: 'chatgpt',
    whatIsIt: '',
    workingPrinciple: '',
    stepTitle: '',
    stepInstruction: '',
  });

  // Category Form
  const [catForm, setCatForm] = useState({ name: '', description: '' });

  // Prompt Form
  const [promptForm, setPromptForm] = useState({
    title: '',
    description: '',
    promptText: '',
    category: 'ChatGPT Prompts',
    difficulty: 'Beginner',
    compatibleTools: 'ChatGPT, Claude',
  });

  // Learning Path Form
  const [pathForm, setPathForm] = useState({
    title: '',
    description: '',
    difficulty: 'Beginner',
    estimatedHours: '6',
    targetAudience: 'Students and builders',
    recommendedTools: 'chatgpt, google-gemini',
    firstLessonTitle: '',
    firstLessonSummary: '',
    firstLessonContent: '',
  });

  // Add Admin Email Form
  const [newAdminEmail, setNewAdminEmail] = useState('');

  const loadAdminData = useCallback(async () => {
    if (!firebaseUser) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setForbidden(false);
    try {
      const [ovRes, toolsRes, catsRes] = await Promise.all([
        authFetch('/api/admin/overview'),
        fetch('/api/tools?limit=200'),
        fetch('/api/categories'),
      ]);
      if (ovRes.status === 403 || ovRes.status === 401) {
        setForbidden(true);
        return;
      }
      if (ovRes.ok) {
        setOverview(await ovRes.json());
      }
      if (toolsRes.ok) {
        const td = await toolsRes.json();
        setTools(td.tools ?? []);
      }
      if (catsRes.ok) {
        const cd = await catsRes.json();
        setCategories(cd.categories ?? []);
      }
    } catch {
      notify('Unable to load admin console.', 'error');
    } finally {
      setLoading(false);
    }
  }, [firebaseUser, notify]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  if (!firebaseUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Admin Console</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Sign in with an authorized administrator account to manage AI TOOLVERSE catalog records.
        </p>
        <Button className="mt-5" onClick={() => setAuthModalOpen(true)}>
          Sign In
        </Button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-xl bg-slate-100 dark:bg-[#10131C]" />
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Administrator Role Required
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Signed in as <span className="font-medium">{profile?.email || firebaseUser.email}</span>. This account is
          currently a standard learner and cannot modify official catalog records.
        </p>
        <Button variant="secondary" className="mt-6" onClick={() => navigate('/dashboard')}>
          Return to Learner Dashboard
        </Button>
      </div>
    );
  }

  const handleSaveTool = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/tools', {
        method: 'POST',
        body: JSON.stringify(toolForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save tool');
      notify(`Saved "${data.tool.name}" to PostgreSQL.`);
      setToolForm({
        slug: '',
        name: '',
        developer: '',
        tagline: '',
        shortDescription: '',
        categoryName: 'AI Chatbots',
        difficulty: 'Beginner',
        pricing: 'Freemium',
        pricingDetails: '',
        mainUseCase: '',
        websiteUrl: 'https://',
        logoUrl: '',
        logoGlyph: '',
        accentColor: '#0EA5E9',
        isPopular: false,
        isTrending: false,
      });
      await Promise.all([loadAdminData(), refreshStats()]);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save tool.', 'error');
    }
  };

  const handleDeleteTool = async (slug: string, name: string) => {
    try {
      const res = await authFetch(`/api/admin/tools/${encodeURIComponent(slug)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      notify(`Deleted "${name}".`);
      await Promise.all([loadAdminData(), refreshStats()]);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to delete tool.', 'error');
    }
  };

  const handleUpdateGuide = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch(`/api/admin/tools/${encodeURIComponent(guideForm.slug)}/guide`, {
        method: 'PUT',
        body: JSON.stringify(guideForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update guide');
      notify('Updated learning guide & tutorial in database.');
      setGuideForm((prev) => ({ ...prev, whatIsIt: '', workingPrinciple: '', stepTitle: '', stepInstruction: '' }));
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify(catForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save category');
      notify(`Category "${data.category.name}" saved.`);
      setCatForm({ name: '', description: '' });
      await Promise.all([loadAdminData(), refreshStats()]);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create category.', 'error');
    }
  };

  const handleCreatePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/prompts', {
        method: 'POST',
        body: JSON.stringify({
          ...promptForm,
          compatibleTools: promptForm.compatibleTools.split(',').map((s) => s.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save prompt');
      notify(`Prompt "${data.prompt.title}" added.`);
      setPromptForm({
        title: '',
        description: '',
        promptText: '',
        category: 'ChatGPT Prompts',
        difficulty: 'Beginner',
        compatibleTools: 'ChatGPT, Claude',
      });
      await refreshStats();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to add prompt.', 'error');
    }
  };

  const handleCreatePath = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/learning-paths', {
        method: 'POST',
        body: JSON.stringify({
          ...pathForm,
          estimatedHours: Number(pathForm.estimatedHours) || 6,
          recommendedTools: pathForm.recommendedTools.split(',').map((s) => s.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create path');
      notify(`Learning path "${data.path.title}" saved.`);
      setPathForm({
        title: '',
        description: '',
        difficulty: 'Beginner',
        estimatedHours: '6',
        targetAudience: 'Students and builders',
        recommendedTools: 'chatgpt, google-gemini',
        firstLessonTitle: '',
        firstLessonSummary: '',
        firstLessonContent: '',
      });
      await refreshStats();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create path.', 'error');
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/admins', {
        method: 'POST',
        body: JSON.stringify({ email: newAdminEmail, role: 'admin' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add admin');
      notify(`Granted admin privileges to ${data.admin.email}.`);
      setNewAdminEmail('');
      await loadAdminData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to add admin.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Admin Console
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage AI tools, guides, tutorials, categories, prompts, learning paths, and role permissions in PostgreSQL.
        </p>
      </div>

      {/* Live Platform Stats */}
      {overview && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">AI Tools</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums">{overview.stats.totalTools}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Guides</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums">{overview.stats.learningGuides}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Categories</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums">{overview.stats.categories}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Prompts</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums">{overview.stats.promptTemplates}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Registered Users</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums">{overview.users.length}</p>
          </div>
        </div>
      )}

      {/* Admin Section Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-[#10131C] p-1.5">
        {(
          [
            ['tools', 'Manage AI Tools'],
            ['guides', 'Guides & Tutorials'],
            ['categories', 'Categories'],
            ['prompts', 'Prompt Templates'],
            ['paths', 'Learning Paths'],
            ['users', 'Users & Roles'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={
              tab === id
                ? 'rounded-lg bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-900 dark:text-white shadow-sm cursor-pointer'
                : 'rounded-lg px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer'
            }
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: TOOLS CRUD */}
      {tab === 'tools' && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSaveTool}
            className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5 space-y-3.5"
          >
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Add or Update AI Tool
            </h2>
            <Input
              required
              placeholder="Tool Name (e.g. Ollama)"
              value={toolForm.name}
              onChange={(e) => setToolForm((f) => ({ ...f, name: e.target.value }))}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                placeholder="Slug (auto if blank)"
                value={toolForm.slug}
                onChange={(e) => setToolForm((f) => ({ ...f, slug: e.target.value }))}
              />
              <Input
                required
                placeholder="Developer / Org"
                value={toolForm.developer}
                onChange={(e) => setToolForm((f) => ({ ...f, developer: e.target.value }))}
              />
            </div>
            <Input
              required
              placeholder="One-line tagline"
              value={toolForm.tagline}
              onChange={(e) => setToolForm((f) => ({ ...f, tagline: e.target.value }))}
            />
            <Textarea
              required
              placeholder="Short description"
              value={toolForm.shortDescription}
              onChange={(e) => setToolForm((f) => ({ ...f, shortDescription: e.target.value }))}
            />
            <div className="grid grid-cols-3 gap-2.5">
              <Select
                value={toolForm.categoryName}
                onChange={(e) => setToolForm((f) => ({ ...f, categoryName: e.target.value }))}
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.name}>{c.name}</option>
                ))}
              </Select>
              <Select
                value={toolForm.difficulty}
                onChange={(e) => setToolForm((f) => ({ ...f, difficulty: e.target.value }))}
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
                <option>Professional</option>
              </Select>
              <Select
                value={toolForm.pricing}
                onChange={(e) => setToolForm((f) => ({ ...f, pricing: e.target.value }))}
              >
                <option>Free</option>
                <option>Freemium</option>
                <option>Paid</option>
                <option>Open Source</option>
              </Select>
            </div>
            <Input
              required
              placeholder="Main use case"
              value={toolForm.mainUseCase}
              onChange={(e) => setToolForm((f) => ({ ...f, mainUseCase: e.target.value }))}
            />
            <Input
              required
              type="url"
              placeholder="https://official-site.com"
              value={toolForm.websiteUrl}
              onChange={(e) => setToolForm((f) => ({ ...f, websiteUrl: e.target.value }))}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                placeholder="Logo Image URL (optional)"
                value={toolForm.logoUrl}
                onChange={(e) => setToolForm((f) => ({ ...f, logoUrl: e.target.value }))}
              />
              <Input
                placeholder="Monogram Glyph (e.g. OL)"
                value={toolForm.logoGlyph}
                onChange={(e) => setToolForm((f) => ({ ...f, logoGlyph: e.target.value }))}
              />
            </div>
            <Input
              placeholder="Pricing details"
              value={toolForm.pricingDetails}
              onChange={(e) => setToolForm((f) => ({ ...f, pricingDetails: e.target.value }))}
            />
            <div className="flex items-center gap-5 text-xs text-slate-700 dark:text-slate-300">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={toolForm.isPopular}
                  onChange={(e) => setToolForm((f) => ({ ...f, isPopular: e.target.checked }))}
                />
                Popular
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={toolForm.isTrending}
                  onChange={(e) => setToolForm((f) => ({ ...f, isTrending: e.target.checked }))}
                />
                Trending
              </label>
            </div>
            <Button type="submit" variant="primary" className="w-full">
              <Plus className="h-4 w-4" />
              Save Tool to Database
            </Button>
          </form>

          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Catalog Tools ({tools.length})
            </h2>
            <div className="mt-4 max-h-[600px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {tools.map((t) => (
                <div key={t.slug} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {t.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {t.categoryName} · {t.difficulty} · {t.pricing}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setToolForm({
                          slug: t.slug,
                          name: t.name,
                          developer: t.developer,
                          tagline: t.tagline,
                          shortDescription: t.shortDescription,
                          categoryName: t.categoryName,
                          difficulty: t.difficulty,
                          pricing: t.pricing,
                          pricingDetails: t.pricingDetails,
                          mainUseCase: t.mainUseCase,
                          websiteUrl: t.websiteUrl,
                          logoUrl: t.logoUrl || '',
                          logoGlyph: t.logoGlyph,
                          accentColor: t.accentColor,
                          isPopular: t.isPopular,
                          isTrending: t.isTrending,
                        })
                      }
                    >
                      Edit
                    </Button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTool(t.slug, t.name)}
                      aria-label={`Delete ${t.name}`}
                      className="rounded-lg p-2 text-slate-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GUIDES & TUTORIALS */}
      {tab === 'guides' && (
        <form
          onSubmit={handleUpdateGuide}
          className="max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Update Tool Learning Guide & Append Tutorial Step
          </h2>
          <Select value={guideForm.slug} onChange={(e) => setGuideForm((g) => ({ ...g, slug: e.target.value }))}>
            {tools.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name} ({t.slug})
              </option>
            ))}
          </Select>
          <Textarea
            placeholder="Override 'What is this tool?' introduction (optional)"
            value={guideForm.whatIsIt}
            onChange={(e) => setGuideForm((g) => ({ ...g, whatIsIt: e.target.value }))}
          />
          <Textarea
            placeholder="Override 'Working Principle' technical explanation (optional)"
            value={guideForm.workingPrinciple}
            onChange={(e) => setGuideForm((g) => ({ ...g, workingPrinciple: e.target.value }))}
          />
          <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Append New Tutorial Step</p>
            <Input
              placeholder="New Tutorial Step Title"
              value={guideForm.stepTitle}
              onChange={(e) => setGuideForm((g) => ({ ...g, stepTitle: e.target.value }))}
            />
            <Textarea
              placeholder="Step instructions..."
              value={guideForm.stepInstruction}
              onChange={(e) => setGuideForm((g) => ({ ...g, stepInstruction: e.target.value }))}
            />
          </div>
          <Button type="submit" variant="primary">
            Update Guide & Tutorial
          </Button>
        </form>
      )}

      {/* TAB 3: CATEGORIES */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <form
            onSubmit={handleCreateCategory}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Create Category</h2>
            <Input
              required
              placeholder="Category Name (e.g. AI Cybersecurity)"
              value={catForm.name}
              onChange={(e) => setCatForm((c) => ({ ...c, name: e.target.value }))}
            />
            <Textarea
              required
              placeholder="Category description..."
              value={catForm.description}
              onChange={(e) => setCatForm((c) => ({ ...c, description: e.target.value }))}
            />
            <Button type="submit" variant="primary">Save Category</Button>
          </form>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Existing Categories ({categories.length})
            </h2>
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {categories.map((c) => (
                <li key={c.slug} className="py-2.5">
                  <p className="font-medium text-slate-900 dark:text-white">{c.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{c.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* TAB 4: PROMPTS */}
      {tab === 'prompts' && (
        <form
          onSubmit={handleCreatePrompt}
          className="max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Add Prompt Template</h2>
          <Input
            required
            placeholder="Prompt Title"
            value={promptForm.title}
            onChange={(e) => setPromptForm((p) => ({ ...p, title: e.target.value }))}
          />
          <Input
            required
            placeholder="Short description"
            value={promptForm.description}
            onChange={(e) => setPromptForm((p) => ({ ...p, description: e.target.value }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              value={promptForm.category}
              onChange={(e) => setPromptForm((p) => ({ ...p, category: e.target.value }))}
            >
              <option>Coding Prompts</option>
              <option>ChatGPT Prompts</option>
              <option>Resume Prompts</option>
              <option>Research Prompts</option>
              <option>Content Creation Prompts</option>
              <option>Image Generation Prompts</option>
              <option>Video Generation Prompts</option>
              <option>Business Prompts</option>
              <option>AI Agent Prompts</option>
              <option>Data Analysis Prompts</option>
            </Select>
            <Select
              value={promptForm.difficulty}
              onChange={(e) => setPromptForm((p) => ({ ...p, difficulty: e.target.value }))}
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
              <option>Professional</option>
            </Select>
          </div>
          <Input
            placeholder="Compatible tools (comma-separated)"
            value={promptForm.compatibleTools}
            onChange={(e) => setPromptForm((p) => ({ ...p, compatibleTools: e.target.value }))}
          />
          <Textarea
            required
            rows={4}
            placeholder="Complete prompt template..."
            value={promptForm.promptText}
            onChange={(e) => setPromptForm((p) => ({ ...p, promptText: e.target.value }))}
          />
          <Button type="submit" variant="primary">Add Prompt Template</Button>
        </form>
      )}

      {/* TAB 5: LEARNING PATHS */}
      {tab === 'paths' && (
        <form
          onSubmit={handleCreatePath}
          className="max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Create Learning Path</h2>
          <Input
            required
            placeholder="Learning Path Title"
            value={pathForm.title}
            onChange={(e) => setPathForm((p) => ({ ...p, title: e.target.value }))}
          />
          <Textarea
            required
            placeholder="Learning Path description..."
            value={pathForm.description}
            onChange={(e) => setPathForm((p) => ({ ...p, description: e.target.value }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              value={pathForm.difficulty}
              onChange={(e) => setPathForm((p) => ({ ...p, difficulty: e.target.value }))}
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </Select>
            <Input
              type="number"
              min={1}
              placeholder="Estimated hours"
              value={pathForm.estimatedHours}
              onChange={(e) => setPathForm((p) => ({ ...p, estimatedHours: e.target.value }))}
            />
          </div>
          <Input
            placeholder="Target audience"
            value={pathForm.targetAudience}
            onChange={(e) => setPathForm((p) => ({ ...p, targetAudience: e.target.value }))}
          />
          <Input
            placeholder="Recommended tool slugs (comma-separated)"
            value={pathForm.recommendedTools}
            onChange={(e) => setPathForm((p) => ({ ...p, recommendedTools: e.target.value }))}
          />
          <Input
            required
            placeholder="First Lesson Title"
            value={pathForm.firstLessonTitle}
            onChange={(e) => setPathForm((p) => ({ ...p, firstLessonTitle: e.target.value }))}
          />
          <Input
            required
            placeholder="First Lesson Summary"
            value={pathForm.firstLessonSummary}
            onChange={(e) => setPathForm((p) => ({ ...p, firstLessonSummary: e.target.value }))}
          />
          <Textarea
            required
            placeholder="First Lesson Content..."
            value={pathForm.firstLessonContent}
            onChange={(e) => setPathForm((p) => ({ ...p, firstLessonContent: e.target.value }))}
          />
          <Button type="submit" variant="primary">Create Learning Path</Button>
        </form>
      )}

      {/* TAB 6: USERS & ADMINS */}
      {tab === 'users' && overview && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <form
              onSubmit={handleAddAdmin}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5 space-y-3"
            >
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Authorize Admin Email
              </h2>
              <Input
                type="email"
                required
                placeholder="colleague@example.com"
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
              />
              <Button type="submit" variant="primary" size="sm">Grant Admin Access</Button>
            </form>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Authorized Admins</h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                {overview.admins.map((a) => (
                  <li key={a.id} className="flex items-center justify-between">
                    <span>{a.email}</span>
                    <span className="text-sky-600 dark:text-sky-400">{a.role}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Registered Learners ({overview.users.length})
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Role</th>
                    <th className="py-2 text-right">Streak</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {overview.users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-white">{u.displayName}</td>
                      <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-300">{u.email}</td>
                      <td className="py-2.5 pr-4 text-slate-500">{u.role}</td>
                      <td className="py-2.5 text-right tabular-nums">{u.learningStreak}d</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
