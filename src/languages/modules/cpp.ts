import { findMissingSemicolonLine } from '../helpers';
import { LanguageModuleDefinition } from '../types';

export const CPP_LANGUAGE_MODULE: LanguageModuleDefinition = {
  id: 'cpp',
  name: 'C++',
  displayName: 'C++',
  supportStatus: 'supported',
  shortBadge: 'C++',
  accentColor: '#818CF8',
  fileExtensions: ['.cpp', '.cc', '.cxx', '.hpp'],
  supportedCategories: [
    'Syntax Errors',
    'Compilation Errors',
    'Runtime Errors',
    'Type Errors',
  ],
  aliases: {
    'cpp-syntax-error': ["expected ';'", 'expected primary-expression', 'syntax error'],
    'cpp-undefined-reference': ['undefined reference', 'not declared in this scope', 'not a member of std'],
    'cpp-type-mismatch': ['cannot convert', 'no match for operator', 'invalid operands'],
    'cpp-function-declaration-mismatch': ['no matching function for call', 'too few arguments', 'too many arguments'],
    'cpp-stl-misuse': ['push_back', 'incomplete type', 'iterator'],
    'cpp-pointer-reference-error': ['lvalue reference', 'nullptr', 'segmentation fault'],
    'cpp-vector-string-out-of-range': ['std::out_of_range', 'vector::_m_range_check', 'basic_string'],
  },
  exampleErrorMessages: [
    {
      id: 'cpp-scope-example',
      label: 'C++ Example',
      code: `#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> scores = {10, 20};\n    std::cout << scores.at(5) << std::endl;\n    return 0;\n}`,
      errorMessage: `terminate called after throwing an instance of 'std::out_of_range'\n  what():  vector::_M_range_check: __n (which is 5) >= this->size() (which is 2)`,
      lineNumber: '6',
    },
  ],
  explanationTemplate: {
    summaryPrefix: 'C++ compiler / STL diagnostic identified:',
    fixChecklistLead: 'Follow these C++ debugging steps:',
  },
  validationCapabilities: {
    patternDetection: true,
    staticCodeHeuristics: true,
    stackTraceLocationParsing: true,
    autoLanguageSuggestion: true,
    compilerVerified: false,
  },
  linePatterns: [
    /\.(?:cpp|cc|cxx|hpp):(\d+)(?::\d+)?/i,
    /line\s+(\d+)/i,
  ],
  symbolPatterns: [
    /'([^']+)'\s+was not declared in this scope/i,
    /'([^']+)'\s+is not a member of\s+'std'/i,
    /undefined reference to\s+`?([^'\n`]+)'?/i,
  ],
  autoDetectSignals: [
    { pattern: /\.(?:cpp|cc|cxx|hpp):\d+/i, weight: 55, reason: 'C++ source file extension (.cpp/.hpp) in diagnostic' },
    { pattern: /\bstd::(?:cout|cin|vector|string|map|endl|out_of_range)\b/, weight: 50, reason: 'C++ standard library namespace (std::)' },
    { pattern: /#include\s*<(?:iostream|vector|string|algorithm|unordered_map)>/i, weight: 55, reason: 'C++ STL header include' },
    { pattern: /was not declared in this scope|not a member of 'std'|no matching function for call to/i, weight: 55, reason: 'C++ compiler template/scope diagnostic' },
    { pattern: /vector::_M_range_check|std::out_of_range/i, weight: 55, reason: 'C++ STL exception signature' },
  ],
  disambiguateScore: ({ entryId, lowerMsg }) => {
    if (
      entryId === 'cpp-vector-string-out-of-range' &&
      (lowerMsg.includes('out_of_range') || lowerMsg.includes('_m_range_check'))
    ) {
      return 35;
    }
    if (
      entryId === 'cpp-function-declaration-mismatch' &&
      lowerMsg.includes('no matching function for call')
    ) {
      return 30;
    }
    return 0;
  },
  runStaticChecks: ({ code, normalizedMsg, lowerMsg }) => {
    if (!code) return null;
    if (!normalizedMsg || lowerMsg.includes(';') || lowerMsg.includes('semicolon')) {
      const missing = findMissingSemicolonLine(code);
      if (missing) {
        return {
          errorId: 'cpp-syntax-error',
          scoreBoost: 55,
          lineNumber: missing.line,
          hint: `Statement near line ${missing.line} ("${missing.text}") appears to be missing a semicolon (;).`,
          severity: 'Error',
        };
      }
    }
    if (/\bvector\s*</.test(code) && !/#include\s*<vector>/.test(code)) {
      return {
        errorId: 'cpp-stl-misuse',
        scoreBoost: 48,
        hint: 'Code uses `vector<...>` without `#include <vector>`.',
        severity: 'Error',
      };
    }
    return null;
  },
  topicRules: [
    {
      topic: 'Vectors & Strings',
      priority: 30,
      strongKeywords: ['out_of_range', 'vector::_m_range_check', 'basic_string', 'substr'],
      codeOrBodyKeywords: ['vector<', '.at(', '.size()', 'std::string', 'push_back'],
    },
    {
      topic: 'Pointers & References',
      priority: 28,
      strongKeywords: ['lvalue reference', 'nullptr', 'segmentation fault', 'discards qualifiers'],
      codeOrBodyKeywords: ['&', '*', '->'],
    },
    {
      topic: 'STL Containers',
      priority: 27,
      strongKeywords: ['incomplete type', 'iterator', 'no matching member function'],
      codeOrBodyKeywords: ['<vector>', '<map>', '<unordered_map>', 'begin()', 'end()'],
    },
    {
      topic: 'Functions & Overloads',
      priority: 26,
      strongKeywords: ['no matching function for call', 'too few arguments', 'too many arguments', 'control reaches end of non-void'],
      codeOrBodyKeywords: ['void ', 'return '],
    },
    {
      topic: 'Linking & Scope',
      priority: 24,
      strongKeywords: ['undefined reference', 'was not declared in this scope', "not a member of 'std'"],
      codeOrBodyKeywords: ['std::', 'using namespace'],
    },
    {
      topic: 'Type System',
      priority: 22,
      strongKeywords: ['cannot convert', 'no match for', 'invalid operands'],
      codeOrBodyKeywords: ['int ', 'std::string', 'auto'],
      fallbackCategories: ['Type Errors'],
    },
    {
      topic: 'Syntax',
      priority: 18,
      strongKeywords: ["expected ';'", 'expected primary-expression'],
      codeOrBodyKeywords: ['semicolon', 'brace'],
      fallbackCategories: ['Syntax Errors'],
    },
  ],
  errorLibraryItems: [
    {
      id: 'cpp-syntax-error',
      name: "Syntax Error (expected ';' / primary-expression)",
      language: 'C++',
      category: 'Syntax Errors',
      difficulty: 'Beginner',
      topic: 'Syntax',
      errorType: 'Compile-Time Syntax Error',
      severity: 'Error',
      relatedConcept: 'C++ statement terminators & block delimiters',
      specificity: 14,
      shortExplanation: 'Your C++ code breaks a grammar rule such as a missing semicolon or unmatched brace.',
      definition: 'Parser error emitted when g++/clang++ encounters an unexpected token or reaches end-of-file with unclosed blocks.',
      simpleExplanation: 'C++ statements and class definitions must end with `;`, and every `{` or `(` must have a matching `}` or `)`.',
      commonCauses: [
        'Missing semicolon `;` at the end of a statement or class closing brace `class Foo { ... };`.',
        'Unclosed quotes, parentheses, or `<<` stream chains.',
      ],
      incorrectCode: `#include <iostream>\nint main() {\n    std::cout << "Hello" << std::endl\n    return 0;\n}`,
      correctedCode: `#include <iostream>\nint main() {\n    std::cout << "Hello" << std::endl;\n    return 0;\n}`,
      stepByStepSolution: [
        'Check the reported line and the previous line for a missing semicolon.',
        'Verify matching `{ }`, `( )`, and double quotes `" "`.',
      ],
      preventionTips: [
        'Remember that C++ `class` and `struct` definitions require a trailing `;` after their closing `}`.',
      ],
      learningTip: 'A single missing `}` near the top of a file often causes confusing `expected declaration` errors at the bottom.',
      relatedErrorIds: ['cpp-undefined-reference', 'cpp-stl-misuse'],
      matchPatterns: ["expected ';'", "expected '}'", 'expected primary-expression', 'missing terminating'],
    },
    {
      id: 'cpp-undefined-reference',
      name: 'Undefined Reference / Not Declared in Scope',
      language: 'C++',
      category: 'Compilation Errors',
      difficulty: 'Beginner',
      topic: 'Linking & Scope',
      errorType: 'Scope or Linker Error',
      severity: 'Error',
      relatedConcept: 'Namespaces (`std::`), headers & linker definitions',
      specificity: 20,
      shortExplanation: 'The compiler or linker cannot find a declared variable, `std::` symbol, or function body.',
      definition: 'Compile-time scope error (`was not declared in this scope`) or linker failure (`undefined reference to ...`) when a symbol has no visible declaration or definition.',
      simpleExplanation: 'Either you forgot `std::` (or `#include`), misspelled a name, or declared a function prototype without writing its implementation body.',
      commonCauses: [
        'Writing `cout` or `vector` without `std::` or `using namespace std;`.',
        'Declaring a function prototype `int add(int a, int b);` without defining `{ ... }`, or forgetting to compile all `.cpp` files together.',
      ],
      incorrectCode: `#include <iostream>\nint helper(int x); // Declared, never defined\n\nint main() {\n    cout << helper(3) << endl; // Missing std:: & definition\n}`,
      correctedCode: `#include <iostream>\nint helper(int x) { return x * 2; }\n\nint main() {\n    std::cout << helper(3) << std::endl;\n    return 0;\n}`,
      stepByStepSolution: [
        'If `cout`, `string`, or `vector` is missing, add `#include` and prefix with `std::`.',
        'If the linker says `undefined reference to fn`, confirm `fn` is defined and every `.cpp` file is included in your compile command.',
      ],
      preventionTips: [
        'Prefer explicit `std::` prefixes in headers and multi-file projects.',
      ],
      learningTip: '`was not declared in this scope` is a compiler error before linking; `undefined reference` means compilation succeeded but the linker could not find the function body.',
      relatedErrorIds: ['cpp-function-declaration-mismatch', 'cpp-stl-misuse'],
      matchPatterns: ['undefined reference to', 'was not declared in this scope', "is not a member of 'std'"],
    },
    {
      id: 'cpp-type-mismatch',
      name: 'Type Mismatch (cannot convert / no match for operator)',
      language: 'C++',
      category: 'Type Errors',
      difficulty: 'Beginner',
      topic: 'Type System',
      errorType: 'Compile-Time Type Error',
      severity: 'Error',
      relatedConcept: 'Static C++ types & `std::to_string` / `std::stoi`',
      specificity: 20,
      shortExplanation: 'An expression has a different C++ type than the variable, parameter, or operator expects.',
      definition: 'Compile-time diagnostic triggered when C++ cannot implicitly convert one type to another or finds no valid overloaded operator.',
      simpleExplanation: 'Unlike Python or JavaScript, C++ refuses to automatically turn a `std::string` into an `int` or combine mismatched types with `+` or `<<`.',
      commonCauses: [
        'Passing a `std::string` where a `const char*` or `int` is expected.',
        'Adding a string literal and an integer (`"Score: " + 10`) instead of using `std::to_string(10)` or `<<`.',
      ],
      incorrectCode: `#include <string>\nint main() {\n    int age = 20;\n    std::string msg = "Age: " + age; // Invalid pointer arithmetic\n}`,
      correctedCode: `#include <string>\nint main() {\n    int age = 20;\n    std::string msg = "Age: " + std::to_string(age);\n}`,
      stepByStepSolution: [
        'Look at both types listed in `cannot convert X to Y`.',
        'Convert numbers to strings with `std::to_string(val)`, or strings to numbers with `std::stoi(str)`.',
      ],
      preventionTips: [
        'Keep variable types explicit rather than relying on ambiguous implicit conversions.',
      ],
      learningTip: 'In C++, `"Age: " + 20` tries to shift a C-string pointer by 20 bytes instead of concatenating—use `std::string` + `std::to_string()`.',
      relatedErrorIds: ['cpp-function-declaration-mismatch', 'cpp-pointer-reference-error'],
      matchPatterns: ['cannot convert', "no match for 'operator", 'invalid operands of types'],
    },
    {
      id: 'cpp-function-declaration-mismatch',
      name: 'Incorrect Function Declaration / No Matching Function',
      language: 'C++',
      category: 'Compilation Errors',
      difficulty: 'Beginner',
      topic: 'Functions & Overloads',
      errorType: 'Function Signature Mismatch',
      severity: 'Error',
      relatedConcept: 'Function prototypes, overloads & return paths',
      specificity: 24,
      shortExplanation: 'The function call arguments or return statement do not match the function declaration.',
      definition: 'Compile-time error when argument count/types fail overload resolution or a non-void function lacks a return statement.',
      simpleExplanation: 'In C++, the compiler picks a function by its exact name AND parameter types. Passing wrong types, missing arguments, or omitting a `return` in a typed function triggers an error.',
      commonCauses: [
        'Calling a function with too few or too many arguments.',
        'Forgetting `return` on one branch of a function returning `int` or `bool`.',
        'Mismatch between forward declaration and function definition parameter types.',
      ],
      incorrectCode: `int area(int w, int h) {\n    return w * h;\n}\nint main() {\n    return area(5); // Missing second argument\n}`,
      correctedCode: `int area(int w, int h) {\n    return w * h;\n}\nint main() {\n    return area(5, 4);\n}`,
      stepByStepSolution: [
        'Compare your call-site arguments against the candidate signatures listed by the compiler.',
        'Ensure every code path in a non-`void` function ends with a `return` value.',
      ],
      preventionTips: [
        'Keep header declarations and `.cpp` definitions identical down to `const` and `&` qualifiers.',
      ],
      learningTip: 'C++ overload errors list every candidate function right below `no matching function for call to`—read the candidate note to see which parameter mismatched.',
      relatedErrorIds: ['cpp-undefined-reference', 'cpp-type-mismatch'],
      matchPatterns: ['no matching function for call to', 'too few arguments to function', 'too many arguments to function', 'control reaches end of non-void function'],
    },
    {
      id: 'cpp-stl-misuse',
      name: 'STL Container / Header Misuse',
      language: 'C++',
      category: 'Compilation Errors',
      difficulty: 'Intermediate',
      topic: 'STL Containers',
      errorType: 'STL Header / Iterator Error',
      severity: 'Error',
      relatedConcept: 'C++ Standard Template Library headers & iterators',
      specificity: 22,
      shortExplanation: 'A C++ STL container (`vector`, `map`, `algorithm`) is missing its header, namespace, or valid iterator usage.',
      definition: 'Compile or runtime defect caused by missing STL headers, calling invalid container methods, or erasing/pushing while iterating.',
      simpleExplanation: 'Each STL container lives in its own header (`<vector>`, `<map>`, `<algorithm>`). Also, modifying a `vector` while looping with iterators can invalidate them.',
      commonCauses: [
        'Using `std::vector`, `std::sort`, or `std::map` without `#include <vector>`, `<algorithm>`, or `<map>`.',
        'Calling `push_back()` on a container inside a range loop iterating over the same vector.',
      ],
      incorrectCode: `#include <iostream>\nint main() {\n    std::vector<int> v = {1, 2}; // Forgot #include <vector>\n    v.push_back(3);\n}`,
      correctedCode: `#include <iostream>\n#include <vector>\nint main() {\n    std::vector<int> v = {1, 2};\n    v.push_back(3);\n}`,
      stepByStepSolution: [
        'Include the exact STL header (`<vector>`, `<string>`, `<map>`, `<algorithm>`).',
        'Avoid adding/removing vector elements inside a loop that holds active iterators or references to that vector.',
      ],
      preventionTips: [
        'Include every STL header you use explicitly rather than relying on transitive includes.',
      ],
      learningTip: 'GCC and Clang headers differ slightly in transitive includes—always add `#include <vector>` and `<string>` explicitly.',
      relatedErrorIds: ['cpp-vector-string-out-of-range', 'cpp-undefined-reference'],
      matchPatterns: ['invalid use of incomplete type', 'no matching member function for call to', 'explicitly specialized'],
    },
    {
      id: 'cpp-pointer-reference-error',
      name: 'Pointer & Reference Binding Mistake',
      language: 'C++',
      category: 'Runtime Errors',
      difficulty: 'Intermediate',
      topic: 'Pointers & References',
      errorType: 'Reference Qualifier / Null Pointer',
      severity: 'Fatal / Panic',
      relatedConcept: 'References (`&`), `const&`, and `nullptr`',
      specificity: 24,
      shortExplanation: 'Invalid binding to a non-const reference, discarding `const`, or dereferencing `nullptr`.',
      definition: 'Compile error when binding a temporary/const value to `T&`, or runtime crash when dereferencing a null/dangling pointer.',
      simpleExplanation: 'A non-const reference `int& x` requires a real modifiable variable, not a literal like `5` or a `const` object. Use `const T&` when a function only reads its parameter.',
      commonCauses: [
        'Passing a temporary value or string literal to a parameter expecting `std::string&` instead of `const std::string&`.',
        'Dereferencing `nullptr` or mismatching `new[]` with `delete` instead of `std::vector`.',
      ],
      incorrectCode: `void greet(std::string& name) {}\nint main() {\n    greet("BugBook"); // Cannot bind temporary string to non-const &\n}`,
      correctedCode: `void greet(const std::string& name) {}\nint main() {\n    greet("BugBook");\n}`,
      stepByStepSolution: [
        'Mark read-only reference parameters as `const T&`.',
        'Check pointers against `nullptr` before dereferencing, or prefer smart pointers / `std::vector`.',
      ],
      preventionTips: [
        'Default to `const T&` for passing objects without copying unless the function intentionally mutates the argument.',
      ],
      learningTip: 'Modern C++ rarely needs raw `new`/`delete`—use `std::vector`, `std::string`, and `std::unique_ptr`.',
      relatedErrorIds: ['cpp-type-mismatch', 'cpp-vector-string-out-of-range'],
      matchPatterns: ['cannot bind non-const lvalue reference', 'non-const lvalue reference', 'discards qualifiers', 'nullptr'],
    },
    {
      id: 'cpp-vector-string-out-of-range',
      name: 'std::out_of_range (Vector / String Index)',
      language: 'C++',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      topic: 'Vectors & Strings',
      errorType: 'std::out_of_range Exception',
      severity: 'Fatal / Panic',
      relatedConcept: 'Bounds-checked `.at()` vs `.size()`',
      specificity: 28,
      shortExplanation: 'You accessed a `std::vector` or `std::string` index outside `0 .. size() - 1`.',
      definition: 'Runtime exception (`std::out_of_range`) thrown by `.at()`, `string::substr()`, or range-checked STL methods when an index exceeds container size.',
      simpleExplanation: 'Calling `scores.at(5)` when `scores` only has 2 elements throws `std::out_of_range`. Unlike `scores[5]` (which silently corrupts memory), `.at()` catches the bug cleanly.',
      commonCauses: [
        'Using `<= vec.size()` instead of `< vec.size()` in a loop.',
        'Calling `.front()`, `.back()`, or `.substr(pos)` without checking if the container is empty or `pos <= str.size()`.',
      ],
      incorrectCode: `std::vector<int> scores = {10, 20};\nstd::cout << scores.at(5); // Out of range!`,
      correctedCode: `std::vector<int> scores = {10, 20};\nif (5 < scores.size()) {\n    std::cout << scores.at(5);\n}`,
      stepByStepSolution: [
        'Check the `size()` reported in the error (`__n >= this->size()`).',
        'Use `i < container.size()` in index loops or range-based `for (const auto& item : container)`.',
      ],
      preventionTips: [
        'Prefer range-based `for` loops whenever you do not explicitly need numeric indices.',
      ],
      learningTip: '`vec[i]` skips bounds checks for speed, while `vec.at(i)` throws `std::out_of_range`—use `.at()` when learning or validating external indices.',
      relatedErrorIds: ['cpp-stl-misuse', 'cpp-pointer-reference-error'],
      matchPatterns: ['std::out_of_range', 'vector::_m_range_check', 'basic_string::substr', 'basic_string::at'],
    },
  ],
};
