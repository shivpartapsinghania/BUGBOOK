import { LessonItem } from '../types/bugbook';

export const LESSONS: LessonItem[] = [
  {
    id: 'lesson-understanding-errors',
    title: 'Syntax, Runtime, and Logical Errors Explained',
    category: 'Understanding Programming Errors',
    difficulty: 'Beginner',
    readingTimeMinutes: 4,
    shortDescription:
      'Learn the three major kinds of programming errors and how to recognize each one quickly.',
    sections: [
      {
        heading: '1. Syntax Errors (Grammar Mistakes)',
        body: 'Syntax errors happen when your code breaks the grammar rules of the programming language—like a missing semicolon in Java, a missing colon in Python, or an unclosed bracket in JavaScript. The program will not even start until these are fixed.'
      },
      {
        heading: '2. Runtime Errors (Crashes While Running)',
        body: 'Runtime errors happen after your code starts running. Your syntax is valid, but an impossible action occurs during execution—such as dividing by zero, reading index 10 of a 3-item list, or using a null/undefined variable.'
      },
      {
        heading: '3. Logical Errors (Wrong Output, No Crash)',
        body: 'Logical errors are the trickiest because the computer does not show any error message. Your program runs to completion, but gives the wrong answer—for example, using + instead of -, or writing = instead of ===.',
        codeExample: `// Logical error example: computes sum instead of average\nconst a = 80, b = 90;\nconst average = a + b / 2; // Wrong! Divides b by 2 first (125)\nconst fixedAverage = (a + b) / 2; // Correct (85)`,
        codeLanguage: 'JavaScript'
      }
    ],
    keyTakeaways: [
      'Syntax errors stop the program before it runs.',
      'Runtime errors crash the program midway through execution.',
      'Logical errors produce wrong results with no error message—test your outputs!'
    ],
    quiz: [
      {
        id: 'q-err-1',
        question: 'Your Python program runs completely without crashing, but prints 25 instead of 15. What type of error is this?',
        options: ['Syntax Error', 'Runtime Error', 'Logical Error', 'Compilation Error'],
        correctIndex: 2,
        explanation:
          'When code executes cleanly without crashing yet produces incorrect output, it is a Logical Error.'
      },
      {
        id: 'q-err-2',
        question: 'Forgetting a closing curly brace } in Java causes which category of error?',
        options: ['Syntax Error', 'Logical Error', 'Runtime Error', 'Division Error'],
        correctIndex: 0,
        explanation:
          'Missing braces violate the language grammar, so the compiler reports a Syntax Error before the program can run.'
      },
      {
        id: 'q-err-3',
        question: 'Which error occurs only while the program is actively executing?',
        options: ['Missing semicolon', 'IndexOutOfBounds / IndexError', 'Unclosed string quote', 'Misspelled keyword'],
        correctIndex: 1,
        explanation:
          'Accessing an out-of-bounds index depends on runtime array sizes and loop values, making it a Runtime Error.'
      }
    ]
  },
  {
    id: 'lesson-debugging-fundamentals',
    title: 'How to Read Stack Traces & Debug Systematically',
    category: 'Debugging Fundamentals',
    difficulty: 'Beginner',
    readingTimeMinutes: 5,
    shortDescription:
      'Stop guessing and learn a repeatable 4-step debugging workflow used by experienced engineers.',
    sections: [
      {
        heading: '1. Read the Error Message from Top to Bottom (or Bottom to Top)',
        body: 'In JavaScript and Java, the error type and message appear at the top of the stack trace, followed by the call stack. In Python, the most important summary line is at the very bottom! Always note the exact file name and line number.'
      },
      {
        heading: '2. Check the Line Before',
        body: 'Parsers often notice a missing semicolon, comma, or parenthesis one line AFTER you forgot it. Whenever line N looks completely normal, inspect line N - 1.'
      },
      {
        heading: '3. Inspect Variable Values with Print Debugging',
        body: 'Never assume a variable holds what you think it holds. Print the variable and its type right before the failing line to verify your mental model.',
        codeExample: `def calculate_average(scores):\n    print("DEBUG scores:", scores, type(scores))\n    if not scores:\n        return 0\n    return sum(scores) / len(scores)`,
        codeLanguage: 'Python'
      },
      {
        heading: '4. Change One Thing at a Time',
        body: 'Avoid changing five lines at once. Form a small hypothesis, change one thing, re-run, and observe whether the error changed.'
      }
    ],
    keyTakeaways: [
      'Always read the line number and exact symbol name in the error trace.',
      'Check the line above when dealing with syntax errors.',
      'Print variable values right before a crash to replace guesses with facts.'
    ],
    quiz: [
      {
        id: 'q-dbg-1',
        question: 'In a Python traceback, where is the actual error name (like NameError or KeyError) usually located?',
        options: ['At the very top line', 'At the very bottom line', 'Hidden in comments', 'Only in browser DevTools'],
        correctIndex: 1,
        explanation:
          'Python prints the call chain from oldest call to newest call, placing the error type and message on the final line.'
      },
      {
        id: 'q-dbg-2',
        question: 'If the compiler reports a syntax error on line 14, but line 14 looks valid, where should you look next?',
        options: ['Line 13 (the line above)', 'The bottom of the file only', 'Restart the computer', 'Delete line 14'],
        correctIndex: 0,
        explanation:
          'Unclosed brackets, missing commas, or missing semicolons on line 13 often cause the parser to fail on line 14.'
      }
    ]
  },
  {
    id: 'lesson-java-fundamentals',
    title: 'Java Types, Null Safety & String Comparison',
    category: 'Java Fundamentals',
    difficulty: 'Beginner',
    readingTimeMinutes: 5,
    shortDescription:
      'Master Java’s strict type system, avoid NullPointerException, and compare Strings properly.',
    sections: [
      {
        heading: '1. Primitives vs Reference Types',
        body: 'Java has primitive types (int, double, boolean, char) that always hold a value, and reference types (String, arrays, objects) that can hold null. Calling a method on a null reference triggers NullPointerException.'
      },
      {
        heading: '2. Comparing Strings with .equals()',
        body: 'Because String is a reference type, == checks whether two variables point to the same object in memory—not whether their text matches. Always use .equals() for String content.',
        codeExample: `String role = getRole();\n// Safe even if role is null!\nif ("student".equals(role)) {\n    System.out.println("Welcome, student!");\n}`,
        codeLanguage: 'Java'
      },
      {
        heading: '3. Array Bounds',
        body: 'Every Java array has a fixed .length. Valid indices go from 0 to array.length - 1. Always use < array.length in standard for-loops.'
      }
    ],
    keyTakeaways: [
      'Use .equals() instead of == when comparing Java Strings.',
      'Check for null before calling methods on object references.',
      'Loop conditions should use i < arr.length, never i <= arr.length.'
    ],
    quiz: [
      {
        id: 'q-java-1',
        question: 'Which expression safely checks if a String variable `input` equals "quit" even when `input` might be null?',
        options: [
          'input == "quit"',
          'input.equals("quit")',
          '"quit".equals(input)',
          'input = "quit"'
        ],
        correctIndex: 2,
        explanation:
          'Calling .equals() on the string literal "quit" safely returns false if input is null instead of throwing NullPointerException.'
      },
      {
        id: 'q-java-2',
        question: 'For `int[] nums = {4, 8, 15};`, what happens when you access `nums[3]`?',
        options: ['Returns 15', 'Returns 0', 'Throws ArrayIndexOutOfBoundsException', 'Throws SyntaxError'],
        correctIndex: 2,
        explanation:
          'An array of length 3 only has indices 0, 1, and 2. Accessing index 3 throws ArrayIndexOutOfBoundsException.'
      }
    ]
  },
  {
    id: 'lesson-python-fundamentals',
    title: 'Python Indentation, Collections & Type Conversions',
    category: 'Python Fundamentals',
    difficulty: 'Beginner',
    readingTimeMinutes: 4,
    shortDescription:
      'Avoid the most common beginner Python traps with clean indentation, f-strings, and safe dictionary lookups.',
    sections: [
      {
        heading: '1. Indentation Defines Code Blocks',
        body: 'Python uses 4 spaces of indentation to group statements under if, for, while, and def. Mixing tabs and spaces causes IndentationError.'
      },
      {
        heading: '2. Converting input() and Printing with f-strings',
        body: 'In Python, input() always returns a string (str). Convert it with int() or float() before doing math, and use f-strings when combining text and numbers.',
        codeExample: `age = int(input("Enter age: "))\nprint(f"Next year you will be {age + 1}.")`,
        codeLanguage: 'Python'
      },
      {
        heading: '3. Safe Dictionary Access with .get()',
        body: 'Accessing user["bio"] crashes with KeyError if "bio" is missing. Using user.get("bio", "No bio") returns a safe fallback instead.'
      }
    ],
    keyTakeaways: [
      'Indent consistently with 4 spaces.',
      'Use f-strings instead of + when mixing strings and numbers.',
      'Prefer dict.get(key, default) when a dictionary key might not exist.'
    ],
    quiz: [
      {
        id: 'q-py-1',
        question: 'What does `age = input("Age: ")` store if the user types `21`?',
        options: ['The integer 21', 'The string "21"', 'A boolean True', 'A float 21.0'],
        correctIndex: 1,
        explanation:
          'Python’s input() function always returns a string (str), so you must convert it with int(age) before performing math.'
      }
    ]
  },
  {
    id: 'lesson-js-fundamentals',
    title: 'JavaScript Scope, Strict Equality & Async/Await',
    category: 'JavaScript Fundamentals',
    difficulty: 'Beginner',
    readingTimeMinutes: 5,
    shortDescription:
      'Write predictable JavaScript by understanding let/const scope, optional chaining, ===, and Promises.',
    sections: [
      {
        heading: '1. Block Scope with const and let',
        body: 'Variables declared with const or let only exist inside their enclosing { } block. Always prefer const unless you plan to reassign the variable, in which case use let.'
      },
      {
        heading: '2. Strict Equality (===) and Optional Chaining (?.)',
        body: 'Always use === instead of == so JavaScript does not silently convert types. When reading nested properties that might be missing, use ?. to avoid crashing.',
        codeExample: `const user = await fetchUser();\nconst city = user?.address?.city ?? "Unknown";\nif (city === "Seattle") {\n  console.log("Local student");\n}`,
        codeLanguage: 'JavaScript'
      },
      {
        heading: '3. Remembering await on Async Calls',
        body: 'Calling an async function without await gives you a Promise object instead of the resolved data.'
      }
    ],
    keyTakeaways: [
      'Use const by default and let only when reassigning.',
      'Use === for comparisons and ?. when accessing uncertain nested objects.',
      'Always await Promises inside async functions.'
    ],
    quiz: [
      {
        id: 'q-js-1',
        question: 'What does `user?.profile?.email ?? "none"` return if `user.profile` is undefined?',
        options: [
          'Throws TypeError',
          'Returns "none"',
          'Returns null',
          'Returns "[object Object]"'
        ],
        correctIndex: 1,
        explanation:
          'Optional chaining (?.) safely evaluates to undefined when profile is missing, and nullish coalescing (??) falls back to "none".'
      }
    ]
  }
];
