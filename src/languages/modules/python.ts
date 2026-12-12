import { LanguageModuleDefinition } from '../types';

export const PYTHON_LANGUAGE_MODULE: LanguageModuleDefinition = {
  id: 'python',
  name: 'Python',
  displayName: 'Python',
  supportStatus: 'supported',
  shortBadge: 'Py',
  accentColor: '#38BDF8',
  fileExtensions: ['.py'],
  supportedCategories: [
    'Syntax Errors',
    'Runtime Errors',
    'Type Errors',
    'Logical Errors',
  ],
  aliases: {
    'python-indentation-error': ['indentationerror', 'taberror', 'unexpected indent'],
    'python-module-not-found': ['modulenotfound', 'importerror', 'no module named'],
    'python-zero-division': ['zerodivision'],
    'python-unbound-local': ['unboundlocal'],
    'python-attribute-error': ['attributeerror'],
    'python-key-error': ['keyerror'],
    'python-value-error': ['valueerror'],
    'python-index-error': ['indexerror'],
    'python-name-error': ['nameerror'],
  },
  exampleErrorMessages: [
    {
      id: 'python-name-error-example',
      label: 'Python Example',
      code: `price = 20\ntax = 3\nprint(total)`,
      errorMessage: `Traceback (most recent call last):\n  File "app.py", line 3, in <module>\n    print(total)\nNameError: name 'total' is not defined`,
      lineNumber: '3',
    },
    {
      id: 'python-index-example',
      label: 'Python IndexError',
      code: `fruits = ["apple", "banana", "mango"]\nprint(fruits[3])`,
      errorMessage: `Traceback (most recent call last):\n  File "app.py", line 2, in <module>\n    print(fruits[3])\nIndexError: list index out of range`,
      lineNumber: '2',
    },
  ],
  explanationTemplate: {
    summaryPrefix: 'Python syntax / runtime traceback identified:',
    fixChecklistLead: 'Follow these Python debugging steps:',
  },
  validationCapabilities: {
    patternDetection: true,
    staticCodeHeuristics: true,
    stackTraceLocationParsing: true,
    autoLanguageSuggestion: true,
    compilerVerified: false,
  },
  linePatterns: [
    /\.py",?\s*line\s*(\d+)/i,
    /line\s+(\d+)/i,
  ],
  symbolPatterns: [
    /name\s+['"]([^'"]+)['"]\s+is not defined/i,
    /KeyError:\s*['"]([^'"]+)['"]/i,
    /No module named\s+['"]([^'"]+)['"]/i,
    /object has no attribute\s+['"]([^'"]+)['"]/i,
  ],
  autoDetectSignals: [
    { pattern: /Traceback \(most recent call last\):/i, weight: 65, reason: 'Python Traceback stack header' },
    { pattern: /File "[^"]+\.py", line \d+/i, weight: 60, reason: 'Python .py file & line traceback frame' },
    { pattern: /(IndentationError|TabError|ZeroDivisionError|KeyError|AttributeError|ModuleNotFoundError|UnboundLocalError):/i, weight: 65, reason: 'Python built-in exception type' },
    { pattern: /^\s*def\s+[a-z_]\w*\s*\([^)]*\)\s*:/m, weight: 40, reason: 'Python def function syntax' },
  ],
  disambiguateScore: ({ entryId, lowerMsg }) => {
    if (
      entryId === 'python-syntax-error' &&
      (lowerMsg.includes('indentationerror') ||
        lowerMsg.includes('taberror') ||
        lowerMsg.includes('unexpected indent') ||
        lowerMsg.includes('expected an indented block'))
    ) {
      return -60;
    }
    return 0;
  },
  runStaticChecks: ({ code }) => {
    if (!code) return null;

    if (/\t/.test(code) && /^ {2,}/m.test(code)) {
      return {
        errorId: 'python-indentation-error',
        scoreBoost: 45,
        hint: 'Mixed tabs and spaces detected in your Python code snippet.',
        severity: 'Warning',
      };
    }

    return null;
  },
  topicRules: [
    {
      topic: 'Indentation',
      priority: 30,
      strongKeywords: [
        'indentationerror',
        'taberror',
        'expected an indented block',
        'unexpected indent',
        'unindent does not match',
      ],
      codeOrBodyKeywords: ['indentation', 'tabs and spaces', '4 spaces'],
    },
    {
      topic: 'Dictionaries',
      priority: 28,
      strongKeywords: ['keyerror', 'dict.get', 'dictionary key'],
      codeOrBodyKeywords: ['dict', '.keys()', '.values()', '.get('],
    },
    {
      topic: 'Lists',
      priority: 27,
      strongKeywords: ['indexerror', 'list index out of range', 'pop from empty list'],
      codeOrBodyKeywords: ['list', '.append(', '.pop(', '.sort(', 'len('],
    },
    {
      topic: 'Functions',
      priority: 25,
      strongKeywords: ['mutable default', 'default argument', 'positional argument'],
      codeOrBodyKeywords: ['def ', 'return ', 'parameter'],
    },
    {
      topic: 'Variables',
      priority: 24,
      strongKeywords: ['nameerror', 'unboundlocalerror', 'is not defined', 'local variable'],
      codeOrBodyKeywords: ['global ', 'scope', 'variable'],
    },
    {
      topic: 'Data types',
      priority: 22,
      strongKeywords: [
        'typeerror',
        'valueerror',
        'can only concatenate str',
        'invalid literal for int',
        'unsupported operand type',
      ],
      codeOrBodyKeywords: ['int(', 'float(', 'str(', 'f-string', 'type('],
      fallbackCategories: ['Type Errors'],
    },
    {
      topic: 'Exceptions',
      priority: 20,
      strongKeywords: [
        'zerodivisionerror',
        'attributeerror',
        'importerror',
        'modulenotfounderror',
        'division by zero',
        'no module named',
        'object has no attribute',
      ],
      codeOrBodyKeywords: ['try:', 'except ', 'traceback'],
    },
    {
      topic: 'Loops',
      priority: 18,
      strongKeywords: ['infinite loop', 'loop'],
      codeOrBodyKeywords: ['for ', 'while ', 'range('],
    },
  ],
  errorLibraryItems: [
    {
      id: 'python-syntax-error',
      name: 'SyntaxError',
      language: 'Python',
      category: 'Syntax Errors',
      difficulty: 'Beginner',
      specificity: 10,
      topic: 'Syntax',
      errorType: 'Grammar / Delimiter Syntax Error',
      severity: 'Error',
      relatedConcept: 'Python block colons & balanced brackets',
      shortExplanation:
        'Python could not understand your code structure because of a grammar mistake.',
      definition:
        'Raised by the Python parser before execution when source code violates Python syntax rules (missing colons, unclosed quotes, or invalid keywords).',
      simpleExplanation:
        'Python reads your whole file before running line 1. If you forget a colon : after an if/for/def line, leave a string quote open, or miss a closing parenthesis, Python stops right away.',
      commonCauses: [
        'Forgetting the colon : at the end of if, elif, else, for, while, or def statements.',
        'Unclosed parentheses (), brackets [], or quotes " ".',
        'Using = instead of == inside an if condition.'
      ],
      incorrectCode: `score = 85
if score >= 80
  print("Great job!")`,
      correctedCode: `score = 85
if score >= 80:
  print("Great job!")`,
      stepByStepSolution: [
        'Look at the ^ caret pointer in Python’s error output—it points near the mistake.',
        'Check both that line and the line directly above it for unclosed parentheses or missing colons.',
        'Make sure every string starting with \' or " ends with the same quote mark.'
      ],
      preventionTips: [
        'Always end block headers (if, for, while, def, class) with a colon :.',
        'Count opening and closing brackets on long expressions.'
      ],
      learningTip:
        'When Python points to a valid-looking line with SyntaxError, the actual missing parenthesis or quote is usually on the previous line.',
      relatedErrorIds: ['python-indentation-error', 'js-syntax-error'],
      matchPatterns: ['syntaxerror', 'invalid syntax', 'was never closed', 'eol while scanning', 'unterminated string'],
      codeHintPatterns: ['^\\s*(if|elif|else|for|while|def)\\b[^:\\n]*$']
    },
    {
      id: 'python-name-error',
      name: 'NameError',
      language: 'Python',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      specificity: 15,
      topic: 'Variables',
      errorType: 'Undefined Identifier Exception',
      severity: 'Error',
      relatedConcept: 'Name binding & definition order',
      shortExplanation:
        'Python encountered a variable or function name that has not been defined yet.',
      definition:
        'A runtime exception raised when a local or global identifier is referenced before a value has been assigned to it or without being defined.',
      simpleExplanation:
        'You asked Python to use a name it does not recognize. Usually this happens because of a spelling typo, forgetting quotes around text, or using a variable before assigning it.',
      commonCauses: [
        'Misspelling a variable or function name (e.g., pritn instead of print).',
        'Forgetting quotation marks around text (writing name = Alice instead of name = "Alice").',
        'Calling a function before its def block is defined.'
      ],
      incorrectCode: `total_price = 50
print(total) # Variable 'total' was never defined!`,
      correctedCode: `total = 50
print(total)`,
      stepByStepSolution: [
        'Read the exact name in: NameError: name "xyz" is not defined.',
        'Check if "xyz" was supposed to be text in quotes ("xyz").',
        'Compare the spelling and underscores/capitalization with where you assigned it.',
        'Verify the assignment runs before the line that reads it.'
      ],
      preventionTips: [
        'Define functions at the top of your script before calling them.',
        'Keep variable names simple and consistent.'
      ],
      learningTip:
        'If Python says name \'hello\' is not defined when you meant the word hello, you probably forgot the quotation marks!',
      relatedErrorIds: ['python-unbound-local', 'js-reference-error', 'java-cannot-find-symbol'],
      matchPatterns: ['nameerror', 'name .* is not defined']
    },
    {
      id: 'python-type-error',
      name: 'TypeError',
      language: 'Python',
      category: 'Type Errors',
      difficulty: 'Beginner',
      specificity: 15,
      topic: 'Data types',
      errorType: 'Operand / Call Type Mismatch',
      severity: 'Error',
      relatedConcept: 'Dynamic strong typing & f-strings',
      shortExplanation:
        'An operation or function received a value of the wrong data type.',
      definition:
        'Raised when an operation is applied to an object of an inappropriate type, such as adding a string and an integer or calling a non-callable value.',
      simpleExplanation:
        'Python does not automatically guess how to combine incompatible types—like gluing text and numbers together with +, or trying to loop over a single integer.',
      commonCauses: [
        'Concatenating a string and an int with + (e.g., "Age: " + 18).',
        'Using input() result (which is always a string) in math without int() or float().',
        'Using parentheses () instead of square brackets [] on a list: my_list(0).'
      ],
      incorrectCode: `age = 20
print("You are " + age + " years old")`,
      correctedCode: `age = 20
print(f"You are {age} years old")`,
      stepByStepSolution: [
        'Check the data types of each value on the failing line using type(value).',
        'Convert numbers to strings with str() or use f-strings (f"Age: {age}") when printing.',
        'Convert input() text with int() or float() before doing arithmetic.',
        'Use square brackets [] for indexing lists/dicts, not parentheses ().'
      ],
      preventionTips: [
        'Use Python f-strings (f"...") instead of + when mixing text and variables.',
        'Remember that input() always returns a string (str).'
      ],
      learningTip:
        'Python f-strings like f"Score: {score}" automatically convert numbers cleanly and prevent most string concatenation TypeErrors.',
      relatedErrorIds: ['python-value-error', 'python-attribute-error', 'java-incompatible-types'],
      matchPatterns: ['typeerror', 'can only concatenate str', 'unsupported operand type', 'is not subscriptable']
    },
    {
      id: 'python-index-error',
      name: 'IndexError',
      language: 'Python',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      specificity: 15,
      topic: 'Lists',
      errorType: 'Sequence Bounds Exception',
      severity: 'Error',
      relatedConcept: 'List length & safe iteration',
      shortExplanation:
        'You tried to access a list or tuple position beyond its actual length.',
      definition:
        'A runtime exception raised when a sequence subscript (list, tuple, or string index) is out of the valid range of indices.',
      simpleExplanation:
        'A Python list with 3 items only has indices 0, 1, 2 (or -1 to -3 from the back). Asking for index 3 or popping from an empty list causes IndexError.',
      commonCauses: [
        'Using range(len(items) + 1) instead of range(len(items)).',
        'Accessing items[0] when the list is empty.',
        'Calling .pop() on an empty list.'
      ],
      incorrectCode: `fruits = ["apple", "banana", "mango"]
print(fruits[3]) # Only indices 0, 1, 2 exist!`,
      correctedCode: `fruits = ["apple", "banana", "mango"]
if len(fruits) > 3:
  print(fruits[3])
else:
  print("Last fruit:", fruits[-1])`,
      stepByStepSolution: [
        'Print len(your_list) right before the failing line to see how many items actually exist.',
        'Remember the first item is index 0 and the last item is len(list) - 1 (or list[-1]).',
        'Check if the list is non-empty before indexing [0] or calling .pop().'
      ],
      preventionTips: [
        'Loop directly over items: for fruit in fruits: instead of indexing manually.',
        'Use if fruits: to verify a list has items before accessing elements.'
      ],
      learningTip:
        'Python supports negative indexing: items[-1] safely grabs the last item of any non-empty list without needing len().',
      relatedErrorIds: ['python-key-error', 'java-array-index-out-of-bounds'],
      matchPatterns: ['indexerror', 'list index out of range', 'pop from empty list', 'string index out of range']
    },
    {
      id: 'python-key-error',
      name: 'KeyError',
      language: 'Python',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      specificity: 15,
      topic: 'Dictionaries',
      errorType: 'Dictionary Lookup Exception',
      severity: 'Warning',
      relatedConcept: 'Safe dictionary lookups (.get)',
      shortExplanation:
        'You tried to look up a dictionary key that does not exist.',
      definition:
        'Raised when a mapping (dictionary) key is not found in the set of existing keys during direct lookup (dict[key]).',
      simpleExplanation:
        'Dictionaries store data by key names (like "email" or "score"). Asking for student["grade"] when "grade" was never stored inside student raises a KeyError.',
      commonCauses: [
        'Typo or wrong capitalization in the key string ("Name" vs "name").',
        'Assuming an optional field is always present in JSON or user data.',
        'Accessing a key before adding it to the dictionary.'
      ],
      incorrectCode: `student = {"name": "Maya", "age": 19}
print(student["grade"]) # "grade" key does not exist`,
      correctedCode: `student = {"name": "Maya", "age": 19}
print(student.get("grade", "Not assigned"))`,
      stepByStepSolution: [
        'Check the exact key name shown after KeyError: in the traceback.',
        'Print student.keys() to see which keys actually exist.',
        'Use .get(key, default_value) instead of [key] when the key might be missing.'
      ],
      preventionTips: [
        'Use dict.get("key", fallback) for safe lookups.',
        'Check membership with if "key" in my_dict: before modifying or deleting.'
      ],
      learningTip:
        'Think of dict[key] as "must exist or crash", and dict.get(key) as "give me the value if it exists, or a safe fallback".',
      relatedErrorIds: ['python-index-error', 'python-attribute-error'],
      matchPatterns: ['keyerror']
    },
    {
      id: 'python-value-error',
      name: 'ValueError',
      language: 'Python',
      category: 'Type Errors',
      difficulty: 'Beginner',
      specificity: 15,
      topic: 'Data types',
      errorType: 'Invalid Argument Value Exception',
      severity: 'Warning',
      relatedConcept: 'Input parsing & unpacking validation',
      shortExplanation:
        'A function got the right type of input (like a string), but the value inside did not make sense.',
      definition:
        'Raised when a built-in operation or function receives an argument that has the right type but an inappropriate value.',
      simpleExplanation:
        'int("42") works because "42" looks like a whole number. int("hello") or int("3.5") fails with ValueError because the text type is fine, but its contents cannot become an integer.',
      commonCauses: [
        'Passing non-numeric text or empty strings to int() or float().',
        'Unpacking the wrong number of items (e.g., a, b = [1, 2, 3]).',
        'Passing a negative number to math.sqrt().'
      ],
      incorrectCode: `price = int("19.99") # int() cannot parse decimal strings directly`,
      correctedCode: `price = float("19.99")
print(price)`,
      stepByStepSolution: [
        'Inspect the value being passed into int(), float(), or unpacking.',
        'If converting decimal strings like "19.99", use float() first.',
        'Use try / except ValueError when handling unpredictable user input.'
      ],
      preventionTips: [
        'Use float() for decimal input and try/except around user input conversions.',
        'Verify list lengths before unpacking into multiple variables.'
      ],
      learningTip:
        'TypeError means wrong kind of container (number vs text); ValueError means right container (text), bad contents ("abc").',
      relatedErrorIds: ['python-type-error', 'java-number-format'],
      matchPatterns: ['valueerror', 'invalid literal for int', 'not enough values to unpack', 'too many values to unpack']
    },
    {
      id: 'python-indentation-error',
      name: 'IndentationError',
      language: 'Python',
      category: 'Syntax Errors',
      difficulty: 'Beginner',
      specificity: 20,
      topic: 'Indentation',
      errorType: 'Whitespace Structure Error',
      severity: 'Error',
      relatedConcept: 'Consistent 4-space block indentation',
      shortExplanation:
        'The spaces at the beginning of a line do not line up with Python’s block structure.',
      definition:
        'A subclass of SyntaxError raised when the whitespace indentation of a Python block is inconsistent, missing, or unexpected.',
      simpleExplanation:
        'Unlike Java or JavaScript, Python does not use curly braces { }. It uses indentation (spaces) to group lines inside if, for, while, and def blocks.',
      commonCauses: [
        'Forgetting to indent the line right after if, for, while, or def.',
        'Mixing Tab characters and Spaces in the same file.',
        'Accidentally adding an extra space at the start of a top-level line.'
      ],
      incorrectCode: `def greet():
print("Hello!") # Not indented inside the function!`,
      correctedCode: `def greet():
    print("Hello!")`,
      stepByStepSolution: [
        'Go to the line reported in the error and look at the line above it.',
        'Ensure every line inside a block has the exact same number of spaces (4 spaces is standard).',
        'Replace any Tabs with 4 spaces so spacing is uniform.'
      ],
      preventionTips: [
        'Always use 4 spaces per indentation level—never mix tabs and spaces.',
        'Enable visible whitespace in your code editor.'
      ],
      learningTip:
        'In Python, indentation IS syntax. Line up every instruction in the same block to the exact same column.',
      relatedErrorIds: ['python-syntax-error'],
      matchPatterns: ['indentationerror', 'expected an indented block', 'unexpected indent', 'unindent does not match', 'taberror']
    },
    {
      id: 'python-zero-division',
      name: 'ZeroDivisionError',
      language: 'Python',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      specificity: 20,
      topic: 'Exceptions',
      errorType: 'Division by Zero Exception',
      severity: 'Warning',
      relatedConcept: 'Empty collection & denominator checks',
      shortExplanation:
        'Your calculation tried to divide or take modulo by zero.',
      definition:
        'A runtime arithmetic exception raised when the second argument of a division (/ or //) or modulo (%) operation is zero.',
      simpleExplanation:
        'Division by zero is undefined in mathematics, so Python stops your program when a denominator equals 0 (like computing an average of 0 items).',
      commonCauses: [
        'Computing average = total / count when count is 0.',
        'Using % (modulo) with a divisor that became 0.',
        'User entering 0 for a divisor input.'
      ],
      incorrectCode: `scores = []
average = sum(scores) / len(scores) # len(scores) is 0!`,
      correctedCode: `scores = []
if len(scores) > 0:
  average = sum(scores) / len(scores)
else:
  average = 0`,
      stepByStepSolution: [
        'Locate the /, //, or % operator on the failing line.',
        'Check why the variable on the right-hand side evaluated to 0.',
        'Add an if divisor != 0: guard before performing the division.'
      ],
      preventionTips: [
        'Always check if a list is non-empty before dividing by its length.',
        'Validate numeric denominators when reading user input.'
      ],
      learningTip:
        'Averaging an empty list is one of the most common sources of ZeroDivisionError in beginner projects—always guard len(items) > 0.',
      relatedErrorIds: ['python-index-error', 'java-arithmetic-exception'],
      matchPatterns: ['zerodivisionerror', 'division by zero', 'integer division or modulo by zero']
    },
    {
      id: 'python-attribute-error',
      name: 'AttributeError',
      language: 'Python',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      specificity: 20,
      topic: 'Exceptions',
      errorType: 'Missing Method / NoneType Exception',
      severity: 'Error',
      relatedConcept: 'In-place methods returning None',
      shortExplanation:
        'You tried to access a method or property on an object type that does not support it.',
      definition:
        'A runtime exception raised when an attribute reference or assignment fails because the object does not possess that attribute or method (often because it is None).',
      simpleExplanation:
        'Every Python value has a specific type—lists have .append(), strings have .upper(), and None has neither. Calling .append() on a string or .lower() on None causes AttributeError.',
      commonCauses: [
        'Variable unexpectedly holds None (e.g., after list.sort() which returns None!).',
        'Calling a list method on a tuple or string, or a string method on an int.',
        'Misspelling a method name (e.g., items.apend(5) instead of items.append(5)).'
      ],
      incorrectCode: `nums = [3, 1, 2]
sorted_nums = nums.sort() # sort() modifies in-place and returns None!
sorted_nums.append(4)     # AttributeError: 'NoneType' object has no attribute 'append'`,
      correctedCode: `nums = [3, 1, 2]
sorted_nums = sorted(nums) # sorted() returns a new sorted list
sorted_nums.append(4)
print(sorted_nums)`,
      stepByStepSolution: [
        'Read the full message: it tells you BOTH the object type and the missing attribute.',
        'If it says "\'NoneType\' object has no attribute...", find why your variable became None (e.g., list.sort() or dict.get()).',
        'Check spelling and verify you are using the right method for that data type.'
      ],
      preventionTips: [
        'Remember that list.sort() and list.append() return None; use sorted(list) if you want a new list back.',
        'Check if value is not None: before calling methods on optional values.'
      ],
      learningTip:
        '"\'NoneType\' object has no attribute X" almost always means an earlier function returned None instead of the data you expected.',
      relatedErrorIds: ['python-type-error', 'python-key-error', 'js-cannot-read-null'],
      matchPatterns: ['attributeerror', 'object has no attribute']
    },
    {
      id: 'python-import-error',
      name: 'ImportError',
      language: 'Python',
      category: 'Runtime Errors',
      difficulty: 'Intermediate',
      specificity: 20,
      topic: 'Exceptions',
      errorType: 'Module Symbol Import Error',
      severity: 'Warning',
      relatedConcept: 'Module shadowing & import paths',
      shortExplanation:
        'Python found the module file, but could not import the specific function, class, or name requested.',
      definition:
        'Raised when an import statement has trouble loading a module or when "from module import name" cannot locate the requested name inside that module.',
      simpleExplanation:
        'Python located the module you asked for, but the specific item you tried to pull from it (for example, from math import sqroot) does not exist—or two files are importing each other in a circle.',
      commonCauses: [
        'Misspelling the function or class name after `from module import ...`.',
        'Naming your own file the same name as a library (e.g., saving your script as `random.py` or `math.py`).',
        'Circular imports where file A imports file B and file B imports file A.'
      ],
      incorrectCode: `from math import sqroot # Misspelled! It is sqrt
print(sqroot(16))`,
      correctedCode: `from math import sqrt
print(sqrt(16))`,
      stepByStepSolution: [
        'Check the exact spelling and capitalization of the name after `import`.',
        'Make sure none of your own `.py` files share a name with standard libraries (never name a file `random.py` or `json.py`).',
        'If two of your files import each other, move shared helper functions into a third file.'
      ],
      preventionTips: [
        'Never name your script after a Python built-in module (e.g., test.py, math.py, csv.py).',
        'Keep imports clean and one-directional between modules.'
      ],
      learningTip:
        'If `from math import sqrt` ever fails weirdly, check if you accidentally created a file named `math.py` in the same folder!',
      relatedErrorIds: ['python-module-not-found', 'python-name-error'],
      matchPatterns: ['importerror', 'cannot import name']
    },
    {
      id: 'python-module-not-found',
      name: 'ModuleNotFoundError',
      language: 'Python',
      category: 'Runtime Errors',
      difficulty: 'Beginner',
      specificity: 25,
      topic: 'Exceptions',
      errorType: 'Missing Package / Environment Error',
      severity: 'Warning',
      relatedConcept: 'Virtual environments & pip dependencies',
      shortExplanation:
        'Python could not find the library or package you tried to import.',
      definition:
        'A subclass of ImportError raised when an import statement cannot locate the specified module anywhere in sys.path or the active Python environment.',
      simpleExplanation:
        'You asked Python to `import requests` or `import numpy`, but that package is either misspelled or not installed in the Python environment you are running.',
      commonCauses: [
        'Third-party package not installed yet (`pip install package_name`).',
        'Typo in the module name (e.g., `import panda` instead of `import pandas`).',
        'Package installed in global Python while your editor runs inside a different virtual environment (.venv).'
      ],
      incorrectCode: `import reqeusts # Typo or package not installed`,
      correctedCode: `# First install in terminal if third-party: pip install requests
import requests`,
      stepByStepSolution: [
        'Check the spelling of the module name after `import`.',
        'If it is an external package, run `pip install <module-name>` in your terminal.',
        'Confirm your IDE/editor is using the same Python interpreter or virtual environment where the package was installed.'
      ],
      preventionTips: [
        'Use a virtual environment (`python -m venv .venv`) and a `requirements.txt` file for each project.',
        'Run `python -m pip install <package>` so pip matches the exact python command you run.'
      ],
      learningTip:
        'Installing a package with `pip` into one Python installation does not make it available if your editor is pointing to a different Python interpreter.',
      relatedErrorIds: ['python-import-error', 'python-name-error'],
      matchPatterns: ['modulenotfounderror', 'no module named']
    },
    {
      id: 'python-unbound-local',
      name: 'UnboundLocalError',
      language: 'Python',
      category: 'Runtime Errors',
      difficulty: 'Intermediate',
      specificity: 25,
      topic: 'Variables',
      errorType: 'Local Scope Binding Error',
      severity: 'Warning',
      relatedConcept: 'Function scope & parameter passing',
      shortExplanation:
        'Inside a function, you tried to read a variable before assigning it locally, even though a global variable has the same name.',
      definition:
        'A subclass of NameError raised when a reference is made to a local variable in a function or method, but no value has been bound to that variable yet.',
      simpleExplanation:
        'When you assign to a variable anywhere inside a Python function (like count = count + 1), Python treats count as a local variable for the whole function—so reading count on the right side before it was given a local value fails.',
      commonCauses: [
        'Writing `count += 1` inside a function to update a variable defined outside the function.',
        'Conditionally assigning a local variable inside an `if` block and reading it when the `if` was skipped.'
      ],
      incorrectCode: `count = 0

def increment():
  count = count + 1 # Python thinks 'count' is local, so reading it fails!
  return count`,
      correctedCode: `def increment(current_count):
  return current_count + 1

count = 0
count = increment(count)
print(count)`,
      stepByStepSolution: [
        'Look inside the function for where you assigned (`=` or `+=`) to the variable mentioned in the error.',
        'Best fix: Pass the value in as a function parameter and `return` the updated value.',
        'Alternative (if intentionally mutating module-level state): declare `global var_name` at the top of the function.'
      ],
      preventionTips: [
        'Prefer passing values as parameters and returning results instead of modifying global variables.',
        'Initialize local variables with a default value before any `if` branches.'
      ],
      learningTip:
        'Even if `count = 0` exists at the top of your file, writing `count += 1` inside a function makes Python treat `count` as strictly local unless you pass it in or use `global`.',
      relatedErrorIds: ['python-name-error', 'python-mutable-default'],
      matchPatterns: [
        'unboundlocalerror',
        'local variable .* referenced before assignment',
        'cannot access local variable .* where it is not associated with a value'
      ]
    },
    {
      id: 'python-mutable-default',
      name: 'Mutable Default Argument Trap',
      language: 'Python',
      category: 'Logical Errors',
      difficulty: 'Intermediate',
      specificity: 20,
      topic: 'Functions',
      errorType: 'Shared Mutable Default Bug',
      severity: 'Warning',
      relatedConcept: 'Function definition vs invocation timing',
      shortExplanation:
        'Using a list [] or dict {} as a default function parameter causes it to be shared across calls.',
      definition:
        'A Python logical pitfall where mutable default parameter objects are evaluated once at function definition time rather than on each function invocation.',
      simpleExplanation:
        'If you write def add_item(item, cart=[]):, Python creates ONE cart list when defining the function and reuses that same list every time you call add_item without a second argument.',
      commonCauses: [
        'Setting default parameters to [] or {} in a function definition (def f(items=[]):).'
      ],
      incorrectCode: `def add_task(task, tasks=[]):
  tasks.append(task)
  return tasks`,
      correctedCode: `def add_task(task, tasks=None):
  if tasks is None:
    tasks = []
  tasks.append(task)
  return tasks`,
      stepByStepSolution: [
        'Check your def lines for = [] or = {}.',
        'Replace the default with = None.',
        'Inside the function, create a fresh list/dict when the parameter is None.'
      ],
      preventionTips: [
        'Use None as the default value for any list, set, or dictionary parameter.'
      ],
      learningTip:
        'In Python, default arguments are created once when def runs—not every time the function is called.',
      relatedErrorIds: ['python-unbound-local', 'python-name-error'],
      matchPatterns: ['mutable default', 'default argument'],
      codeHintPatterns: ['def\\s+\\w+\\([^)]*=\\s*(\\[\\]|\\{\\})']
    },
  ],
};
