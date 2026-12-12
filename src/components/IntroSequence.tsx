import React, { useEffect, useState } from 'react';
import { ArrowRight, BookMarked, CheckCircle2, Layers, X } from 'lucide-react';
import type { ReducedMotionPreference } from '../types/bugbook';
import { resolveReducedMotion } from '../utils/introSession';

interface IntroSequenceProps {
  open: boolean;
  onComplete: () => void;
  onSkip: () => void;
  reducedMotionPreference?: ReducedMotionPreference;
}

type IntroScene = 1 | 2 | 3 | 4;

const SCATTERED_ERRORS = [
  { label: 'NullPointerException', code: 'user.getName()', x: '8%', y: '18%', rot: '-4deg', repeat: 'Repeated 3x' },
  { label: 'IndexError: out of range', code: 'items[i + 1]', x: '62%', y: '16%', rot: '3deg', repeat: 'Repeated 4x' },
  { label: 'SyntaxError: expected ;', code: 'int total = 42', x: '12%', y: '66%', rot: '2.5deg', repeat: 'Repeated 2x' },
  { label: 'TypeError: undefined', code: 'data.map(fn)', x: '58%', y: '68%', rot: '-3deg', repeat: 'Repeated 3x' },
];

const PARTICLES = [
  { left: '14%', top: '28%', color: '#F43F5E', delay: '0s', size: '6px' },
  { left: '26%', top: '72%', color: '#F59E0B', delay: '0.35s', size: '5px' },
  { left: '44%', top: '20%', color: '#F43F5E', delay: '0.6s', size: '4px' },
  { left: '72%', top: '34%', color: '#F59E0B', delay: '0.2s', size: '6px' },
  { left: '84%', top: '62%', color: '#F43F5E', delay: '0.5s', size: '5px' },
  { left: '38%', top: '80%', color: '#F59E0B', delay: '0.8s', size: '4px' },
];

