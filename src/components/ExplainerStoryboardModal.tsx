import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Film,
  Info,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  EXPLAINER_TOTAL_DURATION_SEC,
  formatFullHinglishTranscript,
  HINGLISH_EXPLAINER_SCENES,
} from '../data/explainerStoryboard';
import { BugBookLogo } from './BugBookLogo';

interface ExplainerStoryboardModalProps {
  open: boolean;
  onClose: () => void;
  reducedMotion?: boolean;
}

const ACCENT_MAP: Record<string, { border: string; text: string; bg: string }> = {
  rose: {
    border: 'border-rose-500/40',
    text: 'text-rose-400',
    bg: 'bg-rose-500/10',
  },
  violet: {
    border: 'border-violet-500/40',
    text: 'text-violet-400',
    bg: 'bg-violet-500/10',
  },
  cyan: {
    border: 'border-cyan-500/40',
    text: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
  },
  amber: {
    border: 'border-amber-500/40',
    text: 'text-amber-400',
    bg: 'bg-amber-500/10',
  },
  emerald: {
    border: 'border-emerald-500/40',
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
  },
};

export const ExplainerStoryboardModal: React.FC<ExplainerStoryboardModalProps> = ({
  open,
  onClose,
  reducedMotion = false,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) {
      setIsPlaying(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !isPlaying) return;
    const interval = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        if (next >= EXPLAINER_TOTAL_DURATION_SEC) {
          setIsPlaying(false);
          setActiveIndex(HINGLISH_EXPLAINER_SCENES.length - 1);
          return EXPLAINER_TOTAL_DURATION_SEC;
        }
        const sceneIdx = Math.min(
          HINGLISH_EXPLAINER_SCENES.length - 1,
          Math.floor(next / 10)
        );
        setActiveIndex(sceneIdx);
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [open, isPlaying]);

  if (!open) return null;

  const scene = HINGLISH_EXPLAINER_SCENES[activeIndex] ?? HINGLISH_EXPLAINER_SCENES[0];
  const accent = ACCENT_MAP[scene.accent] ?? ACCENT_MAP.violet;
  const progressPct = Math.min(
    100,
    Math.round((elapsedSec / EXPLAINER_TOTAL_DURATION_SEC) * 100)
  );

  const handleSelectScene = (index: number) => {
    setActiveIndex(index);
    setElapsedSec(index * 10);
  };

  const handleRestart = () => {
    setActiveIndex(0);
    setElapsedSec(0);
    setIsPlaying(!reducedMotion);
  };

  const handleCopyTranscript = async () => {
    try {
      await navigator.clipboard.writeText(formatFullHinglishTranscript());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="explainer-modal-title"
    >
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400 shrink-0">
              <Film className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="explainer-modal-title"
                className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate"
              >
                BugBook Product Explainer · Hinglish Storyboard (50s)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Interactive 5-scene walkthrough with natural Hinglish narration & English subtitles
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close product explainer"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Visual Frame */}
        <div className="p-5 space-y-5">
          <div className="relative rounded-xl border border-slate-800 bg-[#0B1020] text-[#F8FAFC] p-5 sm:p-7 overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(51,65,85,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(51,65,85,0.45) 1px, transparent 1px)',
                backgroundSize: '40px 40px',
              }}
            />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className={`${accent.text} font-semibold tabular-nums`}>
                SCENE 0{scene.sceneNumber} / 05 · {scene.timeRange}
              </span>
              <span className="text-slate-400 tabular-nums">{scene.highlightMetric}</span>
            </div>

            <div className="relative z-10 mt-5 grid grid-cols-1 md:grid-cols-5 gap-5 items-center">
              {/* SVG Visual Storyboard Preview */}
              <div className="md:col-span-2 flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-[#151D30]/90 p-5 min-h-[170px]">
                {scene.sceneNumber === 1 && (
                  <div className="w-full space-y-2 font-mono text-[11px]">
                    <div className="rounded border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-rose-300">
                      ! NullPointerException (3rd time)
                    </div>
                    <div className="rounded border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-amber-300">
                      ! IndexError: list index out of range
                    </div>
                    <div className="rounded border border-slate-700 bg-slate-900/70 px-2.5 py-1.5 text-slate-400">
                      Fixed quickly → forgotten next week
                    </div>
                  </div>
                )}

                {scene.sceneNumber === 2 && (
                  <div className="w-full space-y-2 text-xs">
                    <div className="flex items-center justify-between text-[11px] font-mono text-violet-300">
                      <span>Error Analyzer</span>
                      <span>Runtime · Python</span>
                    </div>
                    <div className="rounded border border-violet-500/40 bg-violet-500/10 p-2.5 text-slate-200 font-mono text-[11px]">
                      Line 3: loop index exceeds array bounds
                    </div>
                    <div className="text-[11px] text-emerald-300">
                      Similar mistake found in your Notebook
                    </div>
                  </div>
                )}

                {scene.sceneNumber === 3 && (
                  <div className="w-full space-y-2 text-xs">
                    <div className="flex items-center justify-between text-[11px] font-mono text-cyan-300">
                      <span>Spaced Revision Queue</span>
                      <span>Due Today</span>
                    </div>
                    <div className="rounded border border-cyan-500/40 bg-cyan-500/10 p-2.5 space-y-1">
                      <p className="font-mono text-[11px] text-white">Borrow after move (Rust)</p>
                      <p className="text-[11px] text-slate-300">#ownership · #memory</p>
                    </div>
                    <div className="grid grid-cols-3 gap-1 text-[10px] font-mono text-center">
                      <span className="rounded bg-amber-500/15 py-1 text-amber-300">Practice</span>
                      <span className="rounded bg-cyan-500/15 py-1 text-cyan-300">Improved</span>
                      <span className="rounded bg-emerald-500/15 py-1 text-emerald-300">Understood</span>
                    </div>
                  </div>
                )}

                {scene.sceneNumber === 4 && (
                  <div className="w-full space-y-2 text-xs">
                    <div className="flex items-center justify-between text-[11px] font-mono text-amber-300">
                      <span>Learning Paths + Arena</span>
                      <span>9 Tracks</span>
                    </div>
                    <div className="rounded border border-amber-500/40 bg-amber-500/10 p-2.5 space-y-1 text-[11px]">
                      <p className="text-white font-medium">Weak Pattern → Targeted Drill</p>
                      <p className="text-slate-300">Pointers · Async · Slices · Null Guards</p>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      18 Interactive Debugging Challenges
                    </div>
                  </div>
                )}

                {scene.sceneNumber === 5 && (
                  <div className="flex flex-col items-center text-center space-y-2">
                    <BugBookLogo variant="icon" surface="dark" className="w-14 h-14" />
                    <p className="font-display font-bold text-sm text-white">BUGBOOK</p>
                    <p className="text-[11px] text-emerald-300">
                      Understand. Remember. Improve.
                    </p>
                  </div>
                )}
              </div>

              {/* Narration + Caption */}
              <div className="md:col-span-3 space-y-3">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                  {scene.title}
                </h3>

                <div className={`rounded-xl border ${accent.border} ${accent.bg} p-3.5 space-y-1.5`}>
                  <p className={`text-[11px] font-mono uppercase tracking-wider ${accent.text}`}>
                    Hinglish Voiceover Script
                  </p>
                  <p className="text-sm text-slate-100 leading-relaxed">
                    "{scene.hinglishVoiceover}"
                  </p>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3.5 py-2.5">
                  <p className="text-[11px] font-mono text-slate-400">ON-SCREEN ENGLISH SUBTITLE</p>
                  <p className="mt-1 text-xs sm:text-sm text-slate-200">{scene.englishCaption}</p>
                </div>
              </div>
            </div>

            {/* Playback Timeline */}
            <div className="relative z-10 mt-6 space-y-2">
              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium transition-colors whitespace-nowrap"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pause Preview</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Play Storyboard</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-medium transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restart</span>
                  </button>
                  <span className="text-xs font-mono text-slate-400 tabular-nums ml-1">
                    {elapsedSec}s / {EXPLAINER_TOTAL_DURATION_SEC}s
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCopyTranscript}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-medium transition-colors whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Script Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Hinglish Script</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Scene Selector Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            {HINGLISH_EXPLAINER_SCENES.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectScene(idx)}
                  className={`text-left rounded-lg border p-2.5 transition-colors ${
                    selected
                      ? 'border-violet-500 bg-violet-500/10 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <p className="text-[11px] font-mono tabular-nums text-violet-600 dark:text-violet-400">
                    {item.timeRange}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold line-clamp-2">{item.title}</p>
                </button>
              );
            })}
          </div>

          {/* Honest Video Slot Disclosure */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5 flex items-start gap-3">
            <Info className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
                <span>Interactive Storyboard & Video Slot Notice</span>
              </p>
              <p>
                This browser workspace does not render or synthesize a downloadable binary MP4 video file locally.
                Instead, it provides the complete interactive 50-second timed storyboard, visual cues, English subtitles,
                and copy-ready Hinglish voiceover script for recording or presenting BugBook.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
