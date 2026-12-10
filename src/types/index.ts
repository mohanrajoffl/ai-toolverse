export interface PlatformStats {
  totalTools: number;
  learningGuides: number;
  categories: number;
  learningPaths: number;
  promptTemplates: number;
}

export interface ToolCategory {
  id: number;
  slug: string;
  name: string;
  description: string;
  icon: string;
  sortOrder: number;
}

export interface AiTool {
  id: number;
  slug: string;
  name: string;
  developer: string;
  tagline: string;
  shortDescription: string;
  categoryId: number | null;
  categoryName: string;
  explorerCategories: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Professional' | string;
  pricing: 'Free' | 'Freemium' | 'Paid' | 'Open Source' | string;
  pricingDetails: string;
  targetUsers: string[];
  platforms: string[];
  mainUseCase: string;
  websiteUrl: string;
  logoUrl: string | null;
  logoGlyph: string;
  accentColor: string;
  isPopular: boolean;
  isTrending: boolean;
  isFeatured: boolean;
}

export interface ToolGuide {
  id: number;
  toolId: number;
  whatIsIt: string;
  problemSolved: string;
  whyUseIt: string;
  whoShouldUse: string;
  workingPrinciple: string;
  underlyingTech: string;
  modelArchitecture: string;
  inputOutputProcess: string;
  keyFeatures: string[];
  realWorldApps: string[];
  advantages: string[];
  limitations: string[];
  bestUseCases: string[];
  commonMistakes: string[];
  securityPrivacy: string;
  relatedTools: Array<{
    slug: string;
    name: string;
    difference: string;
    whenToUse: string;
  }>;
}

export interface ToolTutorial {
  id: number;
  toolId: number;
  steps: Array<{
    stepNumber: number;
    title: string;
    instruction: string;
    example: string;
  }>;
  prompts: Array<{
    level: string;
    title: string;
    purpose: string;
    promptText: string;
    expectedOutput: string;
    whyItWorks: string;
  }>;
  projects: Array<{
    level: string;
    title: string;
    objective: string;
    requirements: string[];
    steps: string[];
    expectedResult: string;
    skillsLearned: string[];
  }>;
}

export interface PromptTemplate {
  id: number;
  slug: string;
  title: string;
  description: string;
  promptText: string;
  category: string;
  difficulty: string;
  compatibleTools: string[];
  isPopular: boolean;
}

export interface LearningPathLesson {
  id: number;
  pathId: number;
  lessonOrder: number;
  title: string;
  summary: string;
  content: string;
  practicalAssignment: string;
  relatedToolSlug: string | null;
}

export interface LearningPath {
  id: number;
  slug: string;
  title: string;
  description: string;
  difficulty: string;
  estimatedHours: number;
  targetAudience: string;
  coverImage: string;
  recommendedTools: string[];
  lessons: LearningPathLesson[];
}

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  role: string;
  learningStreak: number;
  lastActiveDate: string | null;
}

export interface UserDashboardData {
  favouriteTools: AiTool[];
  favouriteToolSlugs: string[];
  favouritePrompts: PromptTemplate[];
  favouritePromptSlugs: string[];
  completedToolSlugs: string[];
  completedLessonSlugs: string[];
  completedTools: AiTool[];
  recentlyViewedTools: AiTool[];
}

export interface MentorConversation {
  id: number;
  profileId: number;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface MentorMessage {
  id: number;
  conversationId: number;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}
