import { findMissingSemicolonLine } from '../helpers';
import { LanguageModuleDefinition } from '../types';

export const C_LANGUAGE_MODULE: LanguageModuleDefinition = {
  id: 'c',
  name: 'C',
  displayName: 'C',
  supportStatus: 'supported',
  shortBadge: 'C',
  accentColor: '#60A5FA',
  fileExtensions: ['.c', '.h'],
  supportedCategories: [
    'Syntax Errors',
    'Compilation Errors',
    'Runtime Errors',
    'Type Errors',
  ],
  aliases: {
    'c-missing-semicolon': ['expected semicolon', "expected ';'"],
    'c-undeclared-identifier': ['undeclared', 'first use in this function'],
    'c-missing-header': ['no such file or directory', 'implicit declaration of function'],
    'c-format-specifier': ['format specifier', '-wformat', 'expects argument of type'],
    'c-pointer-segmentation-fault': ['segmentation fault', 'sigsegv', 'segfault'],
    'c-array-out-of-bounds': ['array subscript', 'stack smashing'],
    'c-type-conversion-mismatch': ['incompatible types', 'conflicting types'],
    'c-memory-management': ['double free', 'use-after-free', 'definitely lost', 'memory leak', 'malloc'],
  },
  exampleErrorMessages: [
    {
      id: 'c-format-spec-example',
      label: 'C Example',
      code: `#include <stdio.h>\n\nint main(void) {\n    int age = 20;\n    scanf("%d", age);\n    return 0;\n}`,
      errorMessage: `main.c:5:13: warning: format '%d' expects argument of type 'int *', but argument 2 has type 'int' [-Wformat=]`,
      lineNumber: '5',
    },
  ],
  explanationTemplate: {
    summaryPrefix: 'C compiler / runtime pattern identified:',
    fixChecklistLead: 'Follow these C debugging steps:',
  },
  validationCapabilities: {
    patternDetection: true,
    staticCodeHeuristics: true,
    stackTraceLocationParsing: true,
    autoLanguageSuggestion: true,
    compilerVerified: false,
  },
  linePatterns: [
    /\.c:(\d+)(?::\d+)?/i,
    /\.h:(\d+)(?::\d+)?/i,
    /line\s+(\d+)/i,
  ],
  symbolPatterns: [
    /'([A-Za-z_]\w*)'\s+undeclared/i,
    /implicit declaration of function\s+'([A-Za-z_]\w*)'/i,
    /format\s+'(%[^']+)'\s+expects/i,
  ],
  autoDetectSignals: [
    { pattern: /\.c:\d+/i, weight: 45, reason: 'C source file path (.c:line) in diagnostic' },
    { pattern: /#include\s*<stdio\.h>|#include\s*<stdlib\.h>|#include\s*<string\.h>/i, weight: 45, reason: 'Standard C library header include' },
    { pattern: /undeclared \(first use in this function\)/i, weight: 50, reason: 'GCC C compiler diagnostic wording' },
    { pattern: /implicit declaration of function/i, weight: 45, reason: 'C implicit function declaration diagnostic' },
    { pattern: /format '%[dsfc]' expects argument of type/i, weight: 45, reason: 'C printf/scanf format specifier warning' },
    { pattern: /\b(printf|scanf)\s*\(/i, weight: 25, reason: 'C stdio function call' },
  ],
  disambiguateScore: ({ entryId, lowerMsg }) => {
    if (
      entryId === 'c-missing-header' &&
      (lowerMsg.includes('implicit declaration') || lowerMsg.includes('no such file or directory'))
    ) {
      return 35;
    }
    if (
      entryId === 'c-undeclared-identifier' &&
      lowerMsg.includes('implicit declaration')
    ) {
      return -25;
    }
    return 0;
  },
  runStaticChecks: ({ code, normalizedMsg, lowerMsg }) => {
    if (!code) return null;

    if (!normalizedMsg || lowerMsg.includes(';') || lowerMsg.includes('semicolon')) {
      const missing = findMissingSemicolonLine(code);
      if (missing) {
        return {
          errorId: 'c-missing-semicolon',
          scoreBoost: 55,
          lineNumber: missing.line,
          hint: `Statement near line ${missing.line} ("${missing.text}") appears to be missing a semicolon (;).`,
          severity: 'Error',
        };
      }
    }

    // Check scanf without & for scalar variables
    const lines = code.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const scanfMatch = lines[i].match(/\bscanf\s*\(\s*"([^"]+)"\s*,\s*([A-Za-z_]\w*)\s*\)/);
      if (scanfMatch && /%[dcfiux]/.test(scanfMatch[1]) && !lines[i].includes('&')) {
        return {
          errorId: 'c-format-specifier',
          scoreBoost: 52,
          lineNumber: i + 1,
          hint: `Line ${i + 1}: scanf("${scanfMatch[1]}", ${scanfMatch[2]}) passes a value instead of an address (&${scanfMatch[2]}).`,
          severity: 'Warning',
        };
      }

      // Check stdio calls without #include <stdio.h>
      if (/\b(printf|scanf)\s*\(/.test(lines[i]) && !/#include\s*<stdio\.h>/.test(code)) {
        return {
          errorId: 'c-missing-header',
          scoreBoost: 48,
          lineNumber: i + 1,
          hint: `Line ${i + 1} uses printf/scanf without #include <stdio.h>.`,
          severity: 'Warning',
        };
      }
    }

    // Check double free or obvious use after free(ptr)
    const freeMatch = code.match(/\bfree\s*\(\s*([A-Za-z_]\w*)\s*\)\s*;/);
    if (freeMatch) {
      const ptrName = freeMatch[1];
      const freeIdx = code.indexOf(freeMatch[0]);
      const afterFree = code.slice(freeIdx + freeMatch[0].length);
      const afterFreeNoNullReset = afterFree.replace(
        new RegExp(`\\b${ptrName}\\s*=\\s*NULL\\s*;`, 'g'),
        ''
      );
      if (
        new RegExp(`\\bfree\\s*\\(\\s*${ptrName}\\s*\\)`).test(afterFreeNoNullReset) ||
        new RegExp(`(?:\\*\\s*${ptrName}\\b|\\b${ptrName}\\s*(?:->|\\[))`).test(
          afterFreeNoNullReset
        )
      ) {
        const lineNum = code.slice(0, freeIdx).split('\n').length + 1;
        return {
          errorId: 'c-memory-management',
          scoreBoost: 52,
          lineNumber: lineNum,
          extractedSymbol: ptrName,
          hint: `Pointer \`${ptrName}\` appears to be freed and then used or freed again without being set to NULL.`,
          severity: 'Fatal / Panic',
        };
      }
    }

    return null;
  },
  topicRules: [
    {
      topic: 'Pointers & Memory',
      priority: 30,
      strongKeywords: ['segmentation fault', 'sigsegv', 'null pointer', 'pointer'],
      codeOrBodyKeywords: ['*', '&', 'malloc(', 'free(', 'null'],
    },
    {
      topic: 'Format Specifiers',
      priority: 28,
      strongKeywords: ['format specifier', "format '%", '-wformat'],
      codeOrBodyKeywords: ['printf(', 'scanf(', '%d', '%s', '%f'],
    },
    {
      topic: 'Headers & Preprocessor',
      priority: 27,
      strongKeywords: ['implicit declaration', 'no such file or directory', 'stdio.h'],
      codeOrBodyKeywords: ['#include', 'stdlib.h', 'string.h'],
    },
    {
      topic: 'Arrays & Indexing',
      priority: 26,
      strongKeywords: ['array subscript', 'stack smashing', 'array bounds'],
      codeOrBodyKeywords: ['[', 'sizeof(', 'index'],
    },
    {
      topic: 'Variables & Scope',
      priority: 24,
      strongKeywords: ['undeclared', 'first use in this function'],
      codeOrBodyKeywords: ['int ', 'char ', 'scope'],
    },
    {
      topic: 'Type Conversion',
      priority: 22,
      strongKeywords: ['incompatible types', 'conflicting types'],
      codeOrBodyKeywords: ['cast', 'float', 'double'],
      fallbackCategories: ['Type Errors'],
    },
    {
      topic: 'Syntax',
      priority: 20,
      strongKeywords: ["expected ';'", 'missing semicolon'],
      codeOrBodyKeywords: ['semicolon', 'brace'],
      fallbackCategories: ['Syntax Errors'],
    },
  ],
  errorLibraryItems: [
    {
      id: 'c-missing-semicolon',
      name: "expected ';' before ...",
      language: 'C',
      category: 'Syntax Errors',
      difficulty: 'Beginner',
      topic: 'Syntax',
      errorType: 'Compile-Time Syntax Error',
      severity: 'Error',
      relatedConcept: 'C statement terminators',
      specificity: 16,
      shortExplanation: 'A C statement or declaration is missing a trailing semicolon (;).',
      definition: 'GCC/Clang syntax error reported when the parser encounters the next token or closing brace before seeing a required semicolon.',
      simpleExplanation: 'Every declaration and statement in C must end with a semicolon. When you forget one, the compiler usually points to the line right after the missing semicolon.',
      commonCauses: [
        'Forgetting `;` after variable declarations, assignments, `printf(...)`, or `return 0`.',
        'Omitting `;` after a `struct { ... };` definition.',
      ],
      incorrectCode: `#include <stdio.h>\n\nint main(void) {\n    int score = 95\n    printf("%d\\n", score);\n    return 0;\n}`,
      correctedCode: `#include <stdio.h>\n\nint main(void) {\n    int score = 95;\n    printf("%d\\n", score);\n    return 0;\n}`,
      stepByStepSolution: [
        'Inspect the line reported by the compiler AND the line immediately above it.',
        'Add `;` at the end of the incomplete statement or struct definition.',
      ],
      preventionTips: [
        'Check both the reported line and the previous non-empty line whenever `expected \';\'` appears.',
      ],
      learningTip: 'In C, `#include` preprocessor directives do NOT take a semicolon, while statements and struct definitions do.',
      relatedErrorIds: ['c-undeclared-identifier', 'c-missing-header'],
      matchPatterns: ["expected ';'", 'expected semicolon', 'at end of declaration'],
      codeHintPatterns: ['int\\s+[a-zA-Z_]\\w*\\s*=\\s*[^;\\n]+\\n'],
    },
    {
      id: 'c-undeclared-identifier',
      name: 'Undeclared Identifier (first use in this function)',
      language: 'C',
      category: 'Compilation Errors',
      difficulty: 'Beginner',
      topic: 'Variables & Scope',
      errorType: 'Compile-Time Scope Error',
      severity: 'Error',
      relatedConcept: 'Variable declaration & block scope',
      specificity: 18,
      shortExplanation: 'You used a variable or identifier before declaring it in the current C scope.',
      definition: 'Compile-time error emitted when an identifier is referenced in C without an active declaration in scope.',
      simpleExplanation: 'C requires every variable to be declared with its type before it is used, and variables declared inside `{ ... }` braces disappear once that block closes.',
      commonCauses: [
        'Typo in a variable name (C is case-sensitive).',
        'Declaring a loop variable or temporary variable inside `{ }` and reading it outside.',
        'Using a function or variable declared later in the file without a prototype.',
      ],
      incorrectCode: `#include <stdio.h>\n\nint main(void) {\n    int count = 5;\n    printf("%d\\n", coutn);\n    return 0;\n}`,
      correctedCode: `#include <stdio.h>\n\nint main(void) {\n    int count = 5;\n    printf("%d\\n", count);\n    return 0;\n}`,
      stepByStepSolution: [
        'Read the quoted identifier name in the compiler error message.',
        'Check spelling and capitalization against your variable declaration.',
        'Ensure the variable is declared above the line where you use it and in an enclosing `{ }` scope.',
      ],
      preventionTips: [
        'Declare variables in the narrowest enclosing scope needed, and compile with `-Wall`.',
      ],
      learningTip: 'GCC tells you "(each undeclared identifier is reported only once for each function)"—fixing the first declaration often clears cascading warnings.',
      relatedErrorIds: ['c-missing-header', 'c-type-conversion-mismatch'],
      matchPatterns: ['undeclared (first use in this function)', 'undeclared identifier', 'use of undeclared identifier'],
    },
    {
      id: 'c-missing-header',
      name: 'Missing Header File / Implicit Function Declaration',
      language: 'C',
      category: 'Compilation Errors',
      difficulty: 'Beginner',
      topic: 'Headers & Preprocessor',
      errorType: 'Missing Header / Implicit Declaration',
      severity: 'Warning',
      relatedConcept: 'C header files & preprocessor includes',
      specificity: 22,
      shortExplanation: 'A standard library function or header is used without a matching `#include` directive.',
      definition: 'Diagnostic raised when `#include` cannot locate a header file or when C encounters a function call without a prior prototype declaration.',
      simpleExplanation: 'C does not automatically load `printf`, `malloc`, or `strlen`. You must `#include` the right header (`<stdio.h>`, `<stdlib.h>`, `<string.h>`) at the top of the file.',
      commonCauses: [
        'Calling `printf`/`scanf` without `#include <stdio.h>`.',
        'Calling `malloc`/`free` without `#include <stdlib.h>` or `strlen`/`strcpy` without `#include <string.h>`.',
        'Misspelling a header name or using `<...>` instead of `"..."` for local headers.',
      ],
      incorrectCode: `int main(void) {\n    printf("Hello C\\n");\n    return 0;\n}`,
      correctedCode: `#include <stdio.h>\n\nint main(void) {\n    printf("Hello C\\n");\n    return 0;\n}`,
      stepByStepSolution: [
        'Identify which standard or local function is flagged as implicitly declared.',
        'Add the corresponding `#include <header.h>` line at the top of your `.c` file.',
        'For your own local header files, use double quotes (`#include "utils.h"`).',
      ],
      preventionTips: [
        'Keep `#include <stdio.h>`, `<stdlib.h>`, and `<string.h>` cleanly organized at the top of your source file.',
      ],
      learningTip: 'In modern C (C99+), implicit function declarations are invalid and frequently cause subtle return-type bugs.',
      relatedErrorIds: ['c-undeclared-identifier', 'c-format-specifier'],
      matchPatterns: ['implicit declaration of function', 'no such file or directory', 'fatal error: .*\\.h'],
    },
    {
      id: 'c-format-specifier',
      name: 'Incorrect Format Specifier (-Wformat)',
      language: 'C',
      category: 'Type Errors',
      difficulty: 'Beginner',
      topic: 'Format Specifiers',
      errorType: 'Format Specifier Mismatch',
      severity: 'Warning',
      relatedConcept: 'C printf/scanf format specifiers & addresses',
      specificity: 24,
      shortExplanation: 'The `%` format specifier in `printf` or `scanf` does not match the argument type.',
      definition: 'Type mismatch between a format string placeholder (`%d`, `%f`, `%s`, `%lf`) and the argument passed to `printf` or `scanf`.',
      simpleExplanation: 'In C, `printf` prints values while `scanf` writes into memory addresses (`&variable`). Using `%d` for a `double`, or forgetting `&` in `scanf`, causes corrupted output or crashes.',
      commonCauses: [
        'Passing `age` instead of `&age` to `scanf("%d", &age)`.',
        'Using `%d` for a `float`/`double`/`long`, or `%s` with a `char` instead of `char*`.',
      ],
      incorrectCode: `#include <stdio.h>\n\nint main(void) {\n    int age;\n    scanf("%d", age); // Missing &\n    return 0;\n}`,
      correctedCode: `#include <stdio.h>\n\nint main(void) {\n    int age;\n    scanf("%d", &age);\n    return 0;\n}`,
      stepByStepSolution: [
        'Match every `%` specifier to its variable type: `%d` (`int`), `%f`/`%lf` (`double`), `%c` (`char`), `%s` (`char[]`).',
        'For `scanf`, prefix scalar variables with `&` (except arrays/strings, which already decay to pointers).',
      ],
      preventionTips: [
        'Always compile with `-Wall -Wextra` so GCC/Clang flags format specifier mismatches immediately.',
      ],
      learningTip: 'In `scanf`, `%lf` is required for `double` whereas `printf` uses `%f` or `%lf`.',
      relatedErrorIds: ['c-pointer-segmentation-fault', 'c-type-conversion-mismatch'],
      matchPatterns: ["format '%", 'expects argument of type', '-wformat', 'format specifies type'],
      codeHintPatterns: ['scanf\\s*\\(\\s*"[^"]*%[dcf]', 'printf\\s*\\([^)]*%'],
    },
    {
      id: 'c-pointer-segmentation-fault',
      name: 'Segmentation Fault (Pointer / Null Dereference)',
      language: 'C',
      category: 'Runtime Errors',
      difficulty: 'Intermediate',
      topic: 'Pointers & Memory',
      errorType: 'Pointer Dereference / SIGSEGV',
      severity: 'Fatal / Panic',
      relatedConcept: 'Pointers, memory addresses & NULL checks',
      specificity: 22,
      shortExplanation: 'Your program accessed invalid memory—often through a NULL, uninitialized, or dangling pointer.',
      definition: 'Operating-system fault (`SIGSEGV`) triggered when C code dereferences an invalid memory address.',
      simpleExplanation: 'A pointer stores a memory address. Dereferencing (`*ptr`) a pointer that is `NULL`, uninitialized, or already `free()`d crashes the program immediately.',
      commonCauses: [
        'Dereferencing a pointer initialized to `NULL` or never assigned a valid address.',
        'Passing an integer instead of a pointer address (e.g., forgetting `&` in `scanf`).',
        'Using memory after calling `free(ptr)` or returning the address of a local stack variable.',
      ],
      incorrectCode: `#include <stdio.h>\n\nint main(void) {\n    int *ptr = NULL;\n    *ptr = 10; // Dereferencing NULL crashes\n    return 0;\n}`,
      correctedCode: `#include <stdio.h>\n\nint main(void) {\n    int value = 0;\n    int *ptr = &value;\n    *ptr = 10;\n    return 0;\n}`,
      stepByStepSolution: [
        'Check every pointer dereference (`*p` or `p->field`) to verify `p != NULL` first.',
        'Ensure pointers point to valid existing variables or `malloc`ated memory before writing through them.',
        'Set pointers to `NULL` after `free(ptr)` so dangling pointers are caught safely.',
      ],
      preventionTips: [
        'Initialize pointers at declaration (`int *p = NULL;`) and check `malloc` return values before using them.',
      ],
      learningTip: 'Enable AddressSanitizer (`-fsanitize=address -g`) while learning C to pinpoint exact invalid memory accesses.',
      relatedErrorIds: ['c-array-out-of-bounds', 'c-format-specifier'],
      matchPatterns: ['segmentation fault', 'sigsegv', 'dereferencing pointer to incomplete type', 'makes pointer from integer without a cast'],
    },
    {
      id: 'c-array-out-of-bounds',
      name: 'Array Out-of-Bounds / Stack Smashing',
      language: 'C',
      category: 'Runtime Errors',
      difficulty: 'Intermediate',
      topic: 'Arrays & Indexing',
      errorType: 'Buffer Overflow / Out-of-Bounds',
      severity: 'Fatal / Panic',
      relatedConcept: '0-based indexing & null-terminated C strings',
      specificity: 22,
      shortExplanation: 'You read or wrote past the allocated bounds of a C array or string buffer.',
      definition: 'Undefined behavior or stack-protector abort occurring when an array index is `< 0` or `>= length`.',
      simpleExplanation: 'C does not automatically guard array indices. Accessing `arr[5]` on a 5-element array (valid indices `0..4`) or forgetting 1 extra byte for the string null terminator `\\0` corrupts nearby memory.',
      commonCauses: [
        'Using `i <= n` instead of `i < n` in a `for` loop.',
        'Allocating `char name[5]` for a 5-letter word without room for the trailing `\\0`.',
      ],
      incorrectCode: `int nums[3] = {10, 20, 30};\nfor (int i = 0; i <= 3; i++) {\n    printf("%d\\n", nums[i]); // Out of bounds at i == 3\n}`,
      correctedCode: `int nums[3] = {10, 20, 30};\nfor (int i = 0; i < 3; i++) {\n    printf("%d\\n", nums[i]);\n}`,
      stepByStepSolution: [
        'Check loop conditions: arrays of size `N` only have valid indices `0` through `N - 1`.',
        'For strings, allocate `length + 1` characters so `\\0` fits safely.',
      ],
      preventionTips: [
        'Prefer `sizeof(arr) / sizeof(arr[0])` for fixed-size arrays in the same scope and use `snprintf` / `fgets` instead of `gets` or unbounded `strcpy`.',
      ],
      learningTip: 'C strings always need one hidden extra byte at the end for the null character `\\0`.',
      relatedErrorIds: ['c-pointer-segmentation-fault', 'c-format-specifier'],
      matchPatterns: ['array subscript is above array bounds', 'stack smashing detected', 'out of bounds', 'buffer overflow'],
    },
    {
      id: 'c-type-conversion-mismatch',
      name: 'Incompatible Type Conversion Error',
      language: 'C',
      category: 'Type Errors',
      difficulty: 'Beginner',
      topic: 'Type Conversion',
      errorType: 'Incompatible Types / Array Assignment',
      severity: 'Error',
      relatedConcept: 'C static types & string copying',
      specificity: 20,
      shortExplanation: 'You assigned or compared incompatible types, or tried assigning directly to a C array.',
      definition: 'Compile-time type error raised when an expression type cannot be assigned to the target variable type (for example assigning to a `char[]` array with `=`).',
      simpleExplanation: 'In C, you cannot copy arrays or C strings using `=`, and structs/pointers must match the declared variable type.',
      commonCauses: [
        'Writing `name = "Alice";` on an already-declared `char name[20];` instead of `strcpy` / `snprintf`.',
        'Mixing incompatible pointer types or struct types in assignment.',
      ],
      incorrectCode: `char name[20];\nname = "BugBook"; // Cannot assign directly to char array`,
      correctedCode: `#include <string.h>\nchar name[20];\nsnprintf(name, sizeof(name), "%s", "BugBook");`,
      stepByStepSolution: [
        'Inspect the left-hand type and right-hand type shown in the compiler error.',
        'To copy strings into a `char[]` buffer, use `snprintf` or `strncpy`, not `=`.',
      ],
      preventionTips: [
        'Initialize `char[]` arrays at declaration (`char name[20] = "BugBook";`) or use bounded string copy helpers.',
      ],
      learningTip: 'In C, an array name acts like a fixed starting address, which is why `=` cannot overwrite the whole array after declaration.',
      relatedErrorIds: ['c-format-specifier', 'c-undeclared-identifier'],
      matchPatterns: ['incompatible types when assigning', 'conflicting types for', 'assignment to expression with array type'],
    },
    {
      id: 'c-memory-management',
      name: 'Dynamic Memory Error (Use-After-Free / Double Free / Leak)',
      language: 'C',
      category: 'Runtime Errors',
      difficulty: 'Intermediate',
      topic: 'Pointers & Memory',
      errorType: 'Heap Memory / Allocation Error',
      severity: 'Fatal / Panic',
      relatedConcept: 'Heap allocation (`malloc` / `calloc` / `free`) & ownership',
      specificity: 26,
      shortExplanation:
        'Memory allocated on the heap was freed twice, accessed after `free()`, never checked for `NULL`, or never freed (memory leak).',
      definition:
        'Heap memory corruption or leak reported by libc, AddressSanitizer (`heap-use-after-free`), or Valgrind (`definitely lost`, `Invalid free`).',
      simpleExplanation:
        'Every `malloc` or `calloc` call asks the OS for heap memory that you must check for `NULL`, free exactly once with `free(ptr)`, and stop touching afterward.',
      commonCauses: [
        'Calling `free(ptr)` twice on the same address (`double free`).',
        'Reading or writing `*ptr` or `ptr->field` after calling `free(ptr)` (`use-after-free`).',
        'Returning early from a function before calling `free(ptr)` (memory leak).',
      ],
      incorrectCode: `int *arr = malloc(5 * sizeof(int));\nfree(arr);\narr[0] = 42; // Use-after-free!`,
      correctedCode: `int *arr = malloc(5 * sizeof(int));\nif (arr != NULL) {\n    arr[0] = 42;\n    free(arr);\n    arr = NULL;\n}`,
      stepByStepSolution: [
        'Check `if (ptr == NULL)` immediately after `malloc` or `calloc`.',
        'Ensure `free(ptr)` runs once on every exit path once you are completely finished with the buffer.',
        'Immediately set `ptr = NULL;` right after `free(ptr);` to prevent double-free and catch accidental reuse.',
      ],
      preventionTips: [
        'Pair every `malloc` with its matching `free` mentally when writing the function, and set freed pointers to `NULL`.',
      ],
      learningTip:
        'Calling `free(NULL)` is guaranteed safe in standard C—so setting `ptr = NULL` right after `free(ptr)` makes accidental double-frees harmless.',
      relatedErrorIds: ['c-pointer-segmentation-fault', 'c-array-out-of-bounds'],
      matchPatterns: [
        'double free',
        'heap-use-after-free',
        'use-after-free',
        'invalid free',
        'definitely lost',
        'memory leak',
      ],
    },
  ],
};
