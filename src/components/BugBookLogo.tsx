import React, { useId } from 'react';

export interface BugBookLogoProps {
  className?: string;
  variant?: 'icon' | 'horizontal' | 'compact' | 'monochrome';
  surface?: 'auto' | 'dark' | 'light';
  showTagline?: boolean;
  animated?: boolean;
}

export const BugBookLogo: React.FC<BugBookLogoProps> = ({
  className,
  variant = 'icon',
  surface = 'auto',
  showTagline = false,
  animated = true,
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `bb-grad-${uid}`;
  const coreId = `bb-core-${uid}`;

  const isMonochrome = variant === 'monochrome';
  const isCompact = variant === 'compact';

  const containerClasses =
    surface === 'dark'
      ? 'text-[#F8FAFC]'
      : surface === 'light'
        ? 'text-[#0B1020]'
        : 'text-slate-900 dark:text-[#F8FAFC]';

  const iconMark = (
    <svg
      viewBox={isCompact ? '0 0 36 36' : '0 0 64 64'}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${
        variant === 'horizontal'
          ? 'w-9 h-9 shrink-0'
          : className ?? 'w-8 h-8 shrink-0'
      } ${
        animated
          ? 'transition-transform duration-200 ease-out group-hover:scale-[1.04]'
          : ''
      }`}
      aria-hidden="true"
    >
      {!isMonochrome && (
        <defs>
          <linearGradient
            id={gradId}
            x1="4"
            y1="4"
            x2={isCompact ? '32' : '60'}
            y2={isCompact ? '32' : '60'}
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="55%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
          <linearGradient
            id={coreId}
            x1="32"
            y1="17"
            x2="32"
            y2="46"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
      )}

      {isCompact ? (
        <>
          <rect
            x="2"
            y="2"
            width="32"
            height="32"
            rx="9"
            className={
              isMonochrome
                ? 'fill-transparent stroke-current'
                : surface === 'light'
                  ? 'fill-white'
                  : surface === 'dark'
                    ? 'fill-[#0B1020]'
                    : 'fill-white dark:fill-[#0B1020]'
            }
            stroke={isMonochrome ? 'currentColor' : `url(#${gradId})`}
            strokeWidth="1.75"
          />
          <path
            d="M12.5 11.5L7.5 18L12.5 24.5"
            stroke={isMonochrome ? 'currentColor' : '#06B6D4'}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M23.5 11.5L28.5 18L23.5 24.5"
            stroke={isMonochrome ? 'currentColor' : '#8B5CF6'}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18 9.5L22.5 14V22L18 26.5L13.5 22V14L18 9.5Z"
            className={
              isMonochrome
                ? 'fill-transparent stroke-current'
                : surface === 'light'
                  ? 'fill-slate-50 stroke-[#0B1020]'
                  : surface === 'dark'
                    ? 'fill-[#151D30] stroke-[#F8FAFC]'
                    : 'fill-slate-50 stroke-[#0B1020] dark:fill-[#151D30] dark:stroke-[#F8FAFC]'
            }
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M18 9.5V26.5"
            stroke={isMonochrome ? 'currentColor' : '#06B6D4'}
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <path
            d="M15.8 11.4L14.3 8.5M20.2 11.4L21.7 8.5"
            stroke={isMonochrome ? 'currentColor' : '#F59E0B'}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          {/* Outer Geometric Badge Frame */}
          <rect
            x="4"
            y="4"
            width="56"
            height="56"
            rx="16"
            className={
              isMonochrome
                ? 'fill-transparent stroke-current'
                : surface === 'light'
                  ? 'fill-white'
                  : surface === 'dark'
                    ? 'fill-[#0B1020]'
                    : 'fill-white dark:fill-[#0B1020]'
            }
            stroke={isMonochrome ? 'currentColor' : `url(#${gradId})`}
            strokeWidth="2.4"
          />

          {/* Open Book Knowledge Pages */}
          <path
            d="M16 20.5C16 19.12 17.12 18 18.5 18H32V46.5C27.5 44.5 22.5 44.5 18.5 45.2C17.12 45.45 16 44.4 16 43V20.5Z"
            className={
              isMonochrome
                ? 'fill-transparent stroke-current'
                : surface === 'light'
                  ? 'fill-slate-100 stroke-slate-300'
                  : surface === 'dark'
                    ? 'fill-[#151D30] stroke-[#2E3C5E]'
                    : 'fill-slate-100 stroke-slate-300 dark:fill-[#151D30] dark:stroke-[#2E3C5E]'
            }
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M48 20.5C48 19.12 46.88 18 45.5 18H32V46.5C36.5 44.5 41.5 44.5 45.5 45.2C46.88 45.45 48 44.4 48 43V20.5Z"
            className={
              isMonochrome
                ? 'fill-transparent stroke-current'
                : surface === 'light'
                  ? 'fill-slate-100 stroke-slate-300'
                  : surface === 'dark'
                    ? 'fill-[#151D30] stroke-[#2E3C5E]'
                    : 'fill-slate-100 stroke-slate-300 dark:fill-[#151D30] dark:stroke-[#2E3C5E]'
            }
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Code Brackets */}
          <path
            d="M21 22.5L13 32L21 41.5"
            stroke={isMonochrome ? 'currentColor' : '#06B6D4'}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={
              animated
                ? 'transition-transform duration-200 ease-out group-hover:-translate-x-0.5'
                : undefined
            }
          />
          <path
            d="M43 22.5L51 32L43 41.5"
            stroke={isMonochrome ? 'currentColor' : '#8B5CF6'}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={
              animated
                ? 'transition-transform duration-200 ease-out group-hover:translate-x-0.5'
                : undefined
            }
          />

          {/* Abstract Geometric Bug Carapace & Spine */}
          <path
            d="M32 17.5L40 24.5V38.5L32 45.5L24 38.5V24.5L32 17.5Z"
            className={
              isMonochrome
                ? 'fill-transparent stroke-current'
                : surface === 'light'
                  ? 'fill-white stroke-[#0B1020]'
                  : surface === 'dark'
                    ? 'fill-[#0B1020] stroke-[#F8FAFC]'
                    : 'fill-white stroke-[#0B1020] dark:fill-[#0B1020] dark:stroke-[#F8FAFC]'
            }
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M32 17.5V45.5"
            stroke={isMonochrome ? 'currentColor' : `url(#${coreId})`}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M24 27.5L32 30.5L40 27.5"
            className={
              isMonochrome ? 'stroke-current' : 'stroke-slate-500 dark:stroke-slate-400'
            }
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Geometric Side Nodes */}
          <path
            d="M24 28.5H20.5M24 35.5H20.5M40 28.5H43.5M40 35.5H43.5"
            className={
              isMonochrome ? 'stroke-current' : 'stroke-slate-500 dark:stroke-slate-400'
            }
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Antennae / Insight Nodes */}
          <path
            d="M28.2 20.4L25.5 14.5M35.8 20.4L38.5 14.5"
            stroke={isMonochrome ? 'currentColor' : '#F59E0B'}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle
            cx="25.5"
            cy="14.5"
            r="1.6"
            fill={isMonochrome ? 'currentColor' : '#F59E0B'}
          />
          <circle
            cx="38.5"
            cy="14.5"
            r="1.6"
            fill={isMonochrome ? 'currentColor' : '#F59E0B'}
          />
        </>
      )}
    </svg>
  );

  if (variant === 'horizontal') {
    return (
      <span
        className={`group inline-flex items-center gap-3 select-none ${containerClasses} ${className ?? ''}`}
      >
        {iconMark}
        <span className="flex flex-col leading-none">
          <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap">
            BUGBOOK
          </span>
          {showTagline && (
            <span className="mt-1 text-[11px] font-medium tracking-wide text-slate-500 dark:text-[#94A3B8] whitespace-nowrap">
              Understand. Remember. Improve.
            </span>
          )}
        </span>
      </span>
    );
  }

  return iconMark;
};
