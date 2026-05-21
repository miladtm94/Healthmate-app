'use client';

import { useState, useRef, useEffect } from 'react';
import { MedicalDisclaimer } from '@/components/MedicalDisclaimer';
import { useHealthmateStore } from '@/lib/localData';

interface CoachTurn {
  role: 'user' | 'assistant';
  content: string;
  gated?: boolean;
}

const SUGGESTIONS = [
  'What should I have for breakfast?',
  'A simple swap for hot chips?',
  'Easy lunch for the office',
  'How do I make my dinner more Mediterranean?',
];

export default function CoachPage() {
  const { state } = useHealthmateStore();
  const [history, setHistory] = useState<CoachTurn[]>([
    {
      role: 'assistant',
      content:
        "Hi — I'm your Healthmate coach. I can help with Mediterranean-style meal ideas, simple swaps, grocery shopping, and habit building. I can't interpret your tests or replace your doctor or dietitian. What would you like help with today?",
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' });
  }, [history]);

  async function send(text?: string) {
    const message = (text ?? input).trim();
    if (!message || sending) return;
    setSending(true);
    setInput('');

    const nextHistory: CoachTurn[] = [...history, { role: 'user', content: message }];
    setHistory(nextHistory);

    try {
      const res = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          history: nextHistory.slice(0, -1).map(({ role, content }) => ({ role, content })),
          profile: state.profile,
        }),
      });
      const data = await res.json();
      setHistory((h) => [
        ...h,
        {
          role: 'assistant',
          content: data.reply || "Sorry, I couldn't respond just now. Please try again.",
          gated: !!data.gated,
        },
      ]);
    } catch {
      setHistory((h) => [
        ...h,
        {
          role: 'assistant',
          content:
            "I couldn't connect just now. If you wanted general guidance, healthdirect (1800 022 222) is also a great resource.",
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col h-[calc(100dvh-4.5rem)] safe-top">
      <header className="px-5 pt-6 pb-2">
        <p className="text-sm text-olive-700">Coach</p>
        <h1 className="h-display text-2xl">Ask anything about meals & habits</h1>
      </header>

      <div ref={scroller} className="flex-1 overflow-y-auto px-5 py-3 space-y-3">
        {history.map((turn, i) => (
          <Bubble key={i} turn={turn} />
        ))}
        {sending && <Bubble turn={{ role: 'assistant', content: '…' }} />}
      </div>

      {history.length <= 1 && (
        <div className="px-5 pb-2 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="text-xs px-3 py-1.5 rounded-full bg-olive-50 border border-olive-200 text-olive-800"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="px-5 pb-2">
        <MedicalDisclaimer />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="px-5 pb-4 flex gap-2 safe-bottom"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a question…"
          className="flex-1 p-3 rounded-xl2 border border-olive-200 bg-white"
          disabled={sending}
        />
        <button type="submit" className="btn-primary !py-3 !px-4" disabled={sending || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}

function Bubble({ turn }: { turn: CoachTurn }) {
  const isUser = turn.role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] p-3 rounded-xl2 whitespace-pre-wrap text-sm ${
          isUser
            ? 'bg-olive-600 text-white rounded-br-md'
            : turn.gated
            ? 'bg-terracotta-soft text-ink rounded-bl-md'
            : 'bg-white border border-olive-100 rounded-bl-md'
        }`}
      >
        {turn.content}
      </div>
    </div>
  );
}
