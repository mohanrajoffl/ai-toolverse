import type {
  RelatedToolInfo,
  ToolProjectItem,
  ToolPromptItem,
  TutorialStep,
} from '../schema.ts';

export interface SeedCategory {
  slug: string;
  name: string;
  description: string;
  icon: string;
  sortOrder: number;
}

export interface SeedToolEntry {
  slug: string;
  name: string;
  developer: string;
  tagline: string;
  shortDescription: string;
  categoryName: string;
  explorerCategories: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Professional';
  pricing: 'Free' | 'Freemium' | 'Paid' | 'Open Source';
  pricingDetails: string;
  targetUsers: string[];
  platforms: string[];
  mainUseCase: string;
  websiteUrl: string;
  logoGlyph: string;
  accentColor: string;
  isPopular?: boolean;
  isTrending?: boolean;
  isFeatured?: boolean;
  guide: {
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
    relatedTools: RelatedToolInfo[];
  };
  tutorial: {
    steps: TutorialStep[];
    prompts: ToolPromptItem[];
    projects: ToolProjectItem[];
  };
}
