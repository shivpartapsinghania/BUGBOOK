import { LearningPath } from '../types/bugbook';

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'path-python',
    language: 'Python',
    title: 'Python Debugging & Foundations Track',
    subtitle: 'From indentation and dynamic typing pitfalls to loops, lists, and dictionaries.',
    steps: [
      {
        id: 'py-step-1',
        stage: 'Beginner',
        title: 'Indentation, Names & Scope Basics',
        conceptSummary: 'Python defines blocks via consistent whitespace and resolves variable names at runtime only after assignment.',
        codeExample: `def greet(name):
    message = f"Hello, {name}"
    return message`,
        commonMistake: 'Referencing a variable before assigning it (NameError) or mixing tabs and spaces.',
        practiceTopic: 'Variables',
        relatedErrorId: 'python-name-error',
        checkpointPrompt: 'Verify every block uses 4 spaces and variables are defined before being read.',
      },
      {
        id: 'py-step-2',
        stage: 'Intermediate',
        title: 'Safe Lists, Bounds & Loops',
        conceptSummary: 'Zero-based indexing runs from 0 to len(items) - 1; prefer iterating over items directly when indices are unneeded.',
        codeExample: `scores = [10, 20, 30]
for score in scores:
    print(score)`,
        commonMistake: 'Using range(len(scores) + 1) or accessing scores[len(scores)] causing IndexError.',
        practiceTopic: 'Lists',
        relatedErrorId: 'python-index-example',
        checkpointPrompt: 'Trace the final iteration of your loop and confirm indices stay strictly below len(list).',
      },
      {
        id: 'py-step-3',
        stage: 'Advanced',
        title: 'Dictionaries, Types & Defensive Access',
        conceptSummary: 'Use dict.get(key, default) and explicit int()/str() conversions instead of assuming keys or types exist.',
        codeExample: `profile = {"role": "student"}
role = profile.get("role", "guest")
print(role)`,
        commonMistake: 'Combining strings and integers with + (TypeError) or direct bracket lookup on missing keys.',
        practiceTopic: 'Dictionaries',
        relatedErrorId: 'python-type-error',
        checkpointPrompt: 'Replace risky bracket lookups with .get() or in checks when keys are optional.',
      },
    ],
  },
  {
    id: 'path-java',
    language: 'Java',
    title: 'Java Strong Typing & Null Safety Track',
    subtitle: 'Master compile-time symbol checks, loops, arrays, strings, and null guards.',
    steps: [
      {
        id: 'java-step-1',
        stage: 'Beginner',
        title: 'Declarations, Semicolons & Symbol Resolution',
        conceptSummary: 'Java checks every variable type, import, and identifier name at compile time before running bytecode.',
        codeExample: `int count = 0;
String label = "BugBook";
System.out.println(label + ": " + count);`,
        commonMistake: 'Using a variable without declaring its type or misspelling a class/method name (cannot find symbol).',
        practiceTopic: 'Variables and data types',
        relatedErrorId: 'java-cannot-find-symbol',
        checkpointPrompt: 'Check spelling, case sensitivity, and explicit type declarations before compiling.',
      },
      {
        id: 'java-step-2',
        stage: 'Intermediate',
        title: 'Null Checks & String Equality',
        conceptSummary: 'Object variables can hold null; always check != null and compare Strings with .equals() instead of ==.',
        codeExample: `String name = getName();
if (name != null && name.equals("Asha")) {
    System.out.println(name.length());
}`,
        commonMistake: 'Calling .length() or .equals() on a null reference (NullPointerException).',
        practiceTopic: 'Null handling',
        relatedErrorId: 'java-null-pointer',
        checkpointPrompt: 'Guard nullable objects before invoking instance methods.',
      },
      {
        id: 'java-step-3',
        stage: 'Advanced',
        title: 'Arrays & Loop Boundaries',
        conceptSummary: 'Java arrays have fixed length; valid indices are 0 through arr.length - 1.',
        codeExample: `int[] nums = {4, 8, 12};
for (int i = 0; i < nums.length; i++) {
    System.out.println(nums[i]);
}`,
        commonMistake: 'Writing i <= nums.length in a for loop, throwing ArrayIndexOutOfBoundsException.',
        practiceTopic: 'Arrays',
        relatedErrorId: 'java-method-not-found',
        checkpointPrompt: 'Confirm strict < array.length conditions in all index-based loops.',
      },
    ],
  },
  {
    id: 'path-javascript',
    language: 'JavaScript',
    title: 'JavaScript Scope, Nullish Values & Async Track',
    subtitle: 'Avoid ReferenceError, undefined property crashes, and unawaited promises.',
    steps: [
      {
        id: 'js-step-1',
        stage: 'Beginner',
        title: 'let vs const & Block Scope',
        conceptSummary: 'Use const by default and let only when reassignment is intended; both stay scoped inside { } blocks.',
        codeExample: `const limit = 5;
let total = 0;
for (let i = 0; i < limit; i++) {
  total += i;
}`,
        commonMistake: 'Reassigning a const binding (Assignment to constant variable) or reading variables outside their block.',
        practiceTopic: 'Variables',
        relatedErrorId: 'js-assignment-to-const',
        checkpointPrompt: 'Choose const for fixed bindings and keep block-scoped variables inside their intended scope.',
      },
      {
        id: 'js-step-2',
        stage: 'Intermediate',
        title: 'Safe Property Access on Nullable Data',
        conceptSummary: 'Use optional chaining (?.) and nullish coalescing (??) before accessing nested object fields.',
        codeExample: `const city = user?.address?.city ?? 'Unknown';
console.log(city);`,
        commonMistake: 'Reading property of undefined/null causing TypeError when API data or lookups return empty.',
        practiceTopic: 'Undefined and null values',
        relatedErrorId: 'js-null-prop-example',
        checkpointPrompt: 'Guard optional nested objects with ?. and sensible fallback values.',
      },
      {
        id: 'js-step-3',
        stage: 'Advanced',
        title: 'Functions, Arrays & Async/Await Discipline',
        conceptSummary: 'Always await Promises inside async functions and handle rejections with try/catch.',
        codeExample: `async function loadNames(fetcher) {
  try {
    const items = await fetcher();
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}`,
        commonMistake: 'Calling .map() directly on an unawaited Promise instead of the resolved array.',
        practiceTopic: 'Async programming',
        relatedErrorId: 'js-type-error',
        checkpointPrompt: 'Check every async call has await and an error fallback.',
      },
    ],
  },
  {
    id: 'path-c',
    language: 'C',
    title: 'C Headers, Format Specifiers & Memory Track',
    subtitle: 'Build solid habits around declarations, printf types, bounds, and heap cleanup.',
    steps: [
      {
        id: 'c-step-1',
        stage: 'Beginner',
        title: 'Headers, Semicolons & Declarations',
        conceptSummary: 'Every C function or library call requires its header (#include) and statement-ending semicolons.',
        codeExample: `#include <stdio.h>
int main(void) {
    int age = 20;
    printf("Age: %d\\n", age);
    return 0;
}`,
        commonMistake: 'Forgetting #include <stdio.h> or leaving off a semicolon before return.',
        practiceTopic: 'Format Specifiers',
        relatedErrorId: 'c-missing-header',
        checkpointPrompt: 'Match every format specifier (%d, %s, %f) with the exact variable type.',
      },
      {
        id: 'c-step-2',
        stage: 'Intermediate',
        title: 'Arrays & String Null Terminators',
        conceptSummary: 'C strings require an extra byte for the \\0 terminator and arrays do not check bounds automatically.',
        codeExample: `char word[6] = "hello";
for (int i = 0; i < 5; i++) {
    putchar(word[i]);
}`,
        commonMistake: 'Allocating char buf[5] for a 5-letter word without space for \\0.',
        practiceTopic: 'Arrays & Indexing',
        relatedErrorId: 'c-format-specifier',
        checkpointPrompt: 'Ensure char arrays include +1 capacity for the null terminator.',
      },
      {
        id: 'c-step-3',
        stage: 'Advanced',
        title: 'Pointers, malloc & Matching free()',
        conceptSummary: 'Check pointers for NULL after malloc() and free dynamically allocated memory exactly once.',
        codeExample: `int *ptr = malloc(sizeof(int) * 4);
if (ptr != NULL) {
    ptr[0] = 42;
    free(ptr);
    ptr = NULL;
}`,
        commonMistake: 'Dereferencing an uninitialized or freed pointer causing segmentation faults.',
        practiceTopic: 'Pointers & Memory',
        relatedErrorId: 'c-undeclared-identifier',
        checkpointPrompt: 'Verify NULL checks after allocation and set pointers to NULL after free().',
      },
    ],
  },
  {
    id: 'path-cpp',
    language: 'C++',
    title: 'C++ Types, References & STL Track',
    subtitle: 'Navigate namespaces, vectors, references, and linker signatures cleanly.',
    steps: [
      {
        id: 'cpp-step-1',
        stage: 'Beginner',
        title: 'Namespaces, Headers & Syntax',
        conceptSummary: 'Use std:: prefixes or explicit headers (<iostream>, <vector>) so symbols resolve cleanly.',
        codeExample: `#include <iostream>
int main() {
    int value = 10;
    std::cout << value << "\\n";
}`,
        commonMistake: 'Using cout or string without <iostream>/<string> or std:: scope.',
        practiceTopic: 'Vectors & Strings',
        relatedErrorId: 'cpp-scope-example',
        checkpointPrompt: 'Include standard headers explicitly rather than relying on transitive includes.',
      },
      {
        id: 'cpp-step-2',
        stage: 'Intermediate',
        title: 'Function Signatures & Linker Clarity',
        conceptSummary: 'Declarations in headers must match definitions in .cpp files in name, constness, and parameter types.',
        codeExample: `int add(int a, int b);
int add(int a, int b) {
    return a + b;
}`,
        commonMistake: 'Declaring a function without defining it, triggering an undefined reference linker error.',
        practiceTopic: 'STL Containers',
        relatedErrorId: 'cpp-undefined-reference',
        checkpointPrompt: 'Check every declared helper function has a matching implementation.',
      },
      {
        id: 'cpp-step-3',
        stage: 'Advanced',
        title: 'References, Const Safety & Bounds',
        conceptSummary: 'Prefer const references (const std::string&) and .at() or range-for loops to avoid dangling pointers and copies.',
        codeExample: `for (const auto& item : items) {
    std::cout << item << "\\n";
}`,
        commonMistake: 'Returning a reference to a local variable that is destroyed when the function exits.',
        practiceTopic: 'Pointers & References',
        relatedErrorId: 'cpp-type-mismatch',
        checkpointPrompt: 'Never return references or pointers to stack-allocated local variables.',
      },
    ],
  },
  {
    id: 'path-csharp',
    language: 'C#',
    title: 'C# Types, Nullability & Async Track',
    subtitle: 'Write clean C# with explicit namespaces, nullable safety, and async/await.',
    steps: [
      {
        id: 'cs-step-1',
        stage: 'Beginner',
        title: 'Using Directives & Strong Typing',
        conceptSummary: 'Import required namespaces (using System.Collections.Generic;) and convert user input safely with TryParse.',
        codeExample: `if (int.TryParse("42", out int number)) {
    Console.WriteLine(number * 2);
}`,
        commonMistake: 'Assigning string directly to int or forgetting a using directive.',
        practiceTopic: 'Type Conversion',
        relatedErrorId: 'csharp-type-conversion',
        checkpointPrompt: 'Use int.TryParse instead of int.Parse for untrusted string input.',
      },
      {
        id: 'cs-step-2',
        stage: 'Intermediate',
        title: 'NullReference Prevention',
        conceptSummary: 'Check nullable objects with ?. or pattern matching (is not null) before reading members.',
        codeExample: `string? title = GetTitle();
int len = title?.Length ?? 0;`,
        commonMistake: 'Accessing .Length or .ToUpper() on a null reference (NullReferenceException).',
        practiceTopic: 'Null Handling',
        relatedErrorId: 'csharp-null-reference',
        checkpointPrompt: 'Enable nullable warnings and guard optional values before dereferencing.',
      },
      {
        id: 'cs-step-3',
        stage: 'Advanced',
        title: 'Tasks & Async/Await Workflows',
        conceptSummary: 'Mark asynchronous methods with async Task<T> and await tasks instead of blocking with .Result.',
        codeExample: `public async Task<string> FetchLabelAsync() {
    await Task.Delay(50);
    return "Ready";
}`,
        commonMistake: 'Forgetting async on a method that uses await or blocking UI threads synchronously.',
        practiceTopic: 'Async & Tasks',
        relatedErrorId: 'csharp-missing-namespace',
        checkpointPrompt: 'Verify every await sits inside an async method returning Task or Task<T>.',
      },
    ],
  },
  {
    id: 'path-php',
    language: 'PHP',
    title: 'PHP Variables, Arrays & Syntax Track',
    subtitle: 'Eliminate missing $, parse errors, and undefined array key warnings.',
    steps: [
      {
        id: 'php-step-1',
        stage: 'Beginner',
        title: 'Sigils, Semicolons & Parse Discipline',
        conceptSummary: 'PHP variables always start with $ and statements end with semicolons inside <?php tags.',
        codeExample: `<?php
$student = "Rohan";
echo "Welcome, " . $student;`,
        commonMistake: 'Omitting $ before a variable name or missing a semicolon before closing braces.',
        practiceTopic: 'Variables',
        relatedErrorId: 'php-missing-semicolon',
        checkpointPrompt: 'Verify every variable carries $ and every statement ends with ;.',
      },
      {
        id: 'php-step-2',
        stage: 'Intermediate',
        title: 'Safe Associative Arrays & Null Coalescing',
        conceptSummary: 'Use ?? or isset() when reading $_POST, $_GET, or associative array keys.',
        codeExample: `$role = $user['role'] ?? 'member';
echo $role;`,
        commonMistake: 'Reading $user["role"] directly when the key might not exist (Undefined array key).',
        practiceTopic: 'Arrays & Objects',
        relatedErrorId: 'php-undefined-key-example',
        checkpointPrompt: 'Guard optional array keys with ?? or array_key_exists().',
      },
      {
        id: 'php-step-3',
        stage: 'Advanced',
        title: 'Functions & Parse Error Recovery',
        conceptSummary: 'Match quotes, parentheses, and function names consistently across included PHP files.',
        codeExample: `function formatScore(int $score): string {
    return $score . "/100";
}`,
        commonMistake: 'Calling an undefined helper function because its file was not required.',
        practiceTopic: 'Syntax',
        relatedErrorId: 'php-undefined-function',
        checkpointPrompt: 'Check require_once paths and parameter types on helper functions.',
      },
    ],
  },
  {
    id: 'path-go',
    language: 'Go',
    title: 'Go Simplicity, Slices & Concurrency Track',
    subtitle: 'Understand Go unused rules, nil maps, slices, and safe goroutines.',
    steps: [
      {
        id: 'go-step-1',
        stage: 'Beginner',
        title: 'Strict Unused Variables & Imports',
        conceptSummary: 'Go refuses to compile unused variables or unused imports to keep programs clean and explicit.',
        codeExample: `package main
import "fmt"
func main() {
    score := 95
    fmt.Println(score)
}`,
        commonMistake: 'Declaring err or temp := ... and forgetting to check or use it.',
        practiceTopic: 'Variables',
        relatedErrorId: 'go-unused-variable',
        checkpointPrompt: 'Handle every returned error and remove unused imports before building.',
      },
      {
        id: 'go-step-2',
        stage: 'Intermediate',
        title: 'Slices & Initializing Maps with make()',
        conceptSummary: 'Slices can be appended to when nil, but maps must be initialized with make() or a literal before writing.',
        codeExample: `counts := make(map[string]int)
counts["bugs"] = 1`,
        commonMistake: 'Writing to an uninitialized var m map[string]int causing assignment to entry in nil map panic.',
        practiceTopic: 'Slices & Maps',
        relatedErrorId: 'go-nil-map-example',
        checkpointPrompt: 'Always allocate maps via make(...) before assigning keys.',
      },
      {
        id: 'go-step-3',
        stage: 'Advanced',
        title: 'Goroutines & Channel Coordination',
        conceptSummary: 'Coordinate goroutines with WaitGroups or channels rather than racing on shared variables.',
        codeExample: `ch := make(chan string, 1)
go func() {
    ch <- "done"
}()
fmt.Println(<-ch)`,
        commonMistake: 'Deadlocking on an unbuffered channel with no receiver or exiting main before goroutines finish.',
        practiceTopic: 'Concurrency & Goroutines',
        relatedErrorId: 'go-type-mismatch',
        checkpointPrompt: 'Ensure every channel send has a matching receiver or buffer.',
      },
    ],
  },
  {
    id: 'path-rust',
    language: 'Rust',
    title: 'Rust Ownership, Borrowing & Traits Track',
    subtitle: 'Work with the borrow checker instead of fighting compiler errors.',
    steps: [
      {
        id: 'rust-step-1',
        stage: 'Beginner',
        title: 'Immutability by Default & mut',
        conceptSummary: 'Bindings in Rust are immutable unless declared with let mut, preventing accidental state changes.',
        codeExample: `let mut attempts = 0;
attempts += 1;
println!("Attempts: {}", attempts);`,
        commonMistake: 'Trying to reassign or push to a binding declared without mut.',
        practiceTopic: 'Mutability',
        relatedErrorId: 'rust-type-mismatch',
        checkpointPrompt: 'Add mut only where mutation is genuinely required.',
      },
      {
        id: 'rust-step-2',
        stage: 'Intermediate',
        title: 'Ownership Moves vs Borrowing (&)',
        conceptSummary: 'Passing a String or Vec by value moves ownership; pass &value when the caller still needs it.',
        codeExample: `fn print_len(text: &str) {
    println!("{}", text.len());
}
let msg = String::from("BugBook");
print_len(&msg);`,
        commonMistake: 'Using a variable after it was moved into another function or binding (borrow of moved value).',
        practiceTopic: 'Ownership & Borrowing',
        relatedErrorId: 'rust-moved-value-example',
        checkpointPrompt: 'Pass references (&T) to read-only helpers instead of transferring ownership.',
      },
      {
        id: 'rust-step-3',
        stage: 'Advanced',
        title: 'Trait Bounds, Option & Result Handling',
        conceptSummary: 'Handle Option and Result explicitly with match, ?, or unwrap_or instead of ignoring possible errors.',
        codeExample: `let parsed: i32 = "42".parse().unwrap_or(0);
println!("{}", parsed);`,
        commonMistake: 'Calling .unwrap() on user input or missing #[derive(Debug)] when printing structs.',
        practiceTopic: 'Types & Traits',
        relatedErrorId: 'rust-missing-trait-bound',
        checkpointPrompt: 'Handle Option/Result failure paths explicitly with unwrap_or or match.',
      },
    ],
  },
];
