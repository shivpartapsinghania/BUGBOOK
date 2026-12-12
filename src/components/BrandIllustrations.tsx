import React from 'react';

interface IllustrationProps {
  className?: string;
}

/**
 * Dashboard Welcome Illustration:
 * Shows a broken error node transforming through BugBook code brackets into
 * organized learning journal entries and upward skill progression.
 */
export const WelcomeHeroIllustration: React.FC<IllustrationProps> = ({
  className = 'w-full h-auto',
}) => (
  <svg
    viewBox="0 0 360 190"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="4"
      y="4"
      width="352"
      height="182"
      rx="16"
      className="fill-slate-100/80 stroke-slate-200 dark:fill-[#0B1020] dark:stroke-[#24314F]"
      strokeWidth="1.5"
    />
    {/* Subtle grid lines */}
    <path
      d="M4 52H356M4 98H356M4 144H356M92 4V186M180 4V186M268 4V186"
      className="stroke-slate-200/70 dark:stroke-[#1E2942]"
      strokeWidth="1"
    />

    {/* Left: Error input card */}
    <rect
      x="20"
      y="34"
      width="96"
      height="122"
      rx="10"
      className="fill-white stroke-slate-200 dark:fill-[#151D30] dark:stroke-[#2A395B]"
      strokeWidth="1.25"
    />
    <rect x="30" y="48" width="44" height="6" rx="3" fill="#F43F5E" fillOpacity="0.85" />
    <rect x="30" y="64" width="76" height="5" rx="2.5" className="fill-slate-300 dark:fill-[#334155]" />
    <rect x="30" y="76" width="60" height="5" rx="2.5" fill="#F59E0B" fillOpacity="0.8" />
    <rect x="30" y="88" width="70" height="5" rx="2.5" className="fill-slate-300 dark:fill-[#334155]" />
    <rect x="30" y="106" width="76" height="36" rx="6" fill="#F43F5E" fillOpacity="0.1" stroke="#F43F5E" strokeOpacity="0.35" />
    <path d="M44 124L52 124M48 120L48 128" stroke="#F43F5E" strokeWidth="1.6" strokeLinecap="round" transform="rotate(45 48 124)" />
    <rect x="60" y="121" width="36" height="5" rx="2.5" fill="#F43F5E" fillOpacity="0.7" />

    {/* Connecting flow arrows */}
    <path d="M122 95H144" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 3" />
    <path d="M216 95H238" stroke="#06B6D4" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 3" />

    {/* Center: Diagnostic Brackets Engine */}
    <rect
      x="146"
      y="50"
      width="68"
      height="90"
      rx="14"
      className="fill-white stroke-[#8B5CF6] dark:fill-[#151D30]"
      strokeWidth="1.75"
    />
    <path d="M167 80L158 95L167 110" stroke="#06B6D4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M193 80L202 95L193 110" stroke="#8B5CF6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M180 76L187 83V103L180 110L173 103V83L180 76Z" className="fill-[#8B5CF6]/15 stroke-[#8B5CF6]" strokeWidth="1.6" />
    <circle cx="180" cy="93" r="2.2" fill="#06B6D4" />

    {/* Right: Structured Understanding & Growth */}
    <rect
      x="244"
      y="34"
      width="96"
      height="122"
      rx="10"
      className="fill-white stroke-slate-200 dark:fill-[#151D30] dark:stroke-[#2A395B]"
      strokeWidth="1.25"
    />
    <rect x="254" y="48" width="52" height="6" rx="3" fill="#10B981" fillOpacity="0.9" />
    <rect x="254" y="64" width="76" height="5" rx="2.5" fill="#06B6D4" fillOpacity="0.65" />
    <rect x="254" y="76" width="64" height="5" rx="2.5" className="fill-slate-300 dark:fill-[#334155]" />
    {/* Mini ascending bars */}
    <rect x="256" y="124" width="12" height="18" rx="3" fill="#8B5CF6" fillOpacity="0.45" />
    <rect x="274" y="114" width="12" height="28" rx="3" fill="#8B5CF6" fillOpacity="0.7" />
    <rect x="292" y="104" width="12" height="38" rx="3" fill="#06B6D4" fillOpacity="0.8" />
    <rect x="310" y="92" width="12" height="50" rx="3" fill="#10B981" />
  </svg>
);

