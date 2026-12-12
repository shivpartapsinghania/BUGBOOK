import { PracticeQuestion } from '../types/bugbook';
import { EXTENDED_PRACTICE_QUESTIONS } from './extendedPracticeQuestions';

const BASE_PRACTICE_QUESTIONS: PracticeQuestion[] = [
  // ================= JAVA: ARRAYS (5) =================
  {
    id: 'pq-java-arr-1',
    language: 'Java',
    topic: 'Arrays',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'What is the bug in this Java array loop?',
    codeSnippet: `int[] scores = {80, 90, 95};\nfor (int i = 0; i <= scores.length; i++) {\n  System.out.println(scores[i]);\n}`,
    options: [
      'The condition i <= scores.length accesses index 3, causing ArrayIndexOutOfBoundsException.',
      'Arrays in Java start at index 1 instead of 0.',
      'scores.length must be written as scores.length().',
      'int[] cannot hold 3 integers.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'The condition i <= scores.length accesses index 3, causing ArrayIndexOutOfBoundsException.',
    explanation:
      'A 3-element array has valid indices 0, 1, and 2. Using <= lets i reach 3 (scores.length), which is out of bounds.',
    whyIncorrectIsWrong:
      'Java arrays are 0-indexed and use the .length property (without parentheses), so the only bug is the <= boundary.',
    optionWrongReasons: [
      '',
      'Java arrays always start at index 0.',
      'Array length is a field (.length), whereas String uses .length().',
      'An int[] array can hold any number of int values.',
    ],
    relatedConcept: 'Off-by-one errors & array bounds',
  },
  {
    id: 'pq-java-arr-2',
    language: 'Java',
    topic: 'Arrays',
    difficulty: 'Beginner',
    format: 'predict-output',
    question: 'What does this Java code print?',
    codeSnippet: `int[] nums = {5, 10, 15, 20};\nSystem.out.println(nums[nums.length - 1]);`,
    options: ['20', '15', '4', 'ArrayIndexOutOfBoundsException'],
    correctOptionIndex: 0,
    correctAnswerDisplay: '20',
    explanation:
      'nums.length is 4, so nums[4 - 1] is nums[3], which is the last element: 20.',
    whyIncorrectIsWrong:
      'Subtracting 1 from length gives index 3 (the last element), preventing an out-of-bounds error.',
    optionWrongReasons: [
      '',
      '15 is at index 2 (nums.length - 2).',
      '4 is nums.length itself, not the value stored at nums[3].',
      'Index 3 is valid for an array of length 4.',
    ],
    relatedConcept: 'Accessing the last element safely',
  },
  {
    id: 'pq-java-arr-3',
    language: 'Java',
    topic: 'Arrays',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question:
      'Fill in the missing operator to prevent ArrayIndexOutOfBoundsException in this loop header.',
    codeSnippet: `String[] names = {"Ada", "Lin", "Sam"};\nfor (int i = 0; i ___ names.length; i++) {\n  System.out.println(names[i]);\n}`,
    acceptedAnswers: ['<'],
    correctAnswerDisplay: '<',
    inputPlaceholder: 'Enter comparison operator (e.g. <)',
    explanation:
      'Using < stops the loop when i reaches names.length - 1 (index 2), staying inside valid array bounds.',
    whyIncorrectIsWrong:
      'Operators like <= or > either overshoot the final index or skip the loop entirely.',
    relatedConcept: 'Loop bounds with array length',
  },
  {
    id: 'pq-java-arr-4',
    language: 'Java',
    topic: 'Arrays',
    difficulty: 'Beginner',
    format: 'choose-correct',
    question: 'Which snippet safely prints the first element only when the array is non-empty?',
    options: [
      'if (arr.length > 0) { System.out.println(arr[0]); }',
      'if (arr.length >= 0) { System.out.println(arr[0]); }',
      'System.out.println(arr[1]);',
      'if (arr.length == 0) { System.out.println(arr[0]); }',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'if (arr.length > 0) { System.out.println(arr[0]); }',
    explanation:
      'Checking arr.length > 0 guarantees index 0 exists before reading arr[0].',
    whyIncorrectIsWrong:
      'An empty array has length 0, so >= 0 or == 0 would still attempt to read arr[0] and crash.',
    optionWrongReasons: [
      '',
      'When length is 0, arr.length >= 0 is true and arr[0] crashes.',
      'Index 1 is the second element and is unguarded.',
      'Reading arr[0] when length is 0 always throws ArrayIndexOutOfBoundsException.',
    ],
    relatedConcept: 'Guarding empty arrays',
  },
  {
    id: 'pq-java-arr-5',
    language: 'Java',
    topic: 'Arrays',
    difficulty: 'Intermediate',
    format: 'correct-mistake',
    question:
      'Type the corrected line to properly read the 3rd item from `int[] items = {4, 7, 9};`.',
    codeSnippet: `int[] items = {4, 7, 9};\nint third = items[3]; // Fix this line`,
    acceptedAnswers: ['int third = items[2];', 'items[2]', 'int third = items[2]'],
    correctAnswerDisplay: 'int third = items[2];',
    inputPlaceholder: 'Type corrected line (e.g. int third = items[2];)',
    explanation:
      'Because indexing starts at 0, the 1st item is at [0], 2nd at [1], and 3rd at [2].',
    whyIncorrectIsWrong:
      'Index 3 points to a 4th item that does not exist in a 3-element array.',
    relatedConcept: 'Zero-based indexing',
  },

  // ================= JAVA: NULL HANDLING (5) =================
  {
    id: 'pq-java-null-1',
    language: 'Java',
    topic: 'Null handling',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'Why does this Java snippet throw NullPointerException?',
    codeSnippet: `String city = null;\nif (city.equals("Paris")) {\n  System.out.println("Match!");\n}`,
    options: [
      'Calling .equals() on a null variable (city) crashes at runtime.',
      'Strings in Java cannot hold null.',
      'You must use == instead of .equals() for Strings.',
      'The if block needs an else branch.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'Calling .equals() on a null variable (city) crashes at runtime.',
    explanation:
      'Invoking any method on null raises NullPointerException. Writing "Paris".equals(city) safely returns false.',
    whyIncorrectIsWrong:
      'Reference types like String can be null, and .equals() is the right method—the null-unsafe part is calling it on city.',
    optionWrongReasons: [
      '',
      'String is a reference type, so it can be null.',
      '== compares memory addresses, not string text.',
      'An else branch is optional in Java.',
    ],
    relatedConcept: 'Null-safe String comparison',
  },
  {
    id: 'pq-java-null-2',
    language: 'Java',
    topic: 'Null handling',
    difficulty: 'Beginner',
    format: 'choose-correct',
    question: 'Which condition checks if `input` equals "quit" without throwing NullPointerException if `input` is null?',
    options: [
      '"quit".equals(input)',
      'input.equals("quit")',
      'input == "quit"',
      'input.length() == 4 && input == "quit"',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: '"quit".equals(input)',
    explanation:
      'A string literal like "quit" is never null, so "quit".equals(input) safely evaluates to false when input is null.',
    whyIncorrectIsWrong:
      'Calling input.equals() or input.length() when input is null immediately triggers NullPointerException.',
    optionWrongReasons: [
      '',
      'Crashes if input is null.',
      'Checks reference identity instead of text content.',
      'Calling input.length() on null throws NullPointerException.',
    ],
    relatedConcept: 'Yoda / literal-first equals pattern',
  },
  {
    id: 'pq-java-null-3',
    language: 'Java',
    topic: 'Null handling',
    difficulty: 'Beginner',
    format: 'predict-output',
    question: 'What is printed when this code executes?',
    codeSnippet: `String name = null;\nif (name != null && name.length() > 3) {\n  System.out.println("Long");\n} else {\n  System.out.println("Missing or short");\n}`,
    options: [
      'Missing or short',
      'Long',
      'NullPointerException',
      'Compilation error',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'Missing or short',
    explanation:
      'Short-circuit && stops immediately when name != null is false, so name.length() is never called and the else branch runs.',
    whyIncorrectIsWrong:
      'Because && short-circuits on false, Java skips evaluating the right-hand side safely.',
    optionWrongReasons: [
      '',
      'name is null, so the if condition is false.',
      'Short-circuit evaluation prevents name.length() from running.',
      'The syntax is completely valid.',
    ],
    relatedConcept: 'Short-circuit null guards',
  },
  {
    id: 'pq-java-null-4',
    language: 'Java',
    topic: 'Null handling',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'Fill in the missing check to guard against a NullPointerException.',
    codeSnippet: `String email = getEmail();\nif (email ___ null) {\n  System.out.println(email.toLowerCase());\n}`,
    acceptedAnswers: ['!='],
    correctAnswerDisplay: '!=',
    inputPlaceholder: 'Enter operator (e.g. !=)',
    explanation:
      'Checking email != null ensures email refers to an actual String object before calling .toLowerCase().',
    whyIncorrectIsWrong:
      'Using == null would enter the block specifically when email IS null and crash.',
    relatedConcept: 'Explicit null checks',
  },
  {
    id: 'pq-java-null-5',
    language: 'Java',
    topic: 'Null handling',
    difficulty: 'Intermediate',
    format: 'correct-mistake',
    question: 'Fix this line so `names` is initialized as an empty 3-element String array instead of null.',
    codeSnippet: `String[] names = null; // Fix initialization`,
    acceptedAnswers: [
      'String[] names = new String[3];',
      'String[] names = new String[3]',
    ],
    correctAnswerDisplay: 'String[] names = new String[3];',
    inputPlaceholder: 'Type corrected declaration',
    explanation:
      'Allocating with new String[3] creates a valid array reference so names.length works instead of throwing NullPointerException.',
    whyIncorrectIsWrong:
      'Leaving an array variable as null means even checking names.length will crash.',
    relatedConcept: 'Object & array initialization',
  },

  // ================= JAVA: VARIABLES & DATA TYPES (5) =================
  {
    id: 'pq-java-var-1',
    language: 'Java',
    topic: 'Variables and data types',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'What compilation error does this Java code produce?',
    codeSnippet: `int score = 10;\nint score = 20;\nSystem.out.println(score);`,
    options: [
      'Duplicate variable declaration: variable score is already defined.',
      'NullPointerException at runtime.',
      'Missing semicolon after 20.',
      'int variables cannot be reassigned.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'Duplicate variable declaration: variable score is already defined.',
    explanation:
      'Writing int score a second time tries to create a duplicate variable. Write score = 20; to reassign.',
    whyIncorrectIsWrong:
      'You can reassign an int variable freely, as long as you do not repeat the int keyword.',
    optionWrongReasons: [
      '',
      'int is a primitive and cannot be null.',
      'All statements end with semicolons.',
      'int variables are mutable unless marked final.',
    ],
    relatedConcept: 'Declaration vs reassignment',
  },
  {
    id: 'pq-java-var-2',
    language: 'Java',
    topic: 'Variables and data types',
    difficulty: 'Beginner',
    format: 'choose-correct',
    question: 'How do you correctly convert the String `"42"` into an `int` in Java?',
    options: [
      'int num = Integer.parseInt("42");',
      'int num = "42";',
      'int num = (int) "42";',
      'int num = String.toInt("42");',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'int num = Integer.parseInt("42");',
    explanation:
      'Integer.parseInt() converts a numeric String into a primitive int.',
    whyIncorrectIsWrong:
      'Java does not allow assigning or directly casting a String to an int.',
    optionWrongReasons: [
      '',
      'Causes incompatible types: String cannot be converted to int.',
      'Casting (int) only works between compatible numeric types, not String.',
      'String.toInt does not exist in Java.',
    ],
    relatedConcept: 'Type conversion & incompatible types',
  },
  {
    id: 'pq-java-var-3',
    language: 'Java',
    topic: 'Variables and data types',
    difficulty: 'Beginner',
    format: 'predict-output',
    question: 'What does `System.out.println(5 / 2);` print in Java?',
    options: ['2', '2.5', '3', 'ArithmeticException'],
    correctOptionIndex: 0,
    correctAnswerDisplay: '2',
    explanation:
      'When both operands are ints, Java performs integer division and truncates the decimal part, yielding 2.',
    whyIncorrectIsWrong:
      'Java only produces 2.5 when at least one operand is a double (e.g., 5.0 / 2).',
    optionWrongReasons: [
      '',
      'Integer division drops .5 without rounding.',
      'Java truncates toward zero instead of rounding up.',
      'Division by 2 is valid; only division by 0 throws ArithmeticException.',
    ],
    relatedConcept: 'Integer vs floating-point division',
  },
  {
    id: 'pq-java-var-4',
    language: 'Java',
    topic: 'Variables and data types',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'Fill in the missing data type so `gpa` can store `3.85` without incompatible types.',
    codeSnippet: `___ gpa = 3.85;`,
    acceptedAnswers: ['double', 'float'],
    correctAnswerDisplay: 'double',
    inputPlaceholder: 'Enter Java decimal type',
    explanation:
      'Decimal literals like 3.85 are double by default in Java.',
    whyIncorrectIsWrong:
      'Using int for 3.85 fails to compile with "incompatible types: possible lossy conversion from double to int".',
    relatedConcept: 'Java primitive data types',
  },
  {
    id: 'pq-java-var-5',
    language: 'Java',
    topic: 'Variables and data types',
    difficulty: 'Beginner',
    format: 'correct-mistake',
    question: 'Fix the variable typo so the code prints `95` without "cannot find symbol".',
    codeSnippet: `int score = 95;\nSystem.out.println(scroe); // Fix this line`,
    acceptedAnswers: [
      'System.out.println(score);',
      'System.out.println(score)',
    ],
    correctAnswerDisplay: 'System.out.println(score);',
    inputPlaceholder: 'Type corrected print statement',
    explanation:
      'Changing scroe to score matches the declared variable name.',
    whyIncorrectIsWrong:
      'Java cannot find symbol "scroe" because no variable with that spelling was declared.',
    relatedConcept: 'Identifier spelling & cannot find symbol',
  },

  // ================= JAVA: SYNTAX ERRORS (5) =================
  {
    id: 'pq-java-syn-1',
    language: 'Java',
    topic: 'Syntax errors',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'Why will this Java code fail to compile?',
    codeSnippet: `int age = 19\nSystem.out.println(age);`,
    options: [
      "Missing semicolon ';' at the end of line 1.",
      'age must be a double.',
      'println needs two arguments.',
      'System must be lowercase.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: "Missing semicolon ';' at the end of line 1.",
    explanation:
      'Every Java statement must end with a semicolon (;). Without it, javac reports "\';\' expected".',
    whyIncorrectIsWrong:
      'age as an int and System.out.println(age) are completely valid once the semicolon is added.',
    optionWrongReasons: [
      '',
      '19 is a valid int.',
      'println accepts a single value.',
      'System is a built-in Java class and starts with capital S.',
    ],
    relatedConcept: 'Java statement terminators',
  },
  {
    id: 'pq-java-syn-2',
    language: 'Java',
    topic: 'Syntax errors',
    difficulty: 'Beginner',
    format: 'choose-correct',
    question: 'Which Java class and method structure has balanced curly braces?',
    options: [
      'public class App { public static void main(String[] args) { System.out.println("Hi"); } }',
      'public class App { public static void main(String[] args) { System.out.println("Hi"); }',
      'public class App { public static void main(String[] args) System.out.println("Hi"); } }',
      'public class App public static void main(String[] args) { System.out.println("Hi"); }',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'public class App { public static void main(String[] args) { System.out.println("Hi"); } }',
    explanation:
      'There are two opening braces (class and main), so there must be two matching closing braces } }.',
    whyIncorrectIsWrong:
      'Unmatched curly braces trigger "reached end of file while parsing" or "\'{\' expected".',
    optionWrongReasons: [
      '',
      'Missing closing brace for the class.',
      'Missing opening brace for main.',
      'Missing opening and closing braces for the class.',
    ],
    relatedConcept: 'Balanced curly braces',
  },
  {
    id: 'pq-java-syn-3',
    language: 'Java',
    topic: 'Syntax errors',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'Add the missing character at the end of this Java return statement.',
    codeSnippet: `public static int add(int a, int b) {\n  return a + b___\n}`,
    acceptedAnswers: [';'],
    correctAnswerDisplay: ';',
    inputPlaceholder: 'Enter missing punctuation',
    explanation:
      'A return statement in Java must terminate with a semicolon (;).',
    whyIncorrectIsWrong:
      'Omitting ; after return a + b causes a syntax compilation error.',
    relatedConcept: 'Semicolons on return statements',
  },
  {
    id: 'pq-java-syn-4',
    language: 'Java',
    topic: 'Syntax errors',
    difficulty: 'Beginner',
    format: 'correct-mistake',
    question: 'Fix this Java String literal so it compiles cleanly.',
    codeSnippet: `String msg = 'Hello'; // Fix quotes and/or syntax`,
    acceptedAnswers: ['String msg = "Hello";', 'String msg = "Hello"'],
    correctAnswerDisplay: 'String msg = "Hello";',
    inputPlaceholder: 'Type corrected line',
    explanation:
      'In Java, single quotes \' \' are only for a single char, while Strings require double quotes " ".',
    whyIncorrectIsWrong:
      'Putting multiple characters inside single quotes causes an "unclosed character literal" error.',
    relatedConcept: 'Single quotes vs double quotes in Java',
  },
  {
    id: 'pq-java-syn-5',
    language: 'Java',
    topic: 'Syntax errors',
    difficulty: 'Beginner',
    format: 'predict-output',
    question: 'What happens when you put a semicolon right after `if (x > 5);`?',
    codeSnippet: `int x = 2;\nif (x > 5);\n{\n  System.out.println("Big");\n}`,
    options: [
      'It prints "Big" anyway because the semicolon ends the if statement early.',
      'Nothing is printed.',
      'Java throws a RuntimeException.',
      'It prints "false".',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'It prints "Big" anyway because the semicolon ends the if statement early.',
    explanation:
      'The trailing semicolon creates an empty body for the if statement, making the { System.out.println("Big"); } block run unconditionally.',
    whyIncorrectIsWrong:
      'Because x is 2, you might expect nothing to print, yet the stray semicolon detaches the block from the if condition.',
    optionWrongReasons: [
      '',
      'The block runs regardless of x > 5 due to the stray semicolon.',
      'It is valid syntax, not a runtime exception.',
      'Nothing prints "false".',
    ],
    relatedConcept: 'Stray semicolons after conditions',
  },

  // ================= JAVA: LOOPS (5) =================
  {
    id: 'pq-java-loop-1',
    language: 'Java',
    topic: 'Loops',
    difficulty: 'Beginner',
    format: 'predict-output',
    question: 'How many times does this Java loop print "Hi"?',
    codeSnippet: `for (int i = 0; i < 4; i++) {\n  System.out.println("Hi");\n}`,
    options: ['4 times', '3 times', '5 times', 'Infinite loop'],
    correctOptionIndex: 0,
    correctAnswerDisplay: '4 times',
    explanation:
      'i takes values 0, 1, 2, and 3—running 4 iterations before i becomes 4 and exits.',
    whyIncorrectIsWrong:
      'Starting at 0 with < 4 runs for 0, 1, 2, 3 (exactly 4 times).',
    optionWrongReasons: [
      '',
      'That would happen if i started at 1 with i < 4.',
      'That would happen with i <= 4.',
      'i increments by 1 each step, so it terminates at 4.',
    ],
    relatedConcept: 'Counting for-loop iterations',
  },
  {
    id: 'pq-java-loop-2',
    language: 'Java',
    topic: 'Loops',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'What bug is inside this while loop?',
    codeSnippet: `int count = 1;\nwhile (count <= 5) {\n  System.out.println(count);\n}`,
    options: [
      'Infinite loop because count is never incremented.',
      'while loops cannot use <=.',
      'count must start at 0.',
      'Missing semicolon after while (count <= 5).',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'Infinite loop because count is never incremented.',
    explanation:
      'Without count++; inside the loop body, count stays 1 forever and the condition count <= 5 never becomes false.',
    whyIncorrectIsWrong:
      'The condition syntax is valid; the missing step is updating the loop variable.',
    optionWrongReasons: [
      '',
      '<= works normally in while loops.',
      'Starting at 1 is valid.',
      'Adding a semicolon after while(...) would create an empty infinite loop.',
    ],
    relatedConcept: 'Loop termination updates',
  },
  {
    id: 'pq-java-loop-3',
    language: 'Java',
    topic: 'Loops',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'Fill in the missing update expression so `n` counts down from 5 to 1.',
    codeSnippet: `for (int n = 5; n >= 1; ___) {\n  System.out.println(n);\n}`,
    acceptedAnswers: ['n--', '--n', 'n -= 1', 'n = n - 1'],
    correctAnswerDisplay: 'n--',
    inputPlaceholder: 'Enter update step (e.g. n--)',
    explanation:
      'Decrementing n with n-- moves n from 5 down toward 1 so the loop finishes.',
    whyIncorrectIsWrong:
      'Incrementing with n++ when n >= 1 would count upward forever (infinite loop).',
    relatedConcept: 'Countdown loop directions',
  },
  {
    id: 'pq-java-loop-4',
    language: 'Java',
    topic: 'Loops',
    difficulty: 'Beginner',
    format: 'choose-correct',
    question: 'Which enhanced for-each loop correctly prints every integer in `int[] nums`?',
    options: [
      'for (int n : nums) { System.out.println(n); }',
      'for (int n in nums) { System.out.println(n); }',
      'for (nums : int n) { System.out.println(n); }',
      'foreach (int n : nums) { System.out.println(n); }',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'for (int n : nums) { System.out.println(n); }',
    explanation:
      'Java uses `for (Type item : collection)` with a colon (:), never `in` or `foreach`.',
    whyIncorrectIsWrong:
      'Java does not have a `foreach` keyword or Python-style `in` loop syntax.',
    optionWrongReasons: [
      '',
      'Java uses : instead of in.',
      'The element declaration must come before the colon.',
      'Java uses the `for` keyword, not `foreach`.',
    ],
    relatedConcept: 'Java enhanced for-each syntax',
  },
  {
    id: 'pq-java-loop-5',
    language: 'Java',
    topic: 'Loops',
    difficulty: 'Intermediate',
    format: 'predict-output',
    question: 'What is the final value of `sum`?',
    codeSnippet: `int sum = 0;\nfor (int i = 1; i <= 3; i++) {\n  sum += i;\n}\nSystem.out.println(sum);`,
    options: ['6', '3', '10', '0'],
    correctOptionIndex: 0,
    correctAnswerDisplay: '6',
    explanation:
      'The loop adds 1 + 2 + 3 = 6 because i <= 3 includes 3.',
    whyIncorrectIsWrong:
      'Be careful to include the upper bound 3 when <= is used.',
    optionWrongReasons: [
      '',
      '3 is only the sum of 1 + 2 (when i < 3).',
      '10 would require i <= 4.',
      'sum accumulates each value of i.',
    ],
    relatedConcept: 'Accumulator variables in loops',
  },

  // ================= JAVA: STRINGS (5) =================
  {
    id: 'pq-java-str-1',
    language: 'Java',
    topic: 'Strings',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'What is wrong with comparing Strings using `==` here?',
    codeSnippet: `String input = new String("admin");\nif (input == "admin") {\n  System.out.println("Welcome");\n}`,
    options: [
      '== compares object references in memory instead of the text characters.',
      'Strings cannot be placed inside an if condition.',
      'new String("admin") is invalid syntax.',
      'Java requires === for Strings.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      '== compares object references in memory instead of the text characters.',
    explanation:
      'Use .equals() (e.g., "admin".equals(input)) to compare String contents in Java.',
    whyIncorrectIsWrong:
      'Java has no === operator, and new String() is valid syntax—the bug is using == for value equality.',
    optionWrongReasons: [
      '',
      'Boolean expressions on Strings work fine using .equals().',
      'new String("admin") is valid Java.',
      'Java does not have ===.',
    ],
    relatedConcept: 'String .equals() vs ==',
  },
  {
    id: 'pq-java-str-2',
    language: 'Java',
    topic: 'Strings',
    difficulty: 'Beginner',
    format: 'predict-output',
    question: 'What happens when this code runs?',
    codeSnippet: `String word = "Java";\nSystem.out.println(word.charAt(4));`,
    options: [
      'Throws StringIndexOutOfBoundsException',
      'Prints "a"',
      'Prints ""',
      'Prints "J"',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'Throws StringIndexOutOfBoundsException',
    explanation:
      '"Java" has length 4, so valid indices are 0, 1, 2, and 3. Index 4 is out of range.',
    whyIncorrectIsWrong:
      'The last character \'a\' is at index 3, not index 4.',
    optionWrongReasons: [
      '',
      '\'a\' is at index 3.',
      'charAt() never returns an empty string on out-of-bounds.',
      '\'J\' is at index 0.',
    ],
    relatedConcept: 'StringIndexOutOfBoundsException',
  },
  {
    id: 'pq-java-str-3',
    language: 'Java',
    topic: 'Strings',
    difficulty: 'Beginner',
    format: 'choose-correct',
    question: 'Which statement correctly gets the number of characters in `String title = "BugBook";`?',
    options: [
      'int len = title.length();',
      'int len = title.length;',
      'int len = len(title);',
      'int len = title.size();',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'int len = title.length();',
    explanation:
      'In Java, String uses the .length() method (with parentheses), while arrays use .length.',
    whyIncorrectIsWrong:
      '.length without () is for arrays, .size() is for ArrayList, and len() is Python.',
    optionWrongReasons: [
      '',
      'Without parentheses, .length works only on arrays.',
      'len() is Python syntax, not Java.',
      '.size() is used for collections like ArrayList.',
    ],
    relatedConcept: 'String .length() vs array .length',
  },
  {
    id: 'pq-java-str-4',
    language: 'Java',
    topic: 'Strings',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'Fill in the missing method name to compare `a` and `b` ignoring uppercase/lowercase.',
    codeSnippet: `String a = "Yes";\nString b = "yes";\nif (a.___(b)) {\n  System.out.println("Same word");\n}`,
    acceptedAnswers: ['equalsIgnoreCase'],
    correctAnswerDisplay: 'equalsIgnoreCase',
    inputPlaceholder: 'Enter String method name',
    explanation:
      'equalsIgnoreCase() compares two Strings regardless of capitalization.',
    whyIncorrectIsWrong:
      'Standard equals() is case-sensitive and would return false for "Yes" vs "yes".',
    relatedConcept: 'Case-insensitive String comparison',
  },
  {
    id: 'pq-java-str-5',
    language: 'Java',
    topic: 'Strings',
    difficulty: 'Intermediate',
    format: 'correct-mistake',
    question: 'Fix this expression so it extracts the last character of a non-empty String `s`.',
    codeSnippet: `char last = s.charAt(s.length()); // Fix index`,
    acceptedAnswers: [
      'char last = s.charAt(s.length() - 1);',
      's.charAt(s.length() - 1)',
    ],
    correctAnswerDisplay: 'char last = s.charAt(s.length() - 1);',
    inputPlaceholder: 'Type corrected line',
    explanation:
      'Subtracting 1 from s.length() targets the final valid index.',
    whyIncorrectIsWrong:
      's.length() is always 1 past the last valid character position.',
    relatedConcept: 'Last character indexing',
  },

  // ================= PYTHON: LISTS (5) =================
  {
    id: 'pq-py-list-1',
    language: 'Python',
    topic: 'Lists',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'Why does this Python code raise IndexError?',
    codeSnippet: `colors = ["red", "blue", "green"]\nprint(colors[3])`,
    options: [
      'Index 3 is out of range because a 3-item list only has indices 0, 1, and 2.',
      'Strings cannot be stored in Python lists.',
      'Lists use parentheses () instead of square brackets [].',
      'print() cannot display list items.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'Index 3 is out of range because a 3-item list only has indices 0, 1, and 2.',
    explanation:
      'Python list indices start at 0, so the third item "green" is at index 2 (or -1).',
    whyIncorrectIsWrong:
      'Square brackets [] and string elements are valid; index 3 simply goes past the end.',
    optionWrongReasons: [
      '',
      'Python lists can hold any data type.',
      'Square brackets [] are the correct syntax for indexing.',
      'print() displays any list element.',
    ],
    relatedConcept: 'Python IndexError & 0-based indexing',
  },
  {
    id: 'pq-py-list-2',
    language: 'Python',
    topic: 'Lists',
    difficulty: 'Beginner',
    format: 'predict-output',
    question: 'What does `nums[-1]` print in this Python snippet?',
    codeSnippet: `nums = [10, 20, 30, 40]\nprint(nums[-1])`,
    options: ['40', '10', 'IndexError', '30'],
    correctOptionIndex: 0,
    correctAnswerDisplay: '40',
    explanation:
      'Negative index -1 in Python refers to the last element of a non-empty list.',
    whyIncorrectIsWrong:
      'Unlike Java, Python supports negative indices counting backward from the end.',
    optionWrongReasons: [
      '',
      '10 is at index 0 (or -4).',
      '-1 is valid as long as the list is not empty.',
      '30 is at index -2.',
    ],
    relatedConcept: 'Python negative indexing',
  },
  {
    id: 'pq-py-list-3',
    language: 'Python',
    topic: 'Lists',
    difficulty: 'Beginner',
    format: 'choose-correct',
    question: 'Why does `sorted_list = nums.sort()` followed by `sorted_list.append(5)` raise AttributeError?',
    options: [
      'list.sort() sorts in-place and returns None, so sorted_list is None.',
      '.sort() does not exist on Python lists.',
      'append() only works on tuples.',
      'You cannot sort integers in Python.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'list.sort() sorts in-place and returns None, so sorted_list is None.',
    explanation:
      'Use `sorted_list = sorted(nums)` when you want a new sorted list returned instead of modifying in-place.',
    whyIncorrectIsWrong:
      'Calling .append() on None triggers AttributeError: NoneType object has no attribute append.',
    optionWrongReasons: [
      '',
      '.sort() is a built-in list method.',
      'Tuples are immutable and do not have .append().',
      'Lists of numbers sort cleanly.',
    ],
    relatedConcept: 'sorted() vs .sort() returning None',
  },
  {
    id: 'pq-py-list-4',
    language: 'Python',
    topic: 'Lists',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'Fill in the missing built-in function to loop safely over indices of `items`.',
    codeSnippet: `items = ["a", "b", "c"]\nfor i in range(___(items)):\n    print(items[i])`,
    acceptedAnswers: ['len'],
    correctAnswerDisplay: 'len',
    inputPlaceholder: 'Enter function name',
    explanation:
      'len(items) returns 3, so range(3) yields 0, 1, and 2—matching all valid indices.',
    whyIncorrectIsWrong:
      'Hardcoding a larger number or using len(items) + 1 would cause IndexError.',
    relatedConcept: 'Safe index iteration with range(len(...))',
  },
  {
    id: 'pq-py-list-5',
    language: 'Python',
    topic: 'Lists',
    difficulty: 'Beginner',
    format: 'correct-mistake',
    question: 'Fix this line so it avoids ZeroDivisionError when `scores` might be empty.',
    codeSnippet: `scores = []\navg = sum(scores) / len(scores) # Fix using an inline conditional`,
    acceptedAnswers: [
      'avg = sum(scores) / len(scores) if len(scores) > 0 else 0',
      'avg = sum(scores) / len(scores) if scores else 0',
    ],
    correctAnswerDisplay:
      'avg = sum(scores) / len(scores) if len(scores) > 0 else 0',
    inputPlaceholder: 'Type guarded expression',
    explanation:
      'Checking len(scores) > 0 (or `if scores`) before dividing prevents dividing by 0 when the list is empty.',
    whyIncorrectIsWrong:
      'When scores is empty, len(scores) is 0 and dividing by 0 raises ZeroDivisionError.',
    relatedConcept: 'Guarding empty lists before division',
  },

  // ================= PYTHON: VARIABLES (5) =================
  {
    id: 'pq-py-var-1',
    language: 'Python',
    topic: 'Variables',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'Why does Python raise `NameError: name \'total\' is not defined` here?',
    codeSnippet: `price = 15\ntax = 2\nprint(total)`,
    options: [
      'total was never assigned a value before print(total) ran.',
      'Python requires `let total` before using variables.',
      'print() cannot display numbers.',
      'price and tax must be strings.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'total was never assigned a value before print(total) ran.',
    explanation:
      'In Python, a variable only exists after you assign a value to it (e.g., total = price + tax).',
    whyIncorrectIsWrong:
      'Python has no let/var declaration keyword; assignment itself creates the variable.',
    optionWrongReasons: [
      '',
      'let is JavaScript syntax, not Python.',
      'print() handles integers directly.',
      'price and tax are valid numbers.',
    ],
    relatedConcept: 'Python NameError & initialization',
  },
  {
    id: 'pq-py-var-2',
    language: 'Python',
    topic: 'Variables',
    difficulty: 'Intermediate',
    format: 'find-error',
    question: 'Why does calling `increment()` raise `UnboundLocalError`?',
    codeSnippet: `count = 0\ndef increment():\n    count = count + 1\n    return count\nincrement()`,
    options: [
      'Assigning count inside the function makes count local, so reading count on the right fails.',
      'Functions cannot return integers in Python.',
      'count = 0 must use double quotes.',
      'The + operator cannot add 1.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'Assigning count inside the function makes count local, so reading count on the right fails.',
    explanation:
      'Pass `count` as a parameter (`def increment(count):`) or declare `global count` so Python knows which scope to read.',
    whyIncorrectIsWrong:
      'Because `count = ...` appears inside the function, Python treats `count` as a local variable everywhere in that function.',
    optionWrongReasons: [
      '',
      'Functions can return any type.',
      '0 is an integer.',
      'Adding 1 works on any bound integer variable.',
    ],
    relatedConcept: 'Local vs global variable scope (UnboundLocalError)',
  },
  {
    id: 'pq-py-var-3',
    language: 'Python',
    topic: 'Variables',
    difficulty: 'Beginner',
    format: 'choose-correct',
    question: 'Which code fixes `NameError: name \'Alice\' is not defined`?',
    options: [
      'student = "Alice"',
      'student = Alice',
      'var student = Alice',
      'String student = Alice',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'student = "Alice"',
    explanation:
      'Text values (strings) must be wrapped in quotes ("Alice" or \'Alice\'), otherwise Python looks for a variable named Alice.',
    whyIncorrectIsWrong:
      'Unquoted words are treated as variable names in Python.',
    optionWrongReasons: [
      '',
      'Unquoted Alice is treated as an undefined variable.',
      'var is JavaScript, and Alice is still unquoted.',
      'String is Java syntax.',
    ],
    relatedConcept: 'String quotes vs variable names',
  },
  {
    id: 'pq-py-var-4',
    language: 'Python',
    topic: 'Variables',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'Fill in the missing Python keyword if `add_one` must modify the module-level `score` directly.',
    codeSnippet: `score = 10\ndef add_one():\n    ___ score\n    score += 1`,
    acceptedAnswers: ['global'],
    correctAnswerDisplay: 'global',
    inputPlaceholder: 'Enter Python keyword',
    explanation:
      'The `global` keyword tells Python that `score` inside `add_one` refers to the outer module variable rather than creating a local one.',
    whyIncorrectIsWrong:
      'Without `global` (or passing `score` as a parameter), `score += 1` raises UnboundLocalError.',
    relatedConcept: 'The global keyword & UnboundLocalError',
  },
  {
    id: 'pq-py-var-5',
    language: 'Python',
    topic: 'Variables',
    difficulty: 'Beginner',
    format: 'predict-output',
    question: 'What does this Python snippet print?',
    codeSnippet: `x = 5\ndef show():\n    x = 12\n    return x\nprint(show(), x)`,
    options: ['12 5', '12 12', '5 5', 'UnboundLocalError'],
    correctOptionIndex: 0,
    correctAnswerDisplay: '12 5',
    explanation:
      'Assigning x = 12 inside show() creates a separate local x, leaving the outer x equal to 5.',
    whyIncorrectIsWrong:
      'No UnboundLocalError occurs because x = 12 does not read x before assigning it.',
    optionWrongReasons: [
      '',
      'The local x inside show() does not overwrite the outer x.',
      'show() returns its local x, which is 12.',
      'x = 12 assigns directly without reading x first.',
    ],
    relatedConcept: 'Function scope isolation',
  },

  // ================= PYTHON: INDENTATION (5) =================
  {
    id: 'pq-py-ind-1',
    language: 'Python',
    topic: 'Indentation',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'What error does this Python function raise?',
    codeSnippet: `def welcome():\nprint("Hello!")`,
    options: [
      'IndentationError: expected an indented block after function definition.',
      'KeyError: welcome.',
      'ZeroDivisionError.',
      'ImportError.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'IndentationError: expected an indented block after function definition.',
    explanation:
      'Statements inside a def, if, for, or while block must be indented consistently (usually 4 spaces).',
    whyIncorrectIsWrong:
      'Python uses indentation instead of curly braces to identify the body of welcome().',
    optionWrongReasons: [
      '',
      'KeyError only applies to dictionaries.',
      'No division is performed.',
      'No import statement is used.',
    ],
    relatedConcept: 'Python IndentationError',
  },
  {
    id: 'pq-py-ind-2',
    language: 'Python',
    topic: 'Indentation',
    difficulty: 'Beginner',
    format: 'choose-correct',
    question: 'Which Python if-else block has valid, consistent indentation?',
    options: [
      'if x > 0:\n    print("Positive")\nelse:\n    print("Zero or negative")',
      'if x > 0:\nprint("Positive")\nelse:\nprint("Zero or negative")',
      'if x > 0:\n    print("Positive")\n  else:\n    print("Zero or negative")',
      'if x > 0:\n    print("Positive")\nelse:\n  print("Done")\n    print("End")',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'if x > 0:\n    print("Positive")\nelse:\n    print("Zero or negative")',
    explanation:
      'Both if and else align at column 0, and each body indents consistently by 4 spaces.',
    whyIncorrectIsWrong:
      'Misaligned else or inconsistent spaces inside the same block trigger IndentationError.',
    optionWrongReasons: [
      '',
      'Missing indentation inside if and else.',
      'else is indented by 2 spaces instead of aligning with if.',
      'Two lines in the same else block have different indentation (2 vs 4 spaces).',
    ],
    relatedConcept: 'Consistent 4-space block alignment',
  },
  {
    id: 'pq-py-ind-3',
    language: 'Python',
    topic: 'Indentation',
    difficulty: 'Beginner',
    format: 'predict-output',
    question: 'What does this code print when `score = 50`?',
    codeSnippet: `score = 50\nif score >= 80:\n    print("Pass")\nprint("Finished")`,
    options: ['Finished', 'Pass\nFinished', 'Nothing', 'IndentationError'],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'Finished',
    explanation:
      'Because `print("Finished")` is not indented, it is outside the if block and always runs.',
    whyIncorrectIsWrong:
      'Indentation controls which statements belong inside the if block.',
    optionWrongReasons: [
      '',
      '50 is less than 80, so "Pass" is skipped.',
      '"Finished" is outside the if block.',
      'The indentation is valid.',
    ],
    relatedConcept: 'Block scope via indentation',
  },
  {
    id: 'pq-py-ind-4',
    language: 'Python',
    topic: 'Indentation',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'How many spaces per indentation level does PEP 8 (standard Python style) recommend?',
    codeSnippet: `for i in range(3):\n    print(i)`,
    acceptedAnswers: ['4', 'four'],
    correctAnswerDisplay: '4',
    inputPlaceholder: 'Enter number of spaces',
    explanation:
      'PEP 8 recommends 4 spaces per indentation level and never mixing tabs with spaces.',
    whyIncorrectIsWrong:
      'Mixing tabs and spaces causes TabError or IndentationError in Python 3.',
    relatedConcept: 'PEP 8 whitespace standard',
  },
  {
    id: 'pq-py-ind-5',
    language: 'Python',
    topic: 'Indentation',
    difficulty: 'Beginner',
    format: 'correct-mistake',
    question: 'Fix the indentation of line 2 (prefix it with 4 spaces) so this Python loop runs.',
    codeSnippet: `for n in [1, 2]:\nprint(n) # Fix indentation`,
    acceptedAnswers: ['    print(n)'],
    correctAnswerDisplay: '    print(n)',
    inputPlaceholder: 'Type line 2 with 4 leading spaces',
    explanation:
      'Adding 4 spaces before print(n) places it inside the for-loop block.',
    whyIncorrectIsWrong:
      'Without leading spaces, Python raises IndentationError: expected an indented block.',
    relatedConcept: 'Indenting loop bodies',
  },

  // ================= PYTHON: DICTIONARIES (5) =================
  {
    id: 'pq-py-dict-1',
    language: 'Python',
    topic: 'Dictionaries',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'What exception does this code raise?',
    codeSnippet: `user = {"name": "Sam", "age": 20}\nprint(user["email"])`,
    options: [
      'KeyError: \'email\'',
      'IndexError: out of range',
      'SyntaxError',
      'ZeroDivisionError',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: "KeyError: 'email'",
    explanation:
      'Direct bracket lookup user["email"] raises KeyError when "email" does not exist in the dictionary.',
    whyIncorrectIsWrong:
      'IndexError is for sequences like lists; dictionaries raise KeyError for missing keys.',
    optionWrongReasons: [
      '',
      'IndexError applies to integer sequence positions.',
      'The syntax is valid.',
      'No division is performed.',
    ],
    relatedConcept: 'Python KeyError',
  },
  {
    id: 'pq-py-dict-2',
    language: 'Python',
    topic: 'Dictionaries',
    difficulty: 'Beginner',
    format: 'choose-correct',
    question: 'Which expression safely returns `"N/A"` if `"grade"` is missing from `student`?',
    options: [
      'student.get("grade", "N/A")',
      'student["grade", "N/A"]',
      'student.find("grade")',
      'student.fetch("grade", "N/A")',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'student.get("grade", "N/A")',
    explanation:
      'dict.get(key, default) returns the key’s value if present, or the default fallback without raising KeyError.',
    whyIncorrectIsWrong:
      'Dictionaries do not have .find() or .fetch(), and bracket syntax only accepts one key.',
    optionWrongReasons: [
      '',
      'Passing two arguments inside [] treats ("grade", "N/A") as a tuple key and raises KeyError.',
      'find() is a string method, not a dict method.',
      'fetch() does not exist on Python dictionaries.',
    ],
    relatedConcept: 'Safe dictionary access with .get()',
  },
  {
    id: 'pq-py-dict-3',
    language: 'Python',
    topic: 'Dictionaries',
    difficulty: 'Beginner',
    format: 'predict-output',
    question: 'What does this code print?',
    codeSnippet: `scores = {"Alex": 90}\nprint("alex" in scores)`,
    options: ['False', 'True', 'KeyError', 'None'],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'False',
    explanation:
      'Dictionary keys in Python are case-sensitive, so "alex" does not match "Alex", and `in` returns False safely.',
    whyIncorrectIsWrong:
      'Using `in` never raises KeyError—it always returns True or False.',
    optionWrongReasons: [
      '',
      'Case sensitivity makes "alex" != "Alex".',
      'Membership checks with `in` never crash with KeyError.',
      '`in` returns a boolean.',
    ],
    relatedConcept: 'Case-sensitive dictionary keys & `in` check',
  },
  {
    id: 'pq-py-dict-4',
    language: 'Python',
    topic: 'Dictionaries',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'Fill in the missing method name to safely read `"role"` without risking KeyError.',
    codeSnippet: `profile = {"name": "Kai"}\nrole = profile.___("role", "student")`,
    acceptedAnswers: ['get'],
    correctAnswerDisplay: 'get',
    inputPlaceholder: 'Enter dict method name',
    explanation:
      'profile.get("role", "student") returns "student" cleanly when "role" is absent.',
    whyIncorrectIsWrong:
      'Bracket access profile["role"] would crash with KeyError.',
    relatedConcept: 'dict.get() fallback values',
  },
  {
    id: 'pq-py-dict-5',
    language: 'Python',
    topic: 'Dictionaries',
    difficulty: 'Beginner',
    format: 'correct-mistake',
    question: 'Fix line 2 so it safely checks whether `"city"` exists in `data` before reading it.',
    codeSnippet: `data = {"name": "Zoe"}\nprint(data["city"]) # Replace with safe .get() returning "Unknown"`,
    acceptedAnswers: [
      'print(data.get("city", "Unknown"))',
      "print(data.get('city', 'Unknown'))",
    ],
    correctAnswerDisplay: 'print(data.get("city", "Unknown"))',
    inputPlaceholder: 'Type corrected print statement',
    explanation:
      'Using data.get("city", "Unknown") prints "Unknown" instead of raising KeyError.',
    whyIncorrectIsWrong:
      'Direct data["city"] crashes whenever "city" is not stored in data.',
    relatedConcept: 'Preventing KeyError',
  },

  // ================= PYTHON: LOOPS (5) =================
  {
    id: 'pq-py-loop-1',
    language: 'Python',
    topic: 'Loops',
    difficulty: 'Beginner',
    format: 'predict-output',
    question: 'What numbers does `for i in range(3):` produce?',
    codeSnippet: `for i in range(3):\n    print(i)`,
    options: ['0, 1, 2', '1, 2, 3', '0, 1, 2, 3', '1, 2'],
    correctOptionIndex: 0,
    correctAnswerDisplay: '0, 1, 2',
    explanation:
      'range(n) starts at 0 by default and stops BEFORE n, producing 0, 1, 2.',
    whyIncorrectIsWrong:
      'Python’s range stop value is always exclusive.',
    optionWrongReasons: [
      '',
      'range(1, 4) would be needed for 1, 2, 3.',
      '3 is excluded from range(3).',
      '0 is included by default.',
    ],
    relatedConcept: 'Python range() bounds',
  },
  {
    id: 'pq-py-loop-2',
    language: 'Python',
    topic: 'Loops',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'Why does this loop raise SyntaxError?',
    codeSnippet: `for item in ["a", "b"]\n    print(item)`,
    options: [
      'Missing colon (:) at the end of the `for` header line.',
      'Lists cannot be looped over directly.',
      'item must be declared before the loop.',
      'print needs semicolons.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'Missing colon (:) at the end of the `for` header line.',
    explanation:
      'Every Python loop header (`for ...:` and `while ...:`) must end with a colon `:`.',
    whyIncorrectIsWrong:
      'Direct iteration over lists is standard Python; only the trailing colon is missing.',
    optionWrongReasons: [
      '',
      'Python supports direct for-in iteration over lists.',
      'for-loop variables are bound automatically.',
      'Python does not require semicolons.',
    ],
    relatedConcept: 'Colons on Python block headers',
  },
  {
    id: 'pq-py-loop-3',
    language: 'Python',
    topic: 'Loops',
    difficulty: 'Beginner',
    format: 'choose-correct',
    question: 'Which loop avoids off-by-one IndexError while printing every fruit in `fruits`?',
    options: [
      'for fruit in fruits:\n    print(fruit)',
      'for i in range(len(fruits) + 1):\n    print(fruits[i])',
      'for i in range(1, len(fruits)):\n    print(fruits[i])',
      'for fruit in len(fruits):\n    print(fruit)',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'for fruit in fruits:\n    print(fruit)',
    explanation:
      'Iterating directly over `fruits` visits each element safely with zero index math.',
    whyIncorrectIsWrong:
      'len(fruits) + 1 goes out of range, starting at 1 skips index 0, and len(fruits) is an int (not iterable).',
    optionWrongReasons: [
      '',
      'Reaches index len(fruits), causing IndexError.',
      'Skips fruits[0].',
      'Raises TypeError: int object is not iterable.',
    ],
    relatedConcept: 'Direct iteration vs manual indexing',
  },
  {
    id: 'pq-py-loop-4',
    language: 'Python',
    topic: 'Loops',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'Fill in the missing keyword to exit a loop early when `target` is found.',
    codeSnippet: `for num in [2, 4, 6, 8]:\n    if num == 6:\n        ___`,
    acceptedAnswers: ['break'],
    correctAnswerDisplay: 'break',
    inputPlaceholder: 'Enter loop control keyword',
    explanation:
      'The `break` keyword terminates the enclosing loop immediately.',
    whyIncorrectIsWrong:
      '`continue` skips only the current iteration instead of exiting the loop.',
    relatedConcept: 'Loop control with break',
  },
  {
    id: 'pq-py-loop-5',
    language: 'Python',
    topic: 'Loops',
    difficulty: 'Beginner',
    format: 'correct-mistake',
    question: 'Fix the range stop expression so `nums` is printed without IndexError.',
    codeSnippet: `nums = [10, 20, 30]\nfor i in range(len(nums) + 1): # Fix range argument\n    print(nums[i])`,
    acceptedAnswers: [
      'for i in range(len(nums)):',
      'range(len(nums))',
      'len(nums)',
    ],
    correctAnswerDisplay: 'for i in range(len(nums)):',
    inputPlaceholder: 'Type corrected for-line',
    explanation:
      'Removing `+ 1` makes range(len(nums)) generate 0, 1, 2—matching the 3 items.',
    whyIncorrectIsWrong:
      'len(nums) + 1 generates index 3, which does not exist in a 3-item list.',
    relatedConcept: 'Avoiding off-by-one loops',
  },

  // ================= PYTHON: DATA TYPES (5) =================
  {
    id: 'pq-py-type-1',
    language: 'Python',
    topic: 'Data types',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'Why does this Python line raise `TypeError: can only concatenate str (not "int") to str`?',
    codeSnippet: `age = 21\nprint("Age: " + age)`,
    options: [
      'Python cannot concatenate a str and an int with + without converting age to str.',
      'age must be named str_age.',
      'print() only accepts one string.',
      '21 is too large for an int.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'Python cannot concatenate a str and an int with + without converting age to str.',
    explanation:
      'Use an f-string `print(f"Age: {age}")` or `str(age)` to combine text and numbers.',
    whyIncorrectIsWrong:
      'Python is strongly typed at runtime and refuses to guess whether `+` means math addition or string concatenation.',
    optionWrongReasons: [
      '',
      'Variable names do not change data types.',
      'print("Age:", age) with a comma also works.',
      'Python ints have unlimited precision.',
    ],
    relatedConcept: 'Python TypeError & f-strings',
  },
  {
    id: 'pq-py-type-2',
    language: 'Python',
    topic: 'Data types',
    difficulty: 'Beginner',
    format: 'predict-output',
    question: 'What exception occurs when running `int("19.99")` in Python?',
    options: ['ValueError', 'TypeError', 'SyntaxError', 'KeyError'],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'ValueError',
    explanation:
      'The type (str) is valid for int(), but "19.99" has a decimal point so its value cannot be parsed as a base-10 integer—raising ValueError.',
    whyIncorrectIsWrong:
      'Use `float("19.99")` when parsing decimal strings.',
    optionWrongReasons: [
      '',
      'TypeError occurs if you pass an unsupported type like a list, e.g. int([1]).',
      'The syntax is valid.',
      'KeyError is for dictionaries.',
    ],
    relatedConcept: 'ValueError vs TypeError',
  },
  {
    id: 'pq-py-type-3',
    language: 'Python',
    topic: 'Data types',
    difficulty: 'Beginner',
    format: 'choose-correct',
    question: 'What does `input("Enter score: ")` always return before conversion?',
    options: [
      'A string (str)',
      'An integer (int)',
      'A float',
      'Automatically matches whatever the user typed',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'A string (str)',
    explanation:
      'Python’s input() always returns text (`str`). Wrap it in `int(...)` or `float(...)` before doing math.',
    whyIncorrectIsWrong:
      'Trying to do `"10" + 5` or `"10" / 2` on raw input() raises TypeError.',
    optionWrongReasons: [
      '',
      'Even typing digits like 42 returns "42".',
      'Decimals also return as strings like "3.5".',
      'Python 3 input() never auto-evals input types.',
    ],
    relatedConcept: 'Converting input() values',
  },
  {
    id: 'pq-py-type-4',
    language: 'Python',
    topic: 'Data types',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'Fill in the missing conversion function so `"12.5"` becomes a decimal number.',
    codeSnippet: `price = ___("12.5")\nprint(price * 2)`,
    acceptedAnswers: ['float'],
    correctAnswerDisplay: 'float',
    inputPlaceholder: 'Enter conversion function',
    explanation:
      'float("12.5") converts the string into 12.5 so arithmetic yields 25.0.',
    whyIncorrectIsWrong:
      'int("12.5") fails with ValueError because of the decimal point.',
    relatedConcept: 'float() parsing',
  },
  {
    id: 'pq-py-type-5',
    language: 'Python',
    topic: 'Data types',
    difficulty: 'Beginner',
    format: 'correct-mistake',
    question: 'Rewrite this print call using an f-string to fix the TypeError.',
    codeSnippet: `points = 88\nprint("Score: " + points) # Rewrite with f-string`,
    acceptedAnswers: [
      'print(f"Score: {points}")',
      "print(f'Score: {points}')",
    ],
    correctAnswerDisplay: 'print(f"Score: {points}")',
    inputPlaceholder: 'Type f-string print statement',
    explanation:
      'f-strings automatically format variables of any type inside `{...}` cleanly.',
    whyIncorrectIsWrong:
      'Joining `"Score: "` and an int with `+` raises TypeError.',
    relatedConcept: 'Python f-strings',
  },

  // ================= JAVASCRIPT: ARRAYS (5) =================
  {
    id: 'pq-js-arr-1',
    language: 'JavaScript',
    topic: 'Arrays',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'Why does `items.map(...)` throw `TypeError: items.map is not a function` here?',
    codeSnippet: `const items = { first: "Book", second: "Pen" };\nitems.map((item) => console.log(item));`,
    options: [
      'items is a plain object {}, not an Array [], so it does not have .map().',
      'const arrays cannot use .map().',
      'Arrow functions do not work inside .map().',
      'console.log cannot be used in .map().',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'items is a plain object {}, not an Array [], so it does not have .map().',
    explanation:
      '.map(), .filter(), and .forEach() belong to Arrays. Use Object.values(items) first if iterating object values.',
    whyIncorrectIsWrong:
      'Curly braces {} create an Object, whereas square brackets [] create an Array.',
    optionWrongReasons: [
      '',
      'const arrays support all array methods.',
      'Arrow functions are standard callbacks for .map().',
      'console.log works inside .map().',
    ],
    relatedConcept: 'Arrays vs plain objects',
  },
  {
    id: 'pq-js-arr-2',
    language: 'JavaScript',
    topic: 'Arrays',
    difficulty: 'Beginner',
    format: 'predict-output',
    question: 'What does `users.find(...)` return when no item matches the condition?',
    codeSnippet: `const users = [{ id: 1, name: "Mia" }];\nconst match = users.find((u) => u.id === 9);\nconsole.log(match);`,
    options: ['undefined', 'null', '[]', 'Throws ReferenceError'],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'undefined',
    explanation:
      'Array.prototype.find() returns `undefined` when no element satisfies the callback.',
    whyIncorrectIsWrong:
      'Forgetting that .find() can return undefined leads directly to "Cannot read properties of undefined".',
    optionWrongReasons: [
      '',
      '.find() returns undefined, not null.',
      '.filter() returns [], while .find() returns a single item or undefined.',
      '.find() does not throw when nothing matches.',
    ],
    relatedConcept: 'Array.find() return value',
  },
  {
    id: 'pq-js-arr-3',
    language: 'JavaScript',
    topic: 'Arrays',
    difficulty: 'Beginner',
    format: 'choose-correct',
    question: 'How do you safely check whether `data` is an array before calling `.map()`?',
    options: [
      'if (Array.isArray(data)) { ... }',
      'if (typeof data === "array") { ... }',
      'if (data.isArray()) { ... }',
      'if (data === []) { ... }',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'if (Array.isArray(data)) { ... }',
    explanation:
      'In JavaScript, `typeof []` returns "object", so `Array.isArray(data)` is the accurate way to check for an array.',
    whyIncorrectIsWrong:
      'typeof never returns "array", and `data === []` compares against a brand-new empty array reference (always false).',
    optionWrongReasons: [
      '',
      'typeof [] evaluates to "object".',
      'isArray is a static method on Array, not on instances.',
      'Two separate array literals never share the same reference.',
    ],
    relatedConcept: 'Array.isArray() type guard',
  },
  {
    id: 'pq-js-arr-4',
    language: 'JavaScript',
    topic: 'Arrays',
    difficulty: 'Intermediate',
    format: 'fill-missing',
    question: 'Fill in the missing arrow-function keyword/expression or method so `evens` contains `[2, 4]`.',
    codeSnippet: `const nums = [1, 2, 3, 4];\nconst evens = nums.___((n) => n % 2 === 0);`,
    acceptedAnswers: ['filter'],
    correctAnswerDisplay: 'filter',
    inputPlaceholder: 'Enter array method name',
    explanation:
      '.filter() returns a new array containing only items for which the callback returns true.',
    whyIncorrectIsWrong:
      '.map() would return [false, true, false, true], and .find() returns only the first match (2).',
    relatedConcept: 'Array.filter() vs .map() vs .find()',
  },
  {
    id: 'pq-js-arr-5',
    language: 'JavaScript',
    topic: 'Arrays',
    difficulty: 'Beginner',
    format: 'correct-mistake',
    question: 'Fix this line so `new Array(...)` does not throw RangeError when `size` could be negative.',
    codeSnippet: `const size = -3;\nconst list = new Array(size); // Replace with Math.max(0, size) guard`,
    acceptedAnswers: [
      'const list = new Array(Math.max(0, size));',
      'new Array(Math.max(0, size))',
    ],
    correctAnswerDisplay: 'const list = new Array(Math.max(0, size));',
    inputPlaceholder: 'Type guarded expression',
    explanation:
      'Math.max(0, size) clamps negative lengths to 0, preventing RangeError: Invalid array length.',
    whyIncorrectIsWrong:
      'Passing a negative integer to new Array() immediately throws RangeError.',
    relatedConcept: 'RangeError: Invalid array length',
  },

  // ================= JAVASCRIPT: UNDEFINED & NULL (5) =================
  {
    id: 'pq-js-null-1',
    language: 'JavaScript',
    topic: 'Undefined and null values',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'Why does line 2 throw `TypeError: Cannot read properties of null`?',
    codeSnippet: `const btn = document.querySelector("#missing-id");\nbtn.addEventListener("click", () => {});`,
    options: [
      'querySelector returns null when no element matches, so btn.addEventListener crashes.',
      'addEventListener only accepts "mouseover".',
      'const variables cannot hold DOM elements.',
      'Arrow functions are invalid in addEventListener.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'querySelector returns null when no element matches, so btn.addEventListener crashes.',
    explanation:
      'Always check `if (btn)` or use `btn?.addEventListener(...)` after DOM queries.',
    whyIncorrectIsWrong:
      'When an HTML selector matches nothing, querySelector returns null instead of throwing an error on line 1.',
    optionWrongReasons: [
      '',
      '"click" is a standard DOM event.',
      'const works great for DOM references.',
      'Arrow functions are valid event listeners.',
    ],
    relatedConcept: 'DOM null checks',
  },
  {
    id: 'pq-js-null-2',
    language: 'JavaScript',
    topic: 'Undefined and null values',
    difficulty: 'Beginner',
    format: 'predict-output',
    question: 'What does this JavaScript snippet log?',
    codeSnippet: `const user = { name: "Leo" };\nconsole.log(user.profile?.city ?? "Unknown");`,
    options: ['Unknown', 'undefined', 'Throws TypeError', 'null'],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'Unknown',
    explanation:
      'user.profile is undefined, so `?.` safely yields undefined, and `??` falls back to "Unknown".',
    whyIncorrectIsWrong:
      'Optional chaining `?.` prevents the TypeError that `user.profile.city` would throw.',
    optionWrongReasons: [
      '',
      'The ?? operator replaces undefined with "Unknown".',
      'Optional chaining stops safely before reading .city.',
      '?? converts null/undefined to the right-hand fallback.',
    ],
    relatedConcept: 'Optional chaining (?.) & nullish coalescing (??)',
  },
  {
    id: 'pq-js-null-3',
    language: 'JavaScript',
    topic: 'Undefined and null values',
    difficulty: 'Beginner',
    format: 'choose-correct',
    question: 'Which expression safely reads `order.customer.email` when `order` or `customer` might be undefined?',
    options: [
      'order?.customer?.email',
      'order.customer.email',
      'order && customer.email',
      'order!customer!email',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'order?.customer?.email',
    explanation:
      'Chaining `?.` at each potentially missing object avoids "Cannot read properties of undefined".',
    whyIncorrectIsWrong:
      'Direct dot access crashes if either `order` or `customer` is undefined/null.',
    optionWrongReasons: [
      '',
      'Crashes when order or customer is missing.',
      'Throws ReferenceError if customer is not a standalone variable.',
      '! is not a property access operator in JavaScript.',
    ],
    relatedConcept: 'Nested optional chaining',
  },
  {
    id: 'pq-js-null-4',
    language: 'JavaScript',
    topic: 'Undefined and null values',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'Fill in the two-character optional chaining operator to prevent a crash when `student` is undefined.',
    codeSnippet: `const student = undefined;\nconsole.log(student___name);`,
    acceptedAnswers: ['?.'],
    correctAnswerDisplay: '?.',
    inputPlaceholder: 'Enter operator (e.g. ?.)',
    explanation:
      'student?.name evaluates safely to undefined instead of throwing TypeError.',
    whyIncorrectIsWrong:
      'Using a single `.` attempts to read `.name` on undefined and throws a TypeError.',
    relatedConcept: 'Optional chaining operator',
  },
  {
    id: 'pq-js-null-5',
    language: 'JavaScript',
    topic: 'Undefined and null values',
    difficulty: 'Beginner',
    format: 'correct-mistake',
    question: 'Fix line 2 so `found.title` does not crash if `found` is undefined.',
    codeSnippet: `const found = tasks.find((t) => t.id === 10);\nconsole.log(found.title); // Use optional chaining`,
    acceptedAnswers: [
      'console.log(found?.title);',
      'console.log(found?.title)',
    ],
    correctAnswerDisplay: 'console.log(found?.title);',
    inputPlaceholder: 'Type corrected console.log line',
    explanation:
      'Adding `?.` safely logs undefined instead of throwing when no task has id 10.',
    whyIncorrectIsWrong:
      'Without `?.` or an `if (found)` check, missing matches crash the script.',
    relatedConcept: 'Safe .find() property access',
  },

  // ================= JAVASCRIPT: VARIABLES (5) =================
  {
    id: 'pq-js-var-1',
    language: 'JavaScript',
    topic: 'Variables',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'Why does this code throw `TypeError: Assignment to constant variable`?',
    codeSnippet: `const count = 0;\ncount = count + 1;`,
    options: [
      'count was declared with const, so it cannot be reassigned.',
      '0 cannot be incremented in JavaScript.',
      'const variables cannot hold numbers.',
      'Missing let before count = count + 1.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'count was declared with const, so it cannot be reassigned.',
    explanation:
      'Use `let count = 0;` whenever a variable needs to be reassigned later.',
    whyIncorrectIsWrong:
      'Putting `let` on line 2 would actually cause a SyntaxError (redeclaring count); changing line 1 to `let` is the fix.',
    optionWrongReasons: [
      '',
      'Numbers increment cleanly with let.',
      'const works with numbers; it just forbids reassignment.',
      'Redeclaring a variable with let throws SyntaxError.',
    ],
    relatedConcept: 'const vs let',
  },
  {
    id: 'pq-js-var-2',
    language: 'JavaScript',
    topic: 'Variables',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'What error occurs on line 5?',
    codeSnippet: `function test() {\n  let secret = 42;\n}\ntest();\nconsole.log(secret);`,
    options: [
      'ReferenceError: secret is not defined',
      'SyntaxError: Unexpected token',
      'RangeError',
      'Prints 42',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'ReferenceError: secret is not defined',
    explanation:
      'Variables declared with `let` or `const` inside a function only exist inside that function’s `{ }` scope.',
    whyIncorrectIsWrong:
      'Return `secret` from `test()` if you need to use its value outside.',
    optionWrongReasons: [
      '',
      'Syntax is valid.',
      'No recursion or invalid range is used.',
      'secret is out of scope outside test().',
    ],
    relatedConcept: 'Function & block scope',
  },
  {
    id: 'pq-js-var-3',
    language: 'JavaScript',
    topic: 'Variables',
    difficulty: 'Beginner',
    format: 'choose-correct',
    question: 'Which statement correctly avoids `SyntaxError: Identifier \'name\' has already been declared`?',
    options: [
      'let name = "Ari";\nname = "Sam";',
      'let name = "Ari";\nlet name = "Sam";',
      'const name = "Ari";\nconst name = "Sam";',
      'const name = "Ari";\nname = "Sam";',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'let name = "Ari";\nname = "Sam";',
    explanation:
      'Declare once with `let` and reassign without repeating `let`.',
    whyIncorrectIsWrong:
      'Repeating `let` or `const` in the same scope throws SyntaxError, and reassigning `const` throws TypeError.',
    optionWrongReasons: [
      '',
      'Redeclaring let throws SyntaxError.',
      'Redeclaring const throws SyntaxError.',
      'Reassigning const throws TypeError.',
    ],
    relatedConcept: 'Single declaration in block scope',
  },
  {
    id: 'pq-js-var-4',
    language: 'JavaScript',
    topic: 'Variables',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'Fill in the missing keyword so `i` can increment inside this `for` loop without a TypeError.',
    codeSnippet: `for (___ i = 0; i < 3; i++) {\n  console.log(i);\n}`,
    acceptedAnswers: ['let', 'var'],
    correctAnswerDisplay: 'let',
    inputPlaceholder: 'Enter variable keyword',
    explanation:
      '`let` allows `i++` to reassign `i` on every loop iteration while keeping `i` scoped to the loop.',
    whyIncorrectIsWrong:
      'Using `const i = 0` fails with "Assignment to constant variable" when `i++` runs.',
    relatedConcept: 'Loop counter declarations with let',
  },
  {
    id: 'pq-js-var-5',
    language: 'JavaScript',
    topic: 'Variables',
    difficulty: 'Beginner',
    format: 'correct-mistake',
    question: 'Fix line 1 so `total` can be updated on line 2 without `Assignment to constant variable`.',
    codeSnippet: `const total = 10; // Fix keyword\ntotal += 5;`,
    acceptedAnswers: ['let total = 10;', 'let total = 10'],
    correctAnswerDisplay: 'let total = 10;',
    inputPlaceholder: 'Type corrected first line',
    explanation:
      'Changing `const` to `let` permits `total += 5` to update the variable.',
    whyIncorrectIsWrong:
      '+= is a reassignment, which `const` forbids.',
    relatedConcept: 'Mutable bindings with let',
  },

  // ================= JAVASCRIPT: FUNCTIONS (5) =================
  {
    id: 'pq-js-fn-1',
    language: 'JavaScript',
    topic: 'Functions',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'Why does line 2 throw `TypeError: word.toUppercase is not a function`?',
    codeSnippet: `const word = "hello";\nconsole.log(word.toUppercase());`,
    options: [
      'JavaScript methods are case-sensitive: it must be toUpperCase() with a capital C.',
      'Strings cannot be uppercased in JavaScript.',
      'toUppercase takes a number argument.',
      'console.log cannot call methods inside ().',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'JavaScript methods are case-sensitive: it must be toUpperCase() with a capital C.',
    explanation:
      'word.toUppercase evaluates to undefined, and trying to invoke undefined() throws "is not a function".',
    whyIncorrectIsWrong:
      'Always check camelCase spelling on String and Array methods.',
    optionWrongReasons: [
      '',
      'toUpperCase() is built into every String.',
      'toUpperCase() takes no arguments.',
      'Method calls inside console.log() are completely valid.',
    ],
    relatedConcept: 'Method spelling & "is not a function"',
  },
  {
    id: 'pq-js-fn-2',
    language: 'JavaScript',
    topic: 'Functions',
    difficulty: 'Intermediate',
    format: 'find-error',
    question: 'What causes `RangeError: Maximum call stack size exceeded` in this function?',
    codeSnippet: `function countDown(n) {\n  console.log(n);\n  countDown(n - 1);\n}\ncountDown(3);`,
    options: [
      'Missing base case (`if (n <= 0) return;`), so recursion never stops.',
      'n - 1 is invalid inside function arguments.',
      'Functions cannot call themselves in JavaScript.',
      'console.log only allows 3 calls.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'Missing base case (`if (n <= 0) return;`), so recursion never stops.',
    explanation:
      'Every recursive function needs a stopping condition (base case) so it eventually returns instead of overflowing the call stack.',
    whyIncorrectIsWrong:
      'Recursion is supported in JavaScript, as long as a base case halts it.',
    optionWrongReasons: [
      '',
      'Arithmetic inside arguments is valid.',
      'Functions can call themselves when given a stopping condition.',
      'There is no limit of 3 console.log calls.',
    ],
    relatedConcept: 'Recursion base cases & RangeError',
  },
  {
    id: 'pq-js-fn-3',
    language: 'JavaScript',
    topic: 'Functions',
    difficulty: 'Beginner',
    format: 'predict-output',
    question: 'What does `double(6)` return here?',
    codeSnippet: `function double(n) {\n  const result = n * 2;\n}\nconsole.log(double(6));`,
    options: ['undefined', '12', 'ReferenceError', 'null'],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'undefined',
    explanation:
      'Because there is no `return` statement, `double(6)` finishes and returns `undefined`.',
    whyIncorrectIsWrong:
      'Computing `result` inside a function does not return it unless you write `return result;`.',
    optionWrongReasons: [
      '',
      'Missing `return` prevents 12 from being returned.',
      'The code runs without ReferenceError.',
      'Functions without return yield undefined, not null.',
    ],
    relatedConcept: 'Forgetting return in functions',
  },
  {
    id: 'pq-js-fn-4',
    language: 'JavaScript',
    topic: 'Functions',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'Fill in the missing keyword so `sum(3, 4)` hands back `7`.',
    codeSnippet: `function sum(a, b) {\n  ___ a + b;\n}`,
    acceptedAnswers: ['return'],
    correctAnswerDisplay: 'return',
    inputPlaceholder: 'Enter keyword',
    explanation:
      'Adding `return` outputs `a + b` back to whoever called `sum(3, 4)`.',
    whyIncorrectIsWrong:
      'Without `return`, the function evaluates `a + b` and discards it, returning `undefined`.',
    relatedConcept: 'Returning values from functions',
  },
  {
    id: 'pq-js-fn-5',
    language: 'JavaScript',
    topic: 'Functions',
    difficulty: 'Beginner',
    format: 'correct-mistake',
    question: 'Fix the method name typo on line 2.',
    codeSnippet: `const msg = "BugBook";\nconsole.log(msg.toLowercase()); // Fix capitalization`,
    acceptedAnswers: [
      'console.log(msg.toLowerCase());',
      'console.log(msg.toLowerCase())',
    ],
    correctAnswerDisplay: 'console.log(msg.toLowerCase());',
    inputPlaceholder: 'Type corrected line',
    explanation:
      'JavaScript’s method is `toLowerCase()` with an uppercase C.',
    whyIncorrectIsWrong:
      '`toLowercase` is undefined on String, throwing "is not a function".',
    relatedConcept: 'camelCase method names',
  },

  // ================= JAVASCRIPT: ASYNC PROGRAMMING (5) =================
  {
    id: 'pq-js-async-1',
    language: 'JavaScript',
    topic: 'Async programming',
    difficulty: 'Intermediate',
    format: 'find-error',
    question: 'Why does `res.json()` fail with `TypeError: res.json is not a function` here?',
    codeSnippet: `async function getData() {\n  const res = fetch("/api/info");\n  const data = await res.json();\n  return data;\n}`,
    options: [
      'fetch() is missing `await`, so `res` is a Promise instead of a Response object.',
      'fetch() cannot be used inside async functions.',
      'res.json() does not take await.',
      'data must use let instead of const.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'fetch() is missing `await`, so `res` is a Promise instead of a Response object.',
    explanation:
      'Write `const res = await fetch("/api/info");` so `res` resolves to the Response before calling `res.json()`.',
    whyIncorrectIsWrong:
      'A Promise object does not have a `.json()` method—only the resolved Response does.',
    optionWrongReasons: [
      '',
      'async functions are specifically meant for await + fetch().',
      'res.json() also returns a Promise and should be awaited.',
      'const works fine because data is not reassigned.',
    ],
    relatedConcept: 'Missing await on fetch()',
  },
  {
    id: 'pq-js-async-2',
    language: 'JavaScript',
    topic: 'Async programming',
    difficulty: 'Intermediate',
    format: 'predict-output',
    question: 'What does `console.log(loadScore())` print when `await` is omitted?',
    codeSnippet: `async function loadScore() {\n  return 100;\n}\nconsole.log(loadScore());`,
    options: [
      'A Promise object (e.g. Promise { 100 })',
      '100',
      'undefined',
      'SyntaxError',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'A Promise object (e.g. Promise { 100 })',
    explanation:
      'Calling an `async` function always wraps its return value inside a Promise.',
    whyIncorrectIsWrong:
      'To log `100` directly, await `loadScore()` inside an async function or use `.then()`.',
    optionWrongReasons: [
      '',
      '100 is wrapped inside a Promise unless awaited.',
      'The function returns 100 wrapped in a Promise, not undefined.',
      'Calling an async function without await is valid syntax.',
    ],
    relatedConcept: 'Async function return values',
  },
  {
    id: 'pq-js-async-3',
    language: 'JavaScript',
    topic: 'Async programming',
    difficulty: 'Intermediate',
    format: 'choose-correct',
    question: 'Why does `await fetch("/api/user")` inside a regular function throw a SyntaxError?',
    options: [
      'The enclosing function must be marked with the `async` keyword to use `await`.',
      'fetch() must be replaced with get().',
      'await only works inside for loops.',
      'Strings cannot be passed to fetch().',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'The enclosing function must be marked with the `async` keyword to use `await`.',
    explanation:
      '`await` can only be used inside an `async` function (or top-level ES module).',
    whyIncorrectIsWrong:
      'Forgetting `async` before `function` or `() =>` is a frequent SyntaxError.',
    optionWrongReasons: [
      '',
      'fetch() is the standard browser API.',
      'await works anywhere inside an async function.',
      'URL strings are the standard argument to fetch().',
    ],
    relatedConcept: 'async keyword requirement',
  },
  {
    id: 'pq-js-async-4',
    language: 'JavaScript',
    topic: 'Async programming',
    difficulty: 'Intermediate',
    format: 'fill-missing',
    question: 'Fill in the missing keyword to wait for `response.json()` to resolve.',
    codeSnippet: `async function readUser() {\n  const response = await fetch("/api/user");\n  const user = ___ response.json();\n  return user;\n}`,
    acceptedAnswers: ['await'],
    correctAnswerDisplay: 'await',
    inputPlaceholder: 'Enter async keyword',
    explanation:
      'response.json() returns a Promise, so adding `await` gives you the parsed JSON object.',
    whyIncorrectIsWrong:
      'Omitting `await` sets `user` to a pending Promise instead of the parsed user object.',
    relatedConcept: 'Awaiting response.json()',
  },
  {
    id: 'pq-js-async-5',
    language: 'JavaScript',
    topic: 'Async programming',
    difficulty: 'Intermediate',
    format: 'correct-mistake',
    question: 'Fix line 1 so `await` inside `fetchTasks` is valid.',
    codeSnippet: `function fetchTasks() { // Add missing keyword\n  return await fetch("/api/tasks");\n}`,
    acceptedAnswers: [
      'async function fetchTasks() {',
      'async function fetchTasks()',
    ],
    correctAnswerDisplay: 'async function fetchTasks() {',
    inputPlaceholder: 'Type corrected first line',
    explanation:
      'Adding `async` before `function` allows `await` to be used inside the function body.',
    whyIncorrectIsWrong:
      'Without `async`, JavaScript throws "SyntaxError: await is only valid in async functions".',
    relatedConcept: 'Marking functions async',
  },

  // ================= C (3) =================
  {
    id: 'pq-c-fmt-1',
    language: 'C',
    topic: 'Format Specifiers',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'Why does this `scanf` call cause a compiler warning and crash at runtime?',
    codeSnippet: `#include <stdio.h>\nint main(void) {\n    int age = 0;\n    scanf("%d", age);\n    return 0;\n}`,
    options: [
      'scanf requires the memory address `&age`, not the value `age`.',
      'scanf must use `%s` instead of `%d` for integers.',
      'age must be declared as `double`.',
      'stdio.h does not define scanf.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'scanf requires the memory address `&age`, not the value `age`.',
    explanation:
      'Passing `age` passes integer 0 as an address; `scanf("%d", &age)` passes a valid `int *` pointer where input can be stored.',
    whyIncorrectIsWrong:
      'Scalar variables passed to `scanf` always need the address-of operator `&` so `scanf` knows where in memory to write.',
    optionWrongReasons: [
      '',
      '`%d` is the correct specifier for `int`.',
      '`int` is valid for whole numbers like age.',
      '`scanf` is declared inside `<stdio.h>`.',
    ],
    relatedConcept: 'Address-of operator (&) & format specifiers',
    learningObjective: 'Pass valid memory addresses (&var) to C input functions matching format specifiers.',
  },
  {
    id: 'pq-c-mem-1',
    language: 'C',
    topic: 'Pointers & Memory',
    difficulty: 'Intermediate',
    format: 'choose-correct',
    question: 'Which cleanup pattern safely prevents use-after-free and double-free bugs in C?',
    options: [
      'free(ptr); ptr = NULL;',
      'ptr = NULL; free(ptr);',
      'free(*ptr);',
      'delete ptr; ptr = 0;',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'free(ptr); ptr = NULL;',
    explanation:
      'Freeing `ptr` first releases the heap block, and setting `ptr = NULL` immediately ensures later checks (`if (ptr != NULL)`) or accidental `free(NULL)` are safe.',
    whyIncorrectIsWrong:
      'Setting `ptr = NULL` before calling `free(ptr)` leaks the allocated memory, and `free(*ptr)` passes an invalid integer/value.',
    optionWrongReasons: [
      '',
      'Setting `ptr = NULL` first loses the heap address and leaks memory.',
      '`free()` expects a pointer (`ptr`), not a dereferenced value (`*ptr`).',
      '`delete` is a C++ operator, not standard C.',
    ],
    relatedConcept: 'Heap deallocation & dangling pointer prevention',
    learningObjective: 'Avoid dangling pointers and double-free bugs after calling free().',
  },
  {
    id: 'pq-c-arr-1',
    language: 'C',
    topic: 'Arrays & Indexing',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'Fill in the loop operator so this C loop visits all 4 elements without going out of bounds.',
    codeSnippet: `int nums[4] = {10, 20, 30, 40};\nfor (int i = 0; i ___ 4; i++) {\n    printf("%d\\n", nums[i]);\n}`,
    acceptedAnswers: ['<'],
    correctAnswerDisplay: '<',
    inputPlaceholder: 'Enter comparison operator',
    explanation:
      'A 4-element C array has valid indices `0..3`, so `i < 4` stops safely before invalid index `4`.',
    whyIncorrectIsWrong:
      'Using `<=` accesses `nums[4]`, reading past the end of the array (undefined behavior).',
    relatedConcept: 'C array index boundaries',
    learningObjective: 'Prevent C buffer/array out-of-bounds reads using strict `< size` bounds.',
  },

  // ================= C++ (3) =================
  {
    id: 'pq-cpp-vec-1',
    language: 'C++',
    topic: 'Vectors & Strings',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'What exception does this C++ code throw at runtime?',
    codeSnippet: `#include <vector>\n#include <iostream>\nint main() {\n    std::vector<int> scores = {10, 20};\n    std::cout << scores.at(2);\n}`,
    options: [
      'std::out_of_range because index 2 >= size 2.',
      'std::bad_alloc because vector has no capacity.',
      'Compilation error because .at() is only for strings.',
      'Prints 0 safely.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'std::out_of_range because index 2 >= size 2.',
    explanation:
      '`scores` has size 2 (valid indices 0 and 1). `.at(2)` performs bounds checking and throws `std::out_of_range`.',
    whyIncorrectIsWrong:
      'Unlike `operator[]`, `std::vector::at()` always validates bounds and throws `std::out_of_range` when `index >= size()`.',
    optionWrongReasons: [
      '',
      '`std::bad_alloc` happens only when heap allocation fails.',
      'Both `std::vector` and `std::string` provide `.at()`.',
      'Out-of-bounds `.at()` throws rather than returning 0.',
    ],
    relatedConcept: 'Bounds-checked std::vector::at()',
    learningObjective: 'Understand how std::vector::at() enforces bounds and throws std::out_of_range.',
  },
  {
    id: 'pq-cpp-ref-1',
    language: 'C++',
    topic: 'Pointers & References',
    difficulty: 'Intermediate',
    format: 'choose-correct',
    question: 'Which parameter signature lets `printName("BugBook")` compile cleanly without copying the string?',
    options: [
      'void printName(const std::string& name)',
      'void printName(std::string& name)',
      'void printName(std::string* name)',
      'void printName(const std::string name&)',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'void printName(const std::string& name)',
    explanation:
      'A `const std::string&` reference can bind to temporary `std::string` objects constructed from string literals `"BugBook"` without copying.',
    whyIncorrectIsWrong:
      'Non-const `std::string&` cannot bind to temporary values created from `"BugBook"`.',
    optionWrongReasons: [
      '',
      'Fails with "cannot bind non-const lvalue reference to rvalue".',
      'String literal cannot convert to a `std::string*` pointer.',
      '`&` must come before the parameter name, not after it.',
    ],
    relatedConcept: 'const reference parameters',
    learningObjective: 'Use `const T&` to pass read-only objects safely without temporary binding errors.',
  },
  {
    id: 'pq-cpp-stl-1',
    language: 'C++',
    topic: 'STL Containers',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'Fill in the missing standard header needed to use `std::vector<int>`.',
    codeSnippet: `#include <iostream>\n#include ___\nint main() {\n    std::vector<int> ids = {1, 2, 3};\n}`,
    acceptedAnswers: ['<vector>'],
    correctAnswerDisplay: '<vector>',
    inputPlaceholder: 'Enter header (e.g. <vector>)',
    explanation:
      '`std::vector` is declared in `<vector>`, which should always be included explicitly.',
    whyIncorrectIsWrong:
      'Relying on `<iostream>` transitively including `<vector>` fails across compilers.',
    relatedConcept: 'Explicit STL header includes',
    learningObjective: 'Include exact STL container headers explicitly in C++ source files.',
  },

  // ================= C# (3) =================
  {
    id: 'pq-csharp-null-1',
    language: 'C#',
    topic: 'Null Handling',
    difficulty: 'Beginner',
    format: 'choose-correct',
    question: 'Which expression safely reads `name.Length` or falls back to `0` when `name` is `null` in C#?',
    options: [
      'name?.Length ?? 0',
      'name.Length ?? 0',
      'name?.Length || 0',
      'null != name.Length',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'name?.Length ?? 0',
    explanation:
      '`?.` short-circuits to `null` instead of throwing `NullReferenceException`, and `?? 0` supplies `0` when the left side is `null`.',
    whyIncorrectIsWrong:
      '`name.Length ?? 0` still crashes evaluating `name.Length` when `name` is null.',
    optionWrongReasons: [
      '',
      'Evaluating `name.Length` without `?.` throws NullReferenceException.',
      '`||` is only for boolean expressions in C#.',
      'Still accesses `.Length` on `name` directly.',
    ],
    relatedConcept: 'Null-conditional (?.) & null-coalescing (??) operators',
    learningObjective: 'Combine C# null-conditional and null-coalescing operators to prevent NullReferenceException.',
  },
  {
    id: 'pq-csharp-async-1',
    language: 'C#',
    topic: 'Async & Tasks',
    difficulty: 'Intermediate',
    format: 'find-error',
    question: 'Why does the C# compiler report `CS4033` on this method?',
    codeSnippet: `static string GetStatus() {\n    return await FetchStatusAsync();\n}`,
    options: [
      'The method uses `await` without being declared `async Task<string>`.',
      'await can only be used inside Main().',
      'string methods cannot return values.',
      'FetchStatusAsync() must not have parentheses.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'The method uses `await` without being declared `async Task<string>`.',
    explanation:
      'Any method using `await` in C# must have the `async` modifier and return `Task` or `Task<T>` (except event-handler `async void`).',
    whyIncorrectIsWrong:
      '`await` works in any `async` method returning `Task`/`Task<T>`, not just `Main()`.',
    optionWrongReasons: [
      '',
      'Any `async` method can use `await`.',
      'Methods returning strings are valid when synchronous or `async Task<string>`.',
      'Method invocations require parentheses.',
    ],
    relatedConcept: 'async Task<T> return types',
    learningObjective: 'Pair `await` with `async Task` / `async Task<T>` method signatures in C#.',
  },
  {
    id: 'pq-csharp-type-1',
    language: 'C#',
    topic: 'Type Conversion',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'Fill in the safe C# method name that converts `"42"` to `int` without throwing `FormatException` on invalid input.',
    codeSnippet: `if (int.___("42", out int num)) {\n    Console.WriteLine(num);\n}`,
    acceptedAnswers: ['TryParse'],
    correctAnswerDisplay: 'TryParse',
    inputPlaceholder: 'Enter method name (e.g. TryParse)',
    explanation:
      '`int.TryParse(text, out int num)` returns a boolean indicating success without throwing exceptions on malformed text.',
    whyIncorrectIsWrong:
      '`int.Parse` throws `FormatException` if the input string is non-numeric.',
    relatedConcept: 'Safe parsing with TryParse',
    learningObjective: 'Prefer TryParse over Parse when validating external string input in C#.',
  },

  // ================= PHP (3) =================
  {
    id: 'pq-php-arr-1',
    language: 'PHP',
    topic: 'Arrays & Objects',
    difficulty: 'Beginner',
    format: 'choose-correct',
    question: 'Which PHP expression avoids `Warning: Undefined array key "role"` when `"role"` might be missing?',
    options: [
      '$role = $user["role"] ?? "guest";',
      '$role = $user["role"] || "guest";',
      '$role = $user->role;',
      '$role = array_key($user, "role");',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: '$role = $user["role"] ?? "guest";',
    explanation:
      'The null coalescing operator (`??`) checks key existence silently and returns `"guest"` if `"role"` is unset or `null`.',
    whyIncorrectIsWrong:
      'Using `||` evaluates `$user["role"]` first (still emitting the warning) and coerces the result to a boolean!',
    optionWrongReasons: [
      '',
      '`||` returns `true`/`false` in PHP and still triggers the undefined array key warning.',
      '`$user` is an associative array, not an object.',
      '`array_key` is not a built-in PHP function.',
    ],
    relatedConcept: 'Null coalescing (??) on PHP associative arrays',
    learningObjective: 'Guard optional PHP associative array and request keys using `??` or `isset()`.',
  },
  {
    id: 'pq-php-var-1',
    language: 'PHP',
    topic: 'Variables',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'Why does `echo $taxRate;` inside `applyTax()` raise an Undefined variable warning in PHP?',
    codeSnippet: `<?php\n$taxRate = 0.1;\nfunction applyTax($price) {\n    return $price * (1 + $taxRate);\n}`,
    options: [
      'PHP functions have isolated local scope and do not read outer variables unless passed as parameters.',
      'PHP variables inside functions cannot hold decimals.',
      'Functions in PHP must start with `fn` instead of `function`.',
      '$price must be declared with `let`.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'PHP functions have isolated local scope and do not read outer variables unless passed as parameters.',
    explanation:
      'Unlike JavaScript or Python reads, PHP functions do NOT inherit global variables implicitly—pass `$taxRate` as a parameter instead.',
    whyIncorrectIsWrong:
      'PHP supports floats, `function` syntax, and `$`-prefixed variables without `let`.',
    optionWrongReasons: [
      '',
      'Floats like `0.1` work fine anywhere in PHP.',
      '`function` is the standard PHP function keyword.',
      'PHP does not use a `let` keyword.',
    ],
    relatedConcept: 'PHP function scope isolation',
    learningObjective: 'Pass dependencies explicitly as function parameters in PHP.',
  },
  {
    id: 'pq-php-syntax-1',
    language: 'PHP',
    topic: 'Syntax',
    difficulty: 'Beginner',
    format: 'correct-mistake',
    question: 'Fix line 2 of this PHP snippet so it parses without `syntax error, unexpected token "echo"`.',
    codeSnippet: `<?php\n$title = "BugBook"\necho $title;`,
    acceptedAnswers: ['$title = "BugBook";'],
    correctAnswerDisplay: '$title = "BugBook";',
    inputPlaceholder: 'Type corrected line 2',
    explanation:
      'PHP statements must end with a semicolon `;`, otherwise PHP reports an unexpected token on the following `echo` line.',
    whyIncorrectIsWrong:
      'Missing semicolons cause PHP parse errors reported on the next statement.',
    relatedConcept: 'PHP statement termination',
    learningObjective: 'Check the preceding line when PHP reports an unexpected token syntax error.',
  },

  // ================= GO (3) =================
  {
    id: 'pq-go-map-1',
    language: 'Go',
    topic: 'Slices & Maps',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'What happens when this Go program runs?',
    codeSnippet: `package main\nfunc main() {\n    var counts map[string]int\n    counts["bugs"] = 1\n}`,
    options: [
      'Runtime panic: assignment to entry in nil map.',
      'It prints 1.',
      'Go automatically calls make(map[string]int) on first write.',
      'It fails only if two keys are inserted.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay: 'Runtime panic: assignment to entry in nil map.',
    explanation:
      'A map declared with `var` has zero value `nil`. Reading returns 0, but writing panics unless allocated via `make(map[string]int)` or `map[string]int{}`.',
    whyIncorrectIsWrong:
      'Go never auto-allocates a `nil` map on write—explicit `make(...)` or `{}` initialization is required.',
    optionWrongReasons: [
      '',
      'There is no print call and the write panics immediately.',
      'Go slices grow on `append`, whereas maps do not auto-allocate on write.',
      'Even the very first key write panics on a `nil` map.',
    ],
    relatedConcept: 'Initializing maps with make()',
    learningObjective: 'Prevent Go nil map panics by initializing maps with make() or literals.',
  },
  {
    id: 'pq-go-var-1',
    language: 'Go',
    topic: 'Variables',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'Fill in Go’s blank identifier so iterating over `items` compiles without an unused variable error on the index.',
    codeSnippet: `for ___, item := range items {\n    fmt.Println(item)\n}`,
    acceptedAnswers: ['_'],
    correctAnswerDisplay: '_',
    inputPlaceholder: 'Enter blank identifier',
    explanation:
      'Replacing the unused index with `_` tells Go to discard it cleanly instead of failing compilation with `declared and not used`.',
    whyIncorrectIsWrong:
      'Named loop variables like `i` trigger a hard compile error in Go if never referenced.',
    relatedConcept: 'Go blank identifier (_)',
    learningObjective: 'Use Go’s blank identifier `_` cleanly to satisfy zero-unused-variables compilation.',
  },
  {
    id: 'pq-go-conc-1',
    language: 'Go',
    topic: 'Concurrency & Goroutines',
    difficulty: 'Intermediate',
    format: 'find-error',
    question: 'Why does this Go snippet panic with `fatal error: all goroutines are asleep - deadlock!`?',
    codeSnippet: `package main\nfunc main() {\n    ch := make(chan string)\n    ch <- "hello"\n}`,
    options: [
      'Sending to an unbuffered channel in main blocks forever with no receiver goroutine running.',
      'Strings cannot be sent over Go channels.',
      'Channels require the `async` keyword.',
      'make(chan string) creates a closed channel.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'Sending to an unbuffered channel in main blocks forever with no receiver goroutine running.',
    explanation:
      'An unbuffered channel waits until another goroutine receives from it. Since `main` is the only goroutine, execution deadlocks.',
    whyIncorrectIsWrong:
      'To send synchronously without another goroutine ready, use a buffered channel (`make(chan string, 1)`) or launch a `go func()` receiver.',
    optionWrongReasons: [
      '',
      'Channels can transmit any Go type including `string`.',
      'Go uses `go` goroutines and channels, not `async`.',
      '`make` returns an open channel.',
    ],
    relatedConcept: 'Unbuffered vs buffered Go channels',
    learningObjective: 'Diagnose Go channel deadlocks caused by unbuffered synchronous sends.',
  },

  // ================= RUST (3) =================
  {
    id: 'pq-rust-own-1',
    language: 'Rust',
    topic: 'Ownership & Borrowing',
    difficulty: 'Beginner',
    format: 'find-error',
    question: 'Why does rustc reject this code with `error[E0382]: borrow of moved value: name`?',
    codeSnippet: `let name = String::from("BugBook");\nlet alias = name;\nprintln!("{}", name);`,
    options: [
      'String is non-Copy, so `let alias = name` moved ownership out of `name`.',
      'println! cannot print String variables.',
      'alias must be declared with `mut`.',
      'String::from requires a semicolon.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'String is non-Copy, so `let alias = name` moved ownership out of `name`.',
    explanation:
      'Assigning a `String` moves ownership to `alias`, invalidating `name`. Use `let alias = &name;` to borrow or `name.clone()` to duplicate.',
    whyIncorrectIsWrong:
      'Heap-allocated `String` values have a single owner in Rust unless explicitly borrowed (`&`) or cloned.',
    optionWrongReasons: [
      '',
      '`String` implements `Display` and prints cleanly with `{}`.',
      'Mutability does not cause E0382.',
      'The semicolon is already present.',
    ],
    relatedConcept: 'Move semantics vs borrowing (&T)',
    learningObjective: 'Recognize ownership moves on String/Vec and resolve E0382 by borrowing (&) or cloning.',
  },
  {
    id: 'pq-rust-mut-1',
    language: 'Rust',
    topic: 'Mutability',
    difficulty: 'Beginner',
    format: 'fill-missing',
    question: 'Fill in the missing keyword so `score` can be incremented (`E0384`).',
    codeSnippet: `let ___ score = 10;\nscore += 5;\nprintln!("{}", score);`,
    acceptedAnswers: ['mut'],
    correctAnswerDisplay: 'mut',
    inputPlaceholder: 'Enter Rust keyword',
    explanation:
      'Variables in Rust are immutable by default; adding `mut` (`let mut score = 10;`) allows reassignment.',
    whyIncorrectIsWrong:
      'Without `mut`, rustc emits `E0384: cannot assign twice to immutable variable`.',
    relatedConcept: 'Opt-in mutability (let mut)',
    learningObjective: 'Apply `let mut` only when bindings need mutation in Rust.',
  },
  {
    id: 'pq-rust-type-1',
    language: 'Rust',
    topic: 'Types & Traits',
    difficulty: 'Intermediate',
    format: 'find-error',
    question: 'Why does this Rust function fail with `E0308: mismatched types (expected i32, found ())`?',
    codeSnippet: `fn add_one(x: i32) -> i32 {\n    x + 1;\n}`,
    options: [
      'The trailing semicolon turns `x + 1;` into a statement returning unit `()`.',
      'i32 values cannot be added to 1.',
      'Rust functions require `return` on every line.',
      'Parameters must be marked `mut`.',
    ],
    correctOptionIndex: 0,
    correctAnswerDisplay:
      'The trailing semicolon turns `x + 1;` into a statement returning unit `()`.',
    explanation:
      'Removing the semicolon (`x + 1`) makes it the block’s final expression, returning `i32` directly.',
    whyIncorrectIsWrong:
      'In Rust, the final expression without `;` is the return value; adding `;` discards the value and yields `()`.',
    optionWrongReasons: [
      '',
      'Integer addition `i32 + 1` is valid.',
      'Tail expressions without `;` return implicitly in Rust.',
      'Reading `x` does not require `mut`.',
    ],
    relatedConcept: 'Expressions vs semicolon statements in Rust',
    learningObjective: 'Distinguish tail return expressions from semicolon-terminated unit statements in Rust.',
  },
];

/** Complete question bank: original curated drills plus expanded coverage for every active language. */
export const PRACTICE_QUESTIONS: PracticeQuestion[] = [
  ...BASE_PRACTICE_QUESTIONS,
  ...EXTENDED_PRACTICE_QUESTIONS,
];
