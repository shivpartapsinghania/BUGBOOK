import type { PracticeQuestion, ProgrammingLanguage } from '../types/bugbook';

type ChoiceQuestion = Omit<PracticeQuestion, 'format' | 'options' | 'correctOptionIndex' | 'correctAnswerDisplay' | 'optionWrongReasons'> & {
  format: 'find-error' | 'predict-output' | 'choose-correct' | 'correct-mistake';
  options: string[];
  correct: number;
  wrongReasons: string[];
};

function choice(input: ChoiceQuestion): PracticeQuestion {
  const { correct, wrongReasons, ...question } = input;
  return {
    ...question,
    format: input.format,
    correctOptionIndex: correct,
    correctAnswerDisplay: input.options[correct],
    optionWrongReasons: wrongReasons,
  };
}

function fill(
  id: string,
  language: ProgrammingLanguage,
  topic: string,
  question: string,
  codeSnippet: string,
  acceptedAnswers: string[],
  explanation: string,
  relatedConcept: string
): PracticeQuestion {
  return {
    id, language, topic, difficulty: 'Beginner', format: 'fill-missing', question,
    codeSnippet, acceptedAnswers, inputPlaceholder: 'Type the missing keyword or expression',
    correctAnswerDisplay: acceptedAnswers[0], explanation,
    whyIncorrectIsWrong: 'The missing expression must match the language syntax and the intended operation.',
    relatedConcept, learningObjective: `Apply ${relatedConcept} in a small ${language} example.`,
  };
}

function mcq(
  id: string, language: ProgrammingLanguage, topic: string,
  format: 'find-error' | 'predict-output' | 'choose-correct' | 'correct-mistake',
  question: string, codeSnippet: string, options: string[], correct: number,
  explanation: string, relatedConcept: string
): PracticeQuestion {
  return choice({
    id, language, topic, difficulty: 'Beginner', format, question, codeSnippet, options, correct,
    wrongReasons: options.map((_, index) => index === correct ? '' : 'This choice does not match the language rule or the intended program behaviour.'),
    explanation, whyIncorrectIsWrong: 'Check the language rule and trace the expression before choosing.', relatedConcept,
    learningObjective: `Recognise and apply ${relatedConcept}.`,
  });
}

