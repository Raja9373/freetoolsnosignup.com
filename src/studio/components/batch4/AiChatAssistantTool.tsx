import React, { useEffect, useRef, useState } from 'react';
import { Bot, Check, Copy, RefreshCw, Send, Trash2, User } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const STORAGE_KEY = 'ftns_ai_chat_assistant_history_v1';

const EXAMPLE_PROMPTS = [
  'Write email',
  'Explain EMI',
  'Give business idea',
] as const;

const PROMPT_EXPANSIONS: Record<string, string> = {
  'Write email': 'Write a polite, concise professional follow-up email after a job interview.',
  'Explain EMI': 'Explain how EMI (Equated Monthly Installment) works with a simple formula and example.',
  'Give business idea': 'Give me a practical low-budget online or local business idea I can start this month.',
};

async function callPollinationsChat(history: ChatMessage[]): Promise<string> {
  const recent = history.slice(-8).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  // Prefer POST endpoint for full multi-turn context; fallback to GET URL endpoint.
  try {
    const postRes = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content:
              'You are a helpful, accurate, concise AI assistant. Give clear answers in plain, readable formatting.',
          },
          ...recent,
        ],
        model: 'openai',
        seed: Math.floor(Math.random() * 100000),
      }),
    });
    if (postRes.ok) {
      const text = (await postRes.text()).trim();
      if (text) return text;
    }
  } catch {
    // Fallback to GET below
  }

  const lastUser = [...recent].reverse().find((m) => m.role === 'user')?.content || '';
  const url = `https://text.pollinations.ai/${encodeURIComponent(lastUser)}`;
  const getRes = await fetch(url);
  if (!getRes.ok) {
    throw new Error(`HTTP ${getRes.status}`);
  }
  const text = (await getRes.text()).trim();
  if (!text) {
    throw new Error('Empty response');
  }
  return text;
}

export const AiChatAssistantTool: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read issues
    }
    return [];
  });

  const [input, setInput] = useState('');
  const [isAnswering, setIsAnswering] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [lastFailedHistory, setLastFailedHistory] = useState<ChatMessage[] | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const listEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // Ignore quota issues
    }
  }, [messages]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length, isAnswering]);

  const sendMessage = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isAnswering) return;

    const expanded = PROMPT_EXPANSIONS[trimmed] || trimmed;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: expanded,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setApiError(null);
    setLastFailedHistory(null);
    setIsAnswering(true);

    try {
      const reply = await callPollinationsChat(nextHistory);
      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: reply,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setApiError('Unable to reach the free AI service right now. Try again.');
      setLastFailedHistory(nextHistory);
    } finally {
      setIsAnswering(false);
    }
  };

  const handleRetryFailed = async () => {
    if (!lastFailedHistory || isAnswering) return;
    setApiError(null);
    setIsAnswering(true);
    try {
      const reply = await callPollinationsChat(lastFailedHistory);
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', content: reply },
      ]);
      setLastFailedHistory(null);
    } catch {
      setApiError('Still unable to connect. Try again.');
    } finally {
      setIsAnswering(false);
    }
  };

  const handleRegenerate = async (assistantIndex: number) => {
    if (isAnswering) return;
    const historyUpToQuestion = messages.slice(0, assistantIndex);
    const hasUserBefore = historyUpToQuestion.some((m) => m.role === 'user');
    if (!hasUserBefore) return;

    setApiError(null);
    setIsAnswering(true);
    try {
      const reply = await callPollinationsChat(historyUpToQuestion);
      setMessages((prev) =>
        prev.map((m, idx) =>
          idx === assistantIndex ? { ...m, content: reply } : m
        )
      );
    } catch {
      setApiError('Regeneration failed. Try again.');
    } finally {
      setIsAnswering(false);
    }
  };

  const handleClear = () => {
    setMessages([]);
    setApiError(null);
    setLastFailedHistory(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1400);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-5">
      {/* Top Toolbar: Example Prompts + Clear Chat */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0A1633]/60">
            Try:
          </span>
          {EXAMPLE_PROMPTS.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={isAnswering}
              onClick={() => sendMessage(chip)}
              className="px-3 py-1.5 rounded-lg bg-[#FAF8F3] hover:bg-[#0A1633] hover:text-white border border-[#0A1633]/15 text-xs font-semibold text-[#0A1633] transition-colors cursor-pointer disabled:opacity-50"
            >
              {chip}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleClear}
          disabled={messages.length === 0 && !apiError}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0A1633]/20 text-xs font-semibold text-[#0A1633]/80 hover:text-red-700 hover:border-red-300 transition-colors cursor-pointer disabled:opacity-40"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Chat</span>
        </button>
      </div>

      {/* Chat Conversation Area */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3]/70 p-4 min-h-[300px] max-h-[460px] overflow-y-auto space-y-4">
        {messages.length === 0 ? (
          <div className="h-60 flex flex-col items-center justify-center text-center px-4 space-y-2">
            <div className="w-11 h-11 rounded-xl bg-[#0A1633] text-[#E5C158] flex items-center justify-center">
              <Bot className="w-6 h-6" />
            </div>
            <p className="font-display font-bold text-base text-[#0A1633]">
              Ask any question — 100% Free & Saved Locally in Your Browser
            </p>
            <p className="text-xs text-[#0A1633]/65 max-w-md">
              Draft emails, summarize topics, learn concepts, brainstorm ideas, or ask follow-up questions with zero signup.
            </p>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-lg bg-[#7C3AED] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#0A1633] text-white'
                    : 'bg-white border border-[#0A1633]/12 text-[#0A1633] shadow-xs'
                }`}
              >
                <div className="whitespace-pre-wrap break-words">{msg.content}</div>

                {msg.role === 'assistant' && (
                  <div className="mt-2.5 pt-2 border-t border-[#0A1633]/10 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.content)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FAF8F3] hover:bg-[#0A1633] hover:text-white border border-[#0A1633]/15 text-[11px] font-semibold text-[#0A1633] transition-colors cursor-pointer"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedId === msg.id ? 'Copied' : 'Copy answer'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isAnswering}
                      onClick={() => handleRegenerate(idx)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FAF8F3] hover:bg-[#0A1633] hover:text-white border border-[#0A1633]/15 text-[11px] font-semibold text-[#0A1633] transition-colors cursor-pointer disabled:opacity-40"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Regenerate</span>
                    </button>
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-[#C9A227]/20 text-[#9A7812] flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))
        )}

        {isAnswering && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#7C3AED] text-white flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="rounded-2xl bg-white border border-[#0A1633]/12 px-4 py-3 text-sm text-[#0A1633]/75 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 font-bold tracking-widest text-[#7C3AED]">
                <span>•</span>
                <span>•</span>
                <span>•</span>
              </span>
              <span className="text-xs font-semibold">AI is writing response...</span>
            </div>
          </div>
        )}

        {apiError && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-red-800">{apiError}</span>
            {lastFailedHistory && (
              <button
                type="button"
                onClick={handleRetryFailed}
                className="px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-semibold cursor-pointer"
              >
                Try again
              </button>
            )}
          </div>
        )}

        <div ref={listEndRef} />
      </div>

      {/* Chat Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex flex-col sm:flex-row gap-2.5"
      >
        <textarea
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              sendMessage(input);
            }
          }}
          placeholder="Type your question here (press Enter to send, Shift+Enter for new line)..."
          className="flex-1 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 bg-white text-sm text-[#0A1633] focus:outline-none focus:border-[#7C3AED] resize-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || isAnswering}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white font-semibold text-sm cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4 text-[#E5C158]" />
          <span>Send</span>
        </button>
      </form>
    </div>
  );
};
