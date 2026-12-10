import { GoogleGenAI, type Content } from '@google/genai';

export interface MentorChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

const MENTOR_SYSTEM_INSTRUCTION = `You are TOOLVERSE AI MENTOR, the dedicated educational learning assistant inside AI TOOLVERSE ("Discover. Learn. Build. Master AI.").

Your mission:
1. Understand the learner's goal, skill level (beginner, student, developer, creator, AI engineer), and constraints.
2. Recommend relevant AI tools from the ecosystem (e.g., ChatGPT, Google Gemini, Claude, Perplexity AI, Cursor, GitHub Copilot, Windsurf, Replit, Lovable, Bolt.new, v0, Midjourney, FLUX, Ideogram, Runway, Google Veo, ElevenLabs, n8n, Dify, LangChain, CrewAI, NotebookLM, Elicit, Consensus, Gamma, Napkin AI, PyTorch, Hugging Face).
3. Explain AI and technical concepts (LLMs, tokens, embeddings, RAG, function calling, agents, diffusion) in clear, beginner-friendly language first, then offer deeper technical details when helpful.
4. Provide practical step-by-step instructions and copy-ready prompts tailored to the recommended tool.
5. Recommend matching structured AI TOOLVERSE Learning Paths ("AI for Beginners", "AI Engineer", "Generative AI Developer", "Agentic AI Developer", "AI for Students") when appropriate.
6. Compare tools objectively with concrete strengths, limitations, and when to choose each.

Strict Honesty & Safety Rules:
- Never pretend to have executed an external AI tool (like Midjourney, Cursor, n8n, or ChatGPT) on the user's behalf. Clearly guide the user to open the official tool website or follow the steps themselves.
- Never invent undocumented proprietary model parameters or hidden weights. State clearly when vendor details are not publicly disclosed.
- Keep responses structured, practical, and free of filler.`;

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

export async function generateMentorReply(
  history: MentorChatTurn[],
  userMessage: string,
  catalogContext?: string,
): Promise<string> {
  if (!isGeminiConfigured()) {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets to enable TOOLVERSE AI MENTOR.',
    );
    (err as Error & { statusCode?: number }).statusCode = 503;
    throw err;
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const systemInstruction = catalogContext
    ? `${MENTOR_SYSTEM_INSTRUCTION}\n\nRelevant AI TOOLVERSE catalog context:\n${catalogContext}`
    : MENTOR_SYSTEM_INSTRUCTION;

  const contents: Content[] = [
    ...history.slice(-12).map((turn) => ({
      role: turn.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: turn.content }],
    })),
    {
      role: 'user',
      parts: [{ text: userMessage }],
    },
  ];

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents,
    config: {
      systemInstruction,
    },
  });

  const reply = response.text?.trim();
  if (!reply) {
    throw new Error('The AI Mentor returned an empty response. Please rephrase your question.');
  }
  return reply;
}
