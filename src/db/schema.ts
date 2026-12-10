import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export interface TutorialStep {
  stepNumber: number;
  title: string;
  instruction: string;
  example: string;
}

export interface ToolPromptItem {
  level: 'Basic' | 'Intermediate' | 'Advanced' | 'Professional';
  title: string;
  purpose: string;
  promptText: string;
  expectedOutput: string;
  whyItWorks: string;
}

export interface ToolProjectItem {
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  title: string;
  objective: string;
  requirements: string[];
  steps: string[];
  expectedResult: string;
  skillsLearned: string[];
}

export interface RelatedToolInfo {
  slug: string;
  name: string;
  difference: string;
  whenToUse: string;
}

export const profiles = pgTable(
  'profiles',
  {
    id: serial('id').primaryKey(),
    uid: text('uid').notNull().unique(),
    email: text('email').notNull(),
    displayName: text('display_name').notNull().default('Learner'),
    avatarUrl: text('avatar_url'),
    role: text('role').notNull().default('student'),
    learningStreak: integer('learning_streak').notNull().default(1),
    lastActiveDate: text('last_active_date'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('profiles_email_idx').on(table.email)],
);

export const toolCategories = pgTable('tool_categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  icon: text('icon').notNull().default('Layers'),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const aiTools = pgTable(
  'ai_tools',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    developer: text('developer').notNull(),
    tagline: text('tagline').notNull(),
    shortDescription: text('short_description').notNull(),
    categoryId: integer('category_id')
      .references(() => toolCategories.id, { onDelete: 'set null' }),
    categoryName: text('category_name').notNull(),
    explorerCategories: jsonb('explorer_categories').$type<string[]>().notNull().default([]),
    difficulty: text('difficulty').notNull(),
    pricing: text('pricing').notNull(),
    pricingDetails: text('pricing_details').notNull(),
    targetUsers: jsonb('target_users').$type<string[]>().notNull().default([]),
    platforms: jsonb('platforms').$type<string[]>().notNull().default([]),
    mainUseCase: text('main_use_case').notNull(),
    websiteUrl: text('website_url').notNull(),
    logoUrl: text('logo_url'),
    logoGlyph: text('logo_glyph').notNull(),
    accentColor: text('accent_color').notNull().default('#0EA5E9'),
    isPopular: boolean('is_popular').notNull().default(false),
    isTrending: boolean('is_trending').notNull().default(false),
    isFeatured: boolean('is_featured').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('ai_tools_category_idx').on(table.categoryName),
    index('ai_tools_difficulty_idx').on(table.difficulty),
    index('ai_tools_pricing_idx').on(table.pricing),
  ],
);

