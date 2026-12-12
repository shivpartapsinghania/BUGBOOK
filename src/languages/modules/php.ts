import { findMissingSemicolonLine } from '../helpers';
import { LanguageModuleDefinition } from '../types';

export const PHP_LANGUAGE_MODULE: LanguageModuleDefinition = {
  id: 'php',
  name: 'PHP',
  displayName: 'PHP',
  supportStatus: 'supported',
  shortBadge: 'PHP',
  accentColor: '#A78BFA',
  fileExtensions: ['.php'],
  supportedCategories: [
    'Syntax Errors',
    'Runtime Errors',
    'Type Errors',
  ],
  aliases: {
    'php-parse-error': ['parse error', 'unexpected token', 'syntax error'],
    'php-undefined-variable': ['undefined variable', 'undefined constant'],
    'php-missing-semicolon': ['unexpected token', 'expecting ";" or ","', 'missing semicolon'],
    'php-undefined-function': ['undefined function', 'call to undefined function'],
    'php-undefined-array-key': ['undefined array key', 'undefined offset', 'undefined index'],
    'php-type-error': ['typeerror', 'must be of type', 'must be an instance of'],
  },
  exampleErrorMessages: [
    {
      id: 'php-undefined-key-example',
      label: 'PHP Example',
      code: `<?php\n$user = ["name" => "Mia"];\necho $user["role"];`,
      errorMessage: `Warning: Undefined array key "role" in /var/www/index.php on line 3`,
      lineNumber: '3',
    },
  ],
  explanationTemplate: {
    summaryPrefix: 'PHP parser / runtime issue identified:',
    fixChecklistLead: 'Follow these PHP debugging steps:',
  },
  validationCapabilities: {
    patternDetection: true,
    staticCodeHeuristics: true,
    stackTraceLocationParsing: true,
    autoLanguageSuggestion: true,
    compilerVerified: false,
  },
  linePatterns: [
    /\.php\s+on\s+line\s+(\d+)/i,
    /\.php:(\d+)/i,
    /on\s+line\s+(\d+)/i,
    /line\s+(\d+)/i,
  ],
  symbolPatterns: [
    /Undefined variable\s+\$?([A-Za-z_]\w*)/i,
    /Call to undefined function\s+([A-Za-z_\\][\w\\]*)\(\)/i,
    /Undefined array key\s+["']([^"']+)["']/i,
    /syntax error,\s*unexpected\s+([^,\n]+)/i,
  ],
  autoDetectSignals: [
    { pattern: /<\?php\b/i, weight: 65, reason: 'PHP opening tag <?php' },
    { pattern: /\.php\s+on\s+line\s+\d+/i, weight: 55, reason: 'PHP file & line diagnostic' },
    { pattern: /Parse error:\s*syntax error/i, weight: 45, reason: 'PHP Parse error output' },
    { pattern: /Undefined variable\s+\$[A-Za-z_]\w*/i, weight: 50, reason: 'PHP $-prefixed variable warning' },
    { pattern: /Undefined array key\s+["']/i, weight: 55, reason: 'PHP 8 associative array key warning' },
    { pattern: /Call to undefined function\s+[A-Za-z_]/i, weight: 50, reason: 'PHP Fatal error wording' },
  ],
  disambiguateScore: ({ entryId, lowerMsg, code }) => {
    if (
      entryId === 'php-missing-semicolon' &&
      (lowerMsg.includes('expecting ";"') ||
        lowerMsg.includes("expecting ';'") ||
        lowerMsg.includes('semicolon'))
    ) {
      return 45;
    }
    if (entryId === 'php-parse-error' && (lowerMsg.includes('expecting ";"') || lowerMsg.includes("expecting ';'"))) {
      return -20;
    }
    if (entryId === 'php-undefined-array-key' && code.includes('[') && code.includes(']')) {
      return 15;
    }
    return 0;
  },
  runStaticChecks: ({ code, normalizedMsg, lowerMsg }) => {
    if (!code) return null;

    if (
      !normalizedMsg ||
      lowerMsg.includes(';') ||
      lowerMsg.includes('semicolon') ||
      lowerMsg.includes('unexpected')
    ) {
      const missing = findMissingSemicolonLine(code, {
        skipLinePrefixes: ['use ', 'require', 'include'],
        statementTriggers: /=|\becho\b|\breturn\b|\bprint\b|\$[A-Za-z_]/,
      });
      if (missing) {
        return {
          errorId: 'php-missing-semicolon',
          scoreBoost: 55,
          lineNumber: missing.line,
          hint: `PHP statement near line ${missing.line} ("${missing.text}") appears to be missing a semicolon (;).`,
          severity: 'Error',
        };
      }
    }

    return null;
  },
  buildTopicRecommendation: ({ topic, totalCount, unsolvedCount }) => {
    if (topic === 'Arrays & Objects') {
      return {
        message: `You logged ${totalCount} PHP array/data mistake${totalCount > 1 ? 's' : ''}${unsolvedCount > 0 ? ` (${unsolvedCount} unsolved)` : ''}.`,
        actionHint: 'Use isset($arr["key"]) or null coalescing ($arr["key"] ?? "default") before reading keys.',
      };
    }
    if (topic === 'Syntax') {
      return {
        message: `You recorded ${totalCount} PHP parse/semicolon issue${totalCount > 1 ? 's' : ''}.`,
        actionHint: 'Remember every PHP statement ends with ; and every variable starts with $.',
      };
    }
    return null;
  },
  topicRules: [
    {
      topic: 'Variables',
      priority: 1,
      strongKeywords: ['undefined variable', '$', 'scope'],
      codeOrBodyKeywords: ['$total', 'global', 'unset'],
    },
    {
      topic: 'Arrays & Objects',
      priority: 2,
      strongKeywords: ['undefined array key', 'undefined offset', 'undefined index', 'array'],
      codeOrBodyKeywords: ['=>', 'isset(', 'array_key_exists'],
    },
    {
      topic: 'Functions',
      priority: 3,
      strongKeywords: ['undefined function', 'call to undefined', 'argument'],
      codeOrBodyKeywords: ['function ', 'require', 'include'],
    },
    {
      topic: 'Types & Casting',
      priority: 4,
      strongKeywords: ['typeerror', 'must be of type', 'strict_types'],
      codeOrBodyKeywords: ['int', 'string', 'array'],
      fallbackCategories: ['Type Errors'],
    },
    {
      topic: 'Syntax',
      priority: 5,
      strongKeywords: ['parse error', 'missing semicolon', 'unexpected token'],
      codeOrBodyKeywords: ['<?php', ';', 'expecting'],
      fallbackCategories: ['Syntax Errors'],
    },
  ],
  errorLibraryItems: [
    {
      id: 'php-parse-error',
      name: 'Parse error: syntax error',
      language: 'PHP',
      category: 'Syntax Errors',
      difficulty: 'Beginner',
      specificity: 14,
      topic: 'Syntax',
      errorType: 'Syntax / Parse Error',
      severity: 'Error',
      relatedConcept: 'PHP grammar & delimiter matching',
      shortExplanation:
        'PHP could not parse your script because of unexpected punctuation, a missing brace, or an unclosed string.',
      definition:
        'A compile-time parser failure raised when the Zend engine encounters a token that breaks PHP grammar rules before the script begins executing.',
      simpleExplanation:
        'Before PHP runs line 1, it scans your entire script structure. If a closing `}` or `)` is missing, quotes are unclosed, or `$` was omitted in front of a variable, PHP stops immediately with a Parse error.',
      commonCauses: [
        'Missing closing `}` or `)` on an `if`, `foreach`, or `function` block.',
        'Forgetting `$` in front of a variable name (making PHP read it as a bare word).',
        'Unclosed single or double quotes in a string or HTML interpolation.',
      ],
      incorrectCode: `<?php\n$score = 90;\nif ($score >= 80 {\n  echo "Pass";\n}`,
      correctedCode: `<?php\n$score = 90;\nif ($score >= 80) {\n  echo "Pass";\n}`,
      stepByStepSolution: [
        'Inspect the exact line reported—and the line immediately above it.',
        'Verify every opening `(`, `{`, and `[` has a matching closing bracket.',
        'Check that all variable names start with `$` and strings close with matching quotes.',
      ],
      preventionTips: [
        'Keep indentation consistent inside `<?php ... ?>` blocks so unclosed braces stand out.',
        'Avoid mixing quotes without escaping or using curly-brace interpolation `"{$var}"`.',
      ],
      learningTip:
        'In PHP, Parse errors often report the line *after* the actual missing semicolon or closing parenthesis.',
      relatedErrorIds: ['php-missing-semicolon', 'php-undefined-variable', 'js-syntax-error'],
      matchPatterns: [
        'parse error',
        'syntax error,\\s*unexpected',
        'unexpected end of file',
      ],
    },
    {
      id: 'php-missing-semicolon',
      name: 'Missing semicolon (;)',
      language: 'PHP',
      category: 'Syntax Errors',
      difficulty: 'Beginner',
      specificity: 22,
      topic: 'Syntax',
      errorType: 'Statement Terminator Error',
      severity: 'Error',
      relatedConcept: 'PHP statement termination',
      shortExplanation:
        'A PHP statement ended without a semicolon `;`, causing PHP to reject the next token.',
      definition:
        'A syntax error raised during PHP tokenization when one statement runs directly into the next line without a terminating semicolon (`;`).',
      simpleExplanation:
        'Almost every PHP instruction (`$x = 5;`, `echo "Hi";`, `return $total;`) must end with `;`. Notice how PHP normally reports the error on the *next* line—the line right after the one missing `;`.',
      commonCauses: [
        'Omitting `;` after a variable assignment, `echo`, or `return` statement.',
        'Forgetting `;` after `require` or `use` statements.',
      ],
      incorrectCode: `<?php\n$name = "BugBook"\necho "Welcome " . $name;`,
      correctedCode: `<?php\n$name = "BugBook";\necho "Welcome " . $name;`,
      stepByStepSolution: [
        'Look at the line reported in "unexpected token" and immediately check the line ABOVE it.',
        'Add `;` to the end of the previous statement.',
      ],
      preventionTips: [
        'Always terminate assignments, function calls, and `echo` statements with `;`.',
      ],
      learningTip:
        'When PHP says `unexpected token "$y"` or `unexpected token "echo"`, 9 times out of 10 the previous line is simply missing a semicolon.',
      relatedErrorIds: ['php-parse-error', 'c-missing-semicolon', 'java-missing-semicolon'],
      matchPatterns: [
        'expecting ";" or ","',
        "expecting ';'",
        'missing semicolon',
        'unexpected token .* expecting ";"',
      ],
    },
    {
      id: 'php-undefined-variable',
      name: 'Undefined variable',
      language: 'PHP',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      specificity: 22,
      topic: 'Variables',
      errorType: 'Variable Initialization / Scope Warning',
      severity: 'Warning',
      relatedConcept: 'Variable initialization & function scope in PHP',
      shortExplanation:
        'You read a `$variable` that was never assigned in the current scope or was misspelled.',
      definition:
        'A PHP runtime warning (or notice in older PHP) triggered when code reads an uninitialized `$variable` before assignment or outside its enclosing function scope.',
      simpleExplanation:
        'Unlike JavaScript or Python, PHP functions do NOT automatically see variables declared outside the function! Either `$var` was misspelled, only set inside an `if` branch, or lives outside the function.',
      commonCauses: [
        'Typo in a `$variable` name (PHP variables are case-sensitive: `$userName` vs `$username`).',
        'Reading a variable defined outside a function without passing it as a parameter.',
        'Setting a variable only inside an `if` branch that did not run.',
      ],
      incorrectCode: `<?php\n$taxRate = 0.1;\nfunction calcTotal($price) {\n  return $price + ($price * $taxRate); // $taxRate is out of scope!\n}`,
      correctedCode: `<?php\nfunction calcTotal(float $price, float $taxRate = 0.1): float {\n  return $price + ($price * $taxRate);\n}\necho calcTotal(100, 0.1);`,
      stepByStepSolution: [
        'Check the exact `$name` shown in the warning for typos or casing differences.',
        'Initialize default values before conditional `if` blocks (`$msg = "";`).',
        'Pass outer variables into functions as explicit parameters instead of relying on global scope.',
      ],
      preventionTips: [
        'Pass dependencies as function parameters rather than using `global`.',
        'Initialize accumulator variables (`$total = 0;`) before loops or `if` blocks.',
      ],
      learningTip:
        'PHP variables inside `function foo() { ... }` live in an isolated local scope—outer variables are invisible unless passed in as parameters.',
      relatedErrorIds: ['php-undefined-array-key', 'python-name-error', 'js-reference-error'],
      matchPatterns: ['undefined variable', 'variable \\$[a-z0-9_]+ might not be defined'],
    },
    {
      id: 'php-undefined-function',
      name: 'Call to undefined function',
      language: 'PHP',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      specificity: 24,
      topic: 'Functions',
      errorType: 'Missing Function / Extension Error',
      severity: 'Error',
      relatedConcept: 'Function imports, namespaces & extensions',
      shortExplanation:
        'PHP could not find the function you tried to call because of a typo, missing file include, or wrong namespace.',
      definition:
        'A fatal runtime `Error` thrown when PHP attempts to invoke a function identifier that has not been declared, required, or imported into the active namespace.',
      simpleExplanation:
        'You called `foo()`, but PHP has no record of `foo`. Usually the helper file was never loaded with `require_once`, the function name is misspelled, or a PHP extension (like `mbstring` or `curl`) is not enabled.',
      commonCauses: [
        'Misspelling a built-in or user-defined function (`str_lenght()` instead of `strlen()`).',
        'Forgetting `require_once "helpers.php";` before calling functions defined in another file.',
        'Calling a global built-in or helper inside a `namespace` without proper import.',
      ],
      incorrectCode: `<?php\n$items = [1, 2, 3];\necho arr_sum($items); // Wrong function name!`,
      correctedCode: `<?php\n$items = [1, 2, 3];\necho array_sum($items);`,
      stepByStepSolution: [
        'Verify the exact spelling of the function name in the PHP documentation or your project.',
        'Ensure the file defining the function is included via `require_once` before the call.',
        'If calling from a named `namespace`, prefix global functions or import them with `use function`.',
      ],
      preventionTips: [
        'Use `require_once` for files containing function definitions so they load cleanly once.',
        'Watch out for PHP naming inconsistencies like `strlen()` vs `array_sum()` vs `in_array()`.',
      ],
      learningTip:
        'PHP built-in functions follow older C conventions: string helpers rarely have underscores (`strlen`, `strpos`) while array helpers usually do (`array_map`, `in_array`).',
      relatedErrorIds: ['php-undefined-variable', 'php-parse-error', 'c-missing-header'],
      matchPatterns: ['call to undefined function', 'undefined function'],
    },
    {
      id: 'php-undefined-array-key',
      name: 'Undefined array key / offset',
      language: 'PHP',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      specificity: 24,
      topic: 'Arrays & Objects',
      errorType: 'Missing Key / Bounds Warning',
      severity: 'Warning',
      relatedConcept: 'Safe associative array & form input access',
      shortExplanation:
        'You tried to read an array index or associative key that does not exist in the array.',
      definition:
        'A runtime warning (`Undefined array key` in PHP 8+, `Undefined offset`/`Undefined index` in PHP 7) triggered when accessing a missing key or out-of-range numeric index.',
      simpleExplanation:
        'This very frequently happens when reading `$_POST["email"]` or `$_GET["id"]` before the form was submitted, or looking up an associative array key that might be missing.',
      commonCauses: [
        'Reading `$_POST["field"]` or `$_GET["page"]` without checking `isset()` or using `??`.',
        'Typo in an associative array key name (`$user["emial"]` instead of `$user["email"]`).',
        'Looping past `count($items) - 1` when using numeric indexing.',
      ],
      incorrectCode: `<?php\n$user = ["name" => "Mia"];\necho $user["role"]; // Warning: Undefined array key "role"`,
      correctedCode: `<?php\n$user = ["name" => "Mia"];\necho $user["role"] ?? "Member";`,
      stepByStepSolution: [
        'Check the key name or numeric index reported in the warning.',
        'Guard lookups with `$arr[$key] ?? "default"` (null coalescing operator) or `if (isset($arr[$key]))`.',
        'Verify form field `name="..."` attributes match your `$_POST` keys.',
      ],
      preventionTips: [
        'Always use the null coalescing operator `$value = $_GET["page"] ?? 1;` for request/JSON data.',
        'Prefer `foreach ($items as $item)` instead of manual index counting.',
      ],
      learningTip:
        'The `??` operator (`$arr["key"] ?? "fallback"`) safely checks existence without raising an Undefined array key warning.',
      relatedErrorIds: ['php-undefined-variable', 'python-key-error', 'js-cannot-read-undefined'],
      matchPatterns: [
        'undefined array key',
        'undefined offset',
        'undefined index',
        'trying to access array offset on',
      ],
    },
    {
      id: 'php-type-error',
      name: 'TypeError (PHP)',
      language: 'PHP',
      category: 'Type Errors',
      difficulty: 'Intermediate',
      specificity: 20,
      topic: 'Types & Casting',
      errorType: 'Function Argument / Return Type Error',
      severity: 'Error',
      relatedConcept: 'PHP 8 strict & typed signatures',
      shortExplanation:
        'A function received or returned a value whose type did not match its type hint (e.g., array given, string expected).',
      definition:
        'A `TypeError` exception thrown in PHP when an argument, property, or return value fails a declared type constraint (especially with `declare(strict_types=1);`).',
      simpleExplanation:
        'Modern PHP lets functions specify expected types like `function greet(string $name): int`. Passing `null`, an `array`, or a mismatched type crashes with a `TypeError`.',
      commonCauses: [
        'Passing `null` to a parameter or built-in function like `strlen($text)` when `null` is not allowed.',
        'Returning `null` from a function whose signature promises `: string` or `: array` (use `:?string`).',
        'Passing an array to a function expecting a string or integer.',
      ],
      incorrectCode: `<?php\nfunction doubleAge(int $age): int {\n  return $age * 2;\n}\necho doubleAge("unknown"); // Argument #1 ($age) must be of type int, string given`,
      correctedCode: `<?php\nfunction doubleAge(int $age): int {\n  return $age * 2;\n}\n$input = "21";\nif (is_numeric($input)) {\n  echo doubleAge((int) $input);\n}`,
      stepByStepSolution: [
        'Read the exact parameter or return type mismatch in the TypeError message.',
        'Validate or cast incoming input (e.g., `(int) $val` after `is_numeric()`) before calling the function.',
        'If `null` is a valid possibility, mark the parameter or return type nullable (`?string`).',
      ],
      preventionTips: [
        'In PHP 8+, check for `null` before passing variables into built-in string functions like `strlen()` or `trim()`.',
        'Use explicit nullable types (`?int`, `?string`) when functions can return "nothing found".',
      ],
      learningTip:
        'PHP 8 made built-in functions strict about `null`—write `strlen($text ?? "")` when `$text` might be null.',
      relatedErrorIds: ['php-undefined-variable', 'python-type-error', 'csharp-type-conversion'],
      matchPatterns: [
        'must be of type',
        'must be an instance of',
        'argument #\\d+ .* must be of type',
        'return value must be of type',
      ],
    },
  ],
};
