import { FormEvent, useEffect, useRef, useState } from 'react';
import { Loader2, Send, Sparkles, X } from 'lucide-react';
import { PlayerProfile } from '../lib/types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface StudyCoachDrawerProps {
  open: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  summary: {
    gamesPlayed: number;
    accuracy: number;
    weakSkill: string;
    strongSkill: string;
  };
}

const QUICK_PROMPTS = [
  'Give me a mental math shortcut for multiplication.',
  'How can I remember terms better in Memory Match?',
  'Explain recursion simply for Code Breaker.',
];

export default function StudyCoachDrawer({
  open,
  onClose,
  profile,
  summary,
}: StudyCoachDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hi ${profile.nickname}! I’m Coach Nova. Ask me about math shortcuts, logic puzzles, vocabulary, coding concepts, or science—or how to boost your weakest skill.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  if (!open) return null;

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;
    setError(null);
    const nextUser: ChatMessage = { id: `u_${Date.now()}`, role: 'user', text: clean };
    const nextHistory = [...messages, nextUser];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/coach/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          studentSummary: { nickname: profile.nickname, xp: profile.xp, ...summary },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Could not reach Coach Nova.');
      } else {
        setMessages((prev) => [
          ...prev,
          { id: `a_${Date.now()}`, role: 'assistant', text: data.reply },
        ]);
      }
    } catch {
      setError('Network error reaching the AI Study Coach.');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#172038]/35">
      <aside
        aria-label="Coach Nova AI Study Coach"
        className="flex h-full w-full max-w-md flex-col border-l-2 border-[#172038] bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b-2 border-[#172038] bg-purple-50 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#172038] bg-[#6C47FF] text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-extrabold text-[#172038]">Coach Nova</h2>
              <p className="text-[11px] font-medium text-[#52607D]">AI Study Coach</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Study Coach"
            className="arcade-btn flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#172038] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`max-w-[88%] rounded-2xl border-2 border-[#172038] px-4 py-2.5 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'ml-auto bg-[#FACC15] font-semibold text-[#172038]'
                  : 'bg-[#F4F7FF] text-[#172038]'
              }`}
            >
              {m.text}
            </div>
          ))}
          {loading && (
            <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs text-[#52607D]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Coach Nova is thinking…</span>
            </div>
          )}
          {error && (
            <div className="rounded-xl border-2 border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              {error}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t-2 border-[#172038] bg-white p-4">
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => sendMessage(q)}
                className="rounded-lg border border-slate-300 bg-[#F4F7FF] px-2.5 py-1 text-[11px] font-semibold text-[#172038] hover:border-[#172038] cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
          <form onSubmit={onSubmit} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a study question…"
              className="flex-1 rounded-xl border-2 border-[#172038] bg-[#F4F7FF] px-3.5 py-2.5 text-sm font-medium text-[#172038]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="arcade-btn inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#6C47FF] text-white cursor-pointer shrink-0"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