export const toolGuides = pgTable('tool_guides', {
  id: serial('id').primaryKey(),
  toolId: integer('tool_id')
    .references(() => aiTools.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  whatIsIt: text('what_is_it').notNull(),
  problemSolved: text('problem_solved').notNull(),
  whyUseIt: text('why_use_it').notNull(),
  whoShouldUse: text('who_should_use').notNull(),
  workingPrinciple: text('working_principle').notNull(),
  underlyingTech: text('underlying_tech').notNull(),
  modelArchitecture: text('model_architecture').notNull(),
  inputOutputProcess: text('input_output_process').notNull(),
  keyFeatures: jsonb('key_features').$type<string[]>().notNull().default([]),
  realWorldApps: jsonb('real_world_apps').$type<string[]>().notNull().default([]),
  advantages: jsonb('advantages').$type<string[]>().notNull().default([]),
  limitations: jsonb('limitations').$type<string[]>().notNull().default([]),
  bestUseCases: jsonb('best_use_cases').$type<string[]>().notNull().default([]),
  commonMistakes: jsonb('common_mistakes').$type<string[]>().notNull().default([]),
  securityPrivacy: text('security_privacy').notNull(),
  relatedTools: jsonb('related_tools').$type<RelatedToolInfo[]>().notNull().default([]),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const toolTutorials = pgTable('tool_tutorials', {
  id: serial('id').primaryKey(),
  toolId: integer('tool_id')
    .references(() => aiTools.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  steps: jsonb('steps').$type<TutorialStep[]>().notNull().default([]),
  prompts: jsonb('prompts').$type<ToolPromptItem[]>().notNull().default([]),
  projects: jsonb('projects').$type<ToolProjectItem[]>().notNull().default([]),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const promptLibrary = pgTable(
  'prompt_library',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    promptText: text('prompt_text').notNull(),
    category: text('category').notNull(),
    difficulty: text('difficulty').notNull(),
    compatibleTools: jsonb('compatible_tools').$type<string[]>().notNull().default([]),
    isPopular: boolean('is_popular').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('prompt_library_category_idx').on(table.category)],
);

export const learningPaths = pgTable('learning_paths', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  difficulty: text('difficulty').notNull(),
  estimatedHours: integer('estimated_hours').notNull(),
  targetAudience: text('target_audience').notNull(),
  coverImage: text('cover_image').notNull(),
  recommendedTools: jsonb('recommended_tools').$type<string[]>().notNull().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const learningPathLessons = pgTable(
  'learning_path_lessons',
  {
    id: serial('id').primaryKey(),
    pathId: integer('path_id')
      .references(() => learningPaths.id, { onDelete: 'cascade' })
      .notNull(),
    lessonOrder: integer('lesson_order').notNull(),
    title: text('title').notNull(),
    summary: text('summary').notNull(),
    content: text('content').notNull(),
    practicalAssignment: text('practical_assignment').notNull(),
    relatedToolSlug: text('related_tool_slug'),
  },
  (table) => [index('path_lessons_path_idx').on(table.pathId)],
);

export const userProgress = pgTable(
  'user_progress',
  {
    id: serial('id').primaryKey(),
    profileId: integer('profile_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    itemType: text('item_type').notNull(),
    itemSlug: text('item_slug').notNull(),
    completed: boolean('completed').notNull().default(true),
    progressPercent: integer('progress_percent').notNull().default(100),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('user_progress_unique_idx').on(table.profileId, table.itemType, table.itemSlug),
  ],
);

export const userFavourites = pgTable(
  'user_favourites',
  {
    id: serial('id').primaryKey(),
    profileId: integer('profile_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    itemType: text('item_type').notNull(),
    itemSlug: text('item_slug').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('user_fav_unique_idx').on(table.profileId, table.itemType, table.itemSlug),
  ],
);

export const recentlyViewedTools = pgTable(
  'recently_viewed_tools',
  {
    id: serial('id').primaryKey(),
    profileId: integer('profile_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    toolSlug: text('tool_slug').notNull(),
    viewedAt: timestamp('viewed_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('recent_tools_unique_idx').on(table.profileId, table.toolSlug),
  ],
);

export const toolComparisons = pgTable('tool_comparisons', {
  id: serial('id').primaryKey(),
  profileId: integer('profile_id').references(() => profiles.id, { onDelete: 'set null' }),
  toolSlugs: jsonb('tool_slugs').$type<string[]>().notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const mentorConversations = pgTable(
  'mentor_conversations',
  {
    id: serial('id').primaryKey(),
    profileId: integer('profile_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    title: text('title').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('mentor_conv_profile_idx').on(table.profileId)],
);

export const mentorMessages = pgTable(
  'mentor_messages',
  {
    id: serial('id').primaryKey(),
    conversationId: integer('conversation_id')
      .references(() => mentorConversations.id, { onDelete: 'cascade' })
      .notNull(),
    role: text('role').notNull(),
    content: text('content').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('mentor_msg_conv_idx').on(table.conversationId)],
);

export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  role: text('role').notNull().default('admin'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const aiToolsRelations = relations(aiTools, ({ one }) => ({
  category: one(toolCategories, {
    fields: [aiTools.categoryId],
    references: [toolCategories.id],
  }),
  guide: one(toolGuides, {
    fields: [aiTools.id],
    references: [toolGuides.toolId],
  }),
  tutorial: one(toolTutorials, {
    fields: [aiTools.id],
    references: [toolTutorials.toolId],
  }),
}));

export const learningPathsRelations = relations(learningPaths, ({ many }) => ({
  lessons: many(learningPathLessons),
}));

export const learningPathLessonsRelations = relations(learningPathLessons, ({ one }) => ({
  path: one(learningPaths, {
    fields: [learningPathLessons.pathId],
    references: [learningPaths.id],
  }),
}));

export const mentorConversationsRelations = relations(mentorConversations, ({ many }) => ({
  messages: many(mentorMessages),
}));

export const mentorMessagesRelations = relations(mentorMessages, ({ one }) => ({
  conversation: one(mentorConversations, {
    fields: [mentorMessages.conversationId],
    references: [mentorConversations.id],
  }),
}));
