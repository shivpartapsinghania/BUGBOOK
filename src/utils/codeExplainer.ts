import { ProgrammingLanguage } from '../types/bugbook';

export interface CodeLineExplanation {
  lineNumber: number;
  code: string;
  explanation: string;
}

export interface CodeExplanationReport {
  language: ProgrammingLanguage;
  summary: string;
  lineExplanations: CodeLineExplanation[];
  disclosure: string;
}

function explainSingleLine(
  trimmed: string,
  language: ProgrammingLanguage
): string {
  if (!trimmed) return 'Blank line separating sections for readability.';

  if (
    trimmed.startsWith('//') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('/*') ||
    trimmed.startsWith('*')
  ) {
    return 'Comment line for human readers; ignored by the compiler or interpreter.';
  }

  // Imports / headers / includes
  if (/^#include\s+[<"]/.test(trimmed)) {
    return 'Preprocessor directive that pulls in standard or local header declarations.';
  }
  if (/^(import\s|from\s+\S+\s+import|using\s|use\s)/.test(trimmed)) {
    return 'Imports external modules, packages, or namespaces into this file.';
  }
  if (/^package\s+/.test(trimmed)) {
    return 'Declares which package this source file belongs to.';
  }

  // Function / method definitions
  if (
    /^(def\s+\w+|function\s+\w+|async\s+function\s+|fn\s+\w+|func\s+\w+|public\s+|private\s+|protected\s+)/.test(
      trimmed
    ) &&
    trimmed.includes('(')
  ) {
    return 'Defines a function or method signature specifying its name and parameters.';
  }

  // Conditionals
  if (/^(else\s+if|elif)\b/.test(trimmed)) {
    return 'Checks a fallback condition if the previous condition evaluated to false.';
  }
  if (/^if\b/.test(trimmed)) {
    return 'Starts a conditional branch that executes only when the test expression is true.';
  }
  if (/^else\b/.test(trimmed)) {
    return 'Fallback branch that runs when earlier if/else-if conditions were false.';
  }

  // Loops
  if (/^(for|while|loop)\b/.test(trimmed)) {
    return 'Starts a loop that repeats the indented or braced block across items or while a condition holds.';
  }

  // Output / printing
  if (
    /^(print\s*\(|console\.(log|warn|error)\s*\(|System\.out\.print|printf\s*\(|std::cout|Console\.Write|fmt\.Print|println!\s*\(|echo\b)/.test(
      trimmed
    )
  ) {
    return 'Outputs text or expression values to the console or standard output.';
  }

  // Return statements
  if (/^return\b/.test(trimmed)) {
    return 'Exits the current function and sends the resulting value back to the caller.';
  }

  // Exception / error handling
  if (/^(try|catch|except|finally)\b/.test(trimmed)) {
    return 'Handles potential runtime errors safely inside a structured error-handling block.';
  }

  // Memory / ownership / variable declarations
  if (language === 'C' && /\b(malloc|calloc|realloc|free)\s*\(/.test(trimmed)) {
    return 'Manages heap memory manually—every allocation should have one matching free() call.';
  }
  if (
    /^(const|let|var|mut|int|double|float|char|bool|boolean|String|string|std::\w+|Vec<)/.test(
      trimmed
    ) ||
    /^[a-zA-Z_$][\w$]*\s*:?=\s*/.test(trimmed)
  ) {
    return 'Declares or updates a variable binding and assigns a value to it.';
  }

  if (trimmed === '}' || trimmed === '};' || trimmed === '{') {
    return 'Block delimiter marking where a scope, function, loop, or branch begins or ends.';
  }

  if (trimmed.includes('(') && trimmed.includes(')')) {
    return 'Calls a function or method with the arguments inside parentheses.';
  }

  return 'Executes a statement or expression in sequence.';
}

/**
 * Provides an honest, deterministic line-by-line construct walkthrough for pasted beginner code.
 * Never claims full AST parsing, type checking, or runtime execution.
 */
export function buildBeginnerCodeExplanation(
  code: string,
  language: ProgrammingLanguage
): CodeExplanationReport | null {
  const clean = code.trim();
  if (!clean) return null;

  const rawLines = code.split('\n').slice(0, 12);
  const lineExplanations: CodeLineExplanation[] = [];

  for (let i = 0; i < rawLines.length; i++) {
    const trimmed = rawLines[i].trim();
    if (!trimmed) continue;
    lineExplanations.push({
      lineNumber: i + 1,
      code: trimmed,
      explanation: explainSingleLine(trimmed, language),
    });
  }

  if (lineExplanations.length === 0) return null;

  const hasLoop = /\b(for|while|loop)\b/.test(clean);
  const hasCondition = /\b(if|elif|else)\b/.test(clean);
  const hasFunction = /\b(def|function|fn|func)\b/.test(clean);

  const traits: string[] = [];
  if (hasFunction) traits.push('function definitions');
  if (hasCondition) traits.push('conditional branching');
  if (hasLoop) traits.push('loop iteration');

  const summary =
    traits.length > 0
      ? `This ${language} snippet uses ${traits.join(', ')} across ${lineExplanations.length} non-empty line${lineExplanations.length === 1 ? '' : 's'}.`
      : `Walkthrough of ${lineExplanations.length} non-empty ${language} line${lineExplanations.length === 1 ? '' : 's'} using structural keyword matching.`;

  return {
    language,
    summary,
    lineExplanations: lineExplanations.slice(0, 8),
    disclosure:
      'Pattern-based line walkthrough only: BugBook does not run a compiler, type-checker, or code execution sandbox.',
  };
}
