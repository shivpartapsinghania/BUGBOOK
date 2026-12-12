import { findMissingSemicolonLine } from '../helpers';
import { LanguageModuleDefinition } from '../types';

export const JAVA_LANGUAGE_MODULE: LanguageModuleDefinition = {
  id: 'java',
  name: 'Java',
  displayName: 'Java',
  supportStatus: 'supported',
  shortBadge: 'Jv',
  accentColor: '#F59E0B',
  fileExtensions: ['.java'],
  supportedCategories: [
    'Syntax Errors',
    'Compilation Errors',
    'Runtime Errors',
    'Type Errors',
    'Logical Errors',
  ],
  aliases: {
    'java-null-pointer': ['nullpointer', 'null pointer'],
    'java-array-index-out-of-bounds': ['arrayindexoutofbounds', 'array index out of bounds'],
    'java-string-index-out-of-bounds': ['stringindexoutofbounds', 'string index out of bounds'],
    'java-class-not-found': ['classnotfound', 'noclassdeffound'],
    'java-number-format': ['numberformat'],
    'java-arithmetic-exception': ['arithmeticexception', '/ by zero'],
  },
  exampleErrorMessages: [
    {
      id: 'java-symbol-example',
      label: 'Java Example',
      code: `public class Main {\n  public static void main(String[] args) {\n    int score = 95;\n    System.out.println(scroe);\n  }\n}`,
      errorMessage: `Main.java:4: error: cannot find symbol\n    System.out.println(scroe);\n                       ^\n  symbol:   variable scroe\n  location: class Main`,
      lineNumber: '4',
    },
    {
      id: 'java-null-pointer-example',
      label: 'Java NullPointerException',
      code: `public class Main {\n  public static void main(String[] args) {\n    String name = null;\n    System.out.println(name.length());\n  }\n}`,
      errorMessage: `Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.length()" because "name" is null\n    at Main.main(Main.java:4)`,
      lineNumber: '4',
    },
  ],
  explanationTemplate: {
    summaryPrefix: 'Java compiler / JVM exception identified:',
    fixChecklistLead: 'Follow these Java debugging steps:',
  },
  validationCapabilities: {
    patternDetection: true,
    staticCodeHeuristics: true,
    stackTraceLocationParsing: true,
    autoLanguageSuggestion: true,
    compilerVerified: false,
  },
  linePatterns: [
    /\.java:(\d+)/i,
    /line\s+(\d+)/i,
  ],
  symbolPatterns: [
    /symbol:\s*(?:variable|method|class)\s+([^\s\n]+)/i,
    /variable\s+([A-Za-z_$][\w$]*)\s+is already defined/i,
    /Cannot invoke "([^"]+)"/i,
  ],
  autoDetectSignals: [
    { pattern: /\.java:\d+/i, weight: 55, reason: 'Java stack trace or javac file path (.java:line)' },
    { pattern: /java\.lang\.[A-Za-z]+Exception/i, weight: 65, reason: 'Standard java.lang exception class' },
    { pattern: /cannot find symbol[\s\S]*symbol:/i, weight: 60, reason: 'javac cannot find symbol compiler format' },
    { pattern: /\bpublic\s+static\s+void\s+main\s*\(\s*String\s*\[\]/, weight: 55, reason: 'Java main() method signature' },
    { pattern: /System\.out\.println\s*\(/, weight: 45, reason: 'Java System.out.println call' },
  ],
  disambiguateScore: ({ entryId, normalizedMsg }) => {
    if (
      entryId === 'java-method-not-found' &&
      /cannot find symbol[\s\S]*symbol:\s*method/i.test(normalizedMsg)
    ) {
      return 95;
    }
    if (
      entryId === 'java-cannot-find-symbol' &&
      /symbol:\s*method/i.test(normalizedMsg)
    ) {
      return -70;
    }
    return 0;
  },
  runStaticChecks: ({ code, normalizedMsg, lowerMsg }) => {
    if (!code) return null;

    if (!normalizedMsg || lowerMsg.includes(';') || lowerMsg.includes('semicolon')) {
      const missingSemi = findMissingSemicolonLine(code, {
        skipLinePrefixes: ['public ', 'private ', 'protected '],
        statementTriggers: /=|\breturn\b|\bprintln\b|\bprint\b/,
      });

      if (missingSemi) {
        return {
          errorId: 'java-missing-semicolon',
          scoreBoost: 55,
          lineNumber: missingSemi.line,
          hint: `Statement near line ${missingSemi.line}: "${missingSemi.text}" appears to be missing a semicolon (;).`,
          severity: 'Error',
        };
      }
    }

    return null;
  },
  topicRules: [
    {
      topic: 'Null handling',
      priority: 30,
      strongKeywords: ['nullpointerexception', 'because .* is null', 'null reference'],
      codeOrBodyKeywords: ['== null', '!= null', 'null'],
    },
    {
      topic: 'Arrays',
      priority: 28,
      strongKeywords: ['arrayindexoutofboundsexception', 'array index', 'arr.length'],
      codeOrBodyKeywords: ['int[]', 'string[]', 'double[]', '[]', 'array'],
    },
    {
      topic: 'Strings',
      priority: 27,
      strongKeywords: [
        'stringindexoutofboundsexception',
        '.equals(',
        '.equalsignorecase(',
        '.charat(',
        '.substring(',
        'string comparison',
      ],
      codeOrBodyKeywords: ['string ', '.length()'],
    },
    {
      topic: 'Methods',
      priority: 26,
      strongKeywords: [
        'method not found',
        'symbol:   method',
        'symbol: method',
        'cannot be applied to given types',
        'no suitable method found',
      ],
      codeOrBodyKeywords: ['return ', 'void ', 'parameters', 'arguments'],
    },
    {
      topic: 'Classes and objects',
      priority: 25,
      strongKeywords: [
        'classnotfoundexception',
        'noclassdeffounderror',
        'non-static',
        'referenced from a static context',
        'could not find or load main class',
      ],
      codeOrBodyKeywords: ['constructor', 'new ', 'public class', 'instance'],
    },
    {
      topic: 'Variables and data types',
      priority: 22,
      strongKeywords: [
        'cannot find symbol',
        'incompatible types',
        'duplicate variable',
        'is already defined',
        'numberformatexception',
        'arithmeticexception',
      ],
      codeOrBodyKeywords: ['int ', 'double ', 'boolean ', 'parseint', 'variable'],
      fallbackCategories: ['Type Errors'],
    },
    {
      topic: 'Loops',
      priority: 20,
      strongKeywords: ['infinite loop', 'off-by-one', 'loop condition'],
      codeOrBodyKeywords: ['for (', 'while (', 'for(', 'while(', 'iteration'],
    },
    {
      topic: 'Syntax errors',
      priority: 18,
      strongKeywords: [
        'missing semicolon',
        "';' expected",
        'reached end of file while parsing',
        'unexpected end of file',
      ],
      codeOrBodyKeywords: ['semicolon', 'curly brace', 'syntax'],
      fallbackCategories: ['Syntax Errors'],
    },
  ],
  errorLibraryItems: [
    {
      id: 'java-cannot-find-symbol',
      name: 'cannot find symbol',
      language: 'Java',
      category: 'Compilation Errors',
      difficulty: 'Beginner',
      specificity: 10,
      topic: 'Variables and data types',
      errorType: 'Symbol Resolution Error',
      severity: 'Error',
      relatedConcept: 'Java variable scope & imports',
      shortExplanation:
        'The Java compiler cannot recognize a variable, method, or class name you used.',
      definition:
        'A compile-time error thrown by javac when an identifier (variable, method, class, or package) is referenced without being declared or imported in the current scope.',
      simpleExplanation:
        'Java checks every name you write before your program runs. If you use a variable before declaring it, misspell a name, or forget an import statement, Java stops and says it cannot find that symbol.',
      commonCauses: [
        'Typo in a variable, method, or class name (Java is case-sensitive: count vs Count).',
        'Using a variable before declaring its data type, or outside the { } block where it was created.',
        'Forgetting to import a class such as java.util.Scanner or java.util.ArrayList.'
      ],
      incorrectCode: `public class Main {
  public static void main(String[] args) {
    Scanner input = new Scanner(System.in); // Missing import!
    int score = 95;
    System.out.println(scroe); // Typo in variable name
  }
}`,
      correctedCode: `import java.util.Scanner;

public class Main {
  public static void main(String[] args) {
    Scanner input = new Scanner(System.in);
    int score = 95;
    System.out.println(score);
  }
}`,
      stepByStepSolution: [
        'Read the line right below "cannot find symbol" in the compiler output—it tells you the exact symbol name.',
        'Check spelling and capitalization letter by letter.',
        'Verify that the variable was declared earlier in the same { } block.',
        'If it is a built-in Java class like Scanner or ArrayList, add the import statement at the top.'
      ],
      preventionTips: [
        'Use meaningful, consistent camelCase names for variables and methods.',
        'Watch where your curly braces { } open and close so variables stay in scope.'
      ],
      learningTip:
        'Java is strictly case-sensitive. A single capital letter difference like userName vs username creates a completely different identifier.',
      relatedErrorIds: ['java-method-not-found', 'java-missing-semicolon', 'java-class-not-found'],
      matchPatterns: ['cannot find symbol', 'cannot resolve symbol', 'symbol:   variable', 'symbol:   class']
    },
    {
      id: 'java-method-not-found',
      name: 'Method not found',
      language: 'Java',
      category: 'Compilation Errors',
      difficulty: 'Beginner',
      specificity: 25,
      topic: 'Methods',
      errorType: 'Method Signature Mismatch',
      severity: 'Error',
      relatedConcept: 'Method signatures & overloading',
      shortExplanation:
        'You called a method name or passed arguments that do not match any method on that class or object.',
      definition:
        'A compile-time error occurring when javac cannot find a matching method signature (name and parameter list) on the target class or object.',
      simpleExplanation:
        'Either the method name is misspelled, the method belongs to a different class, or you passed the wrong number or types of arguments inside the parentheses.',
      commonCauses: [
        'Misspelling a method name (e.g., text.lenght() instead of text.length(), or System.out.printline()).',
        'Passing wrong argument types or wrong number of arguments to a method.',
        'Forgetting parentheses or calling an ArrayList method like .add() on a regular array.'
      ],
      incorrectCode: `String greeting = "Hello BugBook";
System.out.println(greeting.lenght()); // Typo in method name`,
      correctedCode: `String greeting = "Hello BugBook";
System.out.println(greeting.length());`,
      stepByStepSolution: [
        'Look at the "symbol: method ..." line in the Java error output.',
        'Check the exact spelling and capitalization of the method name.',
        'Verify the number and data types of all arguments passed inside ( ).',
        'Confirm the object type actually supports that method.'
      ],
      preventionTips: [
        'Remember String uses .length(), arrays use .length (no parentheses), and ArrayList uses .size().',
        'Double-check method parameter order before calling custom methods.'
      ],
      learningTip:
        'In Java, a method is identified by both its name AND its parameter types—so calculate(5) and calculate("5") look for different methods.',
      relatedErrorIds: ['java-cannot-find-symbol', 'java-incompatible-types', 'java-non-static-from-static'],
      matchPatterns: [
        'symbol:   method',
        'symbol: method',
        'cannot be applied to given types',
        'no suitable method found',
        'method not found',
        'is undefined for the type'
      ]
    },
    {
      id: 'java-null-pointer',
      name: 'NullPointerException',
      language: 'Java',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      specificity: 15,
      topic: 'Null handling',
      errorType: 'Null Dereference Exception',
      severity: 'Error',
      relatedConcept: 'Reference initialization & null safety',
      shortExplanation:
        'You tried to use an object variable that currently points to nothing (null).',
      definition:
        'A runtime exception raised when an application attempts to invoke a method or access a field on an object reference whose value is null.',
      simpleExplanation:
        'Declaring an object variable only creates an empty label—not the object itself. Calling .length() or .toUpperCase() on a null variable crashes because there is no object to operate on.',
      commonCauses: [
        'Declaring an object or array element without initializing it with new or a value.',
        'A method returning null when nothing was found, and the caller not checking for null.',
        'Forgetting to initialize object fields inside a class constructor.'
      ],
      incorrectCode: `String studentName = null;
System.out.println(studentName.length()); // Crashes here`,
      correctedCode: `String studentName = null;
if (studentName != null) {
  System.out.println(studentName.length());
} else {
  System.out.println("Name is not set yet.");
}`,
      stepByStepSolution: [
        'Look at the line number in the stack trace and list every variable before a dot (.) on that line.',
        'Find which of those variables is null at runtime.',
        'Initialize the variable with a valid object before using it, or add an if (var != null) check.',
        'When comparing strings, write "admin".equals(role) instead of role.equals("admin").'
      ],
      preventionTips: [
        'Initialize variables as soon as you declare them whenever possible.',
        'Return empty strings ("") or empty lists instead of null from helper methods.'
      ],
      learningTip:
        'In Java, primitive types like int or boolean always hold a value, while reference types like String, Arrays, and custom classes can be null.',
      relatedErrorIds: ['js-cannot-read-null', 'java-cannot-find-symbol', 'java-string-equals-bug'],
      matchPatterns: ['nullpointerexception', 'cannot invoke', 'because .* is null']
    },
    {
      id: 'java-array-index-out-of-bounds',
      name: 'ArrayIndexOutOfBoundsException',
      language: 'Java',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      specificity: 20,
      topic: 'Arrays',
      errorType: 'Array Bounds Exception',
      severity: 'Error',
      relatedConcept: 'Zero-based array indexing',
      shortExplanation:
        'Your program tried to read or write an array position that does not exist.',
      definition:
        'A runtime exception thrown when code accesses an array using a negative index or an index greater than or equal to array.length.',
      simpleExplanation:
        'In Java, an array with 5 items has valid positions 0, 1, 2, 3, and 4—never 5 or -1. Trying to grab item #5 in a 5-item array crashes the program with this error.',
      commonCauses: [
        'Using <= instead of < in a for-loop condition (e.g., i <= arr.length).',
        'Assuming arrays start at index 1 instead of index 0.',
        'Accessing an empty array (length 0) at index 0.'
      ],
      incorrectCode: `int[] numbers = {10, 20, 30};
for (int i = 0; i <= numbers.length; i++) {
  System.out.println(numbers[i]); // Fails when i == 3!
}`,
      correctedCode: `int[] numbers = {10, 20, 30};
for (int i = 0; i < numbers.length; i++) {
  System.out.println(numbers[i]);
}`,
      stepByStepSolution: [
        'Check the stack trace to find the line number and the invalid index value.',
        'Inspect every loop boundary—make sure it stops at i < arr.length.',
        'Remember that the last element is always at arr[arr.length - 1].',
        'Guard dynamic lookups with if (index >= 0 && index < arr.length).'
      ],
      preventionTips: [
        'Prefer enhanced for-each loops (for (int num : numbers)) when you do not need the index.',
        'Always double-check off-by-one conditions (< vs <=).'
      ],
      learningTip:
        'Think of array indices as an offset from the start: the first item is 0 steps away, so N items end at N - 1.',
      relatedErrorIds: ['java-string-index-out-of-bounds', 'python-index-error', 'js-range-error'],
      matchPatterns: [
        'arrayindexoutofboundsexception',
        'index \\d+ out of bounds for length'
      ]
    },
    {
      id: 'java-string-index-out-of-bounds',
      name: 'StringIndexOutOfBoundsException',
      language: 'Java',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      specificity: 25,
      topic: 'Strings',
      errorType: 'String Bounds Exception',
      severity: 'Warning',
      relatedConcept: 'String length vs character indexing',
      shortExplanation:
        'Your code tried to read a character position or substring outside the String’s length.',
      definition:
        'A runtime exception thrown by String methods (such as charAt() or substring()) when an index is negative or greater than the string length.',
      simpleExplanation:
        'Strings work like character arrays starting at position 0. Calling word.charAt(5) on "Java" (which only has indices 0, 1, 2, 3) or substring(0, 10) crashes with this error.',
      commonCauses: [
        'Calling charAt(word.length()) instead of charAt(word.length() - 1).',
        'Calling charAt(0) on an empty string "".',
        'Passing an end index larger than word.length() to substring(start, end).'
      ],
      incorrectCode: `String word = "Code";
char last = word.charAt(word.length()); // Index 4 does not exist!`,
      correctedCode: `String word = "Code";
if (!word.isEmpty()) {
  char last = word.charAt(word.length() - 1);
  System.out.println(last);
}`,
      stepByStepSolution: [
        'Print word.length() right before calling charAt() or substring().',
        'Ensure any character index satisfies 0 <= index < word.length().',
        'Check if (!word.isEmpty()) before reading charAt(0) or the last character.'
      ],
      preventionTips: [
        'Always check word.length() before slicing with substring() or charAt().',
        'Remember substring(start, end) excludes the end index, while charAt(i) requires i < length().'
      ],
      learningTip:
        'An empty string "" has length 0, meaning even index 0 is out of bounds for charAt(0).',
      relatedErrorIds: ['java-array-index-out-of-bounds', 'java-null-pointer', 'python-index-error'],
      matchPatterns: [
        'stringindexoutofboundsexception',
        'string index out of range',
        'begin .* end .* length'
      ]
    },
    {
      id: 'java-number-format',
      name: 'NumberFormatException',
      language: 'Java',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      specificity: 20,
      topic: 'Variables and data types',
      errorType: 'Input Parsing Exception',
      severity: 'Warning',
      relatedConcept: 'Numeric string parsing & exception handling',
      shortExplanation:
        'Java failed to convert a text string into a number because it contained non-numeric characters.',
      definition:
        'An unchecked runtime exception thrown by parsing methods such as Integer.parseInt() or Double.parseDouble() when the input string is not a valid number.',
      simpleExplanation:
        'If you ask Java to turn "abc" or "12 " (with spaces) into an integer, it does not know how to convert letters or blank spaces into digits.',
      commonCauses: [
        'User typed letters, symbols, or nothing ("") when asked for numeric input.',
        'Extra leading or trailing spaces in the string (e.g., " 42 ").',
        'Passing a decimal string like "3.14" into Integer.parseInt().'
      ],
      incorrectCode: `String userInput = "25a";
int age = Integer.parseInt(userInput); // Throws NumberFormatException`,
      correctedCode: `String userInput = " 25 ".trim();
try {
  int age = Integer.parseInt(userInput);
  System.out.println("Age: " + age);
} catch (NumberFormatException e) {
  System.out.println("Please enter a valid whole number.");
}`,
      stepByStepSolution: [
        'Print the exact string being passed to parseInt() or parseDouble().',
        'Call .trim() on the string to remove accidental spaces around the number.',
        'Wrap user-input parsing inside a try-catch block to handle invalid inputs gracefully.'
      ],
      preventionTips: [
        'Always validate and trim user input before parsing.',
        'Use Double.parseDouble() if decimals are allowed.'
      ],
      learningTip:
        'Never trust raw text input from users or files—wrap conversions in try-catch so one bad keystroke does not crash your program.',
      relatedErrorIds: ['java-incompatible-types', 'python-value-error'],
      matchPatterns: ['numberformatexception', 'for input string']
    },
    {
      id: 'java-arithmetic-exception',
      name: 'ArithmeticException',
      language: 'Java',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      specificity: 20,
      topic: 'Variables and data types',
      errorType: 'Arithmetic Division Exception',
      severity: 'Warning',
      relatedConcept: 'Zero-divisor guards & floating-point division',
      shortExplanation:
        'An illegal math operation occurred at runtime, most commonly dividing an integer by zero.',
      definition:
        'An unchecked runtime exception thrown by the JVM when an exceptional arithmetic condition occurs, such as integer division or modulo by zero.',
      simpleExplanation:
        'Dividing a whole number (int or long) by 0 is impossible in integer math, so Java stops the program with ArithmeticException: / by zero.',
      commonCauses: [
        'Dividing total / count when count is 0 (for example, computing an average of zero items).',
        'Using % (modulo) with a divisor equal to 0.',
        'Integer division truncating a small decimal down to 0 before another division.'
      ],
      incorrectCode: `int totalScore = 100;
int count = 0;
int average = totalScore / count; // Crashes with / by zero!`,
      correctedCode: `int totalScore = 100;
int count = 0;
if (count > 0) {
  double average = (double) totalScore / count;
  System.out.println(average);
} else {
  System.out.println("No items to average.");
}`,
      stepByStepSolution: [
        'Check the line reported in the stack trace for any / or % operator.',
        'Trace why the variable on the right-hand side of / or % became 0.',
        'Add an if (divisor != 0) guard before dividing.'
      ],
      preventionTips: [
        'Always check count > 0 before calculating averages.',
        'Cast one operand to (double) when you want decimal results instead of truncated integer division.'
      ],
      learningTip:
        'In Java, 5 / 2 evaluates to 2 (integer division), whereas 5 / 0 crashes immediately with ArithmeticException.',
      relatedErrorIds: ['python-zero-division', 'java-number-format'],
      matchPatterns: ['arithmeticexception', '/ by zero', 'divide by zero']
    },
    {
      id: 'java-class-not-found',
      name: 'ClassNotFoundException',
      language: 'Java',
      category: 'Runtime Errors',
      difficulty: 'Intermediate',
      specificity: 20,
      topic: 'Classes and objects',
      errorType: 'Classpath / Class Loading Error',
      severity: 'Error',
      relatedConcept: 'Java packages & runtime classpath',
      shortExplanation:
        'The Java Virtual Machine could not find a class needed at runtime.',
      definition:
        'A checked runtime exception thrown when the JVM tries to load a class by its string name and cannot locate its compiled .class file on the classpath.',
      simpleExplanation:
        'Your code compiled—or tried to load a class dynamically—but when running, Java could not find the compiled class file in the folder or library path.',
      commonCauses: [
        'Running java with the wrong class name or package path (e.g., omitting com.example.Main).',
        'External JAR library (like a database driver) is missing from the runtime classpath.',
        'Mismatch between the filename and the public class name inside the .java file.'
      ],
      incorrectCode: `// Running: java Main.class instead of java Main
// Or loading a missing driver:
Class.forName("com.missing.Driver");`,
      correctedCode: `// Ensure filename matches public class: Main.java
// Compile: javac Main.java
// Run without .class extension: java Main
public class Main {
  public static void main(String[] args) {
    System.out.println("Class loaded successfully!");
  }
}`,
      stepByStepSolution: [
        'Verify that the public class name matches the .java filename exactly (case-sensitive).',
        'When running from terminal, pass the class name without ".class" (use java Main).',
        'If loading an external library, include its JAR file using the -cp flag.'
      ],
      preventionTips: [
        'Keep one public class per file with the exact same name.',
        'Use a consistent package folder structure.'
      ],
      learningTip:
        'You compile a file (javac Main.java), but you run a class (java Main)—never include .class when running.',
      relatedErrorIds: ['java-cannot-find-symbol', 'java-null-pointer'],
      matchPatterns: ['classnotfoundexception', 'could not find or load main class', 'noclassdeffounderror']
    },
    {
      id: 'java-incompatible-types',
      name: 'Incompatible types',
      language: 'Java',
      category: 'Type Errors',
      difficulty: 'Beginner',
      specificity: 15,
      topic: 'Variables and data types',
      errorType: 'Static Type Conversion Error',
      severity: 'Error',
      relatedConcept: 'Static typing & explicit conversions',
      shortExplanation:
        'You tried to assign or return a value whose data type does not match the variable or method type.',
      definition:
        'A static type-checking error produced when an expression evaluates to a type that cannot be implicitly converted to the expected target type.',
      simpleExplanation:
        'Java is strongly typed—an int box only holds whole numbers, and a String box only holds text. Putting "42" (text) into an int variable causes a type mismatch.',
      commonCauses: [
        'Assigning a String like "123" directly to an int variable without Integer.parseInt().',
        'Assigning a double (decimal) to an int without explicit casting.',
        'Returning the wrong type from a method (e.g., returning a String in an int method).'
      ],
      incorrectCode: `int count = "10"; // Text cannot go directly into int
int average = 9.5; // double cannot fit into int without casting`,
      correctedCode: `int count = Integer.parseInt("10");
double average = 9.5;`,
      stepByStepSolution: [
        'Read the compiler message: it shows "incompatible types: X cannot be converted to Y".',
        'Decide whether the variable type should change (e.g., int to double) or the value should be converted.',
        'Use Integer.parseInt() / Double.parseDouble() to convert Strings to numbers, or String.valueOf() for the reverse.'
      ],
      preventionTips: [
        'Check method return types before returning values.',
        'Use double for calculations that involve division or decimals.'
      ],
      learningTip:
        'Quotes always create a String in Java: 5 is an int, "5" is a String, and \'5\' is a char.',
      relatedErrorIds: ['python-type-error', 'java-number-format', 'js-type-error'],
      matchPatterns: ['incompatible types', 'cannot be converted to', 'lossy conversion']
    },
    {
      id: 'java-missing-semicolon',
      name: 'Missing semicolon',
      language: 'Java',
      category: 'Syntax Errors',
      difficulty: 'Beginner',
      specificity: 15,
      topic: 'Syntax errors',
      errorType: 'Statement Terminator Error',
      severity: 'Error',
      relatedConcept: 'Java statement syntax',
      shortExplanation:
        'A Java statement ended without the required semicolon (;).',
      definition:
        'A compile-time syntax error reported by javac when a statement terminator (;) is omitted at the end of a declaration, assignment, or method call.',
      simpleExplanation:
        'Java uses semicolons like periods at the end of English sentences. Without a semicolon, the compiler cannot tell where one instruction ends and the next begins.',
      commonCauses: [
        'Forgetting ; at the end of a variable declaration or print statement.',
        'Unclosed parentheses or quotes on the previous line confusing the compiler.'
      ],
      incorrectCode: `int age = 20
System.out.println(age);`,
      correctedCode: `int age = 20;
System.out.println(age);`,
      stepByStepSolution: [
        'Go to the line number shown in the error message—and check the line immediately above it too.',
        'Add a semicolon ; at the end of the incomplete statement.',
        'Recompile to verify no cascading syntax errors remain.'
      ],
      preventionTips: [
        'Remember: statements end with ;, while class, method, and loop blocks use { }.',
        'Never put a semicolon right after if (condition) or for (...) headers.'
      ],
      learningTip:
        'When javac complains about a missing semicolon on line 12, the missing character is very often at the end of line 11.',
      relatedErrorIds: ['java-reached-eof', 'java-cannot-find-symbol', 'js-syntax-error'],
      matchPatterns: ["';' expected", 'expected ;', 'missing semicolon'],
      codeHintPatterns: ['System\\.out\\.println\\([^)]*\\)\\s*$']
    },
    {
      id: 'java-duplicate-variable',
      name: 'Duplicate variable declaration',
      language: 'Java',
      category: 'Compilation Errors',
      difficulty: 'Beginner',
      specificity: 25,
      topic: 'Variables and data types',
      errorType: 'Variable Redeclaration Error',
      severity: 'Warning',
      relatedConcept: 'Declaration vs reassignment in Java',
      shortExplanation:
        'You declared a variable with the same name twice in the same scope.',
      definition:
        'A compile-time error ("variable X is already defined") triggered when a local variable or parameter name is redeclared within the same or enclosing block scope.',
      simpleExplanation:
        'You only specify a variable’s data type (like int score = 10;) once when creating it. Later, to change its value, just write score = 20; without repeating int.',
      commonCauses: [
        'Writing int x = 5; and then int x = 10; later in the same method.',
        'Declaring a loop variable with the same name as a local variable already defined above the loop.',
        'Declaring a local variable inside a method with the exact same name as a method parameter.'
      ],
      incorrectCode: `int total = 10;
int total = 25; // Cannot redeclare 'total' in the same scope!`,
      correctedCode: `int total = 10;
total = 25; // Reassign without repeating 'int'`,
      stepByStepSolution: [
        'Find the variable name listed in "variable X is already defined".',
        'Locate the first place where that variable was declared.',
        'If you meant to update its value, remove the data type keyword on the second line; otherwise, pick a unique name.'
      ],
      preventionTips: [
        'Use the type keyword (int, String, double) only once when creating a variable.',
        'Choose distinct names for loop counters and helper variables.'
      ],
      learningTip:
        'Declaration (int x = 1;) creates a new box; assignment (x = 2;) puts a new value inside the existing box.',
      relatedErrorIds: ['java-cannot-find-symbol', 'js-syntax-error'],
      matchPatterns: [
        'is already defined in',
        'duplicate local variable',
        'duplicate variable'
      ]
    },
    {
      id: 'java-non-static-from-static',
      name: 'Non-static variable referenced from static context',
      language: 'Java',
      category: 'Compilation Errors',
      difficulty: 'Intermediate',
      specificity: 25,
      topic: 'Classes and objects',
      errorType: 'Static vs Instance Context Error',
      severity: 'Warning',
      relatedConcept: 'Class-level static vs object instance members',
      shortExplanation:
        'Inside main() or another static method, you tried to use a field or method that belongs to an object instance.',
      definition:
        'A compile-time error thrown when static code (like public static void main) directly accesses a non-static member without an object instance.',
      simpleExplanation:
        'main() is static, meaning it runs before any object of your class is created. Non-static variables and methods only exist inside an actual object created with new.',
      commonCauses: [
        'Declaring a class-level variable without static and reading it directly inside main().',
        'Calling a helper method from main() without marking the helper static or creating an object first.'
      ],
      incorrectCode: `public class Counter {
  int count = 5; // Non-static instance field

  public static void main(String[] args) {
    System.out.println(count); // Cannot access directly from static main!
  }
}`,
      correctedCode: `public class Counter {
  int count = 5;

  public static void main(String[] args) {
    Counter app = new Counter(); // Create an instance, or make count static
    System.out.println(app.count);
  }
}`,
      stepByStepSolution: [
        'Identify the non-static variable or method named in the compiler error.',
        'Option A: Create an object of the class (MyClass obj = new MyClass();) and call obj.member.',
        'Option B: If the member is shared across the whole program, add the static keyword to its declaration (or move local variables inside main()).'
      ],
      preventionTips: [
        'Keep variables used only inside main() declared inside main() instead of at class level.',
        'Use static on simple utility helper methods called directly by main().'
      ],
      learningTip:
        'Think of a class as a blueprint and an object (new ClassName()) as the house. Static methods belong to the blueprint, while non-static fields only exist once you build a house.',
      relatedErrorIds: ['java-cannot-find-symbol', 'java-method-not-found'],
      matchPatterns: [
        'non-static variable .* cannot be referenced from a static context',
        'non-static method .* cannot be referenced from a static context',
        'referenced from a static context'
      ]
    },
    {
      id: 'java-reached-eof',
      name: 'Reached end of file while parsing',
      language: 'Java',
      category: 'Syntax Errors',
      difficulty: 'Beginner',
      specificity: 15,
      topic: 'Syntax errors',
      errorType: 'Unclosed Block Delimiter Error',
      severity: 'Error',
      relatedConcept: 'Curly brace block matching',
      shortExplanation:
        'The Java file ended before all opening curly braces { were closed with }.',
      definition:
        'A compilation syntax error indicating that the parser reached the end of the source file while still expecting closing block delimiters.',
      simpleExplanation:
        'Every opening curly brace { needs a matching closing brace }. If you forget one at the end of a method, loop, or class, Java hits the end of the file still looking for it.',
      commonCauses: [
        'Missing a closing } at the end of a method, if statement, or class.',
        'Poor indentation making it hard to see which block is still open.'
      ],
      incorrectCode: `public class Greeting {
  public static void main(String[] args) {
    System.out.println("Hello!");
  // Missing closing brace!
}`,
      correctedCode: `public class Greeting {
  public static void main(String[] args) {
    System.out.println("Hello!");
  }
}`,
      stepByStepSolution: [
        'Count your opening { and closing } braces from top to bottom.',
        'Indent your code consistently so missing braces stand out visually.',
        'Add the missing } where the unclosed block should end.'
      ],
      preventionTips: [
        'Whenever you type {, immediately type its matching } before filling in the body.',
        'Keep indentation clean at every nesting level.'
      ],
      learningTip:
        'Consistent indentation is not just about neatness—it is the fastest way to spot missing curly braces.',
      relatedErrorIds: ['java-missing-semicolon', 'js-syntax-error'],
      matchPatterns: ['reached end of file while parsing', 'unexpected end of file']
    },
    {
      id: 'java-string-equals-bug',
      name: 'String Comparison with == Instead of .equals()',
      language: 'Java',
      category: 'Logical Errors',
      difficulty: 'Beginner',
      specificity: 20,
      topic: 'Strings',
      errorType: 'Reference vs Content Equality Bug',
      severity: 'Warning',
      relatedConcept: 'Object equality vs reference equality',
      shortExplanation:
        'Comparing two Java Strings with == checks memory addresses, not the text inside them.',
      definition:
        'A classic Java logical bug where == compares object references rather than string character sequences, causing identical text values to evaluate as false.',
      simpleExplanation:
        'Your program compiles and runs without crashing, but an if-statement behaves unexpectedly. In Java, == asks "are these the exact same object in memory?", while .equals() asks "do they contain the same letters?".',
      commonCauses: [
        'Using == on Strings read from Scanner or created with new String().',
        'Expecting Java == to behave like Python or JavaScript string comparison.'
      ],
      incorrectCode: `String answer = new String("yes");
if (answer == "yes") {
  System.out.println("Confirmed!"); // Often never runs!
}`,
      correctedCode: `String answer = new String("yes");
if ("yes".equals(answer)) {
  System.out.println("Confirmed!");
}`,
      stepByStepSolution: [
        'Search your conditions for == or != used between String variables.',
        'Replace str1 == str2 with "literal".equals(variable) or str1.equals(str2).',
        'Use .equalsIgnoreCase() if case should not matter.'
      ],
      preventionTips: [
        'Only use == for primitives (int, double, boolean, char).',
        'Put the known non-null string first: "yes".equals(userInput).'
      ],
      learningTip:
        'Logical errors are sneaky because Java gives you zero error messages—always test both true and false branches.',
      relatedErrorIds: ['java-null-pointer', 'js-assignment-vs-comparison'],
      matchPatterns: ['string equals', '== instead of equals', 'string comparison'],
      codeHintPatterns: ['String\\s+\\w+.*==\\s*"', '==\\s*"[^"]*"']
    },
  ],
};
