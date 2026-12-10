import express from 'express';
import http from 'http';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  addMentorMessage,
  adminAddAdminEmail,
  adminCreateCategory,
  adminCreateLearningPath,
  adminCreatePrompt,
  adminDeleteTool,
  adminUpdateGuideAndTutorial,
  adminUpsertTool,
  createMentorConversation,
  deleteMentorConversation,
  getAdminOverview,
  getMentorConversationMessages,
  getOrCreateProfile,
  getPlatformStats,
  getToolDetailBySlug,
  getToolsForComparison,
  getUserDashboardData,
  listCategories,
  listLearningPathsWithLessons,
  listMentorConversations,
  listPrompts,
  listTools,
  recordRecentToolView,
  saveComparisonHistory,
  setProgressItem,
  toggleFavourite,
} from './src/db/queries.ts';
import { generateMentorReply, isGeminiConfigured } from './src/lib/gemini.ts';
import { optionalAuth, requireAdmin, requireAuth, type AuthRequest } from './src/middleware/auth.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function isSafeHttpUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  // ==================== PUBLIC CATALOG ROUTES ====================
  app.get('/api/stats', async (_req, res) => {
    try {
      const stats = await getPlatformStats();
      res.json({ stats, geminiConfigured: isGeminiConfigured() });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load stats' });
    }
  });

  app.get('/api/categories', async (_req, res) => {
    try {
      const categories = await listCategories();
      res.json({ categories });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load categories' });
    }
  });

  app.get('/api/tools', async (req, res) => {
    try {
      const tools = await listTools({
        search: typeof req.query.search === 'string' ? req.query.search : undefined,
        category: typeof req.query.category === 'string' ? req.query.category : undefined,
        difficulty: typeof req.query.difficulty === 'string' ? req.query.difficulty : undefined,
        pricing: typeof req.query.pricing === 'string' ? req.query.pricing : undefined,
        targetUser: typeof req.query.targetUser === 'string' ? req.query.targetUser : undefined,
        section: typeof req.query.section === 'string' ? req.query.section : undefined,
        limit: typeof req.query.limit === 'string' ? Math.min(200, Math.max(1, Number(req.query.limit) || 100)) : undefined,
      });
      res.json({ tools });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load tools' });
    }
  });

  app.get('/api/tools/:slug', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const slug = String(req.params.slug || '').trim();
      if (!slug) {
        res.status(400).json({ error: 'Tool slug is required' });
        return;
      }
      const detail = await getToolDetailBySlug(slug);
      if (!detail) {
        res.status(404).json({ error: 'AI tool not found' });
        return;
      }
      if (req.user?.uid && req.user.email) {
        try {
          const profile = await getOrCreateProfile(req.user.uid, req.user.email, req.user.name, req.user.picture);
          await recordRecentToolView(profile.id, slug);
        } catch (err) {
          console.error('Non-blocking recent view log error:', err);
        }
      }
      res.json(detail);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load tool detail' });
    }
  });

  app.get('/api/compare', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const rawSlugs = typeof req.query.slugs === 'string' ? req.query.slugs : '';
      const slugs = rawSlugs
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 3);
      const items = await getToolsForComparison(slugs);
      res.json({ items });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load comparison' });
    }
  });

  app.post('/api/compare/save', requireAuth, async (req: AuthRequest, res) => {
    try {
      const profile = await getOrCreateProfile(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name,
        req.user!.picture,
      );
      const slugs = Array.isArray(req.body?.toolSlugs)
        ? req.body.toolSlugs.map((s: unknown) => String(s)).slice(0, 3)
        : [];
      if (slugs.length < 2) {
        res.status(400).json({ error: 'Select at least 2 tools to save a comparison.' });
        return;
      }
      const saved = await saveComparisonHistory(
        profile.id,
        slugs,
        typeof req.body?.notes === 'string' ? req.body.notes.slice(0, 500) : undefined,
      );
      res.json({ comparison: saved });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to save comparison' });
    }
  });

  app.get('/api/prompts', async (req, res) => {
    try {
      const category = typeof req.query.category === 'string' ? req.query.category : undefined;
      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const prompts = await listPrompts(category, search);
      res.json({ prompts });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load prompts' });
    }
  });

  app.get('/api/learning-paths', async (_req, res) => {
    try {
      const paths = await listLearningPathsWithLessons();
      res.json({ paths });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load learning paths' });
    }
  });

  // ==================== AUTHENTICATED USER ROUTES ====================
  app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const profile = await getOrCreateProfile(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name,
        req.user!.picture,
      );
      const dashboard = await getUserDashboardData(profile.id);
      res.json({ profile, dashboard });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load profile' });
    }
  });

  app.post('/api/favourites/toggle', requireAuth, async (req: AuthRequest, res) => {
    try {
      const itemType = req.body?.itemType === 'prompt' ? 'prompt' : 'tool';
      const itemSlug = typeof req.body?.itemSlug === 'string' ? req.body.itemSlug.trim() : '';
      if (!itemSlug) {
        res.status(400).json({ error: 'itemSlug is required' });
        return;
      }
      const profile = await getOrCreateProfile(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name,
        req.user!.picture,
      );
      const result = await toggleFavourite(profile.id, itemType, itemSlug);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update favourite' });
    }
  });

  app.post('/api/progress', requireAuth, async (req: AuthRequest, res) => {
    try {
      const itemType = req.body?.itemType === 'lesson' ? 'lesson' : 'tool';
      const itemSlug = typeof req.body?.itemSlug === 'string' ? req.body.itemSlug.trim() : '';
      const completed = Boolean(req.body?.completed);
      if (!itemSlug) {
        res.status(400).json({ error: 'itemSlug is required' });
        return;
      }
      const profile = await getOrCreateProfile(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name,
        req.user!.picture,
      );
      const result = await setProgressItem(profile.id, itemType, itemSlug, completed);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update progress' });
    }
  });

  // ==================== AI MENTOR ROUTES ====================
  app.get('/api/mentor/conversations', requireAuth, async (req: AuthRequest, res) => {
    try {
      const profile = await getOrCreateProfile(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name,
        req.user!.picture,
      );
      const conversations = await listMentorConversations(profile.id);
      res.json({ conversations, geminiConfigured: isGeminiConfigured() });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load conversations' });
    }
  });

  app.get('/api/mentor/conversations/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const conversationId = Number(req.params.id);
      if (!Number.isInteger(conversationId) || conversationId <= 0) {
        res.status(400).json({ error: 'Invalid conversation ID' });
        return;
      }
      const profile = await getOrCreateProfile(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name,
        req.user!.picture,
      );
      const data = await getMentorConversationMessages(profile.id, conversationId);
      if (!data) {
        res.status(404).json({ error: 'Conversation not found' });
        return;
      }
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load messages' });
    }
  });

  app.delete('/api/mentor/conversations/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const conversationId = Number(req.params.id);
      if (!Number.isInteger(conversationId) || conversationId <= 0) {
        res.status(400).json({ error: 'Invalid conversation ID' });
        return;
      }
      const profile = await getOrCreateProfile(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name,
        req.user!.picture,
      );
      await deleteMentorConversation(profile.id, conversationId);
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to delete conversation' });
    }
  });

  app.post('/api/mentor/chat', requireAuth, async (req: AuthRequest, res) => {
    try {
      const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
      if (!message || message.length > 4000) {
        res.status(400).json({ error: 'Please enter a valid question (1–4000 characters).' });
        return;
      }

      const profile = await getOrCreateProfile(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name,
        req.user!.picture,
      );

      let conversationId = Number(req.body?.conversationId) || 0;
      let history: Array<{ role: 'user' | 'assistant'; content: string }> = [];

      if (conversationId > 0) {
        const existing = await getMentorConversationMessages(profile.id, conversationId);
        if (!existing) {
          res.status(404).json({ error: 'Conversation not found' });
          return;
        }
        history = existing.messages.map((m) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: m.content,
        }));
      } else {
        const created = await createMentorConversation(profile.id, message.slice(0, 64));
        conversationId = created.id;
      }

      // Ground Mentor briefly with relevant catalog tools matching query keywords
      const matchingTools = await listTools({ search: message.split(/\s+/).slice(0, 3).join(' '), limit: 6 });
      const catalogContext =
        matchingTools.length > 0
          ? matchingTools
              .map((t) => `- ${t.name} (${t.categoryName}, ${t.pricing}, ${t.difficulty}): ${t.shortDescription} [${t.websiteUrl}]`)
              .join('\n')
          : undefined;

      await addMentorMessage(conversationId, 'user', message);

      const reply = await generateMentorReply(history, message, catalogContext);
      const assistantMsg = await addMentorMessage(conversationId, 'assistant', reply);

      res.json({
        conversationId,
        reply,
        message: assistantMsg,
      });
    } catch (error) {
      const status = (error as Error & { statusCode?: number }).statusCode || 500;
      res.status(status).json({
        error: error instanceof Error ? error.message : 'AI Mentor request failed',
      });
    }
  });

  // ==================== ADMIN ROUTES (RBAC PROTECTED) ====================
  app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req, res) => {
    try {
      const overview = await getAdminOverview();
      res.json(overview);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load admin overview' });
    }
  });

  app.post('/api/admin/tools', requireAuth, requireAdmin, async (req, res) => {
    try {
      const b = req.body ?? {};
      const name = String(b.name || '').trim();
      const slug = String(b.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')).trim();
      const websiteUrl = String(b.websiteUrl || '').trim();
      if (!name || !slug || !isSafeHttpUrl(websiteUrl)) {
        res.status(400).json({ error: 'Valid name, slug, and https:// website URL are required.' });
        return;
      }
      if (b.logoUrl && !isSafeHttpUrl(String(b.logoUrl)) && !String(b.logoUrl).startsWith('/')) {
        res.status(400).json({ error: 'Logo URL must be a valid http(s) URL or local path.' });
        return;
      }

      const tool = await adminUpsertTool({
        slug,
        name,
        developer: String(b.developer || 'Independent').trim(),
        tagline: String(b.tagline || b.shortDescription || '').trim(),
        shortDescription: String(b.shortDescription || '').trim(),
        categoryName: String(b.categoryName || 'AI Chatbots').trim(),
        difficulty: String(b.difficulty || 'Beginner').trim(),
        pricing: String(b.pricing || 'Freemium').trim(),
        pricingDetails: String(b.pricingDetails || 'See official website for current pricing.').trim(),
        targetUsers: Array.isArray(b.targetUsers) ? b.targetUsers.map(String) : ['Students', 'Developers'],
        platforms: Array.isArray(b.platforms) ? b.platforms.map(String) : ['Web'],
        mainUseCase: String(b.mainUseCase || b.shortDescription || '').trim(),
        websiteUrl,
        logoUrl: b.logoUrl ? String(b.logoUrl).trim() : null,
        logoGlyph: String(b.logoGlyph || name.slice(0, 2)).trim(),
        accentColor: String(b.accentColor || '#0EA5E9').trim(),
        isPopular: Boolean(b.isPopular),
        isTrending: Boolean(b.isTrending),
        whatIsIt: b.whatIsIt ? String(b.whatIsIt) : undefined,
        workingPrinciple: b.workingPrinciple ? String(b.workingPrinciple) : undefined,
      });
      res.json({ tool });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to save tool' });
    }
  });

  app.delete('/api/admin/tools/:slug', requireAuth, requireAdmin, async (req, res) => {
    try {
      const slug = String(req.params.slug || '').trim();
      if (!slug) {
        res.status(400).json({ error: 'Tool slug is required' });
        return;
      }
      await adminDeleteTool(slug);
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to delete tool' });
    }
  });

  app.put('/api/admin/tools/:slug/guide', requireAuth, requireAdmin, async (req, res) => {
    try {
      const slug = String(req.params.slug || '').trim();
      const result = await adminUpdateGuideAndTutorial(slug, {
        whatIsIt: typeof req.body?.whatIsIt === 'string' ? req.body.whatIsIt : undefined,
        workingPrinciple: typeof req.body?.workingPrinciple === 'string' ? req.body.workingPrinciple : undefined,
        stepTitle: typeof req.body?.stepTitle === 'string' ? req.body.stepTitle : undefined,
        stepInstruction: typeof req.body?.stepInstruction === 'string' ? req.body.stepInstruction : undefined,
      });
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update guide' });
    }
  });

  app.post('/api/admin/categories', requireAuth, requireAdmin, async (req, res) => {
    try {
      const name = String(req.body?.name || '').trim();
      const slug = String(req.body?.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')).trim();
      const description = String(req.body?.description || '').trim();
      if (!name || !slug || !description) {
        res.status(400).json({ error: 'Category name and description are required.' });
        return;
      }
      const category = await adminCreateCategory({
        slug,
        name,
        description,
        icon: String(req.body?.icon || 'Layers'),
      });
      res.json({ category });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to create category' });
    }
  });

  app.post('/api/admin/prompts', requireAuth, requireAdmin, async (req, res) => {
    try {
      const title = String(req.body?.title || '').trim();
      const slug = String(req.body?.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-')).trim();
      const promptText = String(req.body?.promptText || '').trim();
      if (!title || !promptText) {
        res.status(400).json({ error: 'Prompt title and prompt text are required.' });
        return;
      }
      const prompt = await adminCreatePrompt({
        slug,
        title,
        description: String(req.body?.description || title).trim(),
        promptText,
        category: String(req.body?.category || 'ChatGPT Prompts').trim(),
        difficulty: String(req.body?.difficulty || 'Beginner').trim(),
        compatibleTools: Array.isArray(req.body?.compatibleTools)
          ? req.body.compatibleTools.map(String)
          : ['ChatGPT'],
      });
      res.json({ prompt });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to create prompt' });
    }
  });

  app.post('/api/admin/learning-paths', requireAuth, requireAdmin, async (req, res) => {
    try {
      const title = String(req.body?.title || '').trim();
      const slug = String(req.body?.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-')).trim();
      const description = String(req.body?.description || '').trim();
      if (!title || !description) {
        res.status(400).json({ error: 'Learning path title and description are required.' });
        return;
      }
      const pathRow = await adminCreateLearningPath({
        slug,
        title,
        description,
        difficulty: String(req.body?.difficulty || 'Beginner').trim(),
        estimatedHours: Math.max(1, Number(req.body?.estimatedHours) || 6),
        targetAudience: String(req.body?.targetAudience || 'Students and builders').trim(),
        recommendedTools: Array.isArray(req.body?.recommendedTools)
          ? req.body.recommendedTools.map(String)
          : ['chatgpt'],
        firstLessonTitle: String(req.body?.firstLessonTitle || 'Module 1: Core Foundations').trim(),
        firstLessonSummary: String(req.body?.firstLessonSummary || description).trim(),
        firstLessonContent: String(req.body?.firstLessonContent || description).trim(),
      });
      res.json({ path: pathRow });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to create learning path' });
    }
  });

  app.post('/api/admin/admins', requireAuth, requireAdmin, async (req, res) => {
    try {
      const email = String(req.body?.email || '').trim().toLowerCase();
      if (!email || !email.includes('@')) {
        res.status(400).json({ error: 'Valid email is required.' });
        return;
      }
      const admin = await adminAddAdminEmail(email, String(req.body?.role || 'admin'));
      res.json({ admin });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to add admin' });
    }
  });

  // Reject unknown API endpoints with JSON 404 instead of SPA HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  const httpServer = http.createServer(app);

  // ==================== VITE / STATIC SERVING ====================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: false,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`AI TOOLVERSE server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start AI TOOLVERSE server:', err);
  process.exit(1);
});