/** Additional starter drills that broaden the smaller C-family, PHP, Go and Rust banks. */
export const EXTENDED_PRACTICE_QUESTIONS: PracticeQuestion[] = [
  // C
  mcq('ext-c-fn-01','C','Functions','find-error','What is wrong with this function call?','int add(int a, int b) { return a + b; }\nint main(void) { printf("%d", add(2)); }',['The function call is missing its second argument.','C functions cannot return int.','printf cannot print an integer.','The function must be named main.'],0,'The function requires two arguments, but only one is supplied.','Function parameters and arguments'),
  mcq('ext-c-loop-01','C','Loops','predict-output','What does this loop print?','for (int i = 1; i <= 3; i++) printf("%d", i);',['123','012','1234','321'],0,'The loop visits 1, 2, and 3, then stops when i becomes 4.','for-loop boundaries'),
  mcq('ext-c-string-01','C','Strings','choose-correct','Which statement safely adds a string terminator to a 3-character array?','char name[4];',['name[3] = \'\\0\';','name[4] = \'\\0\';','name[0] = \'\\n\';','name = "abc";'],0,'A four-element array has valid indexes 0 through 3; the final slot stores the null terminator.','C strings and null terminators'),
  fill('ext-c-arr-01','C','Arrays','Complete the array traversal by filling the condition.','for (int i = 0; ___; i++) { printf("%d", values[i]); }',['i < length','i < n','i < size'], 'An array traversal must stop before the first index equal to its length.','Array bounds'),

  // C++
  mcq('ext-cpp-fn-01','C++','Functions','find-error','Which issue prevents this function from returning a value on every path?','int sign(int n) { if (n > 0) return 1; }',['There is no return value when n is zero or negative.','int functions cannot return 1.','The if statement must use a loop.','The function name is reserved.'],0,'A non-void function should return an int for every possible control path.','Return values and control flow'),
  mcq('ext-cpp-loop-01','C++','Loops','predict-output','What is printed?','for (int i = 0; i < 3; ++i) std::cout << i;',['012','123','0123','321'],0,'The loop prints the values 0, 1, and 2.','Loop conditions'),
  mcq('ext-cpp-string-01','C++','Strings','choose-correct','Which expression gives the number of characters in a std::string named title?','std::string title = "BugBook";',['title.size()','title.length','title[title]','sizeof(title)'],0,'std::string provides size() and length() member functions for character count.','std::string methods'),
  fill('ext-cpp-vector-01','C++','Vectors','Fill the method used to add an item to the end of a vector.','std::vector<int> values; values.___(42);',['push_back'], 'push_back appends an element to the end of a std::vector.','STL vector operations'),

  // C#
  mcq('ext-csharp-fn-01','C#','Methods','find-error','What is the compile-time problem?','static int Add(int a, int b) { return a + b; }\nConsole.WriteLine(Add(4));',['The method expects two arguments but receives one.','A static method cannot return int.','Console.WriteLine cannot accept integers.','Method names must be lowercase.'],0,'The call must provide both required parameters, unless a parameter has a default value.','Method parameters'),
  mcq('ext-csharp-loop-01','C#','Loops','predict-output','What is printed?','for (int i = 1; i < 4; i++) Console.Write(i);',['123','012','1234','4321'],0,'The condition is true for 1, 2, and 3 only.','Loop boundaries'),
  mcq('ext-csharp-string-01','C#','Strings','choose-correct','Which property returns the number of characters in a C# string?','string word = "code";',['word.Length','word.length()','word.size()','word.Count'],0,'C# strings expose the Length property with a capital L.','String properties'),
  fill('ext-csharp-list-01','C#','Collections','Complete the call that adds 7 to a List<int>.','var scores = new List<int>(); scores.___(7);',['Add'], 'List<T>.Add appends one item to the collection.','Generic lists'),

  // PHP
  mcq('ext-php-fn-01','PHP','Functions','find-error','What is missing from this function declaration?','function greet($name) { echo "Hello " . $name; }\ngreet();',['The required $name argument is missing at the call.','PHP functions must use the fn keyword.','echo cannot output strings.','The function name must start with $.'],0,'The function requires one argument, but the call supplies none.','Function arguments'),
  mcq('ext-php-loop-01','PHP','Loops','predict-output','What is printed?','for ($i = 1; $i <= 3; $i++) { echo $i; }',['123','012','1234','321'],0,'The loop prints 1, 2, and 3 before the condition becomes false.','for-loop conditions'),
  mcq('ext-php-string-01','PHP','Strings','choose-correct','Which operator concatenates two PHP strings?','$first = "Bug"; $second = "Book";',['.','+','&','::'],0,'PHP uses the dot operator for string concatenation.','String concatenation'),
  fill('ext-php-array-01','PHP','Arrays','Fill the function that returns the number of elements in an array.','$items = ["a", "b", "c"]; $count = ___($items);',['count'], 'count() returns the number of elements in an array or Countable object.','Array length'),

  // Go
  mcq('ext-go-fn-01','Go','Functions','find-error','What is wrong with this function call?','func add(a int, b int) int { return a + b }\nfunc main() { fmt.Println(add(3)) }',['The function needs two arguments but receives one.','Go functions cannot return int.','fmt.Println cannot print integers.','The function name must be capitalised.'],0,'Both parameters are required in this function signature.','Function arguments'),
  mcq('ext-go-loop-01','Go','Loops','predict-output','What is printed?','for i := 0; i < 3; i++ { fmt.Print(i) }',['012','123','0123','321'],0,'The loop body runs for i values 0, 1, and 2.','Go for loops'),
  mcq('ext-go-string-01','Go','Strings','choose-correct','Which package function converts an integer to a string?','n := 42',['strconv.Itoa(n)','fmt.Atoi(n)','strings.Int(n)','int.String(n)'],0,'strconv.Itoa converts an int to its decimal string representation.','strconv conversions'),
  fill('ext-go-slice-01','Go','Slices','Complete the built-in operation that appends 9 to a slice.','numbers = ___(numbers, 9)',['append'], 'append returns a slice containing the appended element; assign the result.','Slice append'),

  // Rust
  mcq('ext-rust-fn-01','Rust','Functions','find-error','What is missing from this function call?','fn add(a: i32, b: i32) -> i32 { a + b }\nfn main() { println!("{}", add(2)); }',['The second argument is missing.','Rust functions cannot return i32.','println! cannot format integers.','The function must use pub.'],0,'The function signature requires two i32 arguments.','Function arguments and signatures'),
  mcq('ext-rust-loop-01','Rust','Loops','predict-output','What values are printed?','for i in 0..3 { print!("{i}"); }',['012','123','0123','321'],0,'The exclusive range 0..3 contains 0, 1, and 2.','Ranges and iteration'),
  mcq('ext-rust-string-01','Rust','Strings','choose-correct','Which method returns the byte length of a String?','let name = String::from("Rust");',['name.len()','name.length()','len(name)','name.size()'],0,'String::len returns the number of bytes, which equals character count for this ASCII text.','String methods and UTF-8'),
  fill('ext-rust-vec-01','Rust','Vectors','Complete the method call that adds 5 to a mutable vector.','let mut values = vec![1, 2]; values.___(5);',['push'], 'Vec::push appends one value to the end of a mutable vector.','Vector mutation'),
];
