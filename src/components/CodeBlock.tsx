import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  label?: string;
  variant?: 'default' | 'incorrect' | 'corrected';
  highlightLine?: number;
  onCopySuccess?: () => void;
}

const KEYWORDS = new Set([
  'public',
  'private',
  'protected',
  'class',
  'static',
  'void',
  'int',
  'double',
  'boolean',
  'char',
  'new',
  'return',
  'import',
  'package',
  'if',
  'else',
  'for',
  'while',
  'try',
  'catch',
  'throws',
  'def',
  'elif',
  'from',
  'in',
  'not',
  'and',
  'or',
  'is',
  'None',
  'True',
  'False',
  'except',
  'const',
  'let',
  'var',
  'function',
  'async',
  'await',
  'of',
  'true',
  'false',
  'null',
  'undefined',
  'String',
  'System',
  'Scanner',
  'Integer',
  'Double',
  'Array',
  'Number',
  'JSON',
  'console',
  'print',
  'len',
  'range',
  'sorted',
]);

const TOKEN_REGEX =
  /(\/\/.*$|#.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/gm;

function renderHighlightedLine(line: string): React.ReactNode {
  if (!line) return ' ';

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  TOKEN_REGEX.lastIndex = 0;

  while ((match = TOKEN_REGEX.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index));
    }

    const token = match[0];
    let className = 'text-slate-100';

    if (token.startsWith('//') || token.startsWith('#')) {
      className = 'text-slate-400 italic';
    } else if (
      token.startsWith('"') ||
      token.startsWith("'") ||
      token.startsWith('`')
    ) {
      className = 'text-emerald-300';
    } else if (/^\d/.test(token)) {
      className = 'text-amber-300';
    } else if (KEYWORDS.has(token)) {
      className = 'text-sky-400 font-medium';
    }

    nodes.push(
      <span key={`${match.index}-${token}`} className={className}>
        {token}
      </span>
    );
    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex));
  }

  return nodes.length > 0 ? nodes : line;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  label,
  variant = 'default',
  highlightLine,
  onCopySuccess,
}) => {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const lines = code.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      onCopySuccess?.();
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        copyTimerRef.current = null;
        setCopied(false);
      }, 1800);
    } catch {
      // Clipboard fallback ignored safely
    }
  };

  const borderClass =
    variant === 'incorrect'
      ? 'border-[#F43F5E]/35 dark:border-[#F43F5E]/35'
      : variant === 'corrected'
        ? 'border-[#10B981]/35 dark:border-[#10B981]/35'
        : 'border-slate-200 dark:border-[#24314F]';

  const labelColorClass =
    variant === 'incorrect'
      ? 'text-[#F43F5E]'
      : variant === 'corrected'
        ? 'text-[#10B981]'
        : 'text-slate-300';

  return (
    <div
      className={`rounded-xl border ${borderClass} bg-slate-900 dark:bg-[#0B1020] overflow-hidden`}
    >
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-800 dark:border-[#1B2540] bg-slate-950/60 dark:bg-[#0F172A]/85">
        <span className={`text-xs font-medium ${labelColorClass}`}>
          {label || 'Code Example'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-slate-300 hover:text-white rounded hover:bg-slate-800 dark:hover:bg-[#1C2742] transition-colors whitespace-nowrap shrink-0"
          aria-label="Copy code snippet"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#10B981]" />
              <span className="text-[#10B981]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto p-3.5 text-[13px] leading-6 font-mono text-slate-100">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => {
              const lineNum = idx + 1;
              const isHighlighted = highlightLine === lineNum;
              return (
                <tr
                  key={idx}
                  className={isHighlighted ? 'bg-[#F43F5E]/15' : undefined}
                >
                  <td
                    className={`select-none pr-4 text-right tabular-nums w-8 align-top ${
                      isHighlighted
                        ? 'text-[#F43F5E] font-semibold'
                        : 'text-slate-500'
                    }`}
                  >
                    {lineNum}
                  </td>
                  <td className="whitespace-pre text-slate-100">
                    {renderHighlightedLine(line)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
