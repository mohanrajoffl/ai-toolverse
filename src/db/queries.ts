import { and, asc, desc, eq, ilike, inArray, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  adminUsers,
  aiTools,
  learningPathLessons,
  learningPaths,
  mentorConversations,
  mentorMessages,
  profiles,
  promptLibrary,
  recentlyViewedTools,
  toolCategories,
  toolComparisons,
  toolGuides,
  toolTutorials,
  userFavourites,
  userProgress,
} from './schema.ts';
import { ensureSeeded } from './seed/index.ts';

function sanitizeDbError(message: string, error: unknown): Error {
  console.error(message, error);
  return new Error('Database operation failed. Please try again.', { cause: error });
}

export async function getOrCreateProfile(
  uid: string,
  email: string,
  displayName?: string | null,
  avatarUrl?: string | null,
) {
  try {
    await ensureSeeded();
    const today = new Date().toISOString().slice(0, 10);
    const normalizedEmail = email.toLowerCase();

    const adminRows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, normalizedEmail))
      .limit(1);

    const role = adminRows.length > 0 ? adminRows[0]!.role : 'student';

    const existing = await db
      .select()
      .from(profiles)
      .where(eq(profiles.uid, uid))
      .limit(1);

    let nextStreak = 1;
    if (existing[0]) {
      const prevDate = existing[0].lastActiveDate;
      if (prevDate === today) {
        nextStreak = existing[0].learningStreak;
      } else if (prevDate) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        nextStreak = prevDate === yesterday ? existing[0].learningStreak + 1 : 1;
      }
    }

    const result = await db
      .insert(profiles)
      .values({
        uid,
        email: normalizedEmail,
        displayName: displayName || normalizedEmail.split('@')[0] || 'Learner',
        avatarUrl: avatarUrl || null,
        role,
        learningStreak: nextStreak,
        lastActiveDate: today,
      })
      .onConflictDoUpdate({
        target: profiles.uid,
        set: {
          email: normalizedEmail,
          role,
          learningStreak: nextStreak,
          lastActiveDate: today,
          ...(displayName ? { displayName } : {}),
          ...(avatarUrl ? { avatarUrl } : {}),
        },
      })
      .returning();

    return result[0]!;
  } catch (error) {
    throw sanitizeDbError('Profile upsert failed:', error);
  }
}

