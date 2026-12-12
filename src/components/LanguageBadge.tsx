import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Lock, Search } from 'lucide-react';
import {
  getLanguageDefinition,
  PLANNED_LANGUAGES,
  SUPPORTED_LANGUAGES,
} from '../languages/registry';
import { LanguageModuleDefinition } from '../languages/types';
import { ProgrammingLanguage } from '../types/bugbook';

interface LanguageBadgeProps {
  language: string;
  showExtensions?: boolean;
  className?: string;
}

export const LanguageBadge: React.FC<LanguageBadgeProps> = ({
  language,
  showExtensions = false,
  className = '',
}) => {
  const def = getLanguageDefinition(language);
  const shortCode = def?.shortBadge ?? language.slice(0, 2);
  const accent = def?.accentColor ?? '#38BDF8';
  const extText = def?.fileExtensions.slice(0, 2).join(' ') ?? '';

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span
        aria-hidden="true"
        style={{
          borderColor: `${accent}55`,
          backgroundColor: `${accent}1A`,
          color: accent,
        }}
        className="inline-flex items-center justify-center w-6 h-5 rounded border font-mono text-[11px] font-semibold tracking-tight shrink-0"
      >
        {shortCode}
      </span>
      <span className="font-medium text-slate-900 dark:text-[#F8FAFC]">
        {def?.displayName ?? language}
      </span>
      {showExtensions && extText && (
        <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
          {extText}
        </span>
      )}
    </span>
  );
};

interface LanguageSelectorProps {
  id?: string;
  value: ProgrammingLanguage;
  onChange: (lang: ProgrammingLanguage) => void;
  showPlanned?: boolean;
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  id = 'analyzer-language',
  value,
  onChange,
  showPlanned = true,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedDef = getLanguageDefinition(value) ?? SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 10);

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const filterList = (list: LanguageModuleDefinition[]) => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        item.displayName.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.fileExtensions.some((ext) => ext.toLowerCase().includes(q))
    );
  };

  const filteredSupported = useMemo(
    () => filterList(SUPPORTED_LANGUAGES),
    [query]
  );
  const filteredPlanned = useMemo(
    () => (showPlanned ? filterList(PLANNED_LANGUAGES) : []),
    [query, showPlanned]
  );

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] hover:border-[#8B5CF6]/50 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50 transition-colors"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <LanguageBadge language={selectedDef.name} showExtensions />
          <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
            Supported
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Select programming language"
          className="absolute z-40 mt-1.5 w-full rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#11182C] shadow-xl overflow-hidden"
        >
          <div className="p-2.5 border-b border-slate-200 dark:border-[#24314F]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search language or extension (.rs, .go, .cpp)..."
                aria-label="Search programming languages"
                className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#8B5CF6]"
              />
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto p-1.5 space-y-1">
            <p className="px-2.5 pt-1 pb-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Supported ({filteredSupported.length})
            </p>
            {filteredSupported.length === 0 && filteredPlanned.length === 0 && (
              <p className="px-3 py-3 text-xs text-slate-500 dark:text-slate-400 text-center">
                No languages match &ldquo;{query}&rdquo;.
              </p>
            )}

            {filteredSupported.map((mod) => {
              const active = mod.name === value;
              return (
                <button
                  key={mod.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(mod.name as ProgrammingLanguage);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 text-left text-xs rounded-lg transition-colors ${
                    active
                      ? 'bg-[#8B5CF6]/15 text-slate-900 dark:text-white'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1A2440]'
                  }`}
                >
                  <LanguageBadge language={mod.name} showExtensions />
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium whitespace-nowrap">
                    {active ? 'Selected' : 'Supported'}
                  </span>
                </button>
              );
            })}

            {filteredPlanned.length > 0 && (
              <div className="pt-2 mt-1 border-t border-slate-200 dark:border-[#24314F]">
                <p className="px-2.5 pt-1 pb-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Planned / Not Yet Active ({filteredPlanned.length})
                </p>
                {filteredPlanned.map((mod) => (
                  <div
                    key={mod.id}
                    aria-disabled="true"
                    title={`${mod.displayName} is on the roadmap and is not enabled until detection rules and tests are implemented.`}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 text-left text-xs rounded-lg opacity-60 cursor-not-allowed select-none"
                  >
                    <LanguageBadge language={mod.name} showExtensions />
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      <Lock className="w-3 h-3" />
                      <span>Planned</span>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
