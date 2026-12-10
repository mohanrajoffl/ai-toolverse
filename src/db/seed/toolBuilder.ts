import type { RelatedToolInfo, ToolProjectItem, ToolPromptItem, TutorialStep } from '../schema.ts';
import type { SeedToolEntry } from './types.ts';

export interface CompactToolSpec {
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
  workspaceSummary: string;
  primaryArtifact: string;
  customSteps?: TutorialStep[];
  customPrompts?: ToolPromptItem[];
  customProjects?: ToolProjectItem[];
}

export function buildToolEntry(spec: CompactToolSpec): SeedToolEntry {
  const defaultSteps: TutorialStep[] = [
    {
      stepNumber: 1,
      title: `Visit the official ${spec.name} portal`,
      instruction: `Navigate directly to ${spec.websiteUrl} and verify you are on the official ${spec.developer} domain before entering credentials or uploading files.`,
      example: `Bookmark ${spec.websiteUrl} and review the pricing tier details (${spec.pricingDetails}).`,
    },
    {
      stepNumber: 2,
      title: 'Set up your account and workspace',
      instruction: `Sign in or install the required client (${spec.platforms.join(', ')}). Configure privacy settings, opt out of model training if working with sensitive drafts, and confirm your plan limits.`,
      example: `Open ${spec.name} settings and verify workspace permissions and default output preferences.`,
    },
    {
      stepNumber: 3,
      title: 'Explore the core interface',
      instruction: `Locate ${spec.workspaceSummary}. Spend two minutes inspecting input controls, parameter panels, and export options before running your first task.`,
      example: `Identify where prompts, files, or project configs are entered and where generated ${spec.primaryArtifact} appear.`,
    },
    {
      stepNumber: 4,
      title: 'Run a clear, constrained first prompt or task',
      instruction: `Start with a small, concrete objective aligned with ${spec.name}'s core strength (${spec.mainUseCase}). Specify your audience, format, and constraints explicitly.`,
      example: `Instead of a vague one-liner, state your goal, target output format, and quality criteria.`,
    },
    {
      stepNumber: 5,
      title: 'Supply context files or structured inputs',
      instruction: `Attach reference materials, code snippets, or style parameters supported by ${spec.name} so outputs stay grounded in your real project context.`,
      example: `Provide domain examples, reference specs, or constraints directly inside your ${spec.name} session.`,
    },
    {
      stepNumber: 6,
      title: 'Iterate and verify outputs critically',
      instruction: `Inspect the generated ${spec.primaryArtifact} against ${spec.name}'s known limitations. Request targeted refinements instead of starting over from scratch.`,
      example: `Check factual claims, edge cases, licensing terms, or visual artifacts before exporting.`,
    },
    {
      stepNumber: 7,
      title: 'Build and ship a complete mini-project',
      instruction: `Combine ${spec.name} with complementary tools in your stack to produce a finished, testable deliverable and save your winning prompt template.`,
      example: `Export your final ${spec.primaryArtifact} and document the exact workflow steps for reuse.`,
    },
  ];

  const defaultPrompts: ToolPromptItem[] = [
    {
      level: 'Basic',
      title: `Quick Start ${spec.name} Task`,
      purpose: `Get an immediate, well-structured first result for ${spec.mainUseCase}.`,
      promptText: `Help me accomplish ${spec.mainUseCase} using ${spec.name}. Target audience: beginners. Keep the structure clear, concise, and ready to review in under 2 minutes. Topic: [INSERT_TOPIC].`,
      expectedOutput: `A clean, foundational ${spec.primaryArtifact} with clear headings and zero filler.`,
      whyItWorks: 'Establishes a clear goal, audience, and brevity constraint right away.',
    },
    {
      level: 'Intermediate',
      title: 'Context-Grounded Workflow Template',
      purpose: 'Anchor output quality to explicit constraints, tone, and verification rules.',
      promptText: `Using the context below, produce ${spec.primaryArtifact} tailored for [TARGET_USE_CASE].\nConstraints:\n1. Follow this exact structure: [SECTION_1], [SECTION_2], [SECTION_3].\n2. Flag any missing inputs instead of guessing.\nContext: [PASTE_CONTEXT]`,
      expectedOutput: `A structured deliverable tailored to your exact sections with explicit gap callouts.`,
      whyItWorks: 'Separating constraints from context prevents generic drift and reduces hallucinations.',
    },
    {
      level: 'Advanced',
      title: 'Iterative Critique & Refinement Pass',
      purpose: 'Improve an initial draft by diagnosing weak points before generating a revision.',
      promptText: `Review the draft below against three criteria: accuracy, clarity for [AUDIENCE], and practical usability. First list the top 3 concrete improvements, then generate a refined version of ${spec.primaryArtifact} applying all three fixes.\n\nDraft: [PASTE_DRAFT]`,
      expectedOutput: 'A concise diagnostic critique followed by a noticeably sharper revised deliverable.',
      whyItWorks: 'Forcing self-critique before regeneration surfaces hidden edge cases and structural flaws.',
    },
    {
      level: 'Professional',
      title: `Production Spec & QA Checklist for ${spec.name}`,
      purpose: 'Standardize repeatable team-grade output with edge-case verification.',
      promptText: `Act as a senior specialist using ${spec.name} for ${spec.mainUseCase}. Produce a production-ready ${spec.primaryArtifact} for [PROJECT_NAME], including: 1) Core deliverable, 2) Integration handoff notes for complementary tools, and 3) A 5-point QA verification checklist covering security, accuracy, and licensing.`,
      expectedOutput: 'Team-ready deliverable paired with integration guidance and QA sign-off criteria.',
      whyItWorks: 'Combines domain role framing with explicit production handoff and verification gates.',
    },
  ];

  const defaultProjects: ToolProjectItem[] = [
    {
      level: 'Beginner',
      title: `Personal Starter Kit with ${spec.name}`,
      objective: `Produce your first complete ${spec.primaryArtifact} using ${spec.name}'s core workflow.`,
      requirements: [`Active ${spec.name} access (${spec.pricing})`, 'A clear personal or study topic', '15–25 minutes'],
      steps: [
        `Open ${spec.name} and inspect ${spec.workspaceSummary}.`,
        'Run the Basic prompt template with your own topic.',
        'Refine one weak section and export or save your final result.',
      ],
      expectedResult: `A clean, verified ${spec.primaryArtifact} ready to share or include in your notes.`,
      skillsLearned: ['Tool setup & workspace navigation', 'Clear constraint prompting', 'Output quality review'],
    },
    {
      level: 'Intermediate',
      title: `Multi-Step ${spec.categoryName} Workflow`,
      objective: `Combine structured inputs and iterative refinement in ${spec.name} to solve a realistic team or coursework problem.`,
      requirements: ['Reference inputs or dataset', `${spec.name} account`, '45–60 minutes'],
      steps: [
        'Gather real reference constraints and format requirements.',
        'Execute the Intermediate and Advanced prompt workflows sequentially.',
        'Validate outputs against edge cases and document lessons learned.',
      ],
      expectedResult: `A polished, multi-part ${spec.primaryArtifact} backed by repeatable prompt patterns.`,
      skillsLearned: ['Context grounding', 'Iterative critique loops', 'Workflow documentation'],
    },
    {
      level: 'Advanced',
      title: `Integrated Production Pipeline with ${spec.name}`,
      objective: `Pair ${spec.name} with complementary AI tools to build an end-to-end portfolio project.`,
      requirements: [
        `${spec.name} (${spec.platforms[0] ?? 'Web'})`,
        `Complementary tool (${spec.relatedTools[0]?.name ?? 'ChatGPT'})`,
        '2–3 hours',
      ],
      steps: [
        'Design the end-to-end input-to-output architecture across both tools.',
        `Generate and validate core ${spec.primaryArtifact} inside ${spec.name}.`,
        'Run a security, privacy, and accuracy audit before publishing.',
      ],
      expectedResult: 'A portfolio-grade project demonstrating practical AI stack orchestration.',
      skillsLearned: ['Cross-tool orchestration', 'Production QA & privacy hygiene', 'System-level design'],
    },
  ];

  return {
    slug: spec.slug,
    name: spec.name,
    developer: spec.developer,
    tagline: spec.tagline,
    shortDescription: spec.shortDescription,
    categoryName: spec.categoryName,
    explorerCategories: spec.explorerCategories,
    difficulty: spec.difficulty,
    pricing: spec.pricing,
    pricingDetails: spec.pricingDetails,
    targetUsers: spec.targetUsers,
    platforms: spec.platforms,
    mainUseCase: spec.mainUseCase,
    websiteUrl: spec.websiteUrl,
    logoGlyph: spec.logoGlyph,
    accentColor: spec.accentColor,
    isPopular: spec.isPopular ?? false,
    isTrending: spec.isTrending ?? false,
    isFeatured: spec.isFeatured ?? false,
    guide: {
      whatIsIt: spec.whatIsIt,
      problemSolved: spec.problemSolved,
      whyUseIt: spec.whyUseIt,
      whoShouldUse: spec.whoShouldUse,
      workingPrinciple: spec.workingPrinciple,
      underlyingTech: spec.underlyingTech,
      modelArchitecture: spec.modelArchitecture,
      inputOutputProcess: spec.inputOutputProcess,
      keyFeatures: spec.keyFeatures,
      realWorldApps: spec.realWorldApps,
      advantages: spec.advantages,
      limitations: spec.limitations,
      bestUseCases: spec.bestUseCases,
      commonMistakes: spec.commonMistakes,
      securityPrivacy: spec.securityPrivacy,
      relatedTools: spec.relatedTools,
    },
    tutorial: {
      steps: spec.customSteps ?? defaultSteps,
      prompts: spec.customPrompts ?? defaultPrompts,
      projects: spec.customProjects ?? defaultProjects,
    },
  };
}