export async function getPlatformStats() {
  try {
    await ensureSeeded();
    const [toolsCount] = await db.select({ count: sql<number>`count(*)::int` }).from(aiTools);
    const [guidesCount] = await db.select({ count: sql<number>`count(*)::int` }).from(toolGuides);
    const [categoriesCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(toolCategories);
    const [pathsCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(learningPaths);
    const [promptsCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(promptLibrary);

    return {
      totalTools: toolsCount?.count ?? 0,
      learningGuides: guidesCount?.count ?? 0,
      categories: categoriesCount?.count ?? 0,
      learningPaths: pathsCount?.count ?? 0,
      promptTemplates: promptsCount?.count ?? 0,
    };
  } catch (error) {
    throw sanitizeDbError('Failed to query platform stats:', error);
  }
}

export async function listCategories() {
  try {
    await ensureSeeded();
    return await db.select().from(toolCategories).orderBy(asc(toolCategories.sortOrder), asc(toolCategories.name));
  } catch (error) {
    throw sanitizeDbError('Failed to list categories:', error);
  }
}

export interface ToolFilterParams {
  search?: string;
  category?: string;
  difficulty?: string;
  pricing?: string;
  targetUser?: string;
  section?: string;
  limit?: number;
}

export async function listTools(filters: ToolFilterParams = {}) {
  try {
    await ensureSeeded();
    const conditions = [];

    if (filters.search && filters.search.trim()) {
      const term = `%${filters.search.trim()}%`;
      conditions.push(
        or(
          ilike(aiTools.name, term),
          ilike(aiTools.shortDescription, term),
          ilike(aiTools.tagline, term),
          ilike(aiTools.categoryName, term),
          ilike(aiTools.mainUseCase, term),
          ilike(aiTools.developer, term),
        ),
      );
    }

    if (filters.category && filters.category !== 'All') {
      const cat = filters.category.trim();
      conditions.push(
        or(
          eq(aiTools.categoryName, cat),
          sql`${aiTools.explorerCategories} @> ${JSON.stringify([cat])}::jsonb`,
        ),
      );
    }

    if (filters.difficulty && filters.difficulty !== 'All') {
      conditions.push(eq(aiTools.difficulty, filters.difficulty));
    }

    if (filters.pricing && filters.pricing !== 'All') {
      conditions.push(eq(aiTools.pricing, filters.pricing));
    }

    if (filters.targetUser && filters.targetUser !== 'All') {
      conditions.push(
        sql`${aiTools.targetUsers} @> ${JSON.stringify([filters.targetUser])}::jsonb`,
      );
    }

    if (filters.section === 'popular') {
      conditions.push(eq(aiTools.isPopular, true));
    } else if (filters.section === 'trending') {
      conditions.push(eq(aiTools.isTrending, true));
    } else if (filters.section === 'featured') {
      conditions.push(eq(aiTools.isFeatured, true));
    } else if (filters.section === 'beginner') {
      conditions.push(eq(aiTools.difficulty, 'Beginner'));
    } else if (filters.section === 'advanced') {
      conditions.push(inArray(aiTools.difficulty, ['Advanced', 'Professional']));
    } else if (filters.section === 'students') {
      conditions.push(sql`${aiTools.targetUsers} @> ${JSON.stringify(['Students'])}::jsonb`);
    } else if (filters.section === 'developers') {
      conditions.push(sql`${aiTools.targetUsers} @> ${JSON.stringify(['Developers'])}::jsonb`);
    }

    const orderClause =
      filters.section === 'recent'
        ? [desc(aiTools.createdAt), desc(aiTools.id)]
        : [desc(aiTools.isPopular), desc(aiTools.isTrending), asc(aiTools.name)];

    const query = db
      .select()
      .from(aiTools)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(...orderClause)
      .limit(filters.limit ?? 200);

    return await query;
  } catch (error) {
    throw sanitizeDbError('Failed to list AI tools:', error);
  }
}

export async function getToolDetailBySlug(slug: string) {
  try {
    await ensureSeeded();
    const [tool] = await db.select().from(aiTools).where(eq(aiTools.slug, slug)).limit(1);
    if (!tool) return null;

    const [guide] = await db.select().from(toolGuides).where(eq(toolGuides.toolId, tool.id)).limit(1);
    const [tutorial] = await db
      .select()
      .from(toolTutorials)
      .where(eq(toolTutorials.toolId, tool.id))
      .limit(1);

    // Adjacent lessons in same category for Previous/Next lesson nav
    const siblings = await db
      .select({ slug: aiTools.slug, name: aiTools.name })
      .from(aiTools)
      .where(eq(aiTools.categoryName, tool.categoryName))
      .orderBy(asc(aiTools.name));

    const idx = siblings.findIndex((s) => s.slug === tool.slug);
    const prevTool = idx > 0 ? siblings[idx - 1] : null;
    const nextTool = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null;

    return {
      tool,
      guide: guide ?? null,
      tutorial: tutorial ?? null,
      prevTool,
      nextTool,
    };
  } catch (error) {
    throw sanitizeDbError('Failed to load tool detail:', error);
  }
}

export async function getToolsForComparison(slugs: string[]) {
  try {
    await ensureSeeded();
    const cleanSlugs = slugs.slice(0, 3).filter(Boolean);
    if (cleanSlugs.length === 0) return [];

    const tools = await db.select().from(aiTools).where(inArray(aiTools.slug, cleanSlugs));
    const toolIds = tools.map((t) => t.id);
    const guides =
      toolIds.length > 0
        ? await db.select().from(toolGuides).where(inArray(toolGuides.toolId, toolIds))
        : [];

    const guideByToolId = new Map(guides.map((g) => [g.toolId, g]));

    return cleanSlugs
      .map((s) => tools.find((t) => t.slug === s))
      .filter((t): t is NonNullable<typeof t> => Boolean(t))
      .map((t) => ({
        tool: t,
        guide: guideByToolId.get(t.id) ?? null,
      }));
  } catch (error) {
    throw sanitizeDbError('Failed to compare tools:', error);
  }
}

export async function saveComparisonHistory(profileId: number | null, toolSlugs: string[], notes?: string) {
  try {
    const [row] = await db
      .insert(toolComparisons)
      .values({
        profileId,
        toolSlugs: toolSlugs.slice(0, 3),
        notes: notes ?? null,
      })
      .returning();
    return row;
  } catch (error) {
    throw sanitizeDbError('Failed to save comparison:', error);
  }
}

export async function listPrompts(category?: string, search?: string) {
  try {
    await ensureSeeded();
    const conditions = [];
    if (category && category !== 'All') {
      conditions.push(eq(promptLibrary.category, category));
    }
    if (search && search.trim()) {
      const term = `%${search.trim()}%`;
      conditions.push(
        or(
          ilike(promptLibrary.title, term),
          ilike(promptLibrary.description, term),
          ilike(promptLibrary.promptText, term),
        ),
      );
    }
    return await db
      .select()
      .from(promptLibrary)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(promptLibrary.isPopular), asc(promptLibrary.category), asc(promptLibrary.title));
  } catch (error) {
    throw sanitizeDbError('Failed to list prompts:', error);
  }
}

export async function listLearningPathsWithLessons() {
  try {
    await ensureSeeded();
    const paths = await db.select().from(learningPaths).orderBy(asc(learningPaths.id));
    const lessons = await db
      .select()
      .from(learningPathLessons)
      .orderBy(asc(learningPathLessons.pathId), asc(learningPathLessons.lessonOrder));

    const lessonsByPath = new Map<number, typeof lessons>();
    for (const lesson of lessons) {
      const arr = lessonsByPath.get(lesson.pathId) ?? [];
      arr.push(lesson);
      lessonsByPath.set(lesson.pathId, arr);
    }

    return paths.map((p) => ({
      ...p,
      lessons: lessonsByPath.get(p.id) ?? [],
    }));
  } catch (error) {
    throw sanitizeDbError('Failed to list learning paths:', error);
  }
}

export async function getUserDashboardData(profileId: number) {
  try {
    const favs = await db
      .select()
      .from(userFavourites)
      .where(eq(userFavourites.profileId, profileId))
      .orderBy(desc(userFavourites.createdAt));

    const progress = await db
      .select()
      .from(userProgress)
      .where(eq(userProgress.profileId, profileId))
      .orderBy(desc(userProgress.updatedAt));

    const recent = await db
      .select()
      .from(recentlyViewedTools)
      .where(eq(recentlyViewedTools.profileId, profileId))
      .orderBy(desc(recentlyViewedTools.viewedAt))
      .limit(10);

    const favToolSlugs = favs.filter((f) => f.itemType === 'tool').map((f) => f.itemSlug);
    const favPromptSlugs = favs.filter((f) => f.itemType === 'prompt').map((f) => f.itemSlug);
    const recentSlugs = recent.map((r) => r.toolSlug);
    const completedToolSlugs = progress
      .filter((p) => p.itemType === 'tool' && p.completed)
      .map((p) => p.itemSlug);
    const completedLessonSlugs = progress
      .filter((p) => p.itemType === 'lesson' && p.completed)
      .map((p) => p.itemSlug);

    const allNeededToolSlugs = Array.from(new Set([...favToolSlugs, ...recentSlugs, ...completedToolSlugs]));
    const toolRecords =
      allNeededToolSlugs.length > 0
        ? await db.select().from(aiTools).where(inArray(aiTools.slug, allNeededToolSlugs))
        : [];
    const promptRecords =
      favPromptSlugs.length > 0
        ? await db.select().from(promptLibrary).where(inArray(promptLibrary.slug, favPromptSlugs))
        : [];

    const toolBySlug = new Map(toolRecords.map((t) => [t.slug, t]));

    return {
      favouriteTools: favToolSlugs.map((s) => toolBySlug.get(s)).filter(Boolean),
      favouriteToolSlugs: favToolSlugs,
      favouritePrompts: promptRecords,
      favouritePromptSlugs: favPromptSlugs,
      completedToolSlugs,
      completedLessonSlugs,
      completedTools: completedToolSlugs.map((s) => toolBySlug.get(s)).filter(Boolean),
      recentlyViewedTools: recentSlugs.map((s) => toolBySlug.get(s)).filter(Boolean),
    };
  } catch (error) {
    throw sanitizeDbError('Failed to fetch user dashboard data:', error);
  }
}

export async function toggleFavourite(profileId: number, itemType: 'tool' | 'prompt', itemSlug: string) {
  try {
    const existing = await db
      .select()
      .from(userFavourites)
      .where(
        and(
          eq(userFavourites.profileId, profileId),
          eq(userFavourites.itemType, itemType),
          eq(userFavourites.itemSlug, itemSlug),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      await db.delete(userFavourites).where(eq(userFavourites.id, existing[0]!.id));
      return { favourited: false };
    }

    await db.insert(userFavourites).values({ profileId, itemType, itemSlug });
    return { favourited: true };
  } catch (error) {
    throw sanitizeDbError('Failed to toggle favourite:', error);
  }
}

export async function setProgressItem(
  profileId: number,
  itemType: 'tool' | 'lesson',
  itemSlug: string,
  completed: boolean,
) {
  try {
    if (!completed) {
      await db
        .delete(userProgress)
        .where(
          and(
            eq(userProgress.profileId, profileId),
            eq(userProgress.itemType, itemType),
            eq(userProgress.itemSlug, itemSlug),
          ),
        );
      return { completed: false };
    }

    await db
      .insert(userProgress)
      .values({
        profileId,
        itemType,
        itemSlug,
        completed: true,
        progressPercent: 100,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [userProgress.profileId, userProgress.itemType, userProgress.itemSlug],
        set: {
          completed: true,
          progressPercent: 100,
          updatedAt: new Date(),
        },
      });
    return { completed: true };
  } catch (error) {
    throw sanitizeDbError('Failed to update learning progress:', error);
  }
}

export async function recordRecentToolView(profileId: number, toolSlug: string) {
  try {
    await db
      .insert(recentlyViewedTools)
      .values({
        profileId,
        toolSlug,
        viewedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [recentlyViewedTools.profileId, recentlyViewedTools.toolSlug],
        set: { viewedAt: new Date() },
      });
  } catch (error) {
    throw sanitizeDbError('Failed to record tool view:', error);
  }
}

export async function listMentorConversations(profileId: number) {
  try {
    return await db
      .select()
      .from(mentorConversations)
      .where(eq(mentorConversations.profileId, profileId))
      .orderBy(desc(mentorConversations.updatedAt));
  } catch (error) {
    throw sanitizeDbError('Failed to list mentor conversations:', error);
  }
}

export async function getMentorConversationMessages(profileId: number, conversationId: number) {
  try {
    const [conv] = await db
      .select()
      .from(mentorConversations)
      .where(
        and(
          eq(mentorConversations.id, conversationId),
          eq(mentorConversations.profileId, profileId),
        ),
      )
      .limit(1);

    if (!conv) return null;

    const msgs = await db
      .select()
      .from(mentorMessages)
      .where(eq(mentorMessages.conversationId, conv.id))
      .orderBy(asc(mentorMessages.createdAt), asc(mentorMessages.id));

    return { conversation: conv, messages: msgs };
  } catch (error) {
    throw sanitizeDbError('Failed to fetch conversation messages:', error);
  }
}

export async function createMentorConversation(profileId: number, title: string) {
  try {
    const [conv] = await db
      .insert(mentorConversations)
      .values({
        profileId,
        title: title.slice(0, 80),
      })
      .returning();
    return conv!;
  } catch (error) {
    throw sanitizeDbError('Failed to create conversation:', error);
  }
}

export async function addMentorMessage(conversationId: number, role: 'user' | 'assistant', content: string) {
  try {
    const [msg] = await db
      .insert(mentorMessages)
      .values({ conversationId, role, content })
      .returning();
    await db
      .update(mentorConversations)
      .set({ updatedAt: new Date() })
      .where(eq(mentorConversations.id, conversationId));
    return msg!;
  } catch (error) {
    throw sanitizeDbError('Failed to save mentor message:', error);
  }
}

export async function deleteMentorConversation(profileId: number, conversationId: number) {
  try {
    await db
      .delete(mentorConversations)
      .where(
        and(
          eq(mentorConversations.id, conversationId),
          eq(mentorConversations.profileId, profileId),
        ),
      );
  } catch (error) {
    throw sanitizeDbError('Failed to delete conversation:', error);
  }
}

// ==================== ADMIN QUERIES ====================
export async function getAdminOverview() {
  try {
    await ensureSeeded();
    const stats = await getPlatformStats();
    const userList = await db.select().from(profiles).orderBy(desc(profiles.createdAt)).limit(100);
    const admins = await db.select().from(adminUsers).orderBy(asc(adminUsers.email));
    return { stats, users: userList, admins };
  } catch (error) {
    throw sanitizeDbError('Failed to load admin overview:', error);
  }
}

export interface AdminToolInput {
  slug: string;
  name: string;
  developer: string;
  tagline: string;
  shortDescription: string;
  categoryName: string;
  difficulty: string;
  pricing: string;
  pricingDetails: string;
  targetUsers: string[];
  platforms: string[];
  mainUseCase: string;
  websiteUrl: string;
  logoUrl?: string | null;
  logoGlyph: string;
  accentColor: string;
  isPopular?: boolean;
  isTrending?: boolean;
  whatIsIt?: string;
  workingPrinciple?: string;
}

export async function adminUpsertTool(input: AdminToolInput) {
  try {
    await ensureSeeded();
    const [cat] = await db
      .select()
      .from(toolCategories)
      .where(eq(toolCategories.name, input.categoryName))
      .limit(1);

    const [tool] = await db
      .insert(aiTools)
      .values({
        slug: input.slug,
        name: input.name,
        developer: input.developer,
        tagline: input.tagline,
        shortDescription: input.shortDescription,
        categoryId: cat?.id ?? null,
        categoryName: input.categoryName,
        explorerCategories: [input.categoryName],
        difficulty: input.difficulty,
        pricing: input.pricing,
        pricingDetails: input.pricingDetails,
        targetUsers: input.targetUsers,
        platforms: input.platforms,
        mainUseCase: input.mainUseCase,
        websiteUrl: input.websiteUrl,
        logoUrl: input.logoUrl ?? null,
        logoGlyph: input.logoGlyph.slice(0, 3).toUpperCase(),
        accentColor: input.accentColor || '#0EA5E9',
        isPopular: Boolean(input.isPopular),
        isTrending: Boolean(input.isTrending),
      })
      .onConflictDoUpdate({
        target: aiTools.slug,
        set: {
          name: input.name,
          developer: input.developer,
          tagline: input.tagline,
          shortDescription: input.shortDescription,
          categoryId: cat?.id ?? null,
          categoryName: input.categoryName,
          difficulty: input.difficulty,
          pricing: input.pricing,
          pricingDetails: input.pricingDetails,
          targetUsers: input.targetUsers,
          platforms: input.platforms,
          mainUseCase: input.mainUseCase,
          websiteUrl: input.websiteUrl,
          logoUrl: input.logoUrl ?? null,
          logoGlyph: input.logoGlyph.slice(0, 3).toUpperCase(),
          accentColor: input.accentColor || '#0EA5E9',
          isPopular: Boolean(input.isPopular),
          isTrending: Boolean(input.isTrending),
        },
      })
      .returning();

    if (tool) {
      const existingGuide = await db
        .select()
        .from(toolGuides)
        .where(eq(toolGuides.toolId, tool.id))
        .limit(1);

      if (existingGuide.length === 0) {
        await db.insert(toolGuides).values({
          toolId: tool.id,
          whatIsIt: input.whatIsIt || input.shortDescription,
          problemSolved: `Addresses ${input.mainUseCase} workflows effectively.`,
          whyUseIt: input.tagline,
          whoShouldUse: input.targetUsers.join(', ') || 'AI builders and learners',
          workingPrinciple:
            input.workingPrinciple ||
            'Processes user prompts and domain inputs through hosted AI models to generate structured outputs.',
          underlyingTech: 'Documented vendor architecture details are maintained in official product notes.',
          modelArchitecture: 'Proprietary architecture details not publicly disclosed unless specified by the vendor.',
          inputOutputProcess: `Input: natural language or structured context. Output: ${input.mainUseCase}.`,
          keyFeatures: [input.mainUseCase, `Available on ${input.platforms.join(', ')}`],
          realWorldApps: [input.mainUseCase],
          advantages: [input.tagline],
          limitations: ['Verify generated outputs against primary sources and plan limits.'],
          bestUseCases: [input.mainUseCase],
          commonMistakes: ['Providing vague prompts without specifying output format or constraints.'],
          securityPrivacy: 'Review official vendor privacy documentation before submitting sensitive data.',
          relatedTools: [],
        });

        await db.insert(toolTutorials).values({
          toolId: tool.id,
          steps: [
            {
              stepNumber: 1,
              title: `Open ${input.name}`,
              instruction: `Visit ${input.websiteUrl} and create or sign in to your account.`,
              example: `Verify pricing details: ${input.pricingDetails}`,
            },
            {
              stepNumber: 2,
              title: 'Run your first workflow',
              instruction: `Configure your first ${input.mainUseCase} task using clear constraints.`,
              example: 'Start small and inspect the output structure before scaling.',
            },
          ],
          prompts: [
            {
              level: 'Basic',
              title: `Starter ${input.name} Prompt`,
              purpose: `Quick start for ${input.mainUseCase}`,
              promptText: `Help me complete ${input.mainUseCase} for [TOPIC] using concise, structured steps.`,
              expectedOutput: 'Structured starter output.',
              whyItWorks: 'Clear task framing and conciseness constraint.',
            },
          ],
          projects: [
            {
              level: 'Beginner',
              title: `First ${input.name} Mini-Project`,
              objective: `Deliver a complete starter artifact for ${input.mainUseCase}.`,
              requirements: [`Active ${input.name} account`],
              steps: ['Open workspace', 'Run starter prompt', 'Review and export output'],
              expectedResult: 'Verified starter deliverable.',
              skillsLearned: ['Prompt clarity', 'Tool workflow basics'],
            },
          ],
        });
      } else if (input.whatIsIt || input.workingPrinciple) {
        await db
          .update(toolGuides)
          .set({
            ...(input.whatIsIt ? { whatIsIt: input.whatIsIt } : {}),
            ...(input.workingPrinciple ? { workingPrinciple: input.workingPrinciple } : {}),
            updatedAt: new Date(),
          })
          .where(eq(toolGuides.toolId, tool.id));
      }
    }

    return tool;
  } catch (error) {
    throw sanitizeDbError('Failed to save AI tool:', error);
  }
}

export async function adminDeleteTool(slug: string) {
  try {
    await db.delete(aiTools).where(eq(aiTools.slug, slug));
  } catch (error) {
    throw sanitizeDbError('Failed to delete AI tool:', error);
  }
}

export async function adminCreateCategory(input: {
  slug: string;
  name: string;
  description: string;
  icon: string;
}) {
  try {
    const [cat] = await db
      .insert(toolCategories)
      .values({
        slug: input.slug,
        name: input.name,
        description: input.description,
        icon: input.icon || 'Layers',
        sortOrder: 99,
      })
      .onConflictDoUpdate({
        target: toolCategories.slug,
        set: {
          name: input.name,
          description: input.description,
          icon: input.icon || 'Layers',
        },
      })
      .returning();
    return cat;
  } catch (error) {
    throw sanitizeDbError('Failed to create category:', error);
  }
}

export async function adminCreatePrompt(input: {
  slug: string;
  title: string;
  description: string;
  promptText: string;
  category: string;
  difficulty: string;
  compatibleTools: string[];
}) {
  try {
    const [row] = await db
      .insert(promptLibrary)
      .values({
        ...input,
        isPopular: true,
      })
      .onConflictDoUpdate({
        target: promptLibrary.slug,
        set: {
          title: input.title,
          description: input.description,
          promptText: input.promptText,
          category: input.category,
          difficulty: input.difficulty,
          compatibleTools: input.compatibleTools,
        },
      })
      .returning();
    return row;
  } catch (error) {
    throw sanitizeDbError('Failed to save prompt template:', error);
  }
}

export async function adminCreateLearningPath(input: {
  slug: string;
  title: string;
  description: string;
  difficulty: string;
  estimatedHours: number;
  targetAudience: string;
  recommendedTools: string[];
  firstLessonTitle: string;
  firstLessonSummary: string;
  firstLessonContent: string;
}) {
  try {
    const [path] = await db
      .insert(learningPaths)
      .values({
        slug: input.slug,
        title: input.title,
        description: input.description,
        difficulty: input.difficulty,
        estimatedHours: input.estimatedHours,
        targetAudience: input.targetAudience,
        coverImage: '/src/assets/images/path_ai_engineer_1796898104350.jpg',
        recommendedTools: input.recommendedTools,
      })
      .onConflictDoUpdate({
        target: learningPaths.slug,
        set: {
          title: input.title,
          description: input.description,
          difficulty: input.difficulty,
          estimatedHours: input.estimatedHours,
          targetAudience: input.targetAudience,
          recommendedTools: input.recommendedTools,
        },
      })
      .returning();

    if (path) {
      await db.insert(learningPathLessons).values({
        pathId: path.id,
        lessonOrder: 1,
        title: input.firstLessonTitle,
        summary: input.firstLessonSummary,
        content: input.firstLessonContent,
        practicalAssignment: 'Apply the concepts in this lesson using one of the recommended tools.',
        relatedToolSlug: input.recommendedTools[0] ?? null,
      });
    }
    return path;
  } catch (error) {
    throw sanitizeDbError('Failed to create learning path:', error);
  }
}

export async function adminAddAdminEmail(email: string, role: string) {
  try {
    const clean = email.trim().toLowerCase();
    const [row] = await db
      .insert(adminUsers)
      .values({ email: clean, role: role || 'admin' })
      .onConflictDoUpdate({
        target: adminUsers.email,
        set: { role: role || 'admin' },
      })
      .returning();
    await db.update(profiles).set({ role: role || 'admin' }).where(eq(profiles.email, clean));
    return row;
  } catch (error) {
    throw sanitizeDbError('Failed to add admin user:', error);
  }
}

export async function adminUpdateGuideAndTutorial(
  slug: string,
  payload: {
    whatIsIt?: string;
    workingPrinciple?: string;
    stepTitle?: string;
    stepInstruction?: string;
  },
) {
  try {
    const [tool] = await db.select().from(aiTools).where(eq(aiTools.slug, slug)).limit(1);
    if (!tool) throw new Error('Tool not found');

    if (payload.whatIsIt || payload.workingPrinciple) {
      await db
        .update(toolGuides)
        .set({
          ...(payload.whatIsIt ? { whatIsIt: payload.whatIsIt } : {}),
          ...(payload.workingPrinciple ? { workingPrinciple: payload.workingPrinciple } : {}),
          updatedAt: new Date(),
        })
        .where(eq(toolGuides.toolId, tool.id));
    }

    if (payload.stepTitle && payload.stepInstruction) {
      const [tut] = await db
        .select()
        .from(toolTutorials)
        .where(eq(toolTutorials.toolId, tool.id))
        .limit(1);
      if (tut) {
        const nextSteps = [
          ...tut.steps,
          {
            stepNumber: tut.steps.length + 1,
            title: payload.stepTitle,
            instruction: payload.stepInstruction,
            example: `Practice this step inside ${tool.name}.`,
          },
        ];
        await db
          .update(toolTutorials)
          .set({ steps: nextSteps, updatedAt: new Date() })
          .where(eq(toolTutorials.toolId, tool.id));
      }
    }
    return { updated: true };
  } catch (error) {
    throw sanitizeDbError('Failed to update guide/tutorial:', error);
  }
}
