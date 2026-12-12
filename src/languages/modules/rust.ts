import { LanguageModuleDefinition } from '../types';

export const RUST_LANGUAGE_MODULE: LanguageModuleDefinition = {
  id: 'rust',
  name: 'Rust',
  displayName: 'Rust',
  supportStatus: 'supported',
  shortBadge: 'Rs',
  accentColor: '#FB923C',
  fileExtensions: ['.rs'],
  supportedCategories: [
    'Syntax Errors',
    'Compilation Errors',
    'Runtime Errors',
    'Type Errors',
  ],
  aliases: {
    'rust-borrow-checker': ['e0502', 'e0499', 'cannot borrow', 'mutable borrow occurs here'],
    'rust-ownership-moved': ['e0382', 'e0507', 'borrow of moved value', 'use of moved value', 'value borrowed here after move'],
    'rust-type-mismatch': ['e0308', 'mismatched types', 'expected `', 'found `'],
    'rust-missing-trait-bound': ['e0277', 'the trait bound', 'is not implemented for'],
    'rust-lifetime-error': ['e0106', 'e0597', 'does not live long enough', 'missing lifetime specifier'],
    'rust-mutability-error': ['e0384', 'e0596', 'cannot assign twice to immutable variable', 'cannot borrow .* as mutable'],
  },
  exampleErrorMessages: [
    {
      id: 'rust-moved-value-example',
      label: 'Rust Example',
      code: `fn main() {\n    let name = String::from("BugBook");\n    let copy_ref = name;\n    println!("{}", name);\n}`,
      errorMessage: `error[E0382]: borrow of moved value: \`name\`\n --> src/main.rs:4:20`,
      lineNumber: '4',
    },
  ],
  explanationTemplate: {
    summaryPrefix: 'Rust compiler / borrow-checker diagnostic identified:',
    fixChecklistLead: 'Follow these Rust ownership & type steps:',
  },
  validationCapabilities: {
    patternDetection: true,
    staticCodeHeuristics: true,
    stackTraceLocationParsing: true,
    autoLanguageSuggestion: true,
    compilerVerified: false,
  },
  linePatterns: [
    /-->\s*[^\s:]+\.rs:(\d+)(?::\d+)?/i,
    /\.rs:(\d+)(?::\d+)?/i,
    /line\s+(\d+)/i,
  ],
  symbolPatterns: [
    /borrow of moved value:\s*`([^`]+)`/i,
    /use of moved value:\s*`([^`]+)`/i,
    /cannot assign twice to immutable variable\s*`([^`]+)`/i,
    /cannot borrow\s*`([^`]+)`/i,
  ],
  autoDetectSignals: [
    { pattern: /error\[E\d{4}\]/i, weight: 75, reason: 'Rust rustc error code (error[E...])' },
    { pattern: /\.rs:\d+/i, weight: 50, reason: 'Rust source path (.rs:line)' },
    { pattern: /borrow of moved value|cannot borrow .* as mutable/i, weight: 60, reason: 'Rust borrow checker diagnostic' },
    { pattern: /\bfn\s+main\s*\(\s*\)\s*\{/, weight: 30, reason: 'Rust fn main() syntax' },
    { pattern: /\bprintln!\s*\(/, weight: 40, reason: 'Rust println! macro call' },
  ],
  disambiguateScore: ({ entryId, lowerMsg }) => {
    if (entryId === 'rust-ownership-moved' && (lowerMsg.includes('e0382') || lowerMsg.includes('e0507') || lowerMsg.includes('moved value'))) {
      return 45;
    }
    if (entryId === 'rust-borrow-checker' && (lowerMsg.includes('e0502') || lowerMsg.includes('e0499'))) {
      return 45;
    }
    if (entryId === 'rust-mutability-error' && (lowerMsg.includes('e0384') || lowerMsg.includes('e0596') || lowerMsg.includes('immutable'))) {
      return 45;
    }
    if (entryId === 'rust-type-mismatch' && lowerMsg.includes('e0308')) {
      return 45;
    }
    if (entryId === 'rust-missing-trait-bound' && lowerMsg.includes('e0277')) {
      return 45;
    }
    if (entryId === 'rust-lifetime-error' && (lowerMsg.includes('e0106') || lowerMsg.includes('e0597'))) {
      return 45;
    }
    return 0;
  },
  runStaticChecks: ({ code }) => {
    if (!code) return null;

    if (/\bfn\s+\w+\([^)]*&[^)]*\)\s*->\s*&(?!static)\w+/.test(code)) {
      return {
        errorId: 'rust-lifetime-error',
        scoreBoost: 45,
        hint: 'Function signature returns a reference `&T` across multiple input references without explicit lifetime parameters (`\'a`).',
        severity: 'Error',
      };
    }

    return null;
  },
  buildTopicRecommendation: ({ topic, totalCount, unsolvedCount }) => {
    if (topic === 'Ownership & Borrowing') {
      return {
        message: `You logged ${totalCount} Rust ownership or borrow-checker error${totalCount > 1 ? 's' : ''}${unsolvedCount > 0 ? ` (${unsolvedCount} unsolved)` : ''}.`,
        actionHint: 'Pass references (`&value`) when functions only need to read data instead of moving ownership.',
      };
    }
    if (topic === 'Types & Traits') {
      return {
        message: `You logged ${totalCount} Rust type or trait-bound mistake${totalCount > 1 ? 's' : ''}.`,
        actionHint: 'Remember `let x = 5;` returns `()` if you put a semicolon on a block’s final expression!',
      };
    }
    return null;
  },
  topicRules: [
    {
      topic: 'Ownership & Borrowing',
      priority: 1,
      strongKeywords: ['e0382', 'e0502', 'e0499', 'e0507', 'moved value', 'cannot borrow', 'borrow'],
      codeOrBodyKeywords: ['&mut', '.clone()', 'ownership'],
    },
    {
      topic: 'Lifetimes',
      priority: 2,
      strongKeywords: ['e0106', 'e0597', 'lifetime', 'does not live long enough'],
      codeOrBodyKeywords: ["'a", "'static"],
    },
    {
      topic: 'Mutability',
      priority: 3,
      strongKeywords: ['e0384', 'e0596', 'immutable', 'mut'],
      codeOrBodyKeywords: ['let mut'],
    },
    {
      topic: 'Types & Traits',
      priority: 4,
      strongKeywords: ['e0308', 'e0277', 'mismatched types', 'trait bound', 'is not implemented'],
      codeOrBodyKeywords: ['derive(', 'display', 'debug', 'string', '&str'],
      fallbackCategories: ['Type Errors'],
    },
  ],
  errorLibraryItems: [
    {
      id: 'rust-borrow-checker',
      name: 'Borrow checker conflict (E0502 / E0499)',
      language: 'Rust',
      category: 'Compilation Errors',
      difficulty: 'Intermediate',
      specificity: 26,
      topic: 'Ownership & Borrowing',
      errorType: 'Aliasing / Mutable Borrow Conflict',
      severity: 'Error',
      relatedConcept: 'Rust aliasing XOR mutability rule',
      shortExplanation:
        'You tried to borrow a value mutably while another active reference (immutable or mutable) still exists.',
      definition:
        'A compile-time borrow-checker error (`E0502` or `E0499`) enforcing Rust’s aliasing rule: a value may have either any number of immutable references (`&T`) OR at most one mutable reference (`&mut T`), never both simultaneously.',
      simpleExplanation:
        'Imagine someone reading a book while another person tries to erase and rewrite sentences at the exact same time. Rust prevents data races by blocking mutable borrows (`&mut`) while any earlier borrow is still used later in the function.',
      commonCauses: [
        'Holding an immutable reference (`let first = &vec[0];`) and mutating `vec.push(...)` before `first` is done being used.',
        'Creating two `&mut` references to the same variable at the same time (`E0499`).',
        'Reading a struct field inside a method call that mutates `self`.',
      ],
      incorrectCode: `fn main() {\n    let mut nums = vec![1, 2, 3];\n    let first = &nums[0];   // Immutable borrow\n    nums.push(4);           // E0502: mutable borrow while borrowed!\n    println!("{}", first);  // Immutable borrow still used here\n}`,
      correctedCode: `fn main() {\n    let mut nums = vec![1, 2, 3];\n    let first = nums[0]; // Copy integer value instead of holding a borrow\n    nums.push(4);\n    println!("{}", first);\n}`,
      stepByStepSolution: [
        'Read where rustc highlights BOTH the first borrow and the second conflicting mutable borrow.',
        'Finish using the immutable reference (print/copy it) *before* calling `.push()` or mutating the container.',
        'If storing a small `Copy` value like `i32`, copy it instead of borrowing `&vec[0]`.',
      ],
      preventionTips: [
        'Keep reference lifetimes as short as possible—finish reading before mutating.',
        'Only keep one `&mut` borrow active at a time.',
      ],
      learningTip:
        'In modern Rust (NLL), a borrow ends at its *last usage*—simply reordering `println!("{}", first)` above `nums.push(4)` often fixes `E0502`!',
      relatedErrorIds: ['rust-ownership-moved', 'rust-mutability-error', 'rust-lifetime-error'],
      matchPatterns: [
        'e0502',
        'e0499',
        'cannot borrow .* as mutable because it is also borrowed as immutable',
        'cannot borrow .* as mutable more than once at a time',
      ],
    },
    {
      id: 'rust-ownership-moved',
      name: 'Use of moved value (E0382 / E0507)',
      language: 'Rust',
      category: 'Compilation Errors',
      difficulty: 'Beginner',
      specificity: 26,
      topic: 'Ownership & Borrowing',
      errorType: 'Ownership Transfer Error',
      severity: 'Error',
      relatedConcept: 'Move semantics & borrowing (&T)',
      shortExplanation:
        'You tried to use a variable after ownership of its value had already moved to another variable or function.',
      definition:
        'A compile-time ownership error (`E0382` or `E0507`) raised when code accesses a non-`Copy` value (like `String` or `Vec<T>`) after it was moved into another binding, function parameter, or loop.',
      simpleExplanation:
        'Types like `String` and `Vec` have a single owner in Rust. Writing `let b = a;` or calling `consume(a)` hands ownership of `a` away—so `a` cannot be used afterward unless you pass a reference `&a` or `.clone()`.',
      commonCauses: [
        'Passing a `String` or `Vec` directly by value into a function (`fn print_name(s: String)`), then using it again.',
        'Looping `for item in my_vec` (which consumes `my_vec`) instead of `for item in &my_vec`.',
        'Reassigning `let b = a;` and reading `a` afterward.',
      ],
      incorrectCode: `fn main() {\n    let name = String::from("BugBook");\n    let copy_ref = name;    // Ownership moves to copy_ref\n    println!("{}", name);   // E0382: borrow of moved value!\n}`,
      correctedCode: `fn main() {\n    let name = String::from("BugBook");\n    let borrowed = &name;   // Borrow instead of moving\n    println!("{}", name);\n    println!("{}", borrowed);\n}`,
      stepByStepSolution: [
        'Find where the value moved (indicated by "value moved here" in the compiler output).',
        'If the receiver only reads data, change it to borrow a reference (`&name` or `&my_vec`).',
        'If you genuinely need two independent owned copies, call `name.clone()`.',
      ],
      preventionTips: [
        'Function parameters should take `&str` or `&[T]` rather than `String` or `Vec<T>` when they only read data.',
        'Use `for item in &items` when you want to keep using `items` after the loop.',
      ],
      learningTip:
        'Every heap value (`String`, `Vec`) has exactly one owner. Lend it with `&` when you still want to keep it!',
      relatedErrorIds: ['rust-borrow-checker', 'rust-mutability-error'],
      matchPatterns: [
        'e0382',
        'e0507',
        'borrow of moved value',
        'use of moved value',
        'cannot move out of .* which is behind a shared reference',
      ],
    },
    {
      id: 'rust-type-mismatch',
      name: 'Mismatched types (E0308)',
      language: 'Rust',
      category: 'Type Errors',
      difficulty: 'Beginner',
      specificity: 24,
      topic: 'Types & Traits',
      errorType: 'Strict Type / Semicolon Expression Error',
      severity: 'Error',
      relatedConcept: 'Expressions vs statements & String vs &str',
      shortExplanation:
        'Rust expected one exact type (for example `i32` or `String`), but your expression produced another (often `()` or `&str`).',
      definition:
        'A compile-time type error (`E0308`) thrown when an expression’s inferred type does not match the expected variable annotation, match arm, or function return type.',
      simpleExplanation:
        'Two classic beginner traps trigger `E0308`: (1) adding an accidental `;` on the last line of a function (turning its return type into `()` empty unit), and (2) mixing `&str` string slices (`"hi"`) with owned `String`s (`String::from("hi")`).',
      commonCauses: [
        'Putting a semicolon `;` on the final expression of a function that returns a value (`expected i32, found ()`).',
        'Passing `&str` (`"hello"`) where a `String` is expected (missing `.to_string()`).',
        'Returning `Option<T>` or `Result<T, E>` without matching/`?` unwrapping.',
      ],
      incorrectCode: `fn add_one(x: i32) -> i32 {\n    x + 1; // Semicolon turns this into (), causing E0308!\n}`,
      correctedCode: `fn add_one(x: i32) -> i32 {\n    x + 1 // No semicolon on final return expression\n}`,
      stepByStepSolution: [
        'Read the two lines: `expected X, found Y`.',
        'If `found ()` appears at the end of a function or block, remove the trailing semicolon `;` on the last expression.',
        'If converting `&str` to `String`, call `.to_string()` or `String::from(...)`; if converting `String` to `&str`, borrow `&my_string`.',
      ],
      preventionTips: [
        'Remember: expressions WITHOUT `;` return a value; statements WITH `;` evaluate to `()`.',
        'Use `as` or `.try_into()` for explicit numeric conversions (`i32` vs `usize`).',
      ],
      learningTip:
        'In Rust, `expected i32, found ()` almost always means an extra semicolon at the end of your function’s last line!',
      relatedErrorIds: ['rust-missing-trait-bound', 'go-type-mismatch'],
      matchPatterns: ['e0308', 'mismatched types'],
    },
    {
      id: 'rust-missing-trait-bound',
      name: 'Trait bound not satisfied (E0277)',
      language: 'Rust',
      category: 'Type Errors',
      difficulty: 'Intermediate',
      specificity: 26,
      topic: 'Types & Traits',
      errorType: 'Missing Trait Implementation Error',
      severity: 'Error',
      relatedConcept: 'Traits (`Debug`, `Display`, `Clone`, `PartialEq`)',
      shortExplanation:
        'You tried to perform an operation (like printing with `{}` or `{:?}`, comparing with `==`, or cloning) on a type that does not implement that trait.',
      definition:
        'A compile-time error (`E0277`) raised when a type fails to satisfy a trait constraint required by a function, operator, or formatting macro.',
      simpleExplanation:
        'In Rust, capabilities come from Traits. Trying to print a struct with `println!("{}", user)` or `println!("{:?}", user)` fails until you implement `Display` or add `#[derive(Debug)]` above your struct.',
      commonCauses: [
        'Printing a `Vec` or custom struct with `{}` instead of `{:?}`.',
        'Forgetting `#[derive(Debug)]` or `#[derive(Clone, PartialEq)]` on a custom struct or enum.',
        'Missing a trait bound like `T: PartialOrd + Copy` on a generic function.',
      ],
      incorrectCode: `struct Student {\n    name: String,\n}\n\nfn main() {\n    let s = Student { name: "Ada".to_string() };\n    println!("{:?}", s); // E0277: Student doesn't implement Debug!\n}`,
      correctedCode: `#[derive(Debug)]\nstruct Student {\n    name: String,\n}\n\nfn main() {\n    let s = Student { name: "Ada".to_string() };\n    println!("{:?}", s);\n}`,
      stepByStepSolution: [
        'Read the missing trait name in `the trait X is not implemented for Y`.',
        'For `Debug`, `Clone`, or `PartialEq` on structs/enums, add `#[derive(Debug, Clone, PartialEq)]` right above the type.',
        'If printing a `Vec` or `HashMap`, switch `{}` (`Display`) to `{:?}` (`Debug`).',
      ],
      preventionTips: [
        'Add `#[derive(Debug)]` to new structs by default during development.',
      ],
      learningTip:
        '`{}` uses the `Display` trait (human text); `{:?}` uses the `Debug` trait (collections & structs).',
      relatedErrorIds: ['rust-type-mismatch', 'rust-ownership-moved'],
      matchPatterns: ['e0277', 'the trait bound', 'doesn\'t implement', 'is not implemented for'],
    },
    {
      id: 'rust-lifetime-error',
      name: 'Lifetime / Dangling reference (E0106 / E0597)',
      language: 'Rust',
      category: 'Compilation Errors',
      difficulty: 'Advanced',
      specificity: 26,
      topic: 'Lifetimes',
      errorType: 'Lifetime Elision / Scope Error',
      severity: 'Error',
      relatedConcept: 'Preventing dangling references at compile time',
      shortExplanation:
        'A reference would outlive the value it points to (`E0597`), or a function needs explicit `\'a` lifetime annotations (`E0106`).',
      definition:
        'A compile-time lifetime error raised when a borrowed reference can outlive its owner (`E0597: borrowed value does not live long enough`) or when a signature returns a reference whose origin is ambiguous (`E0106`).',
      simpleExplanation:
        'Rust guarantees references NEVER point to freed memory. If a variable is created inside `{ ... }` or a function and you return a reference `&x` to it, the owner dies when the block ends—so Rust blocks it!',
      commonCauses: [
        'Creating a temporary value inside an inner `{ }` block or function and returning a reference `&x` to it.',
        'Writing a function taking two `&str` references and returning `&str` without telling Rust which input lifetime applies (`\'a`).',
      ],
      incorrectCode: `fn longest(a: &str, b: &str) -> &str { // E0106: missing lifetime specifier!\n    if a.len() > b.len() { a } else { b }\n}`,
      correctedCode: `fn longest<'a>(a: &'a str, b: &'a str) -> &'a str {\n    if a.len() > b.len() { a } else { b }\n}`,
      stepByStepSolution: [
        'For `E0597`: declare the owned variable in an outer scope that lives at least as long as the reference, OR return an owned value (`String`) instead of `&str`.',
        'For `E0106`: add lifetime parameter `<\'a>` tying the returned reference to the input references.',
      ],
      preventionTips: [
        'When starting out, return owned `String` or `Vec<T>` from helper functions to avoid complex lifetime annotations.',
      ],
      learningTip:
        'If returning a newly created string from a function, return `String` (owned)—never `&str`—because local variables are dropped when the function returns.',
      relatedErrorIds: ['rust-borrow-checker', 'rust-ownership-moved'],
      matchPatterns: [
        'e0106',
        'e0597',
        'does not live long enough',
        'missing lifetime specifier',
        'cannot return reference to local variable',
      ],
    },
    {
      id: 'rust-mutability-error',
      name: 'Immutable variable or borrow error (E0384 / E0596)',
      language: 'Rust',
      category: 'Compilation Errors',
      difficulty: 'Beginner',
      specificity: 26,
      topic: 'Mutability',
      errorType: 'Missing `mut` Binding Error',
      severity: 'Error',
      relatedConcept: 'Immutable by default (`let` vs `let mut`)',
      shortExplanation:
        'You tried to change a variable or call a mutating method (like `.push()`) on a binding declared without `mut`.',
      definition:
        'A compile-time mutability error (`E0384` or `E0596`) triggered when code reassigns or mutably borrows a variable that was declared immutable by default.',
      simpleExplanation:
        'In Rust, `let count = 0;` creates a variable that CANNOT change. To modify it (`count += 1;` or `items.push(1);`), you must declare it explicitly as `let mut count = 0;`.',
      commonCauses: [
        'Forgetting `mut` on variables that increment, accumulate, or call `.push()` / `.sort()`.',
        'Passing `&x` instead of `&mut x` to a function requiring a mutable reference.',
      ],
      incorrectCode: `fn main() {\n    let score = 10;\n    score += 5; // E0384: cannot assign twice to immutable variable!\n}`,
      correctedCode: `fn main() {\n    let mut score = 10;\n    score += 5;\n    println!("{}", score);\n}`,
      stepByStepSolution: [
        'Look at the `let var_name = ...` declaration pointed to by rustc.',
        'Add `mut` after `let` (`let mut score = 10;`) or in the parameter (`&mut Vec<i32>`).',
      ],
      preventionTips: [
        'Keep variables immutable (`let`) by default and add `mut` only for variables intentionally updated.',
      ],
      learningTip:
        'Mutability in Rust is opt-in: `let` means read-only, `let mut` means changeable.',
      relatedErrorIds: ['rust-borrow-checker', 'js-assignment-to-const'],
      matchPatterns: [
        'e0384',
        'e0596',
        'cannot assign twice to immutable variable',
        'cannot borrow .* as mutable, as it is not declared as mutable',
      ],
    },
  ],
};
