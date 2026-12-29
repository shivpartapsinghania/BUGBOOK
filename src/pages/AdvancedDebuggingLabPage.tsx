import React, { useMemo, useState } from 'react';
import { AlertTriangle, Bot, CheckCircle2, Clipboard, Code2, Copy, Loader2, RotateCcw, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { ProgrammingLanguage } from '../types/bugbook';

type Props = { onToast?: (type: 'success' | 'error' | 'info', title: string, description?: string) => void };
type ReviewReply = { review?: string; provider?: string; error?: string; fallbackUsed?: boolean };
const LANGUAGES: ProgrammingLanguage[] = ['Java','Python','JavaScript','C','C++','C#','PHP','Go','Rust'];
const STARTER: Record<ProgrammingLanguage, string> = {
  Java: 'public class Main {\n  public static void main(String[] args) {\n    int[] values = {2, 4, 6, 8};\n    int sum = 0;\n    for (int i = 0; i <= values.length; i++) {\n      sum += values[i];\n    }\n    System.out.println(sum);\n  }\n}',
  Python: 'values = [2, 4, 6, 8]\ntotal = 0\nfor i in range(len(values) + 1):\n    total += values[i]\nprint(total)',
  JavaScript: 'const values = [2, 4, 6, 8];\nlet total = 0;\nfor (let i = 0; i <= values.length; i++) {\n  total += values[i];\n}\nconsole.log(total);',
  C: '#include <stdio.h>\nint main(void) {\n  int values[] = {2, 4, 6, 8};\n  int total = 0;\n  for (int i = 0; i <= 4; i++) total += values[i];\n  printf("%d\\n", total);\n  return 0;\n}',
  'C++': '#include <iostream>\nusing namespace std;\nint main() {\n  int values[] = {2, 4, 6, 8};\n  int total = 0;\n  for (int i = 0; i <= 4; i++) total += values[i];\n  cout << total << endl;\n}',
  'C#': 'using System;\nclass Program {\n  static void Main() {\n    int[] values = {2, 4, 6, 8};\n    int total = 0;\n    for (int i = 0; i <= values.Length; i++) total += values[i];\n    Console.WriteLine(total);\n  }\n}',
  PHP: '<?php\n$values = [2, 4, 6, 8];\n$total = 0;\nfor ($i = 0; $i <= count($values); $i++) {\n  $total += $values[$i];\n}\necho $total;\n',
  Go: 'package main\nimport "fmt"\nfunc main() {\n  values := []int{2, 4, 6, 8}\n  total := 0\n  for i := 0; i <= len(values); i++ { total += values[i] }\n  fmt.Println(total)\n}',
  Rust: 'fn main() {\n    let values = [2, 4, 6, 8];\n    let mut total = 0;\n    for i in 0..=values.len() { total += values[i]; }\n    println!("{}", total);\n}',
};

function localHints(code: string, language: ProgrammingLanguage): string[] {
  const hints: string[] = [];
  const c = code;
  if ((language === 'Java' || language === 'JavaScript' || language === 'C#') && /i\s*<=\s*\w+\.(length|Length)/.test(c)) hints.push('Possible off-by-one error: an array loop usually uses i < array.length, not <=.');
  if (language === 'Python' && /range\s*\(\s*len\([^)]*\)\s*\+\s*1\s*\)/.test(c)) hints.push('Possible out-of-range access: range(len(items) + 1) produces an index equal to len(items).');
  if ((language === 'C' || language === 'C++') && /i\s*<=\s*\d+/.test(c)) hints.push('Check fixed array bounds: C/C++ arrays are indexed from 0 through size - 1.');
  if (language === 'Go' && /i\s*<=\s*len\(/.test(c)) hints.push('Possible slice bounds panic: use i < len(slice), not <=.');
  if (language === 'Rust' && /0\.\.=\s*\w+\.len\(\)/.test(c)) hints.push('Possible index panic: inclusive range 0..=len includes an invalid final index.');
  if (!hints.length) hints.push('No matching built-in pattern was detected. This is not proof that the code is correct; use AI review or a real compiler/test runner.');
  return hints;
}

export const AdvancedDebuggingLabPage: React.FC<Props> = ({ onToast }) => {
  const [language, setLanguage] = useState<ProgrammingLanguage>('Java');
  const [code, setCode] = useState(STARTER.Java);
  const [review, setReview] = useState('');
  const [provider, setProvider] = useState('');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [mode, setMode] = useState<'ai' | 'local'>('ai');
  const hints = useMemo(() => localHints(code, language), [code, language]);

  const analyse = async () => {
    if (!code.trim()) { onToast?.('info', 'Paste your code first'); return; }
    setLoading(true); setReview(''); setNotice(''); setProvider('');
    try {
      const response = await fetch('/api/ai/debug', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ language, code }) });
      const payload = await response.json() as ReviewReply;
      if (!response.ok || !payload.review) throw new Error(payload.error || 'AI review is unavailable.');
      setReview(payload.review); setProvider(payload.provider || 'AI provider');
      if (payload.fallbackUsed) setNotice('Primary AI provider unavailable; backup provider handled this review.');
    } catch (error) {
      setMode('local');
      const reason = error instanceof Error ? error.message : 'AI service unavailable.';
      setNotice(`${reason} Showing limited local pattern checks instead. These checks cannot detect every bug.`);
      setReview('LOCAL PATTERN CHECK\n\n' + hints.map((hint, i) => `${i + 1}. ${hint}`).join('\n') + '\n\nNo corrected code was generated. Configure an AI provider for an explanatory code review, and run code in a trusted compiler/test environment to verify any fix.');
      setProvider('Local heuristic checks');
    } finally { setLoading(false); }
  };
  const loadExample = () => { setCode(STARTER[language]); setReview(''); setNotice(''); setMode('ai'); };
  const copy = async () => { await navigator.clipboard.writeText(review); onToast?.('success', 'Review copied'); };

  return <div className="mx-auto max-w-7xl space-y-6">
    <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#24314F] dark:bg-[#151D30] sm:p-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex items-start gap-4"><div className="rounded-2xl bg-rose-500/10 p-3 text-rose-500"><Code2 className="h-7 w-7" /></div><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-rose-500">Code review workspace</p><h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">Advanced Debugging Lab</h2><p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">Paste a program, ask BUGBOOK to locate likely bugs, explain root causes, and suggest corrected code.</p></div></div>
        <div className="flex flex-wrap gap-2"><span className="rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-700 dark:text-emerald-300">Configured AI provider</span><span className="rounded-full bg-sky-500/10 px-3 py-1.5 text-xs text-sky-700 dark:text-sky-300">Backup may be used</span></div>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-slate-50 p-3 dark:bg-[#0B1020]"><Search className="h-4 w-4 text-rose-500"/><p className="mt-2 text-sm font-semibold dark:text-white">Find likely errors</p><p className="text-xs text-slate-500">Explain location and cause.</p></div><div className="rounded-xl bg-slate-50 p-3 dark:bg-[#0B1020]"><Sparkles className="h-4 w-4 text-violet-500"/><p className="mt-2 text-sm font-semibold dark:text-white">Suggest corrections</p><p className="text-xs text-slate-500">Return a corrected version with reasoning.</p></div><div className="rounded-xl bg-slate-50 p-3 dark:bg-[#0B1020]"><ShieldCheck className="h-4 w-4 text-emerald-500"/><p className="mt-2 text-sm font-semibold dark:text-white">Be transparent</p><p className="text-xs text-slate-500">AI review is not compiler verification.</p></div></div>
    </section>
    <section className="grid gap-5 xl:grid-cols-[1.15fr_.85fr]">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-[#24314F] dark:bg-[#151D30]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4 dark:border-[#24314F]"><div><h3 className="font-semibold dark:text-white">Your code</h3><p className="text-xs text-slate-500">Maximum 20,000 characters · Never paste secrets</p></div><div className="flex gap-2"><select aria-label="Programming language" value={language} onChange={e => { const next = e.target.value as ProgrammingLanguage; setLanguage(next); setCode(STARTER[next]); setReview(''); }} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-[#334155] dark:bg-[#0B1020] dark:text-white">{LANGUAGES.map(lang => <option key={lang}>{lang}</option>)}</select><button type="button" onClick={loadExample} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-[#334155] dark:text-slate-200"><RotateCcw className="h-3.5 w-3.5"/>Example</button></div></div>
        <textarea aria-label="Code to debug" spellCheck={false} maxLength={20000} value={code} onChange={e => setCode(e.target.value)} className="min-h-[420px] w-full resize-y bg-[#0B1020] p-5 font-mono text-[13px] leading-6 text-slate-100 outline-none" placeholder="Paste your code here..." />
        <p className="border-t border-slate-200 bg-amber-500/5 px-4 py-3 text-xs leading-5 text-slate-600 dark:border-[#24314F] dark:text-slate-300">Privacy notice: When you click Review, your code is sent to the BUGBOOK server and then to the configured AI provider. If the primary provider is unavailable, a configured backup provider may also receive your code. Do not submit passwords, API keys, personal data, or confidential source code. Submitted code is reviewed as text and is not executed or compiled.</p>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4 dark:border-[#24314F]"><span className="text-xs text-slate-500">{code.length.toLocaleString()} / 20,000 characters</span><button type="button" disabled={loading || !code.trim()} onClick={() => void analyse()} className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50">{loading ? <><Loader2 className="h-4 w-4 animate-spin"/>Reviewing code…</> : <><Bot className="h-4 w-4"/>Find errors & correct code</>}</button></div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-[#24314F] dark:bg-[#151D30]"><div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-[#24314F]"><div><h3 className="font-semibold dark:text-white">Debugging report</h3><p className="text-xs text-slate-500">{provider || 'Waiting for code review'}</p></div>{review && <button type="button" onClick={() => void copy()} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-[#334155] dark:text-slate-200"><Copy className="h-3.5 w-3.5"/>Copy</button>}</div>
        <div className="min-h-[420px] p-5">{!review && !loading ? <div className="flex min-h-[370px] flex-col items-center justify-center text-center"><div className="rounded-2xl bg-violet-500/10 p-4 text-violet-500"><Clipboard className="h-8 w-8"/></div><h4 className="mt-4 font-semibold dark:text-white">Your report will appear here</h4><p className="mt-1 max-w-xs text-sm text-slate-500">Submit code to receive likely issues, explanations and a suggested corrected version.</p></div> : <><div className="mb-3 flex items-center gap-2 text-xs text-slate-500"><CheckCircle2 className="h-4 w-4 text-emerald-500"/>Review response</div><pre className="whitespace-pre-wrap break-words font-sans text-sm leading-6 text-slate-700 dark:text-slate-200">{review}</pre></>}
          {loading && <div className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin"/>Checking code and preparing suggested fixes…</div>}
          {notice && <div role="status" className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200"><AlertTriangle className="h-4 w-4 shrink-0"/>{notice}</div>}
        </div></div>
    </section>
    <p className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 text-xs leading-5 text-slate-600 dark:text-slate-300"><strong>Important:</strong> This feature performs AI-assisted text review and limited local pattern checks. It does not execute or compile submitted programs. Always verify suggested fixes with the language's compiler, tests, and your own review. Avoid submitting passwords, API keys, private data, or confidential source code.</p>
  </div>;
};
