import { DebuggingChallenge } from '../types/bugbook';

export const DEBUGGING_CHALLENGES: DebuggingChallenge[] = [
  // ===========================
  // JAVA CHALLENGES (6)
  // ===========================
  {
    id: 'java-loop-bounds',
    title: 'Fix Off-by-One Array Loop',
    language: 'Java',
    topic: 'Arrays',
    difficulty: 'Easy',
    description:
      'This loop is supposed to print every score in the array, but it throws an ArrayIndexOutOfBoundsException on the final iteration. Fix the loop condition.',
    buggyCode: `int[] scores = {80, 90, 100};
for (int i = 0; i <= scores.length; i++) {
  System.out.println(scores[i]);
}`,
    expectedBehavior: 'Prints 80, 90, and 100 on separate lines without crashing.',
    referenceSolution: `int[] scores = {80, 90, 100};
for (int i = 0; i < scores.length; i++) {
  System.out.println(scores[i]);
}`,
    acceptedSolutions: [
      `int[] scores = {80, 90, 100};
for (int i = 0; i <= scores.length - 1; i++) {
  System.out.println(scores[i]);
}`,
    ],
    validationChecks: [
      {
        id: 'loop-bound',
        successLabel: 'Loop stops strictly before scores.length (no out-of-bounds read)',
        missingHint: 'Change `i <= scores.length` to `i < scores.length` (or `i <= scores.length - 1`).',
        mustMatchAny: [
          'i\\s*<\\s*scores\\.length',
          'i\\s*<=\\s*scores\\.length\\s*-\\s*1',
        ],
        mustNotMatchAny: ['i\\s*<=\\s*scores\\.length(?!\\s*-\\s*1)'],
      },
      {
        id: 'keep-print',
        successLabel: 'Array elements are still printed inside the loop',
        missingHint: 'Keep `System.out.println(scores[i]);` inside the loop body.',
        mustMatchAny: ['System\\.out\\.println\\s*\\(\\s*scores\\s*\\[\\s*i\\s*\\]\\s*\\)'],
      },
    ],
    requiredTokens: ['scores', 'length'],
    hints: [
      'Concept: Java arrays use zero-based indexing, so valid indices run from 0 to length - 1.',
      'Location: Inspect the continuation condition inside the `for (...)` header.',
      'Approach: Replace `<=` with `<` so `i` stops at index 2 when `scores.length` is 3.',
    ],
    mistakeExplanation:
      'A 3-element array has valid indices 0, 1, and 2. Using `i <= scores.length` lets `i` reach 3, which is past the end of the array.',
    learningTip:
      'In Java `for` loops over arrays, `i < array.length` is the standard upper bound.',
  },
  {
    id: 'java-string-compare',
    title: 'Compare Java Strings by Content',
    language: 'Java',
    topic: 'Strings',
    difficulty: 'Easy',
    description:
      'Even though `role` holds the text "admin", this condition evaluates to false because `==` compares object references. Fix the comparison.',
    buggyCode: `String role = new String("admin");
if (role == "admin") {
  System.out.println("Access granted");
}`,
    expectedBehavior: 'Prints "Access granted" because the text matches "admin".',
    referenceSolution: `String role = new String("admin");
if (role.equals("admin")) {
  System.out.println("Access granted");
}`,
    acceptedSolutions: [
      `String role = new String("admin");
if ("admin".equals(role)) {
  System.out.println("Access granted");
}`,
    ],
    validationChecks: [
      {
        id: 'use-equals',
        successLabel: 'Uses .equals() instead of == to compare String characters',
        missingHint: 'Replace `role == "admin"` with `role.equals("admin")` or `"admin".equals(role)`.',
        mustMatchAny: [
          'role\\.equals\\s*\\(\\s*"admin"\\s*\\)',
          '"admin"\\.equals\\s*\\(\\s*role\\s*\\)',
          'role\\.equalsIgnoreCase\\s*\\(\\s*"admin"\\s*\\)',
        ],
        mustNotMatchAny: ['role\\s*==\\s*"admin"', '"admin"\\s*==\\s*role'],
      },
      {
        id: 'keep-print',
        successLabel: 'Keeps the "Access granted" output statement',
        missingHint: 'Preserve `System.out.println("Access granted");` inside the `if` block.',
        mustMatchAny: ['System\\.out\\.println\\s*\\(\\s*"Access granted"\\s*\\)'],
      },
    ],
    requiredTokens: ['role', 'admin'],
    hints: [
      'Concept: In Java, Strings are objects, not primitive values.',
      'Location: Look at the operator inside `if (role == "admin")`.',
      'Approach: Use the `.equals()` method on the String to compare characters instead of memory addresses.',
    ],
    mistakeExplanation:
      'In Java, `==` checks whether two variables point to the exact same object in memory. `new String("admin")` creates a separate object from the `"admin"` literal.',
    learningTip:
      'Always compare Java Strings with `.equals(...)` (or `"literal".equals(var)` to also stay safe if `var` is null).',
  },
  {
    id: 'java-if-semicolon',
    title: 'Remove Stray Semicolon on If Statement',
    language: 'Java',
    topic: 'Conditions',
    difficulty: 'Easy',
    description:
      'This code always prints "Hot" even when `temp` is 20! Find and remove the syntax mistake causing the `if` condition to be ignored.',
    buggyCode: `int temp = 20;
if (temp > 30);
{
  System.out.println("Hot");
}`,
    expectedBehavior: 'Does not print "Hot" when `temp` is 20; only prints when `temp > 30`.',
    referenceSolution: `int temp = 20;
if (temp > 30) {
  System.out.println("Hot");
}`,
    validationChecks: [
      {
        id: 'no-semicolon',
        successLabel: 'Removed the stray semicolon after if (temp > 30)',
        missingHint: 'Remove the `;` immediately after `if (temp > 30)` so `{ ... }` belongs to the `if` statement.',
        mustMatchAny: ['if\\s*\\(\\s*temp\\s*>\\s*30\\s*\\)\\s*\\{'],
        mustNotMatchAny: ['if\\s*\\([^)]*\\)\\s*;'],
      },
      {
        id: 'keep-body',
        successLabel: 'Preserved the print statement inside the block',
        missingHint: 'Keep `System.out.println("Hot");` inside the braces.',
        mustMatchAny: ['System\\.out\\.println\\s*\\(\\s*"Hot"\\s*\\)'],
      },
    ],
    requiredTokens: ['temp', '30'],
    hints: [
      'Concept: A semicolon after an `if (...)` header acts as an empty statement.',
      'Location: Look right at the end of line 2 after the closing parenthesis.',
      'Approach: Delete the semicolon between `if (temp > 30)` and `{` so the block becomes conditional.',
    ],
    mistakeExplanation:
      'Putting `;` right after `if (temp > 30)` ends the `if` statement with an empty body. The `{ System.out.println("Hot"); }` block afterward runs unconditionally.',
    learningTip:
      'Avoid placing semicolons after `if (...)`, `for (...)`, or `while (...)` headers.',
  },
  {
    id: 'java-integer-division',
    title: 'Fix Truncated Integer Division',
    language: 'Java',
    topic: 'Data types',
    difficulty: 'Medium',
    description:
      'This snippet calculates the average of 7 across 2 items, but it prints `3.0` instead of `3.5`. Fix the division so the decimal part is preserved.',
    buggyCode: `int total = 7;
int count = 2;
double average = total / count;
System.out.println(average);`,
    expectedBehavior: 'Prints `3.5` instead of `3.0`.',
    referenceSolution: `int total = 7;
int count = 2;
double average = (double) total / count;
System.out.println(average);`,
    acceptedSolutions: [
      `int total = 7;
int count = 2;
double average = total / (double) count;
System.out.println(average);`,
      `double total = 7;
int count = 2;
double average = total / count;
System.out.println(average);`,
    ],
    validationChecks: [
      {
        id: 'float-division',
        successLabel: 'Converts at least one operand to double before dividing',
        missingHint: 'Cast an operand using `(double) total / count` (or declare `total`/`count` as `double`).',
        mustMatchAny: [
          '\\(\\s*double\\s*\\)\\s*total',
          '\\(\\s*double\\s*\\)\\s*count',
          'double\\s+total\\s*=',
          'double\\s+count\\s*=',
          '1\\.0\\s*\\*\\s*total',
          'total\\s*\\*\\s*1\\.0',
          '1\\.0\\s*\\*\\s*count',
          'count\\s*\\*\\s*1\\.0',
          '\\(\\s*float\\s*\\)',
        ],
      },
      {
        id: 'keep-average',
        successLabel: 'Assigns result to double average and prints it',
        missingHint: 'Keep `double average = ...` and `System.out.println(average);`.',
        mustMatchAny: ['double\\s+average\\s*='],
      },
    ],
    requiredTokens: ['total', 'count', 'average'],
    hints: [
      'Concept: Dividing two `int` values in Java performs integer division and drops the remainder before assigning to `double`.',
      'Location: Look at the expression `total / count` on line 3.',
      'Approach: Cast `total` or `count` to `(double)` (or store one of them as a `double`) before dividing.',
    ],
    mistakeExplanation:
      'In Java, `7 / 2` evaluates as integer division (`3`) first, and only afterward converts `3` to `3.0` when storing into `double average`.',
    learningTip:
      'Whenever you need decimals from dividing two integer variables, cast at least one operand to `double` before the `/` operator runs.',
  },
  {
    id: 'java-null-guard',
    title: 'Prevent NullPointerException on Email',
    language: 'Java',
    topic: 'Common runtime errors',
    difficulty: 'Medium',
    description:
      'When `getEmail()` returns `null`, calling `email.toLowerCase()` crashes with a NullPointerException. Add a null check before calling `.toLowerCase()`.',
    buggyCode: `String email = getEmail();
System.out.println(email.toLowerCase());`,
    expectedBehavior: 'Only calls `email.toLowerCase()` when `email` is not `null`, preventing a crash.',
    referenceSolution: `String email = getEmail();
if (email != null) {
  System.out.println(email.toLowerCase());
}`,
    validationChecks: [
      {
        id: 'null-guard',
        successLabel: 'Checks whether email is null before invoking methods on it',
        missingHint: 'Add an `if (email != null)` check (or `email == null` guard) before `email.toLowerCase()`.',
        mustMatchAny: [
          'email\\s*!=\\s*null',
          'null\\s*!=\\s*email',
          'email\\s*==\\s*null',
          'null\\s*==\\s*email',
          'Objects\\.nonNull\\s*\\(\\s*email\\s*\\)',
          'Optional\\.ofNullable',
        ],
      },
      {
        id: 'keep-lowercase',
        successLabel: 'Preserves the email formatting call when email is present',
        missingHint: 'Keep `email.toLowerCase()` inside the safe branch.',
        mustMatchAny: ['email\\.toLowerCase\\s*\\(\\s*\\)'],
      },
    ],
    requiredTokens: ['email', 'toLowerCase'],
    hints: [
      'Concept: Calling a method on a `null` reference throws a `NullPointerException`.',
      'Location: Line 2 calls `.toLowerCase()` directly on `email` without checking it.',
      'Approach: Wrap the print statement inside `if (email != null) { ... }`.',
    ],
    mistakeExplanation:
      'If `getEmail()` returns `null`, `email` points to no object in memory, so Java cannot look up `.toLowerCase()`.',
    learningTip:
      'Guard nullable return values with `!= null` before invoking instance methods.',
  },
  {
    id: 'java-method-return',
    title: 'Fix Missing Return Statement in Method',
    language: 'Java',
    topic: 'Functions and methods',
    difficulty: 'Hard',
    description:
      'This method promises to return an `int`, computes `updated`, and forgets to return it—causing a compilation error. Complete the method properly.',
    buggyCode: `static int addBonus(int score) {
  int updated = score + 10;
}`,
    expectedBehavior: 'Compiles cleanly and returns `score + 10` as an `int`.',
    referenceSolution: `static int addBonus(int score) {
  int updated = score + 10;
  return updated;
}`,
    acceptedSolutions: [
      `static int addBonus(int score) {
  return score + 10;
}`,
    ],
    validationChecks: [
      {
        id: 'return-int',
        successLabel: 'Returns the computed integer value from addBonus',
        missingHint: 'Add `return updated;` (or `return score + 10;`) before the closing brace.',
        mustMatchAny: [
          'return\\s+updated\\s*;',
          'return\\s+score\\s*\\+\\s*10\\s*;',
          'return\\s+10\\s*\\+\\s*score\\s*;',
        ],
      },
      {
        id: 'keep-sig',
        successLabel: 'Preserves the int return type and addBonus signature',
        missingHint: 'Keep `static int addBonus(int score)` as the method signature.',
        mustMatchAny: ['static\\s+int\\s+addBonus\\s*\\(\\s*int\\s+score\\s*\\)'],
      },
    ],
    requiredTokens: ['addBonus', 'score'],
    hints: [
      'Concept: Every non-`void` Java method must return a matching value on all execution paths.',
      'Location: Look inside the `addBonus` body right after `int updated = score + 10;`.',
      'Approach: Add a `return` statement returning `updated` (or `score + 10`).',
    ],
    mistakeExplanation:
      'Because the return type is `int`, the Java compiler rejects the method unless a `return` statement sends back an `int` value.',
    learningTip:
      'Whenever you declare a non-`void` return type, verify that every branch ends with a `return` statement.',
  },

  // ===========================
  // PYTHON CHALLENGES (6)
  // ===========================
  {
    id: 'py-loop-range',
    title: 'Fix Loop Skipping the First List Item',
    language: 'Python',
    topic: 'Loops',
    difficulty: 'Easy',
    description:
      'This Python loop is supposed to print all three numbers (10, 20, 30), but it skips 10 and only prints 20 and 30. Fix the loop.',
    buggyCode: `nums = [10, 20, 30]
for i in range(1, len(nums)):
    print(nums[i])`,
    expectedBehavior: 'Prints 10, 20, and 30 in order.',
    referenceSolution: `nums = [10, 20, 30]
for i in range(len(nums)):
    print(nums[i])`,
    acceptedSolutions: [
      `nums = [10, 20, 30]
for i in range(0, len(nums)):
    print(nums[i])`,
      `nums = [10, 20, 30]
for num in nums:
    print(num)`,
    ],
    validationChecks: [
      {
        id: 'start-at-zero',
        successLabel: 'Starts iteration from index 0 (or iterates directly over nums)',
        missingHint: 'Change `range(1, len(nums))` to `range(len(nums))` or `for num in nums:`.',
        mustMatchAny: [
          'range\\s*\\(\\s*len\\s*\\(\\s*nums\\s*\\)\\s*\\)',
          'range\\s*\\(\\s*0\\s*,\\s*len\\s*\\(\\s*nums\\s*\\)\\s*\\)',
          'for\\s+[a-zA-Z_]\\w*\\s+in\\s+nums\\s*:',
        ],
        mustNotMatchAny: ['range\\s*\\(\\s*1\\s*,\\s*len\\s*\\(\\s*nums\\s*\\)\\s*\\)'],
      },
      {
        id: 'keep-print',
        successLabel: 'Prints each element inside the loop',
        missingHint: 'Keep the `print(...)` call indented inside the `for` loop.',
        mustMatchAny: ['print\\s*\\('],
      },
    ],
    requiredTokens: ['nums', 'print'],
    hints: [
      'Concept: Python lists start at index 0, while `range(1, n)` starts at 1.',
      'Location: Inspect the arguments passed to `range(...)` on line 2.',
      'Approach: Use `range(len(nums))` (which starts at 0) or iterate directly with `for num in nums:`.',
    ],
    mistakeExplanation:
      '`range(1, len(nums))` generates indices `1` and `2`, skipping index `0` where `10` is stored.',
    learningTip:
      'In Python, `for item in items:` avoids index off-by-one bugs whenever you only need the values.',
  },
  {
    id: 'py-str-int-concat',
    title: 'Fix String and Integer Concatenation',
    language: 'Python',
    topic: 'Data types',
    difficulty: 'Easy',
    description:
      'Joining a string and an integer with `+` raises `TypeError: can only concatenate str (not "int") to str`. Fix the `print` statement.',
    buggyCode: `age = 21
print("Age: " + age)`,
    expectedBehavior: 'Prints `Age: 21` cleanly without a TypeError.',
    referenceSolution: `age = 21
print(f"Age: {age}")`,
    acceptedSolutions: [
      `age = 21
print("Age: " + str(age))`,
      `age = 21
print("Age:", age)`,
    ],
    validationChecks: [
      {
        id: 'safe-string-format',
        successLabel: 'Formats or converts age to str safely before printing',
        missingHint: 'Use an f-string `f"Age: {age}"`, `str(age)`, or comma-separated `print("Age:", age)`.',
        mustMatchAny: [
          'f["\']Age:\\s*\\{age\\}["\']',
          'str\\s*\\(\\s*age\\s*\\)',
          'print\\s*\\(\\s*["\']Age:\\s*["\']\\s*,\\s*age\\s*\\)',
          '\\.format\\s*\\(\\s*age\\s*\\)',
        ],
        mustNotMatchAny: ['["\']Age:\\s*["\']\\s*\\+\\s*age\\b(?!\\s*\\))'],
      },
      {
        id: 'keep-age',
        successLabel: 'Preserves the age variable assignment',
        missingHint: 'Keep `age = 21` in your snippet.',
        mustMatchAny: ['age\\s*=\\s*21'],
      },
    ],
    requiredTokens: ['age', 'print'],
    hints: [
      'Concept: Python does not automatically convert integers to strings during `+` concatenation.',
      'Location: Look at `"Age: " + age` inside `print(...)`.',
      'Approach: Wrap `age` in `str(age)` or switch to an f-string like `f"Age: {age}"`.',
    ],
    mistakeExplanation:
      'Unlike JavaScript, Python requires both operands of `+` to be strings when concatenating text.',
    learningTip:
      'Prefer f-strings (`f"Age: {age}"`) in Python for clean, bug-free text formatting.',
  },
  {
    id: 'py-assign-in-if',
    title: 'Fix Assignment Operator in If Condition',
    language: 'Python',
    topic: 'Conditions',
    difficulty: 'Easy',
    description:
      'This Python code fails with a `SyntaxError` because assignment (`=`) was used instead of equality comparison inside the `if` statement.',
    buggyCode: `status = "ready"
if status = "ready":
    print("Go")`,
    expectedBehavior: 'Compares `status` to `"ready"` and prints `Go`.',
    referenceSolution: `status = "ready"
if status == "ready":
    print("Go")`,
    validationChecks: [
      {
        id: 'use-double-equals',
        successLabel: 'Uses == for comparison inside the if condition',
        missingHint: 'Change `=` to `==` in `if status == "ready":`.',
        mustMatchAny: ['if\\s+status\\s*==\\s*["\']ready["\']\\s*:'],
        mustNotMatchAny: ['if\\s+status\\s*=\\s*["\']ready["\']'],
      },
      {
        id: 'keep-print',
        successLabel: 'Preserves the print("Go") action',
        missingHint: 'Keep `print("Go")` indented under the `if` statement.',
        mustMatchAny: ['print\\s*\\(\\s*["\']Go["\']\\s*\\)'],
      },
    ],
    requiredTokens: ['status', 'ready'],
    hints: [
      'Concept: `=` assigns a value, while `==` compares two values.',
      'Location: Check the operator on line 2 (`if status = "ready":`).',
      'Approach: Replace the single `=` in the `if` condition with `==`.',
    ],
    mistakeExplanation:
      'In Python, `=` is reserved for variable assignment and cannot be used inside a standard `if` condition.',
    learningTip:
      'Whenever you see `SyntaxError: invalid syntax` on an `if` line, check `=` vs `==` and the trailing colon `:`.',
  },
  {
    id: 'py-string-immutable',
    title: 'Fix String Item Assignment TypeError',
    language: 'Python',
    topic: 'Strings',
    difficulty: 'Medium',
    description:
      'Attempting `word[0] = "B"` raises `TypeError: \'str\' object does not support item assignment`. Create the capitalized string `"Bugbook"` without mutating the string in place.',
    buggyCode: `word = "bugbook"
word[0] = "B"
print(word)`,
    expectedBehavior: 'Prints `Bugbook` without raising TypeError.',
    referenceSolution: `word = "bugbook"
word = "B" + word[1:]
print(word)`,
    acceptedSolutions: [
      `word = "bugbook"
word = word.capitalize()
print(word)`,
    ],
    validationChecks: [
      {
        id: 'remove-item-assign',
        successLabel: 'Removed invalid in-place string index assignment word[0] = ...',
        missingHint: 'Remove `word[0] = "B"` because Python strings are immutable.',
        mustNotMatchAny: ['word\\s*\\[\\s*0\\s*\\]\\s*='],
      },
      {
        id: 'build-new-string',
        successLabel: 'Creates a new capitalized string using slicing or .capitalize()',
        missingHint: 'Assign `word = "B" + word[1:]` or `word = word.capitalize()`.',
        mustMatchAny: [
          '["\']B["\']\\s*\\+\\s*word\\s*\\[\\s*1\\s*:\\s*\\]',
          'word\\.capitalize\\s*\\(\\s*\\)',
          'word\\.replace\\s*\\(\\s*["\']b["\']\\s*,\\s*["\']B["\']\\s*,\\s*1\\s*\\)',
          'word\\.title\\s*\\(\\s*\\)',
        ],
      },
    ],
    requiredTokens: ['word', 'print'],
    hints: [
      'Concept: Python strings are immutable—you cannot change individual characters in place.',
      'Location: Line 2 (`word[0] = "B"`) attempts to modify index 0 directly.',
      'Approach: Build a new string via slicing (`word = "B" + word[1:]`) or `word = word.capitalize()`.',
    ],
    mistakeExplanation:
      'Strings in Python cannot be modified after creation (`str` has no item assignment). Instead, you construct and reassign a new string.',
    learningTip:
      'Use slicing (`"B" + word[1:]`), `.replace(...)`, or `.capitalize()` when transforming strings in Python.',
  },
  {
    id: 'py-var-shadow-scope',
    title: 'Fix UnboundLocalError in Function',
    language: 'Python',
    topic: 'Variables',
    difficulty: 'Medium',
    description:
      'Assigning `total = total + 5` inside `add_five()` makes Python treat `total` as a local variable, causing `UnboundLocalError`. Fix the function scope bug.',
    buggyCode: `total = 0
def add_five():
    total = total + 5
add_five()
print(total)`,
    expectedBehavior: 'Updates or returns the incremented total so `print(total)` prints `5` without crashing.',
    referenceSolution: `total = 0
def add_five(value):
    return value + 5
total = add_five(total)
print(total)`,
    acceptedSolutions: [
      `total = 0
def add_five():
    global total
    total = total + 5
add_five()
print(total)`,
    ],
    validationChecks: [
      {
        id: 'resolve-scope',
        successLabel: 'Avoids UnboundLocalError via parameter passing or global declaration',
        missingHint: 'Either pass `total` as a parameter and `return` the updated value, or declare `global total` inside `add_five()`.',
        mustMatchAny: [
          'global\\s+total',
          'def\\s+add_five\\s*\\(\\s*[a-zA-Z_]\\w*\\s*\\)\\s*:',
        ],
      },
      {
        id: 'compute-five',
        successLabel: 'Adds 5 and updates total',
        missingHint: 'Ensure the function adds 5 and updates `total` before `print(total)`.',
        mustMatchAny: ['\\+\\s*5', '5\\s*\\+'],
      },
    ],
    requiredTokens: ['add_five', 'total'],
    hints: [
      'Concept: Assigning to a variable inside a Python function marks it as local throughout that function.',
      'Location: Line 3 (`total = total + 5`) tries to read local `total` before it has a value.',
      'Approach: Pass `total` into `add_five(value)` and `return value + 5`, or add `global total` at the top of `add_five()`.',
    ],
    mistakeExplanation:
      'Because `total = ...` appears inside `add_five()`, Python treats `total` as local everywhere in the function, so reading `total` on the right side fails with `UnboundLocalError`.',
    learningTip:
      'Passing inputs as function parameters and returning results is cleaner and safer than mutating global variables.',
  },
  {
    id: 'py-mutable-default',
    title: 'Fix Shared Mutable Default List',
    language: 'Python',
    topic: 'Functions and methods',
    difficulty: 'Hard',
    description:
      'Using `items=[]` as a default argument causes the same list to be reused across separate calls to `add_item()`. Fix the default parameter.',
    buggyCode: `def add_item(item, items=[]):
    items.append(item)
    return items`,
    expectedBehavior: 'Each call without a second argument creates a fresh list containing only the new item.',
    referenceSolution: `def add_item(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items`,
    validationChecks: [
      {
        id: 'none-default',
        successLabel: 'Uses items=None instead of a mutable [] default parameter',
        missingHint: 'Change `items=[]` in the `def` line to `items=None`.',
        mustMatchAny: ['def\\s+add_item\\s*\\(\\s*item\\s*,\\s*items\\s*=\\s*None\\s*\\)'],
        mustNotMatchAny: ['def\\s+add_item\\s*\\([^)]*items\\s*=\\s*\\[\\s*\\]'],
      },
      {
        id: 'init-inside',
        successLabel: 'Creates a fresh list when items is None',
        missingHint: 'Inside the function, add `if items is None:` and set `items = []`.',
        mustMatchAny: [
          'if\\s+items\\s+is\\s+None\\s*:',
          'items\\s*=\\s*items\\s+if\\s+items\\s+is\\s+not\\s+None\\s+else\\s+\\[\\s*\\]',
        ],
      },
      {
        id: 'keep-append',
        successLabel: 'Appends item and returns items',
        missingHint: 'Keep `items.append(item)` and `return items`.',
        mustMatchAny: ['items\\.append\\s*\\(\\s*item\\s*\\)'],
      },
    ],
    requiredTokens: ['add_item', 'items'],
    hints: [
      'Concept: Default parameter values in Python are evaluated once when `def` runs, not on every call.',
      'Location: Look at `items=[]` in the function header on line 1.',
      'Approach: Set `items=None` as the default, then create `items = []` inside `if items is None:`.',
    ],
    mistakeExplanation:
      'Because `[]` is created once at function definition time, every call omitting `items` mutates the exact same list object.',
    learningTip:
      'Never use mutable objects (`[]`, `{}`) as Python default parameter values; always default to `None`.',
  },

  // ===========================
  // JAVASCRIPT CHALLENGES (6)
  // ===========================
  {
    id: 'js-const-reassign',
    title: 'Fix Constant Variable Reassignment',
    language: 'JavaScript',
    topic: 'Variables',
    difficulty: 'Easy',
    description:
      'Reassigning `score` throws `TypeError: Assignment to constant variable.` because `score` was declared with `const`. Fix the declaration.',
    buggyCode: `const score = 10;
score = score + 5;
console.log(score);`,
    expectedBehavior: 'Updates `score` to `15` and logs `15` without throwing TypeError.',
    referenceSolution: `let score = 10;
score = score + 5;
console.log(score);`,
    validationChecks: [
      {
        id: 'use-let',
        successLabel: 'Declares score with let (or avoids reassigning a const)',
        missingHint: 'Change `const score = 10;` to `let score = 10;`.',
        mustMatchAny: [
          'let\\s+score\\s*=\\s*10',
          'var\\s+score\\s*=\\s*10',
          '(?:const|let)\\s+\\w+\\s*=\\s*score\\s*\\+\\s*5',
        ],
        mustNotMatchAny: ['const\\s+score\\s*=\\s*10[\\s\\S]*\\bscore\\s*='],
      },
      {
        id: 'keep-log',
        successLabel: 'Keeps the console.log output statement',
        missingHint: 'Keep `console.log(...)` at the end.',
        mustMatchAny: ['console\\.log\\s*\\('],
      },
    ],
    requiredTokens: ['score', 'console'],
    hints: [
      'Concept: Variables declared with `const` cannot be reassigned.',
      'Location: Look at `const score = 10;` on line 1 vs `score = score + 5;` on line 2.',
      'Approach: Use `let` instead of `const` when a variable needs to be reassigned.',
    ],
    mistakeExplanation:
      '`const` creates a read-only binding. Trying to assign a new value to `score` fails at runtime with a `TypeError`.',
    learningTip:
      'Use `const` by default, and switch to `let` whenever a variable must be reassigned.',
  },
  {
    id: 'js-string-replace-all',
    title: 'Replace All Spaces in a String',
    language: 'JavaScript',
    topic: 'Strings',
    difficulty: 'Easy',
    description:
      '`slug.replace(" ", "-")` only replaces the first space, outputting `"a-b c"` instead of `"a-b-c"`. Replace every space in the string.',
    buggyCode: `const slug = "a b c";
const fixed = slug.replace(" ", "-");
console.log(fixed);`,
    expectedBehavior: 'Logs `"a-b-c"` with every space replaced by a hyphen.',
    referenceSolution: `const slug = "a b c";
const fixed = slug.replaceAll(" ", "-");
console.log(fixed);`,
    acceptedSolutions: [
      `const slug = "a b c";
const fixed = slug.replace(/ /g, "-");
console.log(fixed);`,
    ],
    validationChecks: [
      {
        id: 'replace-all',
        successLabel: 'Uses replaceAll() or a global regex / /g to replace every space',
        missingHint: 'Replace `.replace(" ", "-")` with `.replaceAll(" ", "-")` or `.replace(/ /g, "-")`.',
        mustMatchAny: [
          'slug\\.replaceAll\\s*\\(\\s*["\'] ["\']\\s*,\\s*["\']-["\']\\s*\\)',
          'slug\\.replace\\s*\\(\\s*\\/(?: |\\\\s\\+?)\\/g\\s*,\\s*["\']-["\']\\s*\\)',
          'slug\\.split\\s*\\(\\s*["\'] ["\']\\s*\\)\\.join\\s*\\(\\s*["\']-["\']\\s*\\)',
        ],
        mustNotMatchAny: [
          'slug\\.replace\\s*\\(\\s*["\'] ["\']\\s*,\\s*["\']-["\']\\s*\\)',
        ],
      },
      {
        id: 'keep-log',
        successLabel: 'Logs the fixed string',
        missingHint: 'Keep `console.log(fixed);`.',
        mustMatchAny: ['console\\.log\\s*\\(\\s*fixed\\s*\\)'],
      },
    ],
    requiredTokens: ['slug', 'fixed'],
    hints: [
      'Concept: Passing a plain string to `.replace()` in JavaScript only replaces the first match.',
      'Location: Look at `slug.replace(" ", "-")` on line 2.',
      'Approach: Use `.replaceAll(" ", "-")` or a global regex `.replace(/ /g, "-")`.',
    ],
    mistakeExplanation:
      'In JavaScript, `.replace(searchString, replacement)` stops after replacing the first occurrence when given a string argument.',
    learningTip:
      'Use `.replaceAll()` or a `/pattern/g` regex whenever you want to replace all occurrences.',
  },
  {
    id: 'js-loose-equality',
    title: 'Fix Loose Equality Type Coercion Bug',
    language: 'JavaScript',
    topic: 'Conditions',
    difficulty: 'Medium',
    description:
      'Because `"0" == false` evaluates to `true` via type coercion, this prints `"Empty"` even though `input` is `"0"`. Fix the equality check.',
    buggyCode: `const input = "0";
if (input == false) {
  console.log("Empty");
}`,
    expectedBehavior: 'Uses strict equality so `"0"` is not treated as equal to boolean `false`.',
    referenceSolution: `const input = "0";
if (input === false) {
  console.log("Empty");
}`,
    validationChecks: [
      {
        id: 'strict-equality',
        successLabel: 'Uses strict equality (===) to avoid implicit type coercion',
        missingHint: 'Replace `==` with `===` in the `if` condition.',
        mustMatchAny: ['==='],
        mustNotMatchAny: ['[^=!]==(?!=)'],
      },
      {
        id: 'keep-if',
        successLabel: 'Preserves the conditional check and log statement',
        missingHint: 'Keep the `if (...)` condition and `console.log("Empty");`.',
        mustMatchAny: ['if\\s*\\('],
      },
    ],
    requiredTokens: ['input', 'Empty'],
    hints: [
      'Concept: JavaScript `==` coerces strings and booleans to numbers before comparing.',
      'Location: Inspect the `==` operator inside `if (input == false)`.',
      'Approach: Switch `==` to strict equality `===` so value and type must both match.',
    ],
    mistakeExplanation:
      'With `==`, JavaScript converts both `"0"` and `false` to the number `0`, making `"0" == false` unexpectedly `true`.',
    learningTip:
      'Always use `===` and `!==` in JavaScript unless you intentionally want type coercion.',
  },
  {
    id: 'js-array-reference',
    title: 'Copy Array Instead of Mutating Reference',
    language: 'JavaScript',
    topic: 'Arrays',
    difficulty: 'Medium',
    description:
      'Setting `const copy = original;` makes both variables point to the same array, so `copy.push(4)` mutates `original` too. Create an independent copy.',
    buggyCode: `const original = [1, 2, 3];
const copy = original;
copy.push(4);
console.log(original);`,
    expectedBehavior: 'Logs `[1, 2, 3]` for `original` while `copy` has `[1, 2, 3, 4]`.',
    referenceSolution: `const original = [1, 2, 3];
const copy = [...original];
copy.push(4);
console.log(original);`,
    acceptedSolutions: [
      `const original = [1, 2, 3];
const copy = original.slice();
copy.push(4);
console.log(original);`,
      `const original = [1, 2, 3];
const copy = Array.from(original);
copy.push(4);
console.log(original);`,
    ],
    validationChecks: [
      {
        id: 'clone-array',
        successLabel: 'Creates a shallow copy of original instead of assigning by reference',
        missingHint: 'Use `[...original]`, `original.slice()`, or `Array.from(original)` when declaring `copy`.',
        mustMatchAny: [
          '\\[\\s*\\.\\.\\.original\\s*\\]',
          'original\\.slice\\s*\\(\\s*\\)',
          'Array\\.from\\s*\\(\\s*original\\s*\\)',
          'structuredClone\\s*\\(\\s*original\\s*\\)',
        ],
        mustNotMatchAny: ['const\\s+copy\\s*=\\s*original\\s*;'],
      },
      {
        id: 'keep-push',
        successLabel: 'Pushes 4 onto copy without mutating original',
        missingHint: 'Keep `copy.push(4);` and `console.log(original);`.',
        mustMatchAny: ['copy\\.push\\s*\\(\\s*4\\s*\\)'],
      },
    ],
    requiredTokens: ['original', 'copy'],
    hints: [
      'Concept: Assigning an array variable copies the reference, not the array contents.',
      'Location: Look at `const copy = original;` on line 2.',
      'Approach: Clone the array using the spread syntax `[...original]`, `.slice()`, or `Array.from(original)`.',
    ],
    mistakeExplanation:
      'Because arrays are objects in JavaScript, `copy` and `original` shared the exact same array in memory.',
    learningTip:
      'Use `[...arr]` before calling mutating methods like `.push()`, `.pop()`, or `.sort()` when you need to keep the original intact.',
  },
  {
    id: 'js-missing-return',
    title: 'Fix Arrow Function Returning Undefined',
    language: 'JavaScript',
    topic: 'Functions and methods',
    difficulty: 'Medium',
    description:
      'This `.map()` callback uses curly braces `{}` without a `return` statement, resulting in `[undefined, undefined, undefined]`. Fix the callback.',
    buggyCode: `const prices = [10, 20, 30];
const doubled = prices.map((p) => {
  p * 2;
});
console.log(doubled);`,
    expectedBehavior: 'Logs `[20, 40, 60]` instead of `[undefined, undefined, undefined]`.',
    referenceSolution: `const prices = [10, 20, 30];
const doubled = prices.map((p) => {
  return p * 2;
});
console.log(doubled);`,
    acceptedSolutions: [
      `const prices = [10, 20, 30];
const doubled = prices.map((p) => p * 2);
console.log(doubled);`,
    ],
    validationChecks: [
      {
        id: 'return-doubled',
        successLabel: 'Returns p * 2 explicitly or via concise arrow expression',
        missingHint: 'Add `return p * 2;` inside the curly braces or remove `{}` to write `(p) => p * 2`.',
        mustMatchAny: [
          'return\\s+p\\s*\\*\\s*2',
          'return\\s+2\\s*\\*\\s*p',
          '=>\\s*\\(?\\s*p\\s*\\*\\s*2\\s*\\)?',
          '=>\\s*\\(?\\s*2\\s*\\*\\s*p\\s*\\)?',
        ],
      },
      {
        id: 'keep-map',
        successLabel: 'Preserves prices.map(...) transformation',
        missingHint: 'Keep `prices.map(...)` assigned to `doubled`.',
        mustMatchAny: ['prices\\.map'],
      },
    ],
    requiredTokens: ['prices', 'map', 'doubled'],
    hints: [
      'Concept: Arrow functions only return implicitly when there are NO curly braces `{}` around the body.',
      'Location: Look inside the `.map((p) => { ... })` callback.',
      'Approach: Add `return` before `p * 2;`, or remove the curly braces to write `(p) => p * 2`.',
    ],
    mistakeExplanation:
      'When an arrow function has `{ ... }`, JavaScript treats it as a statement block and returns `undefined` unless `return` is written.',
    learningTip:
      'If `.map()` produces an array of `undefined` values, check for missing `return` inside `{}`.',
  },
  {
    id: 'js-async-await',
    title: 'Fix Missing Async Keyword Before Await',
    language: 'JavaScript',
    topic: 'Common runtime errors',
    difficulty: 'Hard',
    description:
      'Using `await` inside a regular function causes `SyntaxError: await is only valid in async functions`. Fix the function declaration.',
    buggyCode: `function loadUser() {
  const res = await fetch('/api/user');
  return res.json();
}`,
    expectedBehavior: 'Valid async function syntax that awaits `fetch(...)` and returns `res.json()`.',
    referenceSolution: `async function loadUser() {
  const res = await fetch('/api/user');
  return res.json();
}`,
    validationChecks: [
      {
        id: 'async-fn',
        successLabel: 'Marks loadUser as an async function',
        missingHint: 'Add the `async` keyword before `function loadUser()`.',
        mustMatchAny: [
          'async\\s+function\\s+loadUser',
          'const\\s+loadUser\\s*=\\s*async',
        ],
      },
      {
        id: 'keep-await',
        successLabel: 'Preserves await fetch(...) inside loadUser',
        missingHint: 'Keep `await fetch(...)` and `return res.json();`.',
        mustMatchAny: ['await\\s+fetch'],
      },
    ],
    requiredTokens: ['loadUser', 'fetch'],
    hints: [
      'Concept: `await` can only be used inside functions declared with `async` (or top-level ES modules).',
      'Location: Look at the function declaration on line 1 (`function loadUser()`).',
      'Approach: Prefix the function declaration with `async`.',
    ],
    mistakeExplanation:
      'JavaScript parses `await` inside a non-async function as a syntax error because only `async` functions pause execution for Promises.',
    learningTip:
      'Remember that every `async` function automatically returns a Promise.',
  },
];
