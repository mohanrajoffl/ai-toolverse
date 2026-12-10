import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MessageSquare, Plus, Send, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import { Button, Textarea } from '../components/ui/primitives.tsx';
import type { MentorConversation, MentorMessage } from '../types/index.ts';

const STARTER_QUESTIONS = [
  'Which AI tool should I learn first?',
  'How does RAG work in simple words?',
  'Which tool is best for building an AI chatbot?',
  'How do I use Cursor effectively on a React codebase?',
  'Compare ChatGPT and Claude for studying and writing.',
  'Give me a practical project using Google Gemini.',
];

function FormattedMessage({ content }: { content: string }) {
  const blocks = content.split(/```([\s\S]*?)```/g);
  return (
    <div className="space-y-2.5 text-sm leading-relaxed">
      {blocks.map((block, idx) => {
        if (idx % 2 === 1) {
          const firstNewline = block.indexOf('\n');
          const code = firstNewline >= 0 ? block.slice(firstNewline + 1) : block;
          return (
            <pre
              key={idx}
              className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-900 p-3 text-xs font-mono text-slate-100 whitespace-pre-wrap"
            >
              {code.trim()}
            </pre>
          );
        }
        return block
          .split('\n')
          .filter((line) => line.trim().length > 0)
          .map((line, lIdx) => (
            <p key={`${idx}-${lIdx}`} className="whitespace-pre-wrap">
              {line}
            </p>
          ));
      })}
    </div>
  );
}

