import { findMissingSemicolonLine } from '../helpers';
import { LanguageModuleDefinition } from '../types';

export const CSHARP_LANGUAGE_MODULE: LanguageModuleDefinition = {
  id: 'csharp',
  name: 'C#',
  displayName: 'C#',
  supportStatus: 'supported',
  shortBadge: 'C#',
  accentColor: '#34D399',
  fileExtensions: ['.cs'],
  supportedCategories: [
    'Syntax Errors',
    'Compilation Errors',
    'Runtime Errors',
    'Type Errors',
  ],
  aliases: {
    'csharp-syntax-error': ['cs1002', 'cs1513', 'cs1003', '; expected'],
    'csharp-type-conversion': ['cs0029', 'cs0266', 'invalidcastexception', 'cannot implicitly convert'],
    'csharp-null-reference': ['nullreferenceexception', 'cs8602', 'object reference not set'],
    'csharp-missing-namespace': ['cs0246', 'cs0103', 'using directive'],
    'csharp-method-signature': ['cs1501', 'cs7036', 'cs0161', 'no overload for method'],
    'csharp-collection-error': ['argumentoutofrangeexception', 'keynotfoundexception', 'indexoutofrangeexception'],
    'csharp-async-await': ['cs4033', 'cs4014', 'await operator can only be used', 'async method'],
    'csharp-oop-inheritance': ['cs0122', 'cs0534', 'cs0115', 'inaccessible due to its protection level', 'does not implement inherited abstract member'],
  },
  exampleErrorMessages: [
    {
      id: 'csharp-null-example',
      label: 'C# Example',
      code: `using System;\n\nclass Program {\n    static void Main() {\n        string name = null;\n        Console.WriteLine(name.Length);\n    }\n}`,
      errorMessage: `Unhandled exception. System.NullReferenceException: Object reference not set to an instance of an object.\n   at Program.Main() in Program.cs:line 6`,
      lineNumber: '6',
    },
  ],
  explanationTemplate: {
    summaryPrefix: 'C# / .NET diagnostic identified:',
    fixChecklistLead: 'Follow these C# debugging steps:',
  },
  validationCapabilities: {
    patternDetection: true,
    staticCodeHeuristics: true,
    stackTraceLocationParsing: true,
    autoLanguageSuggestion: true,
    compilerVerified: false,
  },
  linePatterns: [
    /\.cs\((\d+),\d+\)/i,
    /\.cs:line\s+(\d+)/i,
    /line\s+(\d+)/i,
  ],
  symbolPatterns: [
    /The name '([^']+)' does not exist/i,
    /type or namespace name '([^']+)'/i,
    /No overload for method '([^']+)'/i,
  ],
  autoDetectSignals: [
    { pattern: /\bCS\d{4}\b/, weight: 60, reason: 'C# Roslyn compiler diagnostic code (CSxxxx)' },
    { pattern: /\.cs(?:\(\d+,\d+\)|:line\s+\d+)/i, weight: 55, reason: 'C# source file (.cs) trace location' },
    { pattern: /System\.NullReferenceException|Object reference not set to an instance of an object/i, weight: 60, reason: '.NET NullReferenceException wording' },
    { pattern: /\bConsole\.WriteLine\b|\busing System;/i, weight: 45, reason: 'C# System namespace / Console syntax' },
  ],
  runStaticChecks: ({ code, normalizedMsg, lowerMsg }) => {
    if (!code) return null;
    if (!normalizedMsg || lowerMsg.includes(';') || lowerMsg.includes('cs1002')) {
      const missing = findMissingSemicolonLine(code);
      if (missing) {
        return {
          errorId: 'csharp-syntax-error',
          scoreBoost: 55,
          lineNumber: missing.line,
          hint: `Statement near line ${missing.line} ("${missing.text}") appears to be missing a semicolon (;).`,
          severity: 'Error',
        };
      }
    }
    if (/\bList\s*</.test(code) && !/using\s+System\.Collections\.Generic;/.test(code)) {
      return {
        errorId: 'csharp-missing-namespace',
        scoreBoost: 45,
        hint: 'Code uses `List<T>` without `using System.Collections.Generic;`.',
        severity: 'Error',
      };
    }
    if (/\bawait\s+/.test(code) && !/\basync\b/.test(code)) {
      const lines = code.split('\n');
      const idx = lines.findIndex((l) => /\bawait\s+/.test(l));
      return {
        errorId: 'csharp-async-await',
        scoreBoost: 50,
        lineNumber: idx >= 0 ? idx + 1 : undefined,
        hint: `Line ${idx >= 0 ? idx + 1 : '?'} uses \`await\`, but the enclosing method is missing the \`async\` modifier.`,
        severity: 'Error',
      };
    }
    return null;
  },
  topicRules: [
    {
      topic: 'Null Handling',
      priority: 30,
      strongKeywords: ['nullreferenceexception', 'object reference not set', 'cs8602'],
      codeOrBodyKeywords: ['null', '?.', '??'],
    },
    {
      topic: 'Namespaces & Using Directives',
      priority: 28,
      strongKeywords: ['cs0246', 'cs0103', 'using directive', 'does not exist in the current context'],
      codeOrBodyKeywords: ['using ', 'namespace ', 'List<', 'Dictionary<'],
    },
    {
      topic: 'Type Conversion',
      priority: 26,
      strongKeywords: ['cs0029', 'cs0266', 'cannot implicitly convert', 'invalidcastexception', 'formatexception'],
      codeOrBodyKeywords: ['int.parse', 'tryparse', 'convert.', 'double', 'string'],
      fallbackCategories: ['Type Errors'],
    },
    {
      topic: 'Collections & Arrays',
      priority: 25,
      strongKeywords: ['argumentoutofrangeexception', 'keynotfoundexception', 'indexoutofrangeexception', 'collection was modified'],
      codeOrBodyKeywords: ['.Count', '.Length', 'List<', 'Dictionary<', 'foreach'],
    },
    {
      topic: 'Methods & Overloads',
      priority: 24,
      strongKeywords: ['cs1501', 'cs7036', 'cs0161', 'no overload for method', 'not all code paths return a value'],
      codeOrBodyKeywords: ['static ', 'void ', 'return '],
    },
    {
      topic: 'Syntax',
      priority: 20,
      strongKeywords: ['cs1002', 'cs1513', '; expected', '} expected'],
      codeOrBodyKeywords: ['semicolon', 'brace'],
      fallbackCategories: ['Syntax Errors'],
    },
    {
      topic: 'Async & Tasks',
      priority: 27,
      strongKeywords: ['cs4033', 'cs4014', 'await', 'async', 'task<'],
      codeOrBodyKeywords: ['await ', 'async task', '.result', '.wait()'],
    },
    {
      topic: 'OOP & Classes',
      priority: 25,
      strongKeywords: ['cs0122', 'cs0534', 'cs0115', 'protection level', 'abstract member', 'override'],
      codeOrBodyKeywords: ['private ', 'public ', 'class ', 'override '],
    },
  ],
  errorLibraryItems: [
    {
      id: 'csharp-syntax-error',
      name: 'C# Syntax Error (CS1002 / CS1513)',
      language: 'C#',
      category: 'Syntax Errors',
      difficulty: 'Beginner',
      topic: 'Syntax',
      errorType: 'Compile-Time Syntax Error',
      severity: 'Error',
      relatedConcept: 'C# semicolons & block delimiters',
      specificity: 16,
      shortExplanation: 'A C# statement is missing `;` (`CS1002`), a closing brace `}` (`CS1513`), or has an invalid expression.',
      definition: 'C# compiler syntax error thrown when statements are unterminated or curly braces/parentheses are unbalanced.',
      simpleExplanation: 'Every executable statement in C# ends with a semicolon `;`, and every `{` opening block must match a closing `}`.',
      commonCauses: [
        'Forgetting `;` after `Console.WriteLine(...)` or a variable assignment.',
        'Missing a closing `}` on a method or `if` block.',
      ],
      incorrectCode: `Console.WriteLine("Hello C#")\nint x = 10;`,
      correctedCode: `Console.WriteLine("Hello C#");\nint x = 10;`,
      stepByStepSolution: [
        'Check the line and column shown in parentheses `(line,col)` in the compiler diagnostic.',
        'Add the missing `;` or matching closing `}`.',
      ],
      preventionTips: [
        'Match opening and closing `{ }` immediately when writing loops, methods, and classes.',
      ],
      learningTip: 'Unlike Java/C++, C# classes and structs do NOT require a semicolon after their closing `}`.',
      relatedErrorIds: ['csharp-missing-namespace', 'csharp-method-signature'],
      matchPatterns: ['cs1002', 'cs1513', 'cs1003', 'cs1525', '; expected', '} expected'],
    },
    {
      id: 'csharp-type-conversion',
      name: 'Cannot Implicitly Convert Type (CS0029 / CS0266)',
      language: 'C#',
      category: 'Type Errors',
      difficulty: 'Beginner',
      topic: 'Type Conversion',
      errorType: 'Compile-Time Type Conversion Error',
      severity: 'Error',
      relatedConcept: 'C# strong typing & `TryParse` conversions',
      specificity: 22,
      shortExplanation: 'You assigned or returned a value whose C# type cannot be converted automatically to the target type.',
      definition: 'Roslyn compiler error (`CS0029`/`CS0266`) when assigning incompatible types (such as `string` to `int` or `double` to `int`) without explicit parsing/casting.',
      simpleExplanation: 'C# prevents accidental data loss. Converting `double` to `int` requires an explicit cast `(int)`, and converting `string` to `int` requires `int.TryParse` or `int.Parse`.',
      commonCauses: [
        'Assigning `"42"` (`string`) or `3.14` (`double`) directly into an `int` variable.',
        'Forgetting to return the right type from a typed method.',
      ],
      incorrectCode: `string input = "42";\nint count = input; // CS0029: cannot convert string to int`,
      correctedCode: `string input = "42";\nif (int.TryParse(input, out int count)) {\n    Console.WriteLine(count);\n}`,
      stepByStepSolution: [
        'Check the `from` and `to` types in the compiler error.',
        'Use `int.TryParse` / `double.TryParse` for text input or `(int)` for deliberate numeric narrowing.',
      ],
      preventionTips: [
        'Prefer `TryParse` over `Parse` for user input to avoid runtime `FormatException`.',
      ],
      learningTip: 'CS0266 hints that an explicit cast `(TargetType)` exists, while CS0029 means no direct implicit or cast conversion exists at all.',
      relatedErrorIds: ['csharp-method-signature', 'csharp-null-reference'],
      matchPatterns: ['cs0029', 'cs0266', 'cannot implicitly convert type', 'system.invalidcastexception', 'system.formatexception'],
    },
    {
      id: 'csharp-null-reference',
      name: 'NullReferenceException / Possible Null Dereference',
      language: 'C#',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      topic: 'Null Handling',
      errorType: 'Runtime NullReferenceException',
      severity: 'Fatal / Panic',
      relatedConcept: 'Nullable reference types, `?.` and `??`',
      specificity: 26,
      shortExplanation: 'You accessed a property or method on a C# object reference whose value was `null`.',
      definition: '.NET `System.NullReferenceException` ("Object reference not set to an instance of an object") or nullable warning `CS8602`.',
      simpleExplanation: 'A variable was declared or returned as `null`, meaning no actual object exists in memory. Calling `.Length` or `.ToUpper()` on it crashes.',
      commonCauses: [
        'Calling a method on a `string` or object variable before assigning an instance.',
        'Calling `.FirstOrDefault()` on a collection and using its property when nothing matched (`null`).',
      ],
      incorrectCode: `string name = null;\nConsole.WriteLine(name.Length);`,
      correctedCode: `string? name = null;\nConsole.WriteLine(name?.Length ?? 0);`,
      stepByStepSolution: [
        'Look at the line number in the stack trace and check every variable before `.` on that line.',
        'Add a null check (`if (name != null)`) or use null-conditional `name?.Length ?? 0`.',
      ],
      preventionTips: [
        'Enable `#nullable enable` in modern C# projects so the compiler warns about potential nulls before runtime.',
      ],
      learningTip: 'In C#, `?.` safely stops and evaluates to `null` instead of crashing, and `??` provides a fallback value.',
      relatedErrorIds: ['csharp-collection-error', 'csharp-missing-namespace'],
      matchPatterns: ['nullreferenceexception', 'object reference not set to an instance of an object', 'cs8602', 'dereference of a possibly null'],
    },
    {
      id: 'csharp-missing-namespace',
      name: 'Missing Namespace / Symbol Not Found (CS0246 / CS0103)',
      language: 'C#',
      category: 'Compilation Errors',
      difficulty: 'Beginner',
      topic: 'Namespaces & Using Directives',
      errorType: 'Namespace / Identifier Resolution Error',
      severity: 'Error',
      relatedConcept: 'C# namespaces & `using` directives',
      specificity: 22,
      shortExplanation: 'C# cannot find a type, namespace, or variable—often due to a missing `using` directive or typo.',
      definition: 'Compiler error `CS0246` (missing type/namespace) or `CS0103` (name does not exist in current context).',
      simpleExplanation: 'Classes like `List<T>` and `Dictionary<K,V>` live in `System.Collections.Generic`. Without the right `using` directive at the top, or if a name is misspelled, C# cannot locate them.',
      commonCauses: [
        'Using `List<string>` without `using System.Collections.Generic;`.',
        'Misspelling a variable or class name (C# is case-sensitive).',
      ],
      incorrectCode: `class App {\n    static void Main() {\n        List<int> nums = new List<int>(); // Missing using\n    }\n}`,
      correctedCode: `using System.Collections.Generic;\n\nclass App {\n    static void Main() {\n        List<int> nums = new List<int>();\n    }\n}`,
      stepByStepSolution: [
        'Check spelling and PascalCase/camelCase capitalization of the missing name.',
        'Add the required `using` directive (for example `using System.Collections.Generic;`) at the top of your `.cs` file.',
      ],
      preventionTips: [
        'Check local `{ }` scope blocks if `CS0103` points to a local variable declared inside an `if` or `for` block.',
      ],
      learningTip: 'C# uses PascalCase for classes and methods (`Console.WriteLine`) and camelCase for local variables.',
      relatedErrorIds: ['csharp-syntax-error', 'csharp-method-signature'],
      matchPatterns: ['cs0246', 'cs0103', 'the type or namespace name', 'does not exist in the current context', 'are you missing a using directive'],
    },
    {
      id: 'csharp-method-signature',
      name: 'Incorrect Method Signature / Missing Return (CS1501 / CS7036)',
      language: 'C#',
      category: 'Compilation Errors',
      difficulty: 'Beginner',
      topic: 'Methods & Overloads',
      errorType: 'Method Overload / Return Path Error',
      severity: 'Error',
      relatedConcept: 'Method parameters, overloads & return paths',
      specificity: 24,
      shortExplanation: 'A method call has the wrong number/types of arguments, or a method does not return a value on every path.',
      definition: 'Compiler errors `CS1501` (wrong argument count), `CS7036` (missing required parameter), or `CS0161` (not all code paths return a value).',
      simpleExplanation: 'Every call to a C# method must pass the required parameters in order, and any method with a return type (not `void`) must return a value in every branch.',
      commonCauses: [
        'Passing 1 argument to a method expecting 2 parameters.',
        'Returning inside an `if` block without returning in the `else` fallback.',
      ],
      incorrectCode: `static int DoublePositive(int n) {\n    if (n > 0) return n * 2;\n    // CS0161: missing return when n <= 0\n}`,
      correctedCode: `static int DoublePositive(int n) {\n    if (n > 0) return n * 2;\n    return 0;\n}`,
      stepByStepSolution: [
        'Match argument count and parameter types to the method signature.',
        'Ensure non-`void` methods have a `return` statement reachable on all branches.',
      ],
      preventionTips: [
        'Use guard clauses (`if (...) return ...;`) with a clear final default `return` at the bottom of methods.',
      ],
      learningTip: 'C# lets you provide optional default values like `int tax = 0`, which avoids CS1501 when callers omit optional parameters.',
      relatedErrorIds: ['csharp-type-conversion', 'csharp-missing-namespace'],
      matchPatterns: ['cs1501', 'cs7036', 'cs0161', 'no overload for method', 'not all code paths return a value'],
    },
    {
      id: 'csharp-collection-error',
      name: 'Collection Bounds / Key Error (ArgumentOutOfRange / KeyNotFound)',
      language: 'C#',
      category: 'Runtime Errors',
      difficulty: 'Intermediate',
      topic: 'Collections & Arrays',
      errorType: 'Collection Runtime Exception',
      severity: 'Fatal / Panic',
      relatedConcept: 'C# arrays, `List<T>`, `Dictionary<K,V>` & `foreach`',
      specificity: 24,
      shortExplanation: 'You accessed an invalid index in an array/`List`, a missing `Dictionary` key, or modified a collection during `foreach`.',
      definition: 'Runtime exception (`ArgumentOutOfRangeException`, `IndexOutOfRangeException`, `KeyNotFoundException`, or `InvalidOperationException`) on .NET collections.',
      simpleExplanation: 'Arrays use `.Length`, while `List<T>` uses `.Count`. Indexing beyond `Count - 1`, reading a missing Dictionary key directly, or removing items inside `foreach` throws an exception.',
      commonCauses: [
        'Using `i <= list.Count` instead of `i < list.Count`.',
        'Reading `dict["missing"]` directly instead of `dict.TryGetValue("missing", out var val)`.',
        'Calling `list.Remove(x)` inside a `foreach` loop.',
      ],
      incorrectCode: `var scores = new Dictionary<string, int> { ["Sam"] = 90 };\nConsole.WriteLine(scores["Alex"]); // KeyNotFoundException`,
      correctedCode: `var scores = new Dictionary<string, int> { ["Sam"] = 90 };\nif (scores.TryGetValue("Alex", out int score)) {\n    Console.WriteLine(score);\n}`,
      stepByStepSolution: [
        'Use `i < list.Count` (or `arr.Length`) for loop bounds.',
        'Use `TryGetValue` or `ContainsKey` before indexing a `Dictionary`.',
        'To filter items in a `List<T>`, use `list.RemoveAll(...)` or iterate backwards by index.',
      ],
      preventionTips: [
        'Prefer `TryGetValue` for dictionaries so missing keys never crash at runtime.',
      ],
      learningTip: 'In C#, arrays expose `.Length` while `List<T>` and `Dictionary<K,V>` expose `.Count`.',
      relatedErrorIds: ['csharp-null-reference', 'csharp-missing-namespace'],
      matchPatterns: ['argumentoutofrangeexception', 'indexoutofrangeexception', 'keynotfoundexception', 'collection was modified'],
    },
    {
      id: 'csharp-async-await',
      name: 'Async / Await Task Error (CS4033 / CS4014)',
      language: 'C#',
      category: 'Compilation Errors',
      difficulty: 'Intermediate',
      topic: 'Async & Tasks',
      errorType: 'Async Method / Task Signature Error',
      severity: 'Error',
      relatedConcept: 'C# async/await, `Task` & `Task<T>`',
      specificity: 26,
      shortExplanation:
        'You used `await` inside a synchronous method (`CS4033`), forgot to `await` an async call (`CS4014`), or blocked on `.Result`.',
      definition:
        'Compiler diagnostic `CS4033` (await requires `async` method returning `Task`/`Task<T>`) or warning `CS4014` (unawaited asynchronous call).',
      simpleExplanation:
        'Any C# method containing `await` must include the `async` keyword and return `Task` or `Task<T>` (avoid `async void` except for UI event handlers). Calling an async method without `await` lets exceptions go unnoticed.',
      commonCauses: [
        'Writing `await client.GetStringAsync(...)` inside `static void Main()` instead of `static async Task Main()`.',
        'Calling an `async` method without `await`, printing `System.Threading.Tasks.Task` instead of the value.',
        'Blocking synchronously with `.Result` or `.Wait()`, which can deadlock UI or ASP.NET threads.',
      ],
      incorrectCode: `static string LoadTitle() {\n    return await FetchTitleAsync(); // CS4033: method is not async Task<string>\n}`,
      correctedCode: `static async Task<string> LoadTitleAsync() {\n    return await FetchTitleAsync();\n}`,
      stepByStepSolution: [
        'Add `async` to the method declaration and change its return type from `void`/`T` to `Task` or `Task<T>`.',
        'Use `await` when calling async methods instead of `.Result` or `.Wait()`.',
      ],
      preventionTips: [
        'Name async methods ending with `Async` (e.g., `LoadUserAsync`) so callers immediately remember to `await` them.',
      ],
      learningTip:
        'In modern C# (C# 7.1+), `static async Task Main(string[] args)` is directly supported as an async entry point.',
      relatedErrorIds: ['csharp-method-signature', 'js-missing-await'],
      matchPatterns: [
        'cs4033',
        'cs4014',
        "the 'await' operator can only be used within an async method",
        'because this call is not awaited',
      ],
    },
    {
      id: 'csharp-oop-inheritance',
      name: 'OOP Access or Override Error (CS0122 / CS0534 / CS0115)',
      language: 'C#',
      category: 'Compilation Errors',
      difficulty: 'Intermediate',
      topic: 'OOP & Classes',
      errorType: 'Encapsulation / Inheritance Error',
      severity: 'Error',
      relatedConcept: 'Access modifiers (`public`/`private`), `virtual`, `override` & interfaces',
      specificity: 24,
      shortExplanation:
        'A member is `private` (`CS0122`), a subclass forgot an abstract/interface method (`CS0534`), or `override` has no matching base `virtual` method (`CS0115`).',
      definition:
        'Roslyn OOP diagnostics covering encapsulation (`CS0122`), missing abstract/interface implementations (`CS0534`/`CS0535`), and invalid `override` declarations (`CS0115`).',
      simpleExplanation:
        'In C#, class fields and methods default to `private` if you omit `public`/`protected`. Also, a subclass can only `override` a base method marked `virtual`, `abstract`, or `override`.',
      commonCauses: [
        'Forgetting `public` on a class field/method accessed from another class (`CS0122`).',
        'Inheriting an abstract class or interface without implementing all required methods (`CS0534`).',
        'Writing `override` on a method whose base method was not marked `virtual` (`CS0115`).',
      ],
      incorrectCode: `class Animal {\n    public void Speak() {}\n}\nclass Dog : Animal {\n    public override void Speak() {} // CS0115: Animal.Speak is not virtual!\n}`,
      correctedCode: `class Animal {\n    public virtual void Speak() {}\n}\nclass Dog : Animal {\n    public override void Speak() {}\n}`,
      stepByStepSolution: [
        'For `CS0122`: mark the member `public` or expose a controlled getter property.',
        'For `CS0534`/`CS0535`: implement every method defined in the base abstract class or interface with exact signature.',
        'For `CS0115`: mark the base class method `virtual` (or `abstract`).',
      ],
      preventionTips: [
        'Keep fields `private` and expose `public` properties (`public string Name { get; private set; }`).',
      ],
      learningTip:
        'C# methods are non-virtual by default—always mark base methods `virtual` if subclasses need `override`.',
      relatedErrorIds: ['csharp-method-signature', 'java-non-static-from-static'],
      matchPatterns: [
        'cs0122',
        'cs0534',
        'cs0535',
        'cs0115',
        'is inaccessible due to its protection level',
        'does not implement inherited abstract member',
        'no suitable method found to override',
      ],
    },
  ],
};
