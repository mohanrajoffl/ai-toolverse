import { sql } from 'drizzle-orm';
import { db } from '../index.ts';
import {
  adminUsers,
  aiTools,
  learningPathLessons,
  learningPaths,
  promptLibrary,
  toolCategories,
  toolGuides,
  toolTutorials,
} from '../schema.ts';
import { SEED_CATEGORIES } from './categories.ts';
import { SEED_LEARNING_PATHS, SEED_PROMPTS } from './pathsAndPrompts.ts';
import { TOOLS_PART_1 } from './toolsPart1.ts';
import { TOOLS_PART_2 } from './toolsPart2.ts';
import { TOOLS_PART_3 } from './toolsPart3.ts';

const ALL_SEED_TOOLS = [...TOOLS_PART_1, ...TOOLS_PART_2, ...TOOLS_PART_3];

let seedPromise: Promise<void> | null = null;

async function runSeed(): Promise<void> {
  const countRes = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(aiTools);

  if ((countRes[0]?.count ?? 0) > 0) {
    return;
  }

  console.log('Seeding AI TOOLVERSE PostgreSQL catalog...');

  // 1. Seed initial admin user
  await db
    .insert(adminUsers)
    .values({
      email: 'mohanraj.mm18@gmail.com',
      role: 'super_admin',
    })
    .onConflictDoNothing();

  // 2. Seed categories
  const categoryMap = new Map<string, number>();
  for (const cat of SEED_CATEGORIES) {
    const inserted = await db
      .insert(toolCategories)
      .values(cat)
      .onConflictDoUpdate({
        target: toolCategories.slug,
        set: {
          name: cat.name,
          description: cat.description,
          icon: cat.icon,
          sortOrder: cat.sortOrder,
        },
      })
      .returning({ id: toolCategories.id, name: toolCategories.name });

    if (inserted[0]) {
      categoryMap.set(inserted[0].name, inserted[0].id);
    }
  }

  // 3. Seed all AI tools, guides, and tutorials
  for (const entry of ALL_SEED_TOOLS) {
    const categoryId = categoryMap.get(entry.categoryName) ?? null;
    const [toolRow] = await db
      .insert(aiTools)
      .values({
        slug: entry.slug,
        name: entry.name,
        developer: entry.developer,
        tagline: entry.tagline,
        shortDescription: entry.shortDescription,
        categoryId,
        categoryName: entry.categoryName,
        explorerCategories: entry.explorerCategories,
        difficulty: entry.difficulty,
        pricing: entry.pricing,
        pricingDetails: entry.pricingDetails,
        targetUsers: entry.targetUsers,
        platforms: entry.platforms,
        mainUseCase: entry.mainUseCase,
        websiteUrl: entry.websiteUrl,
        logoGlyph: entry.logoGlyph,
        accentColor: entry.accentColor,
        isPopular: entry.isPopular ?? false,
        isTrending: entry.isTrending ?? false,
        isFeatured: entry.isFeatured ?? false,
      })
      .onConflictDoUpdate({
        target: aiTools.slug,
        set: {
          name: entry.name,
          developer: entry.developer,
          tagline: entry.tagline,
          shortDescription: entry.shortDescription,
          categoryId,
          categoryName: entry.categoryName,
          explorerCategories: entry.explorerCategories,
          difficulty: entry.difficulty,
          pricing: entry.pricing,
          pricingDetails: entry.pricingDetails,
          targetUsers: entry.targetUsers,
          platforms: entry.platforms,
          mainUseCase: entry.mainUseCase,
          websiteUrl: entry.websiteUrl,
          logoGlyph: entry.logoGlyph,
          accentColor: entry.accentColor,
          isPopular: entry.isPopular ?? false,
          isTrending: entry.isTrending ?? false,
          isFeatured: entry.isFeatured ?? false,
        },
      })
      .returning({ id: aiTools.id });

    if (!toolRow) continue;

    await db
      .insert(toolGuides)
      .values({
        toolId: toolRow.id,
        ...entry.guide,
      })
      .onConflictDoUpdate({
        target: toolGuides.toolId,
        set: {
          ...entry.guide,
          updatedAt: new Date(),
        },
      });

    await db
      .insert(toolTutorials)
      .values({
        toolId: toolRow.id,
        ...entry.tutorial,
      })
      .onConflictDoUpdate({
        target: toolTutorials.toolId,
        set: {
          ...entry.tutorial,
          updatedAt: new Date(),
        },
      });
  }

  // 4. Seed Prompt Library
  for (const prompt of SEED_PROMPTS) {
    await db
      .insert(promptLibrary)
      .values(prompt)
      .onConflictDoUpdate({
        target: promptLibrary.slug,
        set: {
          title: prompt.title,
          description: prompt.description,
          promptText: prompt.promptText,
          category: prompt.category,
          difficulty: prompt.difficulty,
          compatibleTools: prompt.compatibleTools,
          isPopular: prompt.isPopular,
        },
      });
  }

  // 5. Seed Learning Paths & Lessons
  for (const path of SEED_LEARNING_PATHS) {
    const [pathRow] = await db
      .insert(learningPaths)
      .values({
        slug: path.slug,
        title: path.title,
        description: path.description,
        difficulty: path.difficulty,
        estimatedHours: path.estimatedHours,
        targetAudience: path.targetAudience,
        coverImage: path.coverImage,
        recommendedTools: path.recommendedTools,
      })
      .onConflictDoUpdate({
        target: learningPaths.slug,
        set: {
          title: path.title,
          description: path.description,
          difficulty: path.difficulty,
          estimatedHours: path.estimatedHours,
          targetAudience: path.targetAudience,
          coverImage: path.coverImage,
          recommendedTools: path.recommendedTools,
        },
      })
      .returning({ id: learningPaths.id });

    if (!pathRow) continue;

    // Replace lessons cleanly on initial seed
    const existingLessons = await db
      .select({ id: learningPathLessons.id })
      .from(learningPathLessons)
      .where(sql`${learningPathLessons.pathId} = ${pathRow.id}`);

    if (existingLessons.length === 0) {
      for (const lesson of path.lessons) {
        await db.insert(learningPathLessons).values({
          pathId: pathRow.id,
          ...lesson,
        });
      }
    }
  }

  console.log(`Seeded ${ALL_SEED_TOOLS.length} AI tools, ${SEED_PROMPTS.length} prompts, and ${SEED_LEARNING_PATHS.length} learning paths.`);
}

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}
