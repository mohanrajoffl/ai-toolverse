export interface SeedPromptTemplate {
  slug: string;
  title: string;
  description: string;
  promptText: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Professional';
  compatibleTools: string[];
  isPopular: boolean;
}

export interface SeedLearningPath {
  slug: string;
  title: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedHours: number;
  targetAudience: string;
  coverImage: string;
  recommendedTools: string[];
  lessons: Array<{
    lessonOrder: number;
    title: string;
    summary: string;
    content: string;
    practicalAssignment: string;
    relatedToolSlug: string | null;
  }>;
}

export const SEED_PROMPTS: SeedPromptTemplate[] = [
  {
    slug: 'coding-refactor-architecture',
    title: 'Modular Code Refactor & Edge-Case Audit',
    description: 'Transform monolithic functions into clean, strongly typed modules with explicit error boundaries.',
    promptText:
      'Review the following [LANGUAGE/FRAMEWORK] module. 1) Identify tight coupling, silent error swallowing, or unhandled edge cases. 2) Refactor it into small, pure functions with explicit TypeScript interfaces. 3) Preserve existing behavior while adding concise JSDoc comments for public functions.\n\nCode:\n```[LANG]\n[PASTE_CODE]\n```',
    category: 'Coding Prompts',
    difficulty: 'Intermediate',
    compatibleTools: ['Cursor', 'Claude', 'ChatGPT', 'Windsurf', 'GitHub Copilot'],
    isPopular: true,
  },
  {
    slug: 'coding-unit-test-suite',
    title: 'Comprehensive Unit & Boundary Test Generator',
    description: 'Generate deterministic unit tests covering happy paths, empty inputs, malformed payloads, and boundary values.',
    promptText:
      'Write a unit test suite using [TEST_FRAMEWORK e.g. Vitest/Jest/Pytest] for the function below. Group tests into: Happy Path, Boundary Values, Invalid Inputs, and Concurrency/Async Failures. Mock external network or database calls cleanly without hiding logic bugs.\n\nTarget Code:\n```[LANG]\n[PASTE_CODE]\n```',
    category: 'Coding Prompts',
    difficulty: 'Beginner',
    compatibleTools: ['Cursor', 'GitHub Copilot', 'ChatGPT', 'DeepSeek'],
    isPopular: true,
  },
  {
    slug: 'chatgpt-socratic-tutor',
    title: 'Socratic Concept Mastery Coach',
    description: 'Turn any conversational AI into a structured tutor that tests understanding instead of handing out answers.',
    promptText:
      'Act as a patient Socratic tutor teaching me [TOPIC]. Explain the core intuition in 3 plain sentences using an everyday analogy, then ask me one diagnostic question to test my understanding before moving to the next concept. Wait for my reply before continuing.',
    category: 'ChatGPT Prompts',
    difficulty: 'Beginner',
    compatibleTools: ['ChatGPT', 'Google Gemini', 'Claude'],
    isPopular: true,
  },
  {
    slug: 'chatgpt-decision-matrix',
    title: 'Weighted Technical Decision Matrix',
    description: 'Compare competing libraries, vendors, or architectures against weighted project constraints.',
    promptText:
      'I am choosing between [OPTION_A], [OPTION_B], and [OPTION_C] for [PROJECT_CONTEXT]. Build a comparison table scored 1-5 across: Setup Complexity, Long-Term Maintainability, Cost at Scale, and Team Learning Curve. Explicitly state key assumptions and trade-offs.',
    category: 'ChatGPT Prompts',
    difficulty: 'Intermediate',
    compatibleTools: ['ChatGPT', 'Claude', 'Perplexity AI'],
    isPopular: false,
  },
  {
    slug: 'resume-impact-rewriter',
    title: 'Action-Metric Resume Bullet Refiner',
    description: 'Rewrite generic job duties into concise, verifiable impact statements aligned to a target role.',
    promptText:
      'Rewrite the following resume bullet points for a [TARGET_ROLE] application. Use the Action + Technical Context + Measurable Outcome structure. Keep each bullet under 22 words. Do NOT invent metrics—where numbers are missing, insert [METRIC_PLACEHOLDER] so I can supply real figures.\n\nCurrent Bullets:\n[PASTE_BULLETS]',
    category: 'Resume Prompts',
    difficulty: 'Beginner',
    compatibleTools: ['ChatGPT', 'Claude', 'Notion AI', 'Grammarly'],
    isPopular: true,
  },
  {
    slug: 'resume-ats-gap-analysis',
    title: 'Job Description Skill & Portfolio Gap Audit',
    description: 'Map your current experience against a real job posting to identify phrasing gaps and project ideas.',
    promptText:
      'Compare my resume summary below against the target job description. Output: 1) Overlapping core skills, 2) Missing technical keywords I genuinely possess or should highlight, 3) Two weekend portfolio project ideas that demonstrate the missing requirements.\n\nJob Description:\n[PASTE_JD]\n\nMy Resume:\n[PASTE_RESUME]',
    category: 'Resume Prompts',
    difficulty: 'Intermediate',
    compatibleTools: ['Claude', 'ChatGPT', 'Google Gemini'],
    isPopular: false,
  },
  {
    slug: 'research-paper-synthesis',
    title: 'Academic Paper Structured Synthesis',
    description: 'Extract methodology, sample size, baseline comparisons, and limitations from dense research PDFs.',
    promptText:
      'Analyze the provided research paper and produce a structured brief with: 1) Core Research Question, 2) Dataset & Methodology, 3) Key Quantitative Findings, 4) Author-Acknowledged Limitations, and 5) Open Follow-Up Questions. Flag any claim not directly supported by the text.',
    category: 'Research Prompts',
    difficulty: 'Intermediate',
    compatibleTools: ['NotebookLM', 'Elicit', 'SciSpace', 'Claude'],
    isPopular: true,
  },
  {
    slug: 'research-literature-contrast',
    title: 'Cross-Paper Consensus & Contradiction Map',
    description: 'Synthesize agreements, methodological differences, and conflicting findings across multiple studies.',
    promptText:
      'Given these [NUMBER] study summaries on [RESEARCH_TOPIC], group them by methodology, highlight where empirical results agree, identify conflicting conclusions, and explain whether sample size or experimental setup accounts for the divergence.',
    category: 'Research Prompts',
    difficulty: 'Advanced',
    compatibleTools: ['Consensus', 'Elicit', 'Perplexity AI', 'NotebookLM'],
    isPopular: false,
  },
  {
    slug: 'content-technical-blog-outline',
    title: 'High-Retention Technical Tutorial Outline',
    description: 'Structure developer tutorials with a clear problem hook, mental model diagram, and runnable steps.',
    promptText:
      'Create an outline for a 1,500-word technical tutorial on [TOPIC] aimed at [AUDIENCE_LEVEL] builders. Include: a concrete opening problem, a visual architecture explanation, 4 progressive implementation steps, common pitfalls, and a verification checklist. Avoid marketing fluff.',
    category: 'Content Creation Prompts',
    difficulty: 'Beginner',
    compatibleTools: ['Notion AI', 'Jasper', 'Claude', 'Writesonic'],
    isPopular: true,
  },
  {
    slug: 'content-repurpose-multi-channel',
    title: 'Single Essay to Multi-Platform Distribution Pack',
    description: 'Adapt one long-form guide into an email newsletter summary, thread outline, and video script.',
    promptText:
      'Using the source article below, generate: 1) A 120-word executive newsletter summary, 2) A 5-part educational post sequence focused on practical takeaways, and 3) A 60-second spoken video hook and outline. Maintain factual accuracy and my direct tone.\n\nArticle:\n[PASTE_ARTICLE]',
    category: 'Content Creation Prompts',
    difficulty: 'Intermediate',
    compatibleTools: ['Copy.ai', 'Jasper', 'ChatGPT', 'Descript'],
    isPopular: false,
  },
  {
    slug: 'image-editorial-product-studio',
    title: 'Minimalist Studio Product Visual Prompt',
    description: 'Craft clean, photorealistic commercial lighting prompts for Midjourney, FLUX, or Ideogram.',
    promptText:
      'Minimalist studio photography of [PRODUCT_SUBJECT] resting on matte architectural travertine stone, soft diffused north-window side lighting, subtle crisp contact shadow, shallow depth of field, 85mm prime lens, neutral warm-cool color balance, ultra-clean commercial composition --ar 4:3',
    category: 'Image Generation Prompts',
    difficulty: 'Beginner',
    compatibleTools: ['Midjourney', 'FLUX', 'Leonardo AI', 'Adobe Firefly'],
    isPopular: true,
  },
  {
    slug: 'image-typography-poster',
    title: 'Clean Typographic Poster Layout Prompt',
    description: 'Generate crisp editorial posters with legible text rendering in Ideogram or FLUX.',
    promptText:
      'Swiss modernist editorial poster design featuring bold geometric grid lines in deep slate and warm vermilion on off-white archival paper, centered crisp sans-serif headline reading "[EXACT_TEXT]", balanced negative space, subtle paper grain texture, flat graphic print finish',
    category: 'Image Generation Prompts',
    difficulty: 'Intermediate',
    compatibleTools: ['Ideogram', 'FLUX', 'Canva AI'],
    isPopular: false,
  },
  {
    slug: 'video-cinematic-motion-shot',
    title: 'Controlled Camera Motion Video Prompt',
    description: 'Specify subject, motion physics, camera trajectory, and lighting continuity for AI video models.',
    promptText:
      'Slow smooth dolly-in shot of [SUBJECT] inside a sunlit modern workshop. Dust motes drift gently through warm golden-hour window beams. Camera moves steadily forward at eye level with 35mm shallow focus, realistic natural motion physics, 24fps cinematic color grade, no abrupt cuts.',
    category: 'Video Generation Prompts',
    difficulty: 'Intermediate',
    compatibleTools: ['Runway', 'Google Veo', 'Kling AI', 'Luma AI'],
    isPopular: true,
  },
  {
    slug: 'video-explainer-storyboard',
    title: 'AI Presenter Product Walkthrough Script',
    description: 'Write paced, natural-sounding narration scripts with visual B-roll cues for HeyGen or Synthesia.',
    promptText:
      'Write a 90-second product walkthrough script for [PRODUCT_NAME] structured in 4 scenes. For each scene output: [Duration], [Spoken Narration - conversational, 130 words/min], and [On-Screen Visual / Slide Cue]. Avoid jargon and end with one clear next action.',
    category: 'Video Generation Prompts',
    difficulty: 'Beginner',
    compatibleTools: ['HeyGen', 'Synthesia', 'Descript', 'Gamma'],
    isPopular: false,
  },
  {
    slug: 'business-prd-specification',
    title: 'One-Page Product Requirements Document (PRD)',
    description: 'Turn a rough feature idea into user stories, acceptance criteria, non-goals, and success metrics.',
    promptText:
      'Draft a crisp 1-page PRD for [FEATURE_NAME] for [TARGET_USER]. Include: Problem Statement, User Stories with testable Acceptance Criteria, Explicit Non-Goals, Edge Cases & Risks, and 3 measurable success metrics. Keep every section concise and unambiguous.',
    category: 'Business Prompts',
    difficulty: 'Intermediate',
    compatibleTools: ['Claude', 'Notion AI', 'ChatGPT', 'Google Gemini'],
    isPopular: true,
  },
  {
    slug: 'business-customer-interview-synthesis',
    title: 'Customer Discovery Transcript Synthesizer',
    description: 'Extract recurring pain points, feature requests, and willingness-to-pay signals from raw notes.',
    promptText:
      'Analyze these [N] customer interview transcripts. Categorize findings into: 1) Top 3 Frequent Pain Points (with verbatim quotes), 2) Current Workarounds Users Rely On, 3) Unmet Workflow Friction, and 4) Recommended Next Validation Experiment.\n\nTranscripts:\n[PASTE_NOTES]',
    category: 'Business Prompts',
    difficulty: 'Intermediate',
    compatibleTools: ['Claude', 'NotebookLM', 'ChatGPT'],
    isPopular: false,
  },
  {
    slug: 'agent-tool-calling-spec',
    title: 'Strict JSON Tool-Calling Agent System Prompt',
    description: 'Design reliable agent instructions with explicit tool-use boundaries, validation rules, and fallback behavior.',
    promptText:
      'You are a specialized [DOMAIN] agent with access to these tools: [LIST_TOOLS]. Rules: 1) Never fabricate tool outputs or claim an action succeeded unless the tool returned confirmation. 2) Ask clarifying questions if required parameters are ambiguous. 3) Return final results strictly matching the requested schema. 4) On tool error, explain the cause and suggest a safe recovery step.',
    category: 'AI Agent Prompts',
    difficulty: 'Advanced',
    compatibleTools: ['LangChain', 'CrewAI', 'Dify', 'n8n', 'AutoGen'],
    isPopular: true,
  },
  {
    slug: 'agent-multi-agent-handoff',
    title: 'Researcher-Critic-Builder Crew Workflow Spec',
    description: 'Define distinct roles, inputs, outputs, and stop conditions for a 3-agent collaboration pipeline.',
    promptText:
      'Design a 3-agent workflow for [GOAL] using Researcher, Technical Architect, and Quality Reviewer roles. For each agent specify: Role Mandate, Required Input Format, Output Deliverable, Verification Rule before handoff, and Maximum Iteration Cap to prevent infinite loops.',
    category: 'AI Agent Prompts',
    difficulty: 'Professional',
    compatibleTools: ['CrewAI', 'AutoGen', 'LangChain', 'Flowise'],
    isPopular: false,
  },
  {
    slug: 'data-eda-python-pipeline',
    title: 'Exploratory Data Analysis & Cleaning Script',
    description: 'Generate clean pandas/scikit-learn notebooks that profile missing values, outliers, and leakage risks.',
    promptText:
      'Write a modular Python script using pandas and scikit-learn to perform Exploratory Data Analysis on [DATASET_DESCRIPTION]. Include: schema & missingness summary, distribution checks, correlation inspection, leakage-safe train/test split, and clean matplotlib/seaborn summary charts.',
    category: 'Data Analysis Prompts',
    difficulty: 'Intermediate',
    compatibleTools: ['Google Colab', 'Kaggle', 'ChatGPT', 'DeepSeek'],
    isPopular: true,
  },
  {
    slug: 'data-sql-query-optimizer',
    title: 'PostgreSQL Query Explanation & Index Advisor',
    description: 'Translate natural-language analytics questions into parameterized SQL and explain query plan bottlenecks.',
    promptText:
      'Given this PostgreSQL schema:\n[PASTE_SCHEMA]\n\n1) Write a clean, parameterized SQL query to answer: "[ANALYTICS_QUESTION]". 2) Explain each JOIN and window function step by step. 3) Suggest appropriate B-tree or composite indexes for high-volume tables.',
    category: 'Data Analysis Prompts',
    difficulty: 'Advanced',
    compatibleTools: ['Claude', 'ChatGPT', 'Cursor', 'Google Gemini'],
    isPopular: false,
  },
];

