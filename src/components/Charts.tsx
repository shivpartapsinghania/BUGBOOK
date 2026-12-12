import React from 'react';
import { getLanguageAccentColor } from '../languages/registry';
import {
  CategoryStat,
  DailyActivityPoint,
  LanguageStat,
} from '../utils/statistics';

interface EmptyChartProps {
  message: string;
}

const EmptyChartState: React.FC<EmptyChartProps> = ({ message }) => (
  <div className="h-44 flex items-center justify-center text-center px-4">
    <p className="text-sm text-slate-500 dark:text-[#94A3B8] max-w-xs">{message}</p>
  </div>
);

const CORE_BASELINE_LANGUAGES = new Set(['Java', 'Python', 'JavaScript']);

export const LanguageDistributionChart: React.FC<{
  data: LanguageStat[];
  total: number;
}> = ({ data, total }) => {
  if (total === 0) {
    return (
      <EmptyChartState message="No errors recorded yet. Log or analyze an error to see your language distribution." />
    );
  }

  const visibleLanguages = data.filter(
    (item) => item.count > 0 || CORE_BASELINE_LANGUAGES.has(item.language)
  );
  const inactiveOthers = data
    .filter(
      (item) => item.count === 0 && !CORE_BASELINE_LANGUAGES.has(item.language)
    )
    .map((item) => item.language);

  return (
    <div className="space-y-4">
      {visibleLanguages.map((item) => {
        const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
        const barColor = getLanguageAccentColor(item.language);
        return (
          <div key={item.language} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-800 dark:text-[#F8FAFC]">
                {item.language}
              </span>
              <span className="text-xs text-slate-600 dark:text-[#94A3B8] tabular-nums">
                {item.count} {item.count === 1 ? 'entry' : 'entries'} ·{' '}
                {item.solved} solved · {pct}%
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-[#0B1020] overflow-hidden">
              <div
                className="h-full rounded-full transition-[width] duration-500 ease-out"
                style={{
                  width: `${Math.max(pct, item.count > 0 ? 4 : 0)}%`,
                  backgroundColor: barColor,
                }}
              />
            </div>
          </div>
        );
      })}
      {inactiveOthers.length > 0 && (
        <p className="pt-1 text-xs text-slate-500 dark:text-[#94A3B8]">
          No entries logged yet for {inactiveOthers.join(', ')}.
        </p>
      )}
    </div>
  );
};

export const WeeklyActivityChart: React.FC<{
  data: DailyActivityPoint[];
}> = ({ data }) => {
  const totalInWeek = data.reduce((sum, d) => sum + d.count, 0);
  if (totalInWeek === 0) {
    return (
      <EmptyChartState message="No journal activity recorded over the last 7 days yet." />
    );
  }

  const maxVal = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="pt-2">
      <div className="h-44 flex items-end justify-between gap-2.5 sm:gap-4 px-1">
        {data.map((point) => {
          const heightPct = Math.round((point.count / maxVal) * 100);
          return (
            <div
              key={point.dateKey}
              className="flex-1 flex flex-col items-center justify-end h-full gap-2 group"
            >
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#94A3B8]">
                {point.count > 0 ? point.count : ''}
              </span>
              <div className="w-full max-w-[38px] flex-1 flex items-end bg-slate-100 dark:bg-[#0B1020] rounded-md overflow-hidden p-0.5">
                <div
                  className="w-full rounded-sm transition-[height] duration-500 ease-out bg-[#8B5CF6] group-hover:bg-[#7C3AED]"
                  style={{
                    height: point.count > 0 ? `${Math.max(heightPct, 12)}%` : '0%',
                  }}
                  title={`${point.label} (${point.dateKey}): ${point.count} recorded`}
                />
              </div>
              <span className="text-xs text-slate-600 dark:text-[#94A3B8]">
                {point.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const SolvedComparisonChart: React.FC<{
  solved: number;
  unsolved: number;
}> = ({ solved, unsolved }) => {
  const total = solved + unsolved;
  if (total === 0) {
    return (
      <EmptyChartState message="Record errors in your journal to track solved versus unsolved progress." />
    );
  }

  const solvedPct = Math.round((solved / total) * 100);
  const unsolvedPct = 100 - solvedPct;

  // SVG donut math
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const solvedDash = (solvedPct / 100) * circumference;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
      <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
        <svg
          viewBox="0 0 132 132"
          className="w-full h-full -rotate-90"
          role="img"
          aria-label={`Solved vs Unsolved errors: ${solved} solved (${solvedPct}%), ${unsolved} unsolved (${unsolvedPct}%)`}
        >
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            strokeWidth="14"
            className="stroke-amber-500/25 dark:stroke-amber-500/25"
          />
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            strokeWidth="14"
            strokeLinecap="round"
            stroke="#10B981"
            strokeDasharray={`${solvedDash} ${circumference}`}
            className="transition-[stroke-dasharray] duration-500 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-bold tabular-nums text-slate-900 dark:text-[#F8FAFC]">
            {solvedPct}%
          </span>
          <span className="text-xs text-slate-500 dark:text-[#94A3B8]">Solved</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-emerald-600 dark:text-[#10B981]">
            Solved Errors
          </span>
          <span className="font-mono tabular-nums text-slate-800 dark:text-[#F8FAFC]">
            {solved} ({solvedPct}%)
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-amber-600 dark:text-[#F59E0B]">
            Unsolved Errors
          </span>
          <span className="font-mono tabular-nums text-slate-800 dark:text-[#F8FAFC]">
            {unsolved} ({unsolvedPct}%)
          </span>
        </div>
        <div className="pt-2 border-t border-slate-200 dark:border-[#24314F] flex items-center justify-between text-xs text-slate-500 dark:text-[#94A3B8]">
          <span>Total Journal Entries</span>
          <span className="font-mono tabular-nums font-medium">{total}</span>
        </div>
      </div>
    </div>
  );
};

export const CategoryBreakdownChart: React.FC<{
  data: CategoryStat[];
  total: number;
}> = ({ data, total }) => {
  if (total === 0 || data.length === 0) {
    return (
      <EmptyChartState message="Categories appear automatically once you save errors to your journal." />
    );
  }

  return (
    <div className="space-y-3.5">
      {data.map((cat) => {
        const pct = Math.round((cat.count / total) * 100);
        return (
          <div key={cat.category} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-800 dark:text-[#F8FAFC] font-medium">
                {cat.category}
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-[#94A3B8]">
                {cat.count} ({pct}%)
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-[#0B1020] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] transition-[width] duration-500 ease-out"
                style={{ width: `${Math.max(pct, 5)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const RevisionStatusChart: React.FC<{
  dueCount: number;
  scheduledCount: number;
  understoodCount: number;
}> = ({ dueCount, scheduledCount, understoodCount }) => {
  const total = dueCount + scheduledCount + understoodCount;
  if (total === 0) {
    return (
      <EmptyChartState message="Save errors or concepts to Spaced Revision to track retention progression." />
    );
  }

  const rows = [
    { label: 'Due Today', count: dueCount, color: '#F59E0B' },
    { label: 'Scheduled Next', count: scheduledCount, color: '#06B6D4' },
    { label: 'Understood', count: understoodCount, color: '#10B981' },
  ];

  return (
    <div className="space-y-3">
      {rows.map((row) => {
        const pct = Math.round((row.count / total) * 100);
        return (
          <div key={row.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-800 dark:text-[#F8FAFC]">
                {row.label}
              </span>
              <span className="font-mono tabular-nums text-slate-600 dark:text-[#94A3B8]">
                {row.count} ({pct}%)
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-[#0B1020] overflow-hidden">
              <div
                className="h-full rounded-full transition-[width] duration-500 ease-out"
                style={{
                  width: `${row.count > 0 ? Math.max(pct, 5) : 0}%`,
                  backgroundColor: row.color,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
