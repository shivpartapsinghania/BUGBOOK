import { LanguageModuleDefinition } from '../types';

export const JAVASCRIPT_LANGUAGE_MODULE: LanguageModuleDefinition = {
  id: 'javascript',
  name: 'JavaScript',
  displayName: 'JavaScript',
  supportStatus: 'supported',
  shortBadge: 'JS',
  accentColor: '#34D399',
  fileExtensions: ['.js', '.mjs', '.jsx'],
  supportedCategories: [
    'Syntax Errors',
    'Runtime Errors',
    'Type Errors',
    'Logical Errors',
  ],
  aliases: {
    'js-reference-error': ['referenceerror'],
    'js-range-error': ['rangeerror', 'maximum call stack'],
  },
  exampleErrorMessages: [
    {
      id: 'js-reference-example',
      label: 'JavaScript Example',
      code: `function calculateTotal(price) {\n  return price + x;\n}\ncalculateTotal(10);`,
      errorMessage: `ReferenceError: x is not defined\n    at calculateTotal (app.js:2:18)`,
      lineNumber: '2',
    },
    {
      id: 'js-null-prop-example',
      label: 'JavaScript Null Property',
      code: `const btn = document.querySelector("#save");\nbtn.addEventListener("click", () => console.log("Saved"));`,
      errorMessage: `TypeError: Cannot read properties of null (reading 'addEventListener')\n    at app.js:2:5`,
      lineNumber: '2',
    },
  ],
  explanationTemplate: {
    summaryPrefix: 'JavaScript runtime / parser issue identified:',
    fixChecklistLead: 'Follow these JavaScript debugging steps:',
  },
  validationCapabilities: {
    patternDetection: true,
    staticCodeHeuristics: true,
    stackTraceLocationParsing: true,
    autoLanguageSuggestion: true,
    compilerVerified: false,
  },
  linePatterns: [
    /\.jsx?:(\d+)(?::\d+)?/i,
    /line\s+(\d+)/i,
    /:(\d+):\d+/,
  ],
  symbolPatterns: [
    /ReferenceError:\s*([A-Za-z_$][\w$]*)\s+is not defined/i,
    /([A-Za-z_$][\w$.]*)\s+is not a function/i,
    /reading\s+['"]([^'"]+)['"]/i,
  ],
  autoDetectSignals: [
    { pattern: /\.jsx?:\d+/i, weight: 50, reason: 'JavaScript stack trace frame (.js/.jsx:line)' },
    { pattern: /(ReferenceError|RangeError):/i, weight: 55, reason: 'JavaScript engine error type' },
    { pattern: /Cannot read properties of (undefined|null)/i, weight: 65, reason: 'V8 / Node.js null/undefined property error' },
    { pattern: /Assignment to constant variable/i, weight: 65, reason: 'JavaScript const reassignment error' },
    { pattern: /\b(document\.querySelector|console\.log|JSON\.parse)\b/, weight: 40, reason: 'JavaScript runtime / DOM API call' },
  ],
  disambiguateScore: ({ entryId, lowerMsg }) => {
    if (
      entryId === 'js-type-error' &&
      (lowerMsg.includes('assignment to constant') ||
        lowerMsg.includes('is not a function') ||
        lowerMsg.includes('cannot read properties of undefined') ||
        lowerMsg.includes('cannot read properties of null'))
    ) {
      return -105;
    }
    if (
      entryId === 'js-syntax-error' &&
      (lowerMsg.includes('unexpected token') ||
        lowerMsg.includes('unexpected identifier') ||
        lowerMsg.includes('missing formal parameter') ||
        lowerMsg.includes('missing identifier') ||
        lowerMsg.includes('json.parse'))
    ) {
      return -105;
    }
    return 0;
  },
  topicRules: [
    {
      topic: 'Async programming',
      priority: 30,
      strongKeywords: [
        'missing await',
        'object promise',
        'promise pending',
        'res.json is not a function',
      ],
      codeOrBodyKeywords: ['async ', 'await ', 'promise', 'fetch(', '.then('],
    },
    {
      topic: 'Undefined and null values',
      priority: 29,
      strongKeywords: [
        'cannot read properties of undefined',
        'cannot read properties of null',
        'cannot read property',
      ],
      codeOrBodyKeywords: ['undefined', 'null', 'optional chaining', '?.'],
    },
    {
      topic: 'Arrays',
      priority: 26,
      strongKeywords: ['invalid array length', 'is not iterable'],
      codeOrBodyKeywords: ['.map(', '.filter(', '.find(', '.push(', 'array', 'new array'],
    },
    {
      topic: 'Objects',
      priority: 25,
      strongKeywords: ['json.parse', 'unexpected token .* in json', 'not valid json'],
      codeOrBodyKeywords: ['object', 'property', 'json.stringify'],
    },
    {
      topic: 'Functions',
      priority: 24,
      strongKeywords: [
        'is not a function',
        'maximum call stack size exceeded',
        'rangeerror',
        'missing formal parameter',
      ],
      codeOrBodyKeywords: ['function ', '=>', 'recursion', 'callback'],
    },
    {
      topic: 'Variables',
      priority: 22,
      strongKeywords: [
        'referenceerror',
        'assignment to constant variable',
        'has already been declared',
        'is not defined',
      ],
      codeOrBodyKeywords: ['const ', 'let ', 'var ', 'scope'],
    },
    {
      topic: 'Type errors',
      priority: 19,
      strongKeywords: ['typeerror', 'not a number', 'not-a-number', 'nan'],
      codeOrBodyKeywords: ['typeof', 'number(', 'nan'],
      fallbackCategories: ['Type Errors'],
    },
  ],
  errorLibraryItems: [
    {
      id: 'js-reference-error',
      name: 'ReferenceError',
      language: 'JavaScript',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      specificity: 15,
      topic: 'Variables',
      errorType: 'Undeclared / Out-of-Scope Variable Error',
      severity: 'Error',
      relatedConcept: 'Block scope (`let`/`const`) & declaration order',
      shortExplanation:
        'JavaScript tried to use a variable that has not been declared or is out of scope.',
      definition:
        'An error thrown when a non-existent variable or a variable in the Temporal Dead Zone (let/const before initialization) is referenced.',
      simpleExplanation:
        'You wrote a variable name that JavaScript cannot find in the current scope—either due to a typo, declaring it inside an if/function block, or using let/const before the line that creates it.',
      commonCauses: [
        'Misspelling a variable or function name (JavaScript is case-sensitive).',
        'Using a let or const variable outside the { } block where it was declared.',
        'Accessing a let/const variable before its declaration line.'
      ],
      incorrectCode: `function showScore() {
  let points = 100;
}
showScore();
console.log(points); // points only exists inside showScore!`,
      correctedCode: `function getScore() {
  let points = 100;
  return points;
}
const total = getScore();
console.log(total);`,
      stepByStepSolution: [
        'Read the variable name in "ReferenceError: X is not defined".',
        'Check spelling and capitalization.',
        'Ensure the variable is declared with let or const in an accessible scope before it is used.'
      ],
      preventionTips: [
        'Always declare variables with const or let before referencing them.',
        'Return values from functions instead of trying to read local variables from outside.'
      ],
      learningTip:
        'Variables declared with let and const live strictly inside their nearest curly braces { }. Return them if you need them outside!',
      relatedErrorIds: ['js-cannot-read-undefined', 'python-name-error', 'java-cannot-find-symbol'],
      matchPatterns: ['referenceerror', 'is not defined', 'cannot access .* before initialization']
    },
    {
      id: 'js-type-error',
      name: 'TypeError',
      language: 'JavaScript',
      category: 'Type Errors',
      difficulty: 'Beginner',
      specificity: 10,
      topic: 'Type errors',
      errorType: 'Runtime Type Mismatch',
      severity: 'Error',
      relatedConcept: 'Runtime type guards (`Array.isArray`, `typeof`)',
      shortExplanation:
        'A value does not have the type expected by the operation you performed.',
      definition:
        'A JavaScript error thrown when an operation could not be performed because a value is not of the expected type.',
      simpleExplanation:
        'JavaScript threw a TypeError because you treated a value like a different type—for instance, trying to iterate over a number or use an array method on a plain object.',
      commonCauses: [
        'Using array methods like .map() or .filter() on a non-array.',
        'Using `for...of` on null, undefined, or a plain object.',
        'Passing an invalid argument type to a built-in API.'
      ],
      incorrectCode: `const data = { name: "Alex" };
data.map((item) => console.log(item)); // Objects do not have .map()`,
      correctedCode: `const items = [{ name: "Alex" }];
if (Array.isArray(items)) {
  items.map((item) => console.log(item.name));
}`,
      stepByStepSolution: [
        'Read the full TypeError description carefully.',
        'Log `typeof value` and `Array.isArray(value)` right before the failing line.',
        'Convert or guard the data so it matches the expected type before operating on it.'
      ],
      preventionTips: [
        'Check `Array.isArray(data)` before calling `.map()`, `.filter()`, or `.forEach()`.',
        'Initialize state variables with an empty array `[]` or object `{}` instead of `null`.'
      ],
      learningTip:
        'When JavaScript throws a TypeError, always log the variable right above the error line—it is often not the shape you assumed.',
      relatedErrorIds: ['js-is-not-a-function', 'js-assignment-to-const', 'js-cannot-read-undefined'],
      matchPatterns: ['typeerror', 'is not iterable', 'cannot convert undefined or null to object']
    },
    {
      id: 'js-assignment-to-const',
      name: 'Assignment to constant variable',
      language: 'JavaScript',
      category: 'Type Errors',
      difficulty: 'Beginner',
      specificity: 28,
      topic: 'Variables',
      errorType: 'Immutable Binding Reassignment',
      severity: 'Warning',
      relatedConcept: '`const` vs `let` variable bindings',
      shortExplanation:
        'You tried to assign a new value to a variable declared with const.',
      definition:
        'A JavaScript TypeError thrown when code attempts to reassign a binding that was declared using the `const` keyword.',
      simpleExplanation:
        'Variables declared with `const` cannot be reassigned with `=` (including `++`, `+=`, or `= newValue`). Use `let` when a variable needs to change over time, such as a counter or loop variable.',
      commonCauses: [
        'Using `const` for a counter (`const count = 0; count++;`).',
        'Using `const` in a standard `for (const i = 0; i < 5; i++)` loop instead of `let`.',
        'Reassigning a `const` flag (`const isReady = false; isReady = true;`).'
      ],
      incorrectCode: `const score = 10;
score = score + 5; // TypeError: Assignment to constant variable!`,
      correctedCode: `let score = 10;
score = score + 5;
console.log(score);`,
      stepByStepSolution: [
        'Find the line that threw "Assignment to constant variable".',
        'Locate where that variable was originally declared with `const`.',
        'Change `const` to `let` if the variable is meant to be reassigned.'
      ],
      preventionTips: [
        'Use `const` for values that stay bound to the same value, and `let` for counters, totals, and flags that change.',
        'Remember `for (const item of list)` works because each loop iteration creates a fresh `item`, whereas `for (let i = 0; ...)` needs `let`.'
      ],
      learningTip:
        '`const` locks the variable binding, not the contents of an array or object—you can still `arr.push()` to a `const` array, just not `arr = []`.',
      relatedErrorIds: ['js-type-error', 'js-reference-error'],
      matchPatterns: ['assignment to constant variable']
    },
    {
      id: 'js-is-not-a-function',
      name: 'is not a function',
      language: 'JavaScript',
      category: 'Type Errors',
      difficulty: 'Beginner',
      specificity: 28,
      topic: 'Functions',
      errorType: 'Non-Callable Value Invocation',
      severity: 'Error',
      relatedConcept: 'Method naming & callable checks',
      shortExplanation:
        'You put parentheses () after something that is not actually a function.',
      definition:
        'A JavaScript TypeError thrown when code attempts to invoke a value (such as a string, number, undefined, or plain object) as a callable function.',
      simpleExplanation:
        'Putting `()` after a name tells JavaScript "call this function". If the variable holds a number, string, undefined, or misspelled method name, JavaScript stops and reports `<name> is not a function`.',
      commonCauses: [
        'Misspelling a built-in method (e.g., `arr.forEach` written as `arr.foreach()` or `str.toLowercase()`).',
        'Shadowing a function name with a variable of the same name (`let sum = 10; sum(2, 3);`).',
        'Calling a method like `.map()` on an object or string instead of an array.'
      ],
      incorrectCode: `const text = "BugBook";
console.log(text.toUppercase()); // Wrong capitalization!`,
      correctedCode: `const text = "BugBook";
console.log(text.toUpperCase());`,
      stepByStepSolution: [
        'Look at what is right before the `()` on the failing line.',
        'Check exact camelCase spelling of built-in methods (like `toUpperCase`, `forEach`, `addEventListener`).',
        'Log `typeof yourValue` to see what type it actually holds.'
      ],
      preventionTips: [
        'Do not reuse function names as variable names in the same scope.',
        'Watch camelCase capitalization closely in DOM and String/Array methods.'
      ],
      learningTip:
        'When JavaScript says `x.foo is not a function`, it means `x.foo` evaluated to `undefined` (or a non-function)—double-check the method name and the type of `x`.',
      relatedErrorIds: ['js-type-error', 'js-cannot-read-undefined'],
      matchPatterns: ['is not a function']
    },
    {
      id: 'js-cannot-read-undefined',
      name: 'Cannot read properties of undefined',
      language: 'JavaScript',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      specificity: 25,
      topic: 'Undefined and null values',
      errorType: 'Undefined Property Access',
      severity: 'Error',
      relatedConcept: 'Optional chaining (`?.`) & nullish coalescing (`??`)',
      shortExplanation:
        'You tried to access a property or method on a variable whose value is undefined.',
      definition:
        'A JavaScript TypeError thrown when property access (`obj.prop`) or method invocation occurs on an `undefined` value.',
      simpleExplanation:
        'When you write `user.profile.name` and `user` or `profile` does not exist yet (for example, when `.find()` finds nothing or data is still loading), JavaScript crashes instead of reading `.name`.',
      commonCauses: [
        'Using `array.find()` when no item matched (`find` returns `undefined`).',
        'Reading an index outside an array (`items[99].title`).',
        'Accessing nested API properties before data has loaded.'
      ],
      incorrectCode: `const users = [{ id: 1, name: "Ari" }];
const found = users.find((u) => u.id === 5);
console.log(found.name); // found is undefined!`,
      correctedCode: `const users = [{ id: 1, name: "Ari" }];
const found = users.find((u) => u.id === 5);
console.log(found?.name ?? "User not found");`,
      stepByStepSolution: [
        'Look at the property name mentioned in the error (e.g., reading "name").',
        'Log the object right before the dot `.` to see why it is `undefined`.',
        'Use optional chaining (`?.`) and fallback (`??`) or an `if (found)` check before reading properties.'
      ],
      preventionTips: [
        'Use optional chaining (`user?.profile?.name`) whenever data might be absent.',
        'Always check `if (result)` after `array.find()` or `array[index]`.'
      ],
      learningTip:
        'Optional chaining (`?.`) safely evaluates to `undefined` instead of crashing when a parent object is missing.',
      relatedErrorIds: ['js-cannot-read-null', 'js-type-error', 'java-null-pointer'],
      matchPatterns: ['cannot read properties of undefined', 'cannot read property .* of undefined']
    },
    {
      id: 'js-cannot-read-null',
      name: 'Cannot read properties of null',
      language: 'JavaScript',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      specificity: 28,
      topic: 'Undefined and null values',
      errorType: 'Null Property Access',
      severity: 'Error',
      relatedConcept: 'DOM element null checks & optional chaining',
      shortExplanation:
        'You tried to access a property or method on a variable that is explicitly null.',
      definition:
        'A JavaScript TypeError thrown when property lookup or method call is attempted on a `null` value, frequently from DOM queries or uninitialized state.',
      simpleExplanation:
        'Unlike `undefined` (missing value), `null` is an explicit "nothing here"—most famously returned by `document.querySelector()` when an HTML element is not found or by `JSON.parse` / `localStorage.getItem()` when no saved value exists.',
      commonCauses: [
        'Calling `document.querySelector("#btn")` or `getElementById()` before the HTML exists or with a misspelled ID/selector.',
        'Reading a property on state initialized to `null` before data arrives.',
        'Using `localStorage.getItem("key")` without checking if it returned `null`.'
      ],
      incorrectCode: `const button = document.querySelector("#submit-btn"); // null if missing!
button.addEventListener("click", () => console.log("Clicked"));`,
      correctedCode: `const button = document.querySelector("#submit-btn");
if (button) {
  button.addEventListener("click", () => console.log("Clicked"));
}`,
      stepByStepSolution: [
        'Check what returned `null` on or before the failing line (often a DOM query or storage lookup).',
        'Verify HTML IDs/class selectors match, and ensure `<script>` runs after the DOM loads.',
        'Guard with `if (value !== null)` or optional chaining `value?.method()`.'
      ],
      preventionTips: [
        'Always guard `document.querySelector()` and `document.getElementById()` results with `if (el)`.',
        'Initialize object/array variables with `{}` or `[]` instead of `null` when possible.'
      ],
      learningTip:
        'If `document.getElementById("myBtn")` returns `null`, double-check the exact ID spelling and make sure your script tag is at the bottom of `<body>` or uses `defer`.',
      relatedErrorIds: ['js-cannot-read-undefined', 'java-null-pointer', 'python-attribute-error'],
      matchPatterns: ['cannot read properties of null', 'cannot read property .* of null']
    },
    {
      id: 'js-syntax-error',
      name: 'SyntaxError',
      language: 'JavaScript',
      category: 'Syntax Errors',
      difficulty: 'Beginner',
      specificity: 10,
      topic: 'Variables',
      errorType: 'Parser Grammar Error',
      severity: 'Error',
      relatedConcept: 'Delimiter matching & redeclaration rules',
      shortExplanation:
        'JavaScript could not parse your code due to invalid punctuation, brackets, or duplicate declarations.',
      definition:
        'Thrown by the JavaScript engine during parsing when source code violates ECMAScript grammar rules.',
      simpleExplanation:
        'A missing bracket `)`, brace `}`, comma, quote, or duplicate `let`/`const` declaration prevented JavaScript from running your script.',
      commonCauses: [
        'Missing closing `)`, `}`, or `]` in a function, object, or array.',
        'Forgetting a comma between object properties or array items.',
        'Declaring the same `let`/`const` variable twice in the same block.'
      ],
      incorrectCode: `const user = {
  name: "Sam"
  role: "Student" // Missing comma after "Sam"!
};`,
      correctedCode: `const user = {
  name: "Sam",
  role: "Student"
};`,
      stepByStepSolution: [
        'Check the reported line and the line just above it for missing commas, quotes, or brackets.',
        'Ensure every `{` has a matching `}` and every `(` has a matching `)`.',
        'Verify you did not declare the same `const` or `let` variable twice in the same scope.'
      ],
      preventionTips: [
        'Separate every key-value pair inside an object `{ }` with a comma.',
        'Use consistent indentation so unmatched braces stand out.'
      ],
      learningTip:
        'Most JavaScript SyntaxErrors are caused one line above where the browser reports them.',
      relatedErrorIds: ['js-unexpected-token', 'js-missing-identifier', 'js-json-parse-error'],
      matchPatterns: ['syntaxerror', 'has already been declared', 'unexpected end of input']
    },
    {
      id: 'js-unexpected-token',
      name: 'Unexpected token',
      language: 'JavaScript',
      category: 'Syntax Errors',
      difficulty: 'Beginner',
      specificity: 25,
      topic: 'Objects',
      errorType: 'Unexpected Punctuation / Token Error',
      severity: 'Error',
      relatedConcept: 'Bracket pairing & object literal punctuation',
      shortExplanation:
        'JavaScript ran into a symbol (like }, ), ;, or <) that did not belong in that spot.',
      definition:
        'A JavaScript SyntaxError raised when the parser encounters a punctuation character or keyword that violates the expected syntax at that position.',
      simpleExplanation:
        'You either have an extra closing bracket `}` / `)`, forgot an opening `{` / `(`, put a semicolon inside an object literal, or tried to parse HTML (`<`) as JSON/JS.',
      commonCauses: [
        'Extra or missing `{ }`, `( )`, or `[ ]`.',
        'Using a semicolon `;` instead of a comma `,` inside an object `{ name: "Ada"; }`.',
        'Passing HTML (`<!DOCTYPE html>...`) into `JSON.parse()` (`Unexpected token <`).'
      ],
      incorrectCode: `function greet(name) {
  if (name) {
    console.log("Hi " + name);
  // Missing closing brace for if!
} ) // Stray parenthesis!`,
      correctedCode: `function greet(name) {
  if (name) {
    console.log("Hi " + name);
  }
}`,
      stepByStepSolution: [
        'Look at the exact token shown in quotes (for example, `Unexpected token \'}\'`).',
        'Trace backward from that line to match every `( )` and `{ }` pair.',
        'If the token is `<` during `JSON.parse`, check the network response—the server returned HTML instead of JSON.'
      ],
      preventionTips: [
        'Type matching pairs `{}`, `()`, `[]` together before writing the code inside.',
        'Use commas `,` (never semicolons `;`) between object properties.'
      ],
      learningTip:
        '"Unexpected token }" usually means an extra `}`—or a missing `(` / `{` earlier in the block.',
      relatedErrorIds: ['js-missing-identifier', 'js-syntax-error', 'js-json-parse-error'],
      matchPatterns: ['unexpected token']
    },
    {
      id: 'js-missing-identifier',
      name: 'Missing identifier',
      language: 'JavaScript',
      category: 'Syntax Errors',
      difficulty: 'Beginner',
      specificity: 25,
      topic: 'Variables',
      errorType: 'Syntax Identifier / Separator Error',
      severity: 'Warning',
      relatedConcept: 'Object property commas & valid identifier names',
      shortExplanation:
        'JavaScript expected a variable, parameter, or property name, or found an unexpected name without punctuation.',
      definition:
        'A JavaScript SyntaxError ("Unexpected identifier" or "Missing formal parameter / identifier") raised when an identifier appears where syntax expects a separator, or is omitted after keywords like let/const/function.',
      simpleExplanation:
        'This happens either when you forget a comma between two properties/items (`Unexpected identifier`), or when you write `let = 5;` without giving the variable a name, or use a reserved keyword as a name.',
      commonCauses: [
        'Forgetting a comma `,` between object properties or array elements (`{ a: 1 b: 2 }`).',
        'Omitting a variable name (`const = 10;`) or parameter name (`function fn(,) {}`).',
        'Forgetting `+` or template backticks `` ` `` when joining strings (`console.log("Hi " name)`).'
      ],
      incorrectCode: `const student = {
  name: "Nia"
  grade: "A" // Missing comma causes "Unexpected identifier 'grade'"!
};`,
      correctedCode: `const student = {
  name: "Nia",
  grade: "A"
};`,
      stepByStepSolution: [
        'Look at the word right before the reported line—you likely forgot a comma `,` or `+` operator.',
        'Check `let` / `const` / `function` declarations to make sure a valid name follows the keyword.',
        'Ensure you are not using reserved keywords like `class`, `return`, or `function` as variable names.'
      ],
      preventionTips: [
        'Always add commas after every object property and array element.',
        'Use template literals (`` `Hello ${name}` ``) instead of mixing quotes and variable names.'
      ],
      learningTip:
        '"Unexpected identifier" inside an object or array almost always means: check the line ABOVE for a missing comma!',
      relatedErrorIds: ['js-unexpected-token', 'js-syntax-error'],
      matchPatterns: [
        'unexpected identifier',
        'missing formal parameter',
        'missing identifier',
        'unexpected strict mode reserved word'
      ]
    },
    {
      id: 'js-range-error',
      name: 'RangeError',
      language: 'JavaScript',
      category: 'Runtime Errors',
      difficulty: 'Intermediate',
      specificity: 20,
      topic: 'Functions',
      errorType: 'Recursion / Numeric Bounds Error',
      severity: 'Error',
      relatedConcept: 'Recursion base cases & bounded arrays',
      shortExplanation:
        'A numeric value is outside the allowed range, or a function called itself infinitely.',
      definition:
        'Thrown when a numeric argument is outside its valid bounds (like negative array length) or when recursion exceeds the maximum call stack size.',
      simpleExplanation:
        'Two main things trigger RangeError: passing an invalid number (like `new Array(-3)` or `toFixed(200)`), or a recursive function calling itself forever without a stopping condition.',
      commonCauses: [
        'Recursive function missing a base case (`Maximum call stack size exceeded`).',
        'Passing a negative number to `new Array(length)`.',
        'Passing an out-of-range digit count to `num.toFixed(digits)`.'
      ],
      incorrectCode: `function countdown(n) {
  console.log(n);
  countdown(n - 1); // Never stops!
}
countdown(5);`,
      correctedCode: `function countdown(n) {
  if (n < 0) return; // Base case stops recursion
  console.log(n);
  countdown(n - 1);
}
countdown(5);`,
      stepByStepSolution: [
        'If the error says "Maximum call stack size exceeded", locate the recursive function.',
        'Add or fix the base case (the `if` condition that returns and stops recursion).',
        'If using `new Array()` or `toFixed()`, verify the number argument is within valid bounds.'
      ],
      preventionTips: [
        'Always write the stopping condition (base case) as the first line of any recursive function.',
        'Check that dynamic array lengths cannot become negative.'
      ],
      learningTip:
        'Every recursive function needs two things: a base case that returns immediately, and a step that moves closer to that base case.',
      relatedErrorIds: ['java-array-index-out-of-bounds', 'js-type-error'],
      matchPatterns: ['rangeerror', 'maximum call stack size exceeded', 'invalid array length']
    },
    {
      id: 'js-assignment-vs-comparison',
      name: 'Assignment (=) Instead of Equality (===)',
      language: 'JavaScript',
      category: 'Logical Errors',
      difficulty: 'Beginner',
      specificity: 20,
      topic: 'Variables',
      errorType: 'Assignment in Condition Bug',
      severity: 'Warning',
      relatedConcept: 'Strict equality (`===`) vs assignment (`=`)',
      shortExplanation:
        'Using a single = inside an if condition overwrites the variable instead of comparing it.',
      definition:
        'A subtle logical error where the assignment operator (=) is mistakenly written instead of strict equality (===) inside a conditional expression.',
      simpleExplanation:
        'Single `=` means "store this value". Triple `===` means "check if these two values match". Writing `if (role = "admin")` sets role to "admin" and makes the condition always true!',
      commonCauses: [
        'Typing `=` instead of `===` inside an `if ()` or `while ()` condition.'
      ],
      incorrectCode: `let isAdmin = false;
if (isAdmin = true) { // Accidentally assigns true!
  console.log("Access granted");
}`,
      correctedCode: `let isAdmin = false;
if (isAdmin === true) {
  console.log("Access granted");
}`,
      stepByStepSolution: [
        'Inspect your `if` / `while` conditions carefully for single `=` signs.',
        'Replace `=` with `===` (strict equality) or `!==` (strict inequality).',
        'For booleans, you can simply write `if (isAdmin)`.'
      ],
      preventionTips: [
        'Always prefer `===` over `==` in JavaScript to avoid unexpected type coercion.',
        'Read single `=` aloud as "becomes" and `===` as "equals".'
      ],
      learningTip:
        'In JavaScript, `===` checks both value and type, preventing weird bugs like `0 == ""` evaluating to true.',
      relatedErrorIds: ['java-string-equals-bug', 'js-syntax-error'],
      matchPatterns: ['assignment instead of comparison', '=== vs ='],
      codeHintPatterns: ['if\\s*\\([^=]*[^=!<>]=[^=][^)]*\\)']
    },
    {
      id: 'js-nan-arithmetic',
      name: 'NaN (Not-a-Number) Calculation Bug',
      language: 'JavaScript',
      category: 'Type Errors',
      difficulty: 'Beginner',
      specificity: 20,
      topic: 'Type errors',
      errorType: 'Invalid Numeric Coercion Bug',
      severity: 'Warning',
      relatedConcept: '`Number.isNaN()` validation',
      shortExplanation:
        'A math operation failed silently and produced NaN because one value was not a valid number.',
      definition:
        'A logical/type defect where JavaScript arithmetic produces NaN when given undefined, non-numeric strings, or invalid parsing results.',
      simpleExplanation:
        'Instead of crashing, JavaScript math like `10 * undefined` or `Number("abc")` quietly turns into `NaN`—and any further math with `NaN` also stays `NaN`.',
      commonCauses: [
        'Multiplying or subtracting an `undefined` variable or missing object property.',
        'Parsing empty or non-numeric form inputs without checking `Number.isNaN()`.'
      ],
      incorrectCode: `const price = Number("free"); // NaN
const total = price * 2;      // Still NaN!`,
      correctedCode: `const raw = "free";
const price = Number(raw);
const total = Number.isNaN(price) ? 0 : price * 2;`,
      stepByStepSolution: [
        'Trace backward from where `NaN` appeared and log every input used in the formula.',
        'Check if any input was `undefined` or a non-numeric string.',
        'Validate converted numbers with `Number.isNaN(val)` before calculating.'
      ],
      preventionTips: [
        'Use `Number.isNaN(value)` to detect invalid conversions (never `val === NaN`).',
        'Provide safe numeric fallbacks like `Number(input) || 0`.'
      ],
      learningTip:
        'Quirky JavaScript fact: `NaN === NaN` is always false! Always use `Number.isNaN(x)` to test for it.',
      relatedErrorIds: ['js-type-error', 'python-value-error'],
      matchPatterns: ['not a number', 'not-a-number', '\\bnan\\b']
    },
    {
      id: 'js-missing-await',
      name: 'Missing await on Promise',
      language: 'JavaScript',
      category: 'Logical Errors',
      difficulty: 'Intermediate',
      specificity: 20,
      topic: 'Async programming',
      errorType: 'Unawaited Promise Bug',
      severity: 'Warning',
      relatedConcept: '`async` / `await` & Promises',
      shortExplanation:
        'You received [object Promise] or undefined instead of actual data because await was omitted.',
      definition:
        'An asynchronous logical error where an async function or Promise-returning API (like fetch) is used without await or .then().',
      simpleExplanation:
        'Async functions return a Promise (a receipt for future data), not the data itself. Without `await`, your code keeps running before the data arrives.',
      commonCauses: [
        'Calling `fetch()` or an `async` function without the `await` keyword.',
        'Forgetting `response.json()` is also asynchronous and needs its own `await`.'
      ],
      incorrectCode: `async function loadUser() {
  const res = fetch("/api/user"); // Missing await!
  console.log(res.status); // undefined
}`,
      correctedCode: `async function loadUser() {
  const res = await fetch("/api/user");
  const data = await res.json();
  console.log(data);
}`,
      stepByStepSolution: [
        'Check if `console.log` prints `Promise { <pending> }` or `[object Promise]`.',
        'Make sure the enclosing function is marked `async`.',
        'Add `await` before the async call and before `res.json()`.'
      ],
      preventionTips: [
        'Remember that calling any `async` function always returns a Promise.',
        'Wrap awaited network calls in `try / catch` to handle failures.'
      ],
      learningTip:
        'Think of `await` as saying: "Pause this function right here until the Promise finishes and hands me the real result."',
      relatedErrorIds: ['js-cannot-read-undefined', 'js-type-error'],
      matchPatterns: ['object promise', 'promise pending', 'missing await', 'res.json is not a function']
    },
    {
      id: 'js-json-parse-error',
      name: 'JSON.parse Unexpected Token',
      language: 'JavaScript',
      category: 'Syntax Errors',
      difficulty: 'Intermediate',
      specificity: 30,
      topic: 'Objects',
      errorType: 'Malformed JSON Parse Error',
      severity: 'Warning',
      relatedConcept: 'Strict JSON format & `try/catch` parsing',
      shortExplanation:
        'JSON.parse() failed because the text was not strictly formatted as valid JSON.',
      definition:
        'A SyntaxError thrown by JSON.parse() when the input string is empty, malformed, HTML instead of JSON, or uses single quotes/trailing commas.',
      simpleExplanation:
        'JSON is stricter than regular JavaScript objects: all keys and strings must use double quotes `"`, trailing commas are forbidden, and empty strings or HTML error pages cannot be parsed.',
      commonCauses: [
        'Passing `undefined`, `null`, or an empty string `""` into `JSON.parse()`.',
        'Using single quotes `{\'name\': \'Ada\'}` instead of double quotes `{"name": "Ada"}`.',
        'Server returning an HTML 404 page instead of JSON.'
      ],
      incorrectCode: `const raw = "{'score': 10,}"; // Single quotes & trailing comma!
const data = JSON.parse(raw);`,
      correctedCode: `const raw = '{"score": 10}';
try {
  const data = JSON.parse(raw);
  console.log(data.score);
} catch (err) {
  console.error("Invalid JSON format:", err);
}`,
      stepByStepSolution: [
        'Log the raw string right before `JSON.parse()` to see what it actually contains.',
        'Check for single quotes, unquoted property names, trailing commas, or empty strings.',
        'Always wrap `JSON.parse()` in a `try / catch` block.'
      ],
      preventionTips: [
        'Use `JSON.stringify()` to create JSON strings instead of building them manually.',
        'Check `response.ok` before calling `await response.json()`.'
      ],
      learningTip:
        'Always wrap `JSON.parse()` in `try/catch`—especially when reading from `localStorage` or external APIs.',
      relatedErrorIds: ['js-unexpected-token', 'js-syntax-error'],
      matchPatterns: ['json.parse', 'is not valid json', 'unexpected end of json input', 'unexpected token .* in json']
    },
  ],
};
