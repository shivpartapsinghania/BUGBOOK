export interface SemicolonScanOptions {
  skipLinePrefixes?: string[];
  statementTriggers?: RegExp;
}

/**
 * Shared read-only line scanner for semicolon-terminated brace languages
 * (Java, C, C++, C#, PHP). Never executes code.
 */
export function findMissingSemicolonLine(
  code: string,
  options: SemicolonScanOptions = {}
): { line: number; text: string } | undefined {
  const lines = code.split('\n');
  let inBlockComment = false;
  const skipPrefixes = options.skipLinePrefixes ?? [];
  const triggers =
    options.statementTriggers ??
    /=|\breturn\b|\bprintf\b|\bscanf\b|\bcout\b|\bcin\b|\bprintln\b|\bprint\b|\becho\b|\bConsole\.WriteLine\b/;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const withoutLineComment = raw.replace(/\/\/.*$/, '').trim();
    if (!withoutLineComment) continue;

    if (inBlockComment) {
      if (withoutLineComment.includes('*/')) {
        inBlockComment = false;
      }
      continue;
    }
    if (withoutLineComment.startsWith('/*')) {
      if (!withoutLineComment.includes('*/')) {
        inBlockComment = true;
      }
      continue;
    }

    if (skipPrefixes.some((p) => withoutLineComment.startsWith(p))) {
      continue;
    }

    if (
      withoutLineComment.startsWith('@') ||
      withoutLineComment.startsWith('*') ||
      withoutLineComment.startsWith('#') ||
      withoutLineComment.startsWith('<?') ||
      withoutLineComment.startsWith('?>') ||
      withoutLineComment.startsWith('import ') ||
      withoutLineComment.startsWith('package ') ||
      withoutLineComment.startsWith('using ') ||
      withoutLineComment.startsWith('namespace ') ||
      withoutLineComment.endsWith(';') ||
      withoutLineComment.endsWith('{') ||
      withoutLineComment.endsWith('}') ||
      withoutLineComment.endsWith(',') ||
      withoutLineComment.endsWith('(') ||
      withoutLineComment.endsWith('[') ||
      withoutLineComment.endsWith('+') ||
      withoutLineComment.endsWith('-') ||
      withoutLineComment.endsWith('&&') ||
      withoutLineComment.endsWith('||') ||
      withoutLineComment.endsWith('?') ||
      withoutLineComment.endsWith(':') ||
      withoutLineComment.endsWith('=') ||
      withoutLineComment.endsWith('->') ||
      withoutLineComment.endsWith('<<') ||
      withoutLineComment.endsWith('>>') ||
      withoutLineComment.startsWith('public class') ||
      withoutLineComment.startsWith('class ') ||
      /^(if|for|while|else|try|catch|finally|switch|public|private|protected|struct|enum|template)\b/.test(
        withoutLineComment
      )
    ) {
      continue;
    }

    if (triggers.test(withoutLineComment)) {
      return { line: i + 1, text: withoutLineComment.slice(0, 56) };
    }
  }
  return undefined;
}