export function MentorPage() {
  const { firebaseUser, setAuthModalOpen, geminiConfigured, notify } = useApp();
  const [conversations, setConversations] = useState<MentorConversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<number | null>(null);
  const [messages, setMessages] = useState<MentorMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingConv, setLoadingConv] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const loadConversations = useCallback(async () => {
    if (!firebaseUser) {
      setConversations([]);
      setMessages([]);
      setActiveConvId(null);
      return;
    }
    try {
      const res = await authFetch('/api/mentor/conversations');
      if (res.ok) {
        const data = await res.json();
        setConversations(data.conversations ?? []);
      }
    } catch {
      // Ignore silent load error
    }
  }, [firebaseUser]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const openConversation = async (convId: number) => {
    setLoadingConv(true);
    setError(null);
    try {
      const res = await authFetch(`/api/mentor/conversations/${convId}`);
      if (!res.ok) throw new Error('Unable to load conversation');
      const data = await res.json();
      setActiveConvId(convId);
      setMessages(data.messages ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load conversation.');
    } finally {
      setLoadingConv(false);
    }
  };

  const handleDeleteConversation = async (convId: number) => {
    try {
      await authFetch(`/api/mentor/conversations/${convId}`, { method: 'DELETE' });
      if (activeConvId === convId) {
        setActiveConvId(null);
        setMessages([]);
      }
      await loadConversations();
      notify('Conversation deleted.');
    } catch {
      notify('Failed to delete conversation.', 'error');
    }
  };

  const sendMessage = async (textOverride?: string) => {
    const prompt = (textOverride ?? input).trim();
    if (!prompt) return;

    if (!firebaseUser) {
      setAuthModalOpen(true);
      notify('Sign in to chat with TOOLVERSE AI Mentor and save your history.');
      return;
    }

    setError(null);
    setSending(true);
    if (!textOverride) setInput('');

    const optimisticUser: MentorMessage = {
      id: Date.now(),
      conversationId: activeConvId ?? 0,
      role: 'user',
      content: prompt,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUser]);

    try {
      const res = await authFetch('/api/mentor/chat', {
        method: 'POST',
        body: JSON.stringify({
          conversationId: activeConvId,
          message: prompt,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI Mentor request failed.');
      }

      setActiveConvId(data.conversationId);
      setMessages((prev) => [
        ...prev,
        data.message ?? {
          id: Date.now() + 1,
          conversationId: data.conversationId,
          role: 'assistant',
          content: data.reply,
          createdAt: new Date().toISOString(),
        },
      ]);
      await loadConversations();
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reach TOOLVERSE AI Mentor.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 min-h-[72vh]">
        {/* Conversation Sidebar */}
        <aside className="lg:col-span-3 flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <img
                src="/src/assets/images/mentor_avatar_1796898105369.jpg"
                alt="TOOLVERSE AI Mentor emblem"
                referrerPolicy="no-referrer"
                className="h-8 w-8 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
              />
              <h1 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                TOOLVERSE AI MENTOR
              </h1>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setActiveConvId(null);
                setMessages([]);
                setError(null);
              }}
              aria-label="New conversation"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-3 flex-1 space-y-1.5 overflow-y-auto max-h-[420px]">
            {!firebaseUser ? (
              <div className="rounded-lg bg-slate-50 dark:bg-[#090B10] p-3 text-xs text-slate-600 dark:text-slate-400">
                Sign in to save and revisit your AI Mentor conversations.
              </div>
            ) : conversations.length === 0 ? (
              <p className="px-2 py-4 text-xs text-slate-500 dark:text-slate-400">
                No saved conversations yet. Ask a question to start.
              </p>
            ) : (
              conversations.map((conv) => (
                <div
                  key={conv.id}
                  className={
                    activeConvId === conv.id
                      ? 'flex items-center justify-between gap-2 rounded-lg bg-sky-500/10 px-3 py-2 text-xs text-sky-700 dark:text-sky-300'
                      : 'flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }
                >
                  <button
                    type="button"
                    onClick={() => openConversation(conv.id)}
                    className="flex flex-1 items-center gap-2 text-left truncate cursor-pointer"
                  >
                    <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{conv.title}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteConversation(conv.id)}
                    aria-label="Delete conversation"
                    className="text-slate-400 hover:text-red-500 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Chat Area */}
        <section className="lg:col-span-9 flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10131C] p-5 sm:p-6">
          {!geminiConfigured && (
            <div className="mb-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
              AI Mentor requires a Gemini API key configured in <strong>Settings &gt; Secrets</strong> (`GEMINI_API_KEY`).
            </div>
          )}

          <div className="flex-1 overflow-y-auto space-y-4 pr-1 max-h-[54vh]">
            {loadingConv ? (
              <div className="space-y-3">
                <div className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
                <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
              </div>
            ) : messages.length === 0 ? (
              <div className="py-6">
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  Ask TOOLVERSE AI Mentor
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
                  Get tailored AI tool recommendations, beginner-friendly technical explanations, custom prompts,
                  and practical project plans.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {STARTER_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#090B10] px-4 py-3 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-sky-500/60 transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={
                    m.role === 'user'
                      ? 'ml-auto max-w-2xl rounded-2xl bg-sky-600 dark:bg-sky-500 px-4 py-3 text-white dark:text-slate-950'
                      : 'mr-auto max-w-3xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090B10] px-4 py-3.5 text-slate-800 dark:text-slate-100'
                  }
                >
                  <p className="mb-1 text-[11px] font-semibold opacity-75">
                    {m.role === 'user' ? 'You' : 'TOOLVERSE AI Mentor'}
                  </p>
                  <FormattedMessage content={m.content} />
                </div>
              ))
            )}
            {sending && (
              <div className="mr-auto max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090B10] px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                Thinking through tools, concepts, and practical steps...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-4"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  firebaseUser
                    ? 'Ask about any AI tool, RAG architecture, prompt craft, or project idea...'
                    : 'Sign in to start chatting with TOOLVERSE AI Mentor...'
                }
                rows={2}
                className="flex-1 min-h-[64px]"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
              />
              <Button type="submit" variant="primary" size="lg" disabled={sending || !input.trim()}>
                <Send className="h-4 w-4" />
                {sending ? 'Sending...' : 'Ask Mentor'}
              </Button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