export const IntroSequence: React.FC<IntroSequenceProps> = ({
  open,
  onComplete,
  onSkip,
  reducedMotionPreference = 'auto',
}) => {
  const [scene, setScene] = useState<IntroScene>(1);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    resolveReducedMotion(reducedMotionPreference)
  );

  useEffect(() => {
    setReducedMotion(resolveReducedMotion(reducedMotionPreference));
  }, [open, reducedMotionPreference]);

  useEffect(() => {
    if (!open) {
      setScene(1);
      return;
    }

    if (reducedMotion) {
      // Static calm presentation in reduced-motion mode, auto-completing gently
      setScene(3);
      const timer = window.setTimeout(() => {
        onComplete();
      }, 3200);
      return () => window.clearTimeout(timer);
    }

    setScene(1);
    const t2 = window.setTimeout(() => setScene(2), 2000);
    const t3 = window.setTimeout(() => setScene(3), 4000);
    const t4 = window.setTimeout(() => setScene(4), 6000);
    const tDone = window.setTimeout(() => onComplete(), 7000);

    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(tDone);
    };
  }, [open, reducedMotion, onComplete]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onSkip();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onSkip]);

  if (!open) return null;

  const isEnteringApp = scene === 4;

  return (
    <div
      role="region"
      aria-label="BugBook introduction"
      data-testid="bugbook-intro-overlay"
      data-scene={scene}
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
      className={`fixed inset-0 z-50 flex flex-col justify-between bg-[#0B1020] text-[#F8FAFC] overflow-hidden transition-all duration-700 ease-out ${
        isEnteringApp ? 'opacity-0 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Subtle geometric backdrop grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(36,49,79,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(36,49,79,0.5) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* Ambient radial lighting tuned per scene */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none transition-opacity duration-700"
        style={{
          background:
            scene === 1
              ? 'radial-gradient(circle at 50% 48%, rgba(244,63,94,0.14), rgba(245,158,11,0.06) 38%, transparent 70%)'
              : 'radial-gradient(circle at 50% 48%, rgba(139,92,246,0.20), rgba(6,182,212,0.12) 42%, transparent 72%)',
        }}
      />

      {/* Top Bar: Scene Progress Indicator + Skip Intro */}
      <div className="relative z-20 flex items-center justify-between px-5 sm:px-8 pt-5 sm:pt-7">
        <div className="flex items-center gap-2" aria-hidden="true">
          {[1, 2, 3, 4].map((step) => (
            <span
              key={step}
              className={`h-1 rounded-full transition-all duration-300 ${
                scene === step
                  ? 'w-8 bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4]'
                  : scene > step
                    ? 'w-4 bg-[#8B5CF6]/70'
                    : 'w-4 bg-[#24314F]'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={onSkip}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#24314F] bg-[#151D30]/90 text-slate-200 hover:text-white hover:border-[#8B5CF6]/60 hover:bg-[#1C2742] transition-colors whitespace-nowrap"
        >
          <span>Skip Intro</span>
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Stage */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-8">
        {/* SCENE 1 (0–2s): The Problem */}
        {scene === 1 && !reducedMotion && (
          <div className="relative w-full max-w-4xl h-[360px] sm:h-[420px] flex items-center justify-center">
            {/* Subtle red & amber particles */}
            {PARTICLES.map((p, idx) => (
              <span
                key={idx}
                aria-hidden="true"
                className="bb-intro-ember absolute rounded-full pointer-events-none"
                style={{
                  left: p.left,
                  top: p.top,
                  width: p.size,
                  height: p.size,
                  backgroundColor: p.color,
                  animationDelay: p.delay,
                }}
              />
            ))}

            {/* Scattered code fragments & repeated error echoes */}
            {SCATTERED_ERRORS.map((frag) => (
              <div
                key={frag.label}
                aria-hidden="true"
                className="hidden sm:block absolute rounded-xl border border-[#F43F5E]/40 bg-[#151D30]/90 px-3.5 py-2.5 shadow-lg"
                style={{
                  left: frag.x,
                  top: frag.y,
                  transform: `rotate(${frag.rot})`,
                }}
              >
                <div className="flex items-center justify-between gap-4 text-[11px] font-mono">
                  <span className="text-[#F43F5E] font-semibold">! {frag.label}</span>
                  <span className="text-[#F59E0B]">{frag.repeat}</span>
                </div>
                <p className="mt-1 font-mono text-xs text-slate-300">{frag.code}</p>
              </div>
            ))}

            {/* Central Scene 1 Headline */}
            <div className="bb-intro-fade-up relative z-10 text-center max-w-xl px-5 py-6 rounded-2xl border border-[#F43F5E]/30 bg-[#0B1020]/85 backdrop-blur-xs">
              <p className="text-xs font-mono tracking-wider text-[#F59E0B]">
                01 · THE RECURRING BUG CYCLE
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold text-[#F8FAFC] text-balance">
                Every developer makes mistakes.
              </h2>
              <p className="mt-2 text-sm text-[#94A3B8]">
                Fixing an error once rarely stops it from coming back tomorrow.
              </p>
            </div>
          </div>
        )}

        {/* SCENE 2 (2–4s): The Solution */}
        {scene === 2 && !reducedMotion && (
          <div className="bb-intro-fade-up w-full max-w-4xl space-y-6">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-mono tracking-wider text-[#06B6D4]">
                02 · STRUCTURED LEARNING WORKFLOW
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold text-[#F8FAFC] text-balance">
                But every mistake can make you better.
              </h2>
            </div>

            {/* Organized workflow cards emerging from scattered errors */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl border border-[#8B5CF6]/50 bg-[#151D30]/95 p-4 space-y-2 shadow-lg">
                <div className="flex items-center gap-2 text-xs font-medium text-[#A78BFA]">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                  <span>Error Explained</span>
                </div>
                <p className="font-mono text-xs text-slate-200">
                  NullPointerException → Guard null references before calling methods.
                </p>
              </div>

              <div className="rounded-xl border border-[#06B6D4]/50 bg-[#151D30]/95 p-4 space-y-2 shadow-lg">
                <div className="flex items-center gap-2 text-xs font-medium text-[#22D3EE]">
                  <BookMarked className="w-4 h-4 text-[#06B6D4]" />
                  <span>Saved to Journal</span>
                </div>
                <p className="text-xs text-slate-300">
                  Your fix, explanation, and debugging note stay organized in one place.
                </p>
              </div>

              <div className="rounded-xl border border-[#F59E0B]/45 bg-[#151D30]/95 p-4 space-y-2 shadow-lg">
                <div className="flex items-center gap-2 text-xs font-medium text-[#F59E0B]">
                  <Layers className="w-4 h-4 text-[#F59E0B]" />
                  <span>Pattern Detected</span>
                </div>
                <p className="text-xs text-slate-300">
                  Recurring weak topics connect directly to targeted practice drills.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* SCENE 3 & 4 (4–7s, and static reduced-motion frame): Brand Reveal */}
        {(scene === 3 || scene === 4 || reducedMotion) && (
          <div className="bb-intro-fade-up flex flex-col items-center text-center max-w-xl">
            <div className="relative p-3 rounded-3xl">
              {/* Subtle outer brand outline */}
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-3xl border border-[#8B5CF6]/40 shadow-[0_0_50px_rgba(139,92,246,0.22)]"
              />
              <svg
                viewBox="0 0 88 88"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="relative w-20 h-20 sm:w-24 sm:h-24"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="intro-logo-grad" x1="8" y1="8" x2="80" y2="80" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#06B6D4" />
                  </linearGradient>
                </defs>
                <rect
                  x="6"
                  y="6"
                  width="76"
                  height="76"
                  rx="22"
                  fill="#0B1020"
                  stroke="url(#intro-logo-grad)"
                  strokeWidth="2.5"
                />
                {/* Book pages */}
                <path
                  d="M22 28C22 26.34 23.34 25 25 25H44V63C38 60.5 31 60.5 25 61.5C23.34 61.8 22 60.4 22 58.7V28Z"
                  fill="#151D30"
                  stroke="#2E3C5E"
                  strokeWidth="1.6"
                />
                <path
                  d="M66 28C66 26.34 64.66 25 63 25H44V63C50 60.5 57 60.5 63 61.5C64.66 61.8 66 60.4 66 58.7V28Z"
                  fill="#151D30"
                  stroke="#2E3C5E"
                  strokeWidth="1.6"
                />
                {/* Animated brackets */}
                <path
                  d="M29 31L18 44L29 57"
                  stroke="#06B6D4"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="bb-intro-draw"
                />
                <path
                  d="M59 31L70 44L59 57"
                  stroke="#8B5CF6"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="bb-intro-draw"
                />
                {/* Bug carapace */}
                <path
                  d="M44 24L55 33.5V52.5L44 62L33 52.5V33.5L44 24Z"
                  fill="#0B1020"
                  stroke="#F8FAFC"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  className="bb-intro-draw"
                />
                <path
                  d="M44 24V62"
                  stroke="url(#intro-logo-grad)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M39 27.5L35 20M49 27.5L53 20"
                  stroke="#F59E0B"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <h1 className="mt-5 font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F8FAFC]">
              BUGBOOK
            </h1>
            <p className="mt-2 font-display text-lg sm:text-xl font-medium bg-gradient-to-r from-[#A78BFA] to-[#22D3EE] bg-clip-text text-transparent">
              Understand. Remember. Improve.
            </p>
            <p className="mt-2 text-sm text-[#94A3B8]">
              A Personal Programming Growth System
            </p>

            {reducedMotion && (
              <button
                type="button"
                onClick={onComplete}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
              >
                <span>Enter Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Bottom Caption Bar */}
      <div className="relative z-20 px-5 sm:px-8 pb-6 flex items-center justify-between text-xs text-[#94A3B8]">
        <span>Personal Programming Growth System</span>
        <span className="font-mono tabular-nums">
          {reducedMotion ? 'Reduced motion enabled' : `Scene ${scene} of 4`}
        </span>
      </div>
    </div>
  );
};
