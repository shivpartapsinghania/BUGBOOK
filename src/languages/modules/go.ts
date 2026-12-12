import { LanguageModuleDefinition } from '../types';

export const GO_LANGUAGE_MODULE: LanguageModuleDefinition = {
  id: 'go',
  name: 'Go',
  displayName: 'Go',
  supportStatus: 'supported',
  shortBadge: 'Go',
  accentColor: '#22D3EE',
  fileExtensions: ['.go'],
  supportedCategories: [
    'Syntax Errors',
    'Compilation Errors',
    'Runtime Errors',
    'Type Errors',
  ],
  aliases: {
    'go-undefined-identifier': ['undefined:', 'undeclared name'],
    'go-unused-variable': ['declared and not used'],
    'go-incorrect-import': ['imported and not used', 'could not import', 'cannot find package'],
    'go-type-mismatch': ['cannot use', 'mismatched types'],
    'go-missing-return': ['missing return'],
    'go-slice-map-error': ['index out of range', 'assignment to entry in nil map'],
    'go-goroutine-concurrency': ['all goroutines are asleep', 'deadlock!', 'send on closed channel', 'data race', 'waitgroup'],
    'go-interface-nil': ['does not implement', 'nil pointer dereference', 'invalid memory address'],
  },
  exampleErrorMessages: [
    {
      id: 'go-nil-map-example',
      label: 'Go Example',
      code: `package main\n\nfunc main() {\n    var scores map[string]int\n    scores["alice"] = 95\n}`,
      errorMessage: `panic: assignment to entry in nil map\nmain.go:5:18`,
      lineNumber: '5',
    },
  ],
  explanationTemplate: {
    summaryPrefix: 'Go compiler / runtime diagnostic identified:',
    fixChecklistLead: 'Follow these Go debugging steps:',
  },
  validationCapabilities: {
    patternDetection: true,
    staticCodeHeuristics: true,
    stackTraceLocationParsing: true,
    autoLanguageSuggestion: true,
    compilerVerified: false,
  },
  linePatterns: [
    /\.go:(\d+)(?::\d+)?/i,
    /line\s+(\d+)/i,
  ],
  symbolPatterns: [
    /undefined:\s*([A-Za-z_]\w*)/i,
    /([A-Za-z_]\w*)\s+declared and not used/i,
    /"([^"]+)"\s+imported and not used/i,
  ],
  autoDetectSignals: [
    { pattern: /\.go:\d+/i, weight: 50, reason: 'Go source location (.go:line)' },
    { pattern: /^\s*package\s+main\b/m, weight: 45, reason: 'Go package main declaration' },
    { pattern: /\bfunc\s+main\s*\(\s*\)/, weight: 40, reason: 'Go func main() entry point' },
    { pattern: /declared and not used/i, weight: 55, reason: 'Go strict unused variable compiler error' },
    { pattern: /imported and not used/i, weight: 55, reason: 'Go strict unused import compiler error' },
    { pattern: /assignment to entry in nil map/i, weight: 60, reason: 'Go nil map runtime panic' },
    { pattern: /all goroutines are asleep - deadlock!/i, weight: 65, reason: 'Go goroutine/channel deadlock panic' },
  ],
  runStaticChecks: ({ code }) => {
    if (!code) return null;

    if (
      /\bvar\s+\w+\s+map\[[^\]]+\]/.test(code) &&
      !/\bmake\s*\(\s*map\[/.test(code) &&
      /\w+\[[^\]]+\]\s*=/.test(code)
    ) {
      const lines = code.split('\n');
      const idx = lines.findIndex((l) => /\w+\[[^\]]+\]\s*=/.test(l) && !/make\s*\(/.test(l));
      return {
        errorId: 'go-slice-map-error',
        scoreBoost: 50,
        lineNumber: idx >= 0 ? idx + 1 : undefined,
        hint: 'A map declared with `var m map[K]V` is nil until initialized with `make(map[K]V)`. Assigning keys into a nil map causes a runtime panic.',
        severity: 'Fatal / Panic',
      };
    }

    // Detect unbuffered channel send + receive in the same function without a goroutine
    if (
      /\bmake\s*\(\s*chan\s+[^,)]+\s*\)/.test(code) &&
      !/\bgo\s+/.test(code) &&
      /\w+\s*<-\s*[^<\s]/.test(code)
    ) {
      const lines = code.split('\n');
      const idx = lines.findIndex((l) => /\w+\s*<-\s*[^<\s]/.test(l));
      return {
        errorId: 'go-goroutine-concurrency',
        scoreBoost: 48,
        lineNumber: idx >= 0 ? idx + 1 : undefined,
        hint: 'Sending to an unbuffered channel (`ch <- val`) in the same goroutine without another active receiver goroutine blocks forever and triggers a deadlock.',
        severity: 'Fatal / Panic',
      };
    }

    return null;
  },
  buildTopicRecommendation: ({ topic, totalCount, unsolvedCount }) => {
    if (topic === 'Slices & Maps') {
      return {
        message: `You recorded ${totalCount} Go slice/map issue${totalCount > 1 ? 's' : ''}${unsolvedCount > 0 ? ` (${unsolvedCount} unsolved)` : ''}.`,
        actionHint: 'Always initialize maps with `make(map[K]V)` or literal `map[K]V{}` and check slice bounds (`i < len(s)`).',
      };
    }
    if (topic === 'Variables') {
      return {
        message: `You ran into ${totalCount} Go identifier/unused variable compiler error${totalCount > 1 ? 's' : ''}.`,
        actionHint: 'Go rejects unused variables and imports as compile errors—remove dead variables or use `_` intentionally.',
      };
    }
    return null;
  },
  topicRules: [
    {
      topic: 'Slices & Maps',
      priority: 1,
      strongKeywords: ['nil map', 'index out of range', 'slice', 'map['],
      codeOrBodyKeywords: ['make(', 'append(', 'len('],
    },
    {
      topic: 'Variables',
      priority: 2,
      strongKeywords: ['declared and not used', 'undefined:', 'undeclared'],
      codeOrBodyKeywords: [':=', 'var '],
    },
    {
      topic: 'Modules & Imports',
      priority: 3,
      strongKeywords: ['imported and not used', 'could not import', 'cannot find package'],
      codeOrBodyKeywords: ['import', 'go.mod'],
    },
    {
      topic: 'Types & Casting',
      priority: 4,
      strongKeywords: ['cannot use', 'mismatched types', 'type mismatch'],
      codeOrBodyKeywords: ['int64', 'float64', 'string('],
      fallbackCategories: ['Type Errors'],
    },
    {
      topic: 'Functions',
      priority: 5,
      strongKeywords: ['missing return', 'return statement'],
      codeOrBodyKeywords: ['func ', 'return'],
    },
    {
      topic: 'Concurrency & Goroutines',
      priority: 6,
      strongKeywords: ['deadlock', 'goroutine', 'closed channel', 'data race', 'waitgroup'],
      codeOrBodyKeywords: ['go func', 'chan ', '<-', 'sync.waitgroup'],
    },
    {
      topic: 'Interfaces & Pointers',
      priority: 7,
      strongKeywords: ['does not implement', 'nil pointer dereference', 'invalid memory address'],
      codeOrBodyKeywords: ['interface{', 'interface {', '*'],
    },
  ],
  errorLibraryItems: [
    {
      id: 'go-undefined-identifier',
      name: 'undefined identifier',
      language: 'Go',
      category: 'Compilation Errors',
      difficulty: 'Beginner',
      specificity: 20,
      topic: 'Variables',
      errorType: 'Undeclared Symbol Error',
      severity: 'Error',
      relatedConcept: 'Go lexical scope & exported capitalization',
      shortExplanation:
        'Go could not find a variable, function, or package symbol in the current scope.',
      definition:
        'A compile-time error reported by the Go compiler when an identifier has not been declared, imported, or exported in the current lexical scope.',
      simpleExplanation:
        'In Go, a name might be missing because of a typo, because it was declared inside an `if`/`for` block, because you forgot `fmt.` before `Println`, or because an identifier in another package starts with a lowercase letter (making it unexported/private).',
      commonCauses: [
        'Spelling or capitalization typo (e.g., `fmt.println` instead of `fmt.Println`).',
        'Declaring a variable with `:=` inside an `if` block and trying to read it outside.',
        'Trying to call a lowercase (unexported) function from a different package.',
      ],
      incorrectCode: `package main\nimport "fmt"\n\nfunc main() {\n    fmt.println("Hello Go") // Exported names must start with uppercase!\n}`,
      correctedCode: `package main\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello Go")\n}`,
      stepByStepSolution: [
        'Check the exact symbol after `undefined:` for spelling and capitalization.',
        'Remember exported Go package functions/fields start with an uppercase letter (`fmt.Println`, `strings.Split`).',
        'Ensure variables created with `:=` are declared in the outer scope if needed after an `if` block.',
      ],
      preventionTips: [
        'Use `var x int` before an `if/else` when both branches assign to `x`.',
        'Notice that `=` inside `if` reassigns outer variables, whereas `:=` creates a brand-new shadowed inner variable.',
      ],
      learningTip:
        'In Go, capitalization is visibility: `Println` is public (exported), while `println` is private to its package.',
      relatedErrorIds: ['go-unused-variable', 'go-incorrect-import', 'java-cannot-find-symbol'],
      matchPatterns: ['undefined:', 'undeclared name'],
    },
    {
      id: 'go-unused-variable',
      name: 'declared and not used',
      language: 'Go',
      category: 'Compilation Errors',
      difficulty: 'Beginner',
      specificity: 26,
      topic: 'Variables',
      errorType: 'Unused Local Variable Error',
      severity: 'Error',
      relatedConcept: 'Go strict clean-code compiler rule',
      shortExplanation:
        'Go refuses to compile because you created a local variable and never read its value.',
      definition:
        'A deliberate Go compile-time error triggered when a local variable is declared in a function block without being referenced anywhere after declaration.',
      simpleExplanation:
        'Unlike most languages that only show a warning, Go turns unused variables into a hard build error. Also watch out for accidentally shadowing an outer variable with `:=` inside an `if` block!',
      commonCauses: [
        'Declaring a temporary variable while debugging and forgetting to remove it.',
        'Capturing both values from a loop or function (`idx, val := ...`) when you only need `val`.',
        'Accidentally writing `:=` instead of `=` inside an `if` block, creating a new unused inner variable.',
      ],
      incorrectCode: `package main\nimport "fmt"\n\nfunc main() {\n    items := []string{"a", "b"}\n    for i, item := range items {\n        fmt.Println(item) // Compile error: i declared and not used!\n    }\n}`,
      correctedCode: `package main\nimport "fmt"\n\nfunc main() {\n    items := []string{"a", "b"}\n    for _, item := range items {\n        fmt.Println(item)\n    }\n}`,
      stepByStepSolution: [
        'Either use the variable as intended or delete the declaration.',
        'For ignored return values or loop indices, replace the variable name with the blank identifier `_`.',
        'If updating an outer variable inside `if`/`for`, change `:=` to `=` so you do not create a new inner variable.',
      ],
      preventionTips: [
        'Use `_` (blank identifier) for values you intentionally discard: `for _, v := range list`.',
      ],
      learningTip:
        'Seeing `declared and not used` right after using `:=` inside an `if` usually means you accidentally shadowed an outer variable instead of updating it with `=`.',
      relatedErrorIds: ['go-incorrect-import', 'go-undefined-identifier'],
      matchPatterns: ['declared and not used'],
    },
    {
      id: 'go-incorrect-import',
      name: 'Unused or missing import',
      language: 'Go',
      category: 'Compilation Errors',
      difficulty: 'Beginner',
      specificity: 24,
      topic: 'Modules & Imports',
      errorType: 'Import / Package Resolution Error',
      severity: 'Error',
      relatedConcept: 'Go module & import hygiene',
      shortExplanation:
        'A package was imported without being used, or the Go compiler could not locate the package path.',
      definition:
        'A Go build error caused either by importing a package whose symbols are unused (`imported and not used`), or by specifying a nonexistent/uninitialized module path.',
      simpleExplanation:
        'Just like unused variables, Go refuses to compile if you leave an unused `import "fmt"` at the top of a file. Or if a package path is wrong or `go.mod` is missing, Go cannot find it.',
      commonCauses: [
        'Leaving `import "fmt"` at the top after removing `fmt.Println()` debug statements.',
        'Typo in standard library or module import path (Go imports use forward slashes and double quotes).',
        'Running outside a module without `go mod init`.',
      ],
      incorrectCode: `package main\nimport (\n    "fmt"\n    "math" // Not used anywhere!\n)\n\nfunc main() {\n    fmt.Println("Ready")\n}`,
      correctedCode: `package main\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Ready")\n}`,
      stepByStepSolution: [
        'Remove any unused import line reported by `imported and not used`.',
        'Run `goimports` or your editor Save action to clean up imports automatically.',
        'For external packages, verify `go.mod` exists (`go mod init <name>`) and run `go mod tidy`.',
      ],
      preventionTips: [
        'Enable Go auto-format (`gofmt` / `goimports`) on save in your editor.',
      ],
      learningTip:
        'Go enforces zero dead code at compile time—no unused imports and no unused local variables.',
      relatedErrorIds: ['go-unused-variable', 'go-undefined-identifier'],
      matchPatterns: [
        'imported and not used',
        'could not import',
        'cannot find package',
        'is not in std',
      ],
    },
    {
      id: 'go-type-mismatch',
      name: 'Type mismatch (cannot use X as Y)',
      language: 'Go',
      category: 'Type Errors',
      difficulty: 'Beginner',
      specificity: 22,
      topic: 'Types & Casting',
      errorType: 'Strict Type Conversion Error',
      severity: 'Error',
      relatedConcept: 'Go explicit type conversions',
      shortExplanation:
        'Go does not implicitly convert between different numeric or named types (not even int and int64 or float64).',
      definition:
        'A compile-time type error raised when an expression type does not exactly match the target variable, operator operand, or function parameter type.',
      simpleExplanation:
        'In Go, `int` and `int64` are completely separate types, and `int` cannot be added directly to `float64`. You must convert explicitly using `float64(x)` or `int(y)`.',
      commonCauses: [
        'Mixing `int` and `float64` in arithmetic (`total / count` where one is `float64` and one is `int`).',
        'Passing `int` where a function requires `int64` or `uint`.',
        'Trying to convert `int` to `string` with `string(65)` (which produces `"A"` instead of `"65"`—use `strconv.Itoa(65)`!).',
      ],
      incorrectCode: `package main\nimport "fmt"\n\nfunc main() {\n    count := 4\n    price := 9.5\n    total := count * price // invalid operation: mismatched types int and float64\n    fmt.Println(total)\n}`,
      correctedCode: `package main\nimport "fmt"\n\nfunc main() {\n    count := 4\n    price := 9.5\n    total := float64(count) * price\n    fmt.Println(total)\n}`,
      stepByStepSolution: [
        'Read both types shown in `mismatched types X and Y` or `cannot use X (type A) as type B`.',
        'Explicitly convert with `TargetType(value)`—such as `float64(count)` or `int64(id)`.',
        'To turn numbers into text strings, use `strconv.Itoa(n)` or `fmt.Sprintf("%d", n)`, never `string(n)`.',
      ],
      preventionTips: [
        'Keep numeric types consistent across related structs and functions.',
        'Remember Go has zero implicit numeric widening—even `int32` to `int64` needs `int64(val)`.',
      ],
      learningTip:
        'Never use `string(num)` to format integers as text in Go—it converts the number as a Unicode code point; use `strconv.Itoa(num)` instead.',
      relatedErrorIds: ['go-missing-return', 'cpp-type-mismatch', 'csharp-type-conversion'],
      matchPatterns: [
        'cannot use .* as .* value',
        'mismatched types',
        'cannot convert',
        'invalid operation: .* mismatched types',
      ],
    },
    {
      id: 'go-missing-return',
      name: 'missing return at end of function',
      language: 'Go',
      category: 'Compilation Errors',
      difficulty: 'Beginner',
      specificity: 26,
      topic: 'Functions',
      errorType: 'Control-Flow Return Error',
      severity: 'Error',
      relatedConcept: 'Exhaustive return paths in Go functions',
      shortExplanation:
        'A Go function declared with a return type can reach its closing `}` without returning a value.',
      definition:
        'A compile-time control-flow error emitted when a non-void Go function lacks a guaranteed `return` statement along every possible execution path.',
      simpleExplanation:
        'Even if your `if / else` or loop looks like it handles every case, Go requires a clear `return` statement at the end of the function block (or inside an explicit `else`).',
      commonCauses: [
        'Returning only inside `if` without an `else` or final fallback `return`.',
        'Writing a `for` or `switch` statement without a terminating `return` after the block.',
      ],
      incorrectCode: `package main\n\nfunc statusLabel(ok bool) string {\n    if ok {\n        return "Ready"\n    }\n    // Error: missing return at end of function!\n}`,
      correctedCode: `package main\n\nfunc statusLabel(ok bool) string {\n    if ok {\n        return "Ready"\n    }\n    return "Pending"\n}`,
      stepByStepSolution: [
        'Check the function signature to confirm what type(s) it must return.',
        'Trace all branches (`if`, `else`, `switch`) to find the path that skips `return`.',
        'Add a final `return` value at the bottom of the function body.',
      ],
      preventionTips: [
        'Prefer early returns (`if !ok { return "Pending" }`) followed by the main `return` at the bottom.',
      ],
      learningTip:
        'In Go, early-return guard clauses keep functions flat and guarantee the compiler always sees a final `return`.',
      relatedErrorIds: ['go-type-mismatch', 'csharp-method-signature'],
      matchPatterns: ['missing return', 'missing return at end of function'],
    },
    {
      id: 'go-slice-map-error',
      name: 'Slice index out of range / Nil map panic',
      language: 'Go',
      category: 'Runtime Errors',
      difficulty: 'Intermediate',
      specificity: 24,
      topic: 'Slices & Maps',
      errorType: 'Nil Map / Bounds Panic',
      severity: 'Fatal / Panic',
      relatedConcept: 'Slice capacity vs length and map allocation',
      shortExplanation:
        'Your program panicked either by indexing past a slice’s length or by writing into an uninitialized (`nil`) map.',
      definition:
        'A Go runtime panic triggered by out-of-bounds slice indexing (`runtime error: index out of range`) or inserting a key into a zero-value `nil` map (`assignment to entry in nil map`).',
      simpleExplanation:
        'In Go, you can safely *read* from a `nil` map (`var m map[string]int`), which misleads beginners—but as soon as you *write* `m["a"] = 1`, Go panics! Always initialize maps with `make(map[string]int)` or `map[string]int{}`.',
      commonCauses: [
        'Declaring `var scores map[string]int` without `make(map[string]int)` before assigning keys.',
        'Allocating a slice with `make([]int, 0, 5)` (length 0, capacity 5) and writing `s[0] = 1` instead of `append(s, 1)`.',
        'Looping `for i := 0; i <= len(s); i++` instead of `< len(s)`.',
      ],
      incorrectCode: `package main\n\nfunc main() {\n    var scores map[string]int // nil map!\n    scores["alice"] = 95       // panic: assignment to entry in nil map\n}`,
      correctedCode: `package main\n\nfunc main() {\n    scores := make(map[string]int)\n    scores["alice"] = 95\n}`,
      stepByStepSolution: [
        'For nil map panics: replace `var m map[K]V` with `m := make(map[K]V)` or `m := map[K]V{}`.',
        'For slice index out of range: check `len(slice)` before reading `slice[i]`, or use `append()` to grow empty slices.',
      ],
      preventionTips: [
        'Always initialize maps using `make(...)` or `{}` literal syntax at declaration.',
        'Use `for i, v := range slice` instead of manual index math whenever possible.',
      ],
      learningTip:
        'In Go, a `nil` slice works smoothly with `append()`, whereas a `nil` map CANNOT be written to until allocated with `make()`.',
      relatedErrorIds: ['go-type-mismatch', 'java-array-index-out-of-bounds', 'python-index-error'],
      matchPatterns: [
        'assignment to entry in nil map',
        'index out of range',
        'slice bounds out of range',
      ],
    },
    {
      id: 'go-goroutine-concurrency',
      name: 'Goroutine Deadlock / Channel Panic',
      language: 'Go',
      category: 'Runtime Errors',
      difficulty: 'Intermediate',
      specificity: 28,
      topic: 'Concurrency & Goroutines',
      errorType: 'Concurrency Deadlock / Race',
      severity: 'Fatal / Panic',
      relatedConcept: 'Goroutines, channels & sync.WaitGroup',
      shortExplanation:
        'All goroutines are blocked waiting on channels or locks (`deadlock!`), a closed channel was sent to, or concurrent access triggered a data race.',
      definition:
        'A Go runtime fatal error (`all goroutines are asleep - deadlock!`) or panic (`send on closed channel`) caused by uncoordinated goroutines or blocking unbuffered channels.',
      simpleExplanation:
        'An unbuffered Go channel (`make(chan int)`) requires a sender AND a receiver ready at the same moment. Sending to it before starting a `go func()` receiver—or forgetting `wg.Done()`—freezes the program.',
      commonCauses: [
        'Sending (`ch <- val`) on an unbuffered channel in `main` before any receiver goroutine is running.',
        'Forgetting `defer wg.Done()` inside a goroutine while `wg.Wait()` waits forever.',
        'Sending on a channel that was already closed with `close(ch)` or sharing a map across goroutines without a `sync.Mutex`.',
      ],
      incorrectCode: `package main\n\nfunc main() {\n    ch := make(chan string)\n    ch <- "ping" // Blocks forever: no goroutine is receiving!\n}`,
      correctedCode: `package main\nimport "fmt"\n\nfunc main() {\n    ch := make(chan string, 1) // Or receive in a separate goroutine\n    ch <- "ping"\n    fmt.Println(<-ch)\n}`,
      stepByStepSolution: [
        'Check whether the blocked channel needs a separate `go func()` sender/receiver or a buffered capacity (`make(chan T, N)`).',
        'Verify every `wg.Add(1)` has a matching `defer wg.Done()` inside the launched goroutine.',
        'Run `go test -race ./...` to catch unsynchronized shared memory writes.',
      ],
      preventionTips: [
        'Close channels only from the sender side, never from receivers.',
        'Protect shared maps or counters accessed by multiple goroutines with `sync.Mutex`.',
      ],
      learningTip:
        'Unbuffered channels synchronize two goroutines directly; if only one goroutine touches both ends sequentially, either use a goroutine or give the channel a buffer size.',
      relatedErrorIds: ['go-slice-map-error', 'go-interface-nil'],
      matchPatterns: [
        'all goroutines are asleep - deadlock',
        'deadlock!',
        'send on closed channel',
        'warning: data race',
        'sync: negative waitgroup counter',
      ],
    },
    {
      id: 'go-interface-nil',
      name: 'Interface / Nil Pointer Dereference Error',
      language: 'Go',
      category: 'Type Errors',
      difficulty: 'Intermediate',
      specificity: 24,
      topic: 'Interfaces & Pointers',
      errorType: 'Interface Satisfaction / Nil Pointer',
      severity: 'Error',
      relatedConcept: 'Go structural interfaces, pointer receivers & nil checks',
      shortExplanation:
        'A type is missing a required interface method (or uses a pointer receiver), or code dereferenced a `nil` pointer/interface.',
      definition:
        'A compile-time interface mismatch (`does not implement X (missing method Y)`) or runtime nil pointer dereference (`invalid memory address or nil pointer dereference`).',
      simpleExplanation:
        'In Go, interfaces are satisfied automatically when a type implements every method with the exact signature. Watch out for pointer receivers (`func (u *User) Speak()`) vs value receivers, and always check `if ptr != nil` (and `if err != nil`) before reading fields.',
      commonCauses: [
        'Passing a value `User{}` when the method is defined on a pointer receiver `(*User)`—pass `&User{}` instead.',
        'Dereferencing a pointer returned after an error without checking `if err != nil { return }` first.',
      ],
      incorrectCode: `type Greeter interface {\n    Greet() string\n}\ntype Person struct{ Name string }\nfunc (p *Person) Greet() string { return p.Name }\n\nfunc main() {\n    var g Greeter = Person{Name: "Ada"} // Person does not implement Greeter (*Person does)\n}`,
      correctedCode: `type Greeter interface {\n    Greet() string\n}\ntype Person struct{ Name string }\nfunc (p *Person) Greet() string { return p.Name }\n\nfunc main() {\n    var g Greeter = &Person{Name: "Ada"}\n    _ = g.Greet()\n}`,
      stepByStepSolution: [
        'Check the compiler note right after `does not implement`: it tells you whether a method is missing or has a pointer receiver.',
        'Pass `&value` when assigning to an interface implemented on `*T`.',
        'For `nil pointer dereference` panics, check `if err != nil` and `if ptr != nil` before accessing fields.',
      ],
      preventionTips: [
        'Add compile-time assertions like `var _ MyInterface = (*MyType)(nil)` when building interface implementations.',
      ],
      learningTip:
        'Pointer receiver methods belong to `*T`, not `T`—so if `Greet()` has `(p *Person)`, only `&Person{}` implements the interface.',
      relatedErrorIds: ['go-type-mismatch', 'go-goroutine-concurrency'],
      matchPatterns: [
        'does not implement',
        'invalid memory address or nil pointer dereference',
        'nil pointer dereference',
      ],
    },
  ],
};