export const AnalyzerIllustration: React.FC<IllustrationProps> = ({
  className = 'w-14 h-14',
}) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <rect x="6" y="10" width="52" height="44" rx="10" className="fill-slate-100 stroke-slate-300 dark:fill-[#0B1020] dark:stroke-[#24314F]" strokeWidth="1.5" />
    <path d="M16 24H36" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M16 32H44" stroke="#F43F5E" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M16 40H30" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="44" cy="40" r="10" className="fill-white stroke-[#8B5CF6] dark:fill-[#151D30]" strokeWidth="2" />
    <path d="M51 47L57 53" stroke="#06B6D4" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M41 40L43.5 42.5L47.5 37.5" stroke="#10B981" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const JournalIllustration: React.FC<IllustrationProps> = ({
  className = 'w-16 h-16',
}) => (
  <svg viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <rect x="12" y="10" width="48" height="52" rx="10" className="fill-slate-100 stroke-slate-300 dark:fill-[#0B1020] dark:stroke-[#24314F]" strokeWidth="1.5" />
    <path d="M22 10V62" stroke="#8B5CF6" strokeWidth="2" />
    <rect x="28" y="21" width="22" height="4" rx="2" fill="#06B6D4" />
    <rect x="28" y="31" width="24" height="3.5" rx="1.75" className="fill-slate-300 dark:fill-[#334155]" />
    <rect x="28" y="39" width="18" height="3.5" rx="1.75" className="fill-slate-300 dark:fill-[#334155]" />
    <circle cx="49" cy="49" r="9" className="fill-white stroke-[#10B981] dark:fill-[#151D30]" strokeWidth="1.75" />
    <path d="M45.5 49L48 51.5L53 46.5" stroke="#10B981" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PatternsIllustration: React.FC<IllustrationProps> = ({
  className = 'w-16 h-16',
}) => (
  <svg viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <rect x="8" y="8" width="56" height="56" rx="14" className="fill-slate-100 stroke-slate-300 dark:fill-[#0B1020] dark:stroke-[#24314F]" strokeWidth="1.5" />
    <path d="M22 44L35 26L50 38L52 20" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="22" cy="44" r="4.5" fill="#F43F5E" />
    <circle cx="35" cy="26" r="5" fill="#F59E0B" />
    <circle cx="50" cy="38" r="4.5" fill="#06B6D4" />
    <circle cx="52" cy="20" r="4" fill="#10B981" />
  </svg>
);

export const PracticeIllustration: React.FC<IllustrationProps> = ({
  className = 'w-16 h-16',
}) => (
  <svg viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <circle cx="36" cy="36" r="24" className="fill-slate-100 stroke-slate-300 dark:fill-[#0B1020] dark:stroke-[#24314F]" strokeWidth="1.5" />
    <circle cx="36" cy="36" r="16" stroke="#06B6D4" strokeOpacity="0.55" strokeWidth="1.75" strokeDasharray="4 3" />
    <path d="M27 30L21 36L27 42" stroke="#06B6D4" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M45 30L51 36L45 42" stroke="#8B5CF6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="36" cy="36" r="3.5" fill="#F59E0B" />
  </svg>
);

export const ArenaIllustration: React.FC<IllustrationProps> = ({
  className = 'w-14 h-14',
}) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <rect x="8" y="10" width="48" height="44" rx="10" className="fill-slate-100 stroke-slate-300 dark:fill-[#0B1020] dark:stroke-[#24314F]" strokeWidth="1.5" />
    <path d="M18 26L25 32L18 38" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M29 38H44" stroke="#06B6D4" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="46" cy="21" r="3" fill="#F59E0B" />
  </svg>
);

export const ProgressIllustration: React.FC<IllustrationProps> = ({
  className = 'w-16 h-16',
}) => (
  <svg viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <rect x="8" y="10" width="56" height="52" rx="12" className="fill-slate-100 stroke-slate-300 dark:fill-[#0B1020] dark:stroke-[#24314F]" strokeWidth="1.5" />
    <rect x="18" y="40" width="7" height="12" rx="2.5" fill="#8B5CF6" fillOpacity="0.6" />
    <rect x="29" y="33" width="7" height="19" rx="2.5" fill="#8B5CF6" />
    <rect x="40" y="25" width="7" height="27" rx="2.5" fill="#06B6D4" />
    <rect x="51" y="18" width="7" height="34" rx="2.5" fill="#10B981" />
  </svg>
);

export const EmptyStateIllustration: React.FC<{
  kind?: 'journal' | 'notes' | 'patterns' | 'practice' | 'progress' | 'arena' | 'search';
  className?: string;
}> = ({ kind = 'journal', className = 'w-16 h-16 mx-auto' }) => {
  switch (kind) {
    case 'patterns':
      return <PatternsIllustration className={className} />;
    case 'practice':
      return <PracticeIllustration className={className} />;
    case 'progress':
      return <ProgressIllustration className={className} />;
    case 'arena':
      return <ArenaIllustration className={className} />;
    case 'search':
      return <AnalyzerIllustration className={className} />;
    case 'notes':
    case 'journal':
    default:
      return <JournalIllustration className={className} />;
  }
};