export const SEED_LEARNING_PATHS: SeedLearningPath[] = [
  {
    slug: 'ai-for-beginners',
    title: 'AI for Beginners',
    description:
      'Build a practical foundation in Artificial Intelligence, Large Language Models, prompt craft, and everyday productivity using ChatGPT, Gemini, and Claude.',
    difficulty: 'Beginner',
    estimatedHours: 8,
    targetAudience: 'Students, career switchers, and non-technical professionals starting from zero.',
    coverImage: '/src/assets/images/path_ai_beginners_1796898103593.jpg',
    recommendedTools: ['chatgpt', 'google-gemini', 'claude', 'perplexity-ai', 'notebooklm'],
    lessons: [
      {
        lessonOrder: 1,
        title: 'Understanding Artificial Intelligence',
        summary: 'Distinguish traditional rule-based software from machine learning and modern generative AI.',
        content:
          'Traditional software follows explicit human-written rules (if X then Y). Machine Learning flips this: engineers feed examples and outcomes so algorithms discover statistical patterns. Generative AI goes a step further by learning probability distributions over text, images, and audio to synthesize original outputs that match learned patterns.',
        practicalAssignment:
          'Write down 3 daily tasks you perform (e.g., summarizing class notes, drafting emails, organizing budgets) and classify which require deterministic math vs. language/pattern synthesis.',
        relatedToolSlug: 'chatgpt',
      },
      {
        lessonOrder: 2,
        title: 'Introduction to Generative AI',
        summary: 'Explore text, image, audio, and video modalities and learn where generative systems excel or fail.',
        content:
          'Generative AI spans multiple modalities: Large Language Models (LLMs) for text and code, diffusion models for images and video, and neural audio codecs for speech and music. Because these models predict plausible continuations rather than looking up verified facts in a database, human verification remains essential for high-stakes tasks.',
        practicalAssignment:
          'Compare a factual question with a creative brainstorming prompt across two AI tools and log any differences in accuracy and tone.',
        relatedToolSlug: 'google-gemini',
      },
      {
        lessonOrder: 3,
        title: 'Understanding LLMs',
        summary: 'Learn tokens, context windows, temperature, and why hallucinations happen.',
        content:
          'LLMs process text as tokens—sub-word chunks roughly 3 to 4 characters long—inside a fixed memory span called the context window. When you ask a question, the model predicts the most likely next token conditioned on your prompt and its pretraining. Hallucinations occur when the model fills knowledge gaps with statistically plausible but false text.',
        practicalAssignment:
          'Paste a 500-word article into Claude or Gemini and ask it to answer questions strictly from the text while quoting exact sentences.',
        relatedToolSlug: 'claude',
      },
      {
        lessonOrder: 4,
        title: 'Learning Prompt Engineering',
        summary: 'Master role framing, explicit constraints, few-shot examples, and output formatting.',
        content:
          'Reliable prompts share four building blocks: Context (who is asking and why), Task (clear action verb), Constraints (length, tone, boundaries), and Format (table, checklist, JSON). Adding 1 or 2 concrete input-output examples—known as few-shot prompting—dramatically reduces ambiguity.',
        practicalAssignment:
          'Take a vague prompt ("help me study biology") and rewrite it using Context, Task, Constraints, and Output Format.',
        relatedToolSlug: 'chatgpt',
      },
      {
        lessonOrder: 5,
        title: 'Using ChatGPT Effectively',
        summary: 'Navigate projects, file uploads, voice mode, and structured workflows in ChatGPT.',
        content:
          'ChatGPT excels when treated as an iterative collaborator rather than a search engine. Upload PDFs or spreadsheets for data inspection, refine outputs with follow-up constraints, and save reusable workflows using custom instructions.',
        practicalAssignment:
          'Upload a sample syllabus or PDF report to ChatGPT and generate a 7-day study checklist with review quizzes.',
        relatedToolSlug: 'chatgpt',
      },
      {
        lessonOrder: 6,
        title: 'Using Google Gemini',
        summary: 'Leverage multimodal context, long-document synthesis, and Workspace-friendly workflows.',
        content:
          'Google Gemini processes text, code, images, audio, and long documents natively inside large context windows. It is especially effective for synthesizing long PDFs, extracting structured tables from screenshots, and drafting technical outlines.',
        practicalAssignment:
          'Upload a photo of handwritten notes or a complex chart to Gemini and ask for a clean Markdown summary and action items.',
        relatedToolSlug: 'google-gemini',
      },
      {
        lessonOrder: 7,
        title: 'Using Claude for Writing & Analysis',
        summary: 'Use Claude for nuanced long-form editing, structured artifacts, and careful document review.',
        content:
          'Claude is widely valued for clear, non-robotic prose and disciplined adherence to complex multi-part instructions. Use XML-style tags like <context> and <rules> to separate instructions from source documents.',
        practicalAssignment:
          'Ask Claude to critique an essay or project proposal using a 4-criteria rubric before rewriting weak paragraphs.',
        relatedToolSlug: 'claude',
      },
      {
        lessonOrder: 8,
        title: 'Building a Simple AI Application',
        summary: 'Turn prompt ideas into a real interactive web tool using modern AI builders.',
        content:
          'You do not need years of backend experience to prototype an AI-powered tool. Modern AI coding environments like Replit, Lovable, or Bolt.new let you describe an app, inspect generated React/TypeScript code, and test interactive workflows immediately.',
        practicalAssignment:
          'Design a single-purpose Study Flashcard Generator specification and prototype it step by step in an AI coding builder.',
        relatedToolSlug: 'replit',
      },
    ],
  },
  {
    slug: 'ai-engineer',
    title: 'AI Engineer',
    description:
      'End-to-end engineering roadmap from Python and deep learning fundamentals to Hugging Face, RAG, vector search, AI agents, and production deployment.',
    difficulty: 'Advanced',
    estimatedHours: 36,
    targetAudience: 'Software developers and computer science students transitioning into production AI engineering.',
    coverImage: '/src/assets/images/path_ai_engineer_1796898104350.jpg',
    recommendedTools: ['pytorch', 'hugging-face', 'langchain', 'weights-biases', 'cursor', 'mlflow'],
    lessons: [
      {
        lessonOrder: 1,
        title: 'Python Fundamentals for AI',
        summary: 'Virtual environments, vectorized NumPy operations, type hints, and clean async API patterns.',
        content:
          'Production AI engineering relies on reproducible Python environments, vectorized array math with NumPy, and async I/O for concurrent LLM and database requests.',
        practicalAssignment: 'Write a typed Python script that loads a CSV, normalizes numeric columns with NumPy, and logs summary stats.',
        relatedToolSlug: 'google-colab',
      },
      {
        lessonOrder: 2,
        title: 'Machine Learning Fundamentals',
        summary: 'Supervised vs. unsupervised learning, train/val/test splits, bias-variance tradeoff, and evaluation metrics.',
        content:
          'Before touching neural networks, master classical baselines with Scikit-learn: linear models, tree ensembles, cross-validation, and precision/recall evaluation.',
        practicalAssignment: 'Train a baseline Random Forest classifier on a Kaggle tabular dataset without data leakage.',
        relatedToolSlug: 'scikit-learn',
      },
      {
        lessonOrder: 3,
        title: 'Deep Learning & Neural Networks',
        summary: 'Backpropagation, activation functions, loss optimization, and regularization.',
        content:
          'Deep learning stacks parameterized linear layers with non-linearities and learns weights via gradient descent and backpropagation.',
        practicalAssignment: 'Implement a 2-layer MLP classifier in PyTorch and plot training vs. validation loss.',
        relatedToolSlug: 'pytorch',
      },
      {
        lessonOrder: 4,
        title: 'TensorFlow and PyTorch',
        summary: 'Understand dynamic computation graphs, DataLoaders, GPU acceleration, and model checkpoints.',
        content:
          'PyTorch dominates research and custom LLM fine-tuning through Pythonic eager execution, while TensorFlow powers many cross-platform and TFX production pipelines.',
        practicalAssignment: 'Compare DataLoader batching and checkpoint saving in a Colab GPU runtime.',
        relatedToolSlug: 'tensorflow',
      },
      {
        lessonOrder: 5,
        title: 'Hugging Face Ecosystem',
        summary: 'Load open-weight models, tokenizers, and datasets with Transformers and evaluate model cards.',
        content:
          'Hugging Face serves as the open-source hub for weights, datasets, tokenizers, and inference endpoints across text, vision, and audio.',
        practicalAssignment: 'Run zero-shot classification or embeddings locally in Colab using Hugging Face Transformers.',
        relatedToolSlug: 'hugging-face',
      },
      {
        lessonOrder: 6,
        title: 'Large Language Models & Embeddings',
        summary: 'Transformer attention intuition, semantic vector spaces, and cosine similarity.',
        content:
          'Transformer self-attention relates tokens across long sequences, while embedding models map text meaning into dense vectors for semantic search.',
        practicalAssignment: 'Embed 20 documentation snippets and rank top-3 matches for a user query using cosine similarity.',
        relatedToolSlug: 'hugging-face',
      },
      {
        lessonOrder: 7,
        title: 'RAG & Vector Databases',
        summary: 'Chunking strategies, hybrid keyword + vector retrieval, and citation grounding.',
        content:
          'Retrieval-Augmented Generation (RAG) injects verified, up-to-date external chunks into an LLM prompt at runtime, reducing hallucinations and avoiding costly retraining.',
        practicalAssignment: 'Design a chunking pipeline (500 tokens, 10% overlap) and measure retrieval recall on 10 test queries.',
        relatedToolSlug: 'langchain',
      },
      {
        lessonOrder: 8,
        title: 'AI Agents, API Integration & Deployment',
        summary: 'Function calling, structured outputs, observability, latency budgets, and production guardrails.',
        content:
          'Production AI systems wrap LLM calls behind authenticated backend APIs with strict schemas, rate limiting, evaluation harnesses, and cost monitoring via MLflow or Weights & Biases.',
        practicalAssignment: 'Build a server-side Express or FastAPI endpoint that validates user input, calls an LLM with JSON schema output, and logs latency.',
        relatedToolSlug: 'mlflow',
      },
    ],
  },
  {
    slug: 'generative-ai-developer',
    title: 'Generative AI Developer',
    description:
      'Build real-world LLM applications using structured outputs, embeddings, RAG architectures, LangChain, and automated evaluation.',
    difficulty: 'Intermediate',
    estimatedHours: 22,
    targetAudience: 'Full-stack and backend developers building AI-powered SaaS products and internal copilots.',
    coverImage: '/src/assets/images/hero_ai_toolverse_1796898104022.jpg',
    recommendedTools: ['google-gemini', 'cursor', 'langchain', 'dify', 'v0'],
    lessons: [
      {
        lessonOrder: 1,
        title: 'Generative AI Application Patterns',
        summary: 'Choose between prompting, RAG, tool use, and fine-tuning based on cost and accuracy needs.',
        content:
          'Start with structured prompting, add RAG when proprietary or fresh facts are required, and reserve fine-tuning for narrow style, formatting, or domain-specific latency optimization.',
        practicalAssignment: 'Map a customer support assistant to the right pattern and justify why fine-tuning is unnecessary for FAQ lookup.',
        relatedToolSlug: 'google-gemini',
      },
      {
        lessonOrder: 2,
        title: 'Prompt Engineering for Production Code',
        summary: 'System instructions, schema enforcement, prompt versioning, and prompt-injection defense.',
        content:
          'Production prompts separate trusted system instructions from untrusted user data and enforce strict JSON response schemas so downstream UI and database code never break.',
        practicalAssignment: 'Write a JSON-schema-enforced prompt that extracts action items, owners, and due dates from meeting notes.',
        relatedToolSlug: 'claude',
      },
      {
        lessonOrder: 3,
        title: 'LLM APIs & Server-Side Security',
        summary: 'Keep API keys server-side, stream responses via SSE, and handle rate limits gracefully.',
        content:
          'Never expose LLM secret keys in browser bundles. Route requests through authenticated server endpoints with timeouts, input length limits, and clear error responses.',
        practicalAssignment: 'Implement a server-side streaming chat endpoint with clean error propagation.',
        relatedToolSlug: 'cursor',
      },
      {
        lessonOrder: 4,
        title: 'Embeddings & Vector Retrieval',
        summary: 'Transform documents into semantic vectors and combine BM25 keyword search with vector similarity.',
        content:
          'Pure vector search can miss exact product IDs or acronyms; hybrid retrieval combines lexical matching with semantic similarity for noticeably higher precision.',
        practicalAssignment: 'Test 5 exact-keyword queries vs. 5 conceptual queries against a sample knowledge base.',
        relatedToolSlug: 'dify',
      },
      {
        lessonOrder: 5,
        title: 'RAG Architecture & LangChain',
        summary: 'Orchestrate document loaders, splitters, retrievers, and citation-aware answer synthesis.',
        content:
          'LangChain provides composable interfaces for retrieval chains, document splitting, and tracing while keeping swap-ability across model providers.',
        practicalAssignment: 'Prototype a Q&A pipeline that returns source document titles alongside every answer.',
        relatedToolSlug: 'langchain',
      },
      {
        lessonOrder: 6,
        title: 'LLM Evaluation & Shipping',
        summary: 'Measure faithfulness, groundedness, latency, and regression before every prompt or model change.',
        content:
          'Vibe-checking 3 examples hides silent regressions. Build a 30-case golden evaluation set and track pass rates with Weights & Biases or MLflow whenever prompts change.',
        practicalAssignment: 'Create a 10-question golden test suite with expected factual assertions for your AI feature.',
        relatedToolSlug: 'weights-biases',
      },
    ],
  },
  {
    slug: 'agentic-ai-developer',
    title: 'Agentic AI Developer',
    description:
      'Master autonomous tool-calling agents, stateful workflows, n8n automations, CrewAI crews, and multi-agent systems.',
    difficulty: 'Advanced',
    estimatedHours: 24,
    targetAudience: 'Developers and automation architects building multi-step AI workflows and agent teams.',
    coverImage: '/src/assets/images/path_agentic_ai_1796898105352.jpg',
    recommendedTools: ['n8n', 'langchain', 'crewai', 'autogen', 'dify', 'flowise'],
    lessons: [
      {
        lessonOrder: 1,
        title: 'AI Agents Fundamentals',
        summary: 'Understand the perception-planning-action loop and when workflows beat open-ended autonomy.',
        content:
          'An AI agent pairs an LLM brain with memory, external tools, and a control loop. Deterministic workflows are preferable when steps are predictable; agents shine when dynamic routing is needed.',
        practicalAssignment: 'Classify 5 business processes into deterministic automation vs. dynamic tool-calling agents.',
        relatedToolSlug: 'dify',
      },
      {
        lessonOrder: 2,
        title: 'Tool Calling & Function Calling',
        summary: 'Define strict JSON function declarations so models safely invoke APIs and databases.',
        content:
          'Function calling lets an LLM emit structured tool arguments rather than executing arbitrary code. Your backend validates parameters, runs the tool, and returns results to the model.',
        practicalAssignment: 'Define two typed tool schemas (search_docs and create_ticket) with validation rules.',
        relatedToolSlug: 'langchain',
      },
      {
        lessonOrder: 3,
        title: 'Visual Agent Workflows with n8n & Flowise',
        summary: 'Connect webhooks, databases, Slack, and LLM nodes visually with human-in-the-loop approvals.',
        content:
          'n8n and Flowise let teams wire triggers, conditional branches, memory stores, and API calls visually with self-hosting control.',
        practicalAssignment: 'Design an n8n workflow that triages incoming support emails, drafts a reply, and waits for human approval.',
        relatedToolSlug: 'n8n',
      },
      {
        lessonOrder: 4,
        title: 'Stateful Orchestration & LangGraph',
        summary: 'Control loops, retries, state persistence, and cycle termination caps in complex agent graphs.',
        content:
          'Production agents require explicit state machines so execution can pause for human review, recover from API failures, and halt within strict step budgets.',
        practicalAssignment: 'Sketch a state graph for a code-review agent with max 3 revision loops.',
        relatedToolSlug: 'langchain',
      },
      {
        lessonOrder: 5,
        title: 'Multi-Agent Systems with CrewAI & AutoGen',
        summary: 'Coordinate specialized Researcher, Planner, and Critic agents with clear handoff contracts.',
        content:
          'CrewAI structures role-based teams with defined tasks, while AutoGen supports flexible conversational multi-agent collaboration and sandboxed execution.',
        practicalAssignment: 'Configure a 2-agent Researcher + Editor specification with clear acceptance criteria.',
        relatedToolSlug: 'crewai',
      },
      {
        lessonOrder: 6,
        title: 'Agent Safety, Sandboxing & Deployment',
        summary: 'Prevent runaway loops, enforce least-privilege API scopes, and audit every tool invocation.',
        content:
          'Never give autonomous agents unrestricted delete or spend permissions. Enforce read-only defaults, confirmation gates for mutations, and full audit logs.',
        practicalAssignment: 'Write a security checklist covering token caps, tool allowlists, and human approval gates.',
        relatedToolSlug: 'autogen',
      },
    ],
  },
  {
    slug: 'ai-for-students',
    title: 'AI for Students',
    description:
      'Learn faster and ethically with AI research tools, citation assistants, presentation builders, coding copilots, and portfolio project workflows.',
    difficulty: 'Beginner',
    estimatedHours: 10,
    targetAudience: 'University and high-school students preparing coursework, research papers, portfolios, and internships.',
    coverImage: '/src/assets/images/path_ai_beginners_1796898103593.jpg',
    recommendedTools: ['notebooklm', 'perplexity-ai', 'elicit', 'gamma', 'github-copilot', 'grammarly'],
    lessons: [
      {
        lessonOrder: 1,
        title: 'AI Fundamentals & Academic Integrity',
        summary: 'Use AI as a study coach and research accelerator without plagiarizing or bypassing learning.',
        content:
          'The highest-value student use of AI is active comprehension: quizzing yourself, breaking down dense textbook chapters, and debugging code—never submitting unverified AI text as original research.',
        practicalAssignment: 'Create a personal AI study charter specifying where AI assists (outlines, quizzes) vs. what you author independently.',
        relatedToolSlug: 'chatgpt',
      },
      {
        lessonOrder: 2,
        title: 'AI Research & Paper Comprehension',
        summary: 'Discover peer-reviewed literature and study directly from your own lecture PDFs.',
        content:
          'Use Consensus and Semantic Scholar to locate real peer-reviewed studies, and NotebookLM to ground Q&A strictly in your uploaded lecture slides and textbooks.',
        practicalAssignment: 'Upload 2 course PDFs into NotebookLM and generate a glossary plus 10 practice exam questions.',
        relatedToolSlug: 'notebooklm',
      },
      {
        lessonOrder: 3,
        title: 'AI Presentation & Visual Tools',
        summary: 'Turn rough research notes into clean visual decks and concept diagrams.',
        content:
          'Gamma, Napkin AI, and Canva AI help convert structured outlines into readable slides and diagrams so you spend more time refining arguments and less time aligning boxes.',
        practicalAssignment: 'Transform a 1-page topic summary into a 6-slide presentation outline in Gamma.',
        relatedToolSlug: 'gamma',
      },
      {
        lessonOrder: 4,
        title: 'AI Coding Assistants for Labs & Hackathons',
        summary: 'Debug errors, understand unfamiliar APIs, and write clean lab projects with Copilot or Cursor.',
        content:
          'Instead of copy-pasting solutions blindly, ask your coding assistant to explain stack traces line by line and suggest test cases you can verify yourself.',
        practicalAssignment: 'Take a broken homework script, ask an AI coding assistant to explain the root cause, and write 3 verification tests.',
        relatedToolSlug: 'github-copilot',
      },
      {
        lessonOrder: 5,
        title: 'AI Portfolio & Resume Building',
        summary: 'Document capstone projects clearly and tailor internship resumes with authentic metrics.',
        content:
          'Recruiters look for clear problem statements, architecture decisions, and measurable results. Use Claude or Grammarly to tighten technical READMEs and resume bullets without exaggerating.',
        practicalAssignment: 'Write a crisp README for one class project and convert it into 3 measurable resume bullets.',
        relatedToolSlug: 'grammarly',
      },
    ],
  },
];
