import React, { useMemo, useState } from 'react';
import { Bot, BookOpen, Check, Loader2, MessageCircle, RotateCcw, Send, Sparkles, WifiOff } from 'lucide-react';

type Message = { role: 'user' | 'assistant'; content: string };
type ApiReply = { answer?: string; provider?: string; fallbackUsed?: boolean; error?: string };

const STARTERS = [
  'Explain arrays in Java with a simple example.',
  'Help me understand why my loop is not working.',
  'Teach me recursion step by step.',
  'How should I debug a NullPointerException?',
];

export const AIMentorPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [provider, setProvider] = useState('');
  const [notice, setNotice] = useState('');
  const canSend = draft.trim().length > 0 && !loading;
  const conversation = useMemo(() => messages.slice(-10), [messages]);

  const sendMessage = async (text: string) => {
    const content = text.trim();
    if (!content || loading) return;
    const next: Message[] = [...messages, { role: 'user', content }];
    setMessages(next);
    setDraft('');
    setLoading(true);
    setNotice('');
    try {
      const response = await fetch('/api/ai/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next.slice(-10) }),
      });
      const payload = await response.json() as ApiReply;
      if (!response.ok || !payload.answer) throw new Error(payload.error || 'The AI service did not return an answer.');
      setMessages((current) => [...current, { role: 'assistant', content: payload.answer! }]);
      setProvider(payload.provider || 'AI provider');
      if (payload.fallbackUsed) setNotice('Groq was unavailable, so OpenRouter handled this response.');
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Unable to reach the AI service.';
      setNotice(reason);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setMessages([]); setProvider(''); setNotice(''); };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="rounded-2xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="rounded-2xl bg-violet-500/10 p-3 text-violet-600 dark:text-violet-300"><Bot className="h-7 w-7" /></div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-300">Optional AI assistance</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">BUGBOOK AI Mentor</h2>
              <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">Ask programming questions, understand concepts, and get help reasoning through bugs.</p>
            </div>
          </div>
          <button type="button" onClick={reset} disabled={messages.length === 0 || loading} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-[#334155] px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800"><RotateCcw className="h-4 w-4" />New chat</button>
        </div>
        <div className="mt-5 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-emerald-500/10 px-3 py-1.5 text-emerald-700 dark:text-emerald-300">Groq primary</span>
          <span className="rounded-full bg-sky-500/10 px-3 py-1.5 text-sky-700 dark:text-sky-300">OpenRouter fallback</span>
          <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">Server-side keys</span>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30]">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#24314F] px-5 py-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100"><MessageCircle className="h-4 w-4 text-violet-500" />Learning conversation</div>
          <span className="text-xs text-slate-500">{provider ? `Last response: ${provider}` : 'Ready when you are'}</span>
        </div>
        <div className="min-h-[280px] max-h-[560px] space-y-4 overflow-y-auto p-5" aria-live="polite">
          {messages.length === 0 ? (
            <div className="mx-auto max-w-xl py-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-500"><Sparkles className="h-7 w-7" /></div>
              <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">What are you learning today?</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Choose a starter or type your own programming question.</p>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">{STARTERS.map((starter) => <button key={starter} type="button" onClick={() => void sendMessage(starter)} className="rounded-xl border border-slate-200 dark:border-[#334155] p-3 text-left text-sm text-slate-700 transition hover:border-violet-400 hover:bg-violet-500/5 dark:text-slate-200">{starter}</button>)}</div>
            </div>
          ) : conversation.map((message, index) => (
            <div key={`${index}-${message.role}`} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === 'user' ? 'bg-violet-600 text-white' : 'border border-slate-200 bg-slate-50 text-slate-800 dark:border-[#334155] dark:bg-[#0B1020] dark:text-slate-100'}`}>
                <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide opacity-70">{message.role === 'user' ? <><Check className="h-3 w-3" />You</> : <><Bot className="h-3 w-3" />BUGBOOK Mentor</>}</div>
                {message.content}
              </div>
            </div>
          ))}
          {loading && <div className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Mentor is preparing an explanation…</div>}
        </div>
        {notice && <div role="status" className="mx-5 mb-4 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200"><WifiOff className="mt-0.5 h-4 w-4 shrink-0" /><span>{notice}</span></div>}
        <form onSubmit={(event) => { event.preventDefault(); void sendMessage(draft); }} className="border-t border-slate-200 p-4 dark:border-[#24314F]">
          <label htmlFor="mentor-message" className="sr-only">Ask BUGBOOK AI Mentor</label>
          <div className="flex items-end gap-2">
            <textarea id="mentor-message" value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void sendMessage(draft); } }} rows={2} maxLength={6000} placeholder="Ask a programming question… (Enter to send, Shift+Enter for new line)" className="min-h-[52px] flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 dark:border-[#334155] dark:bg-[#0B1020] dark:text-white" />
            <button type="submit" disabled={!canSend} className="inline-flex h-12 items-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"><Send className="h-4 w-4" /><span className="hidden sm:inline">Send</span></button>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500"><BookOpen className="h-3 w-3" />AI can make mistakes. Verify important code with your compiler or instructor. User messages are sent to the configured AI provider.</p>
        </form>
      </section>
    </div>
  );
};
