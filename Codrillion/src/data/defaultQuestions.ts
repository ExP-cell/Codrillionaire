import { Question } from '../types/game';

export const DEFAULT_QUESTIONS: Question[] = [
  // ================= TIER 1 ($100) =================
  {
    id: "t1-mcq-1",
    tier: 1,
    type: "mcq",
    topic: "C Fundamentals",
    question: "Which header file is required in standard C to use the `printf()` and `scanf()` functions?",
    options: [
      "<stdlib.h>",
      "<stdio.h>",
      "<string.h>",
      "<math.h>"
    ],
    correctAnswerIndex: 1,
    explanation: "`<stdio.h>` stands for Standard Input Output header and contains declarations for `printf`, `scanf`, `fopen`, and related I/O functions."
  },
  {
    id: "t1-fib-1",
    tier: 1,
    type: "fill-blank",
    topic: "C Fundamentals",
    question: "Fill in the missing keyword and return value for the standard entry point of a C program.",
    templateCode: `#include <stdio.h>

___BLANK_1___ main() {
    printf("Hello, Codrillion!\\n");
    return ___BLANK_2___;
}`,
    blanks: [
      {
        id: "b1",
        placeholder: "return type",
        expectedAnswer: "int",
        acceptableAnswers: ["int"],
        hint: "Standard C main function returns an integer status code"
      },
      {
        id: "b2",
        placeholder: "exit code",
        expectedAnswer: "0",
        acceptableAnswers: ["0", "EXIT_SUCCESS"],
        hint: "Standard successful process termination code"
      }
    ],
    explanation: "According to C standards (C99, C11, C17), `main()` should return `int`, and returning `0` signifies successful program execution to the OS."
  },
  {
    id: "t1-mcq-2",
    tier: 1,
    type: "mcq",
    topic: "C Fundamentals",
    question: "What does the `//` symbol represent in C99 and later?",
    options: [
      "Division operator",
      "Bitwise OR",
      "Single-line comment",
      "Escape sequence"
    ],
    correctAnswerIndex: 2,
    explanation: "In C99 and later, `//` begins a single-line comment. Everything after `//` on that line is ignored by the compiler."
  },
  {
    id: "t1-mcq-3",
    tier: 1,
    type: "mcq",
    topic: "C Fundamentals",
    question: "Which of the following is the correct way to declare an integer variable named `count` in C?",
    options: [
      "integer count;",
      "int count;",
      "var count: int;",
      "let count = 0;"
    ],
    correctAnswerIndex: 1,
    explanation: "In C, `int count;` is the correct declaration syntax. C uses explicit type declarations without keywords like `var` or `let`."
  },

  // ================= TIER 2 ($200) =================
  {
    id: "t2-mcq-1",
    tier: 2,
    type: "mcq",
    topic: "Format Specifiers",
    question: "What is the correct format specifier in `printf` to print a double precision floating-point number?",
    options: [
      "%d",
      "%f",
      "%c",
      "%s"
    ],
    correctAnswerIndex: 1,
    explanation: "In `printf`, `%f` is used to print both `float` and `double` (since `float` is automatically promoted to `double` in variadic arguments). For `scanf`, `%lf` is strictly required for `double`."
  },
  {
    id: "t2-fib-1",
    tier: 2,
    type: "fill-blank",
    topic: "Variables & Formats",
    question: "Complete the code to read an integer from user input and print its square.",
    templateCode: `#include <stdio.h>

int main() {
    int x;
    scanf("___BLANK_1___", ___BLANK_2___x);
    printf("%d\\n", x * x);
    return 0;
}`,
    blanks: [
      {
        id: "b1",
        placeholder: "specifier",
        expectedAnswer: "%d",
        acceptableAnswers: ["%d", "%i"],
        hint: "Format specifier for a signed integer"
      },
      {
        id: "b2",
        placeholder: "operator",
        expectedAnswer: "&",
        acceptableAnswers: ["&"],
        hint: "Address-of operator needed so scanf can store the value"
      }
    ],
    explanation: "`scanf` requires the memory address of the variable (`&x`) and the integer format specifier (`%d`)."
  },
  {
    id: "t2-mcq-2",
    tier: 2,
    type: "mcq",
    topic: "Data Types",
    question: "Which C data type is used to store a single character?",
    options: [
      "string",
      "char",
      "character",
      "letter"
    ],
    correctAnswerIndex: 1,
    explanation: "`char` stores a single character (1 byte). C does not have a built-in `string` type — strings are arrays of `char` terminated by `\\0`."
  },
  {
    id: "t2-mcq-3",
    tier: 2,
    type: "mcq",
    topic: "Format Specifiers",
    question: "What format specifier is used in `printf` to print a single character?",
    options: [
      "%s",
      "%d",
      "%c",
      "%p"
    ],
    correctAnswerIndex: 2,
    explanation: "`%c` is the format specifier for a single character. `%s` is for strings, `%d` for integers, and `%p` for pointers."
  },

  // ================= TIER 3 ($300) =================
  {
    id: "t3-mcq-1",
    tier: 3,
    type: "mcq",
    topic: "Operators & Expressions",
    question: "What is the output of the following C code snippet?\n\nint a = 5;\nint b = a++;\nprintf(\"%d %d\", a, b);",
    options: [
      "5 5",
      "6 5",
      "6 6",
      "5 6"
    ],
    correctAnswerIndex: 1,
    explanation: "The post-increment operator (`a++`) assigns the current value of `a` (5) to `b`, then increments `a` to 6. Thus `a` is 6 and `b` is 5."
  },
  {
    id: "t3-code-1",
    tier: 3,
    type: "code-challenge",
    topic: "Basic Arithmetic & Logic",
    question: "Write a C program that reads two integers from standard input and prints their sum, difference, and product on three separate lines.",
    problemDescription: "Given two integers `a` and `b` via standard input (separated by whitespace):\n1. Line 1: `Sum: <a + b>`\n2. Line 2: `Diff: <a - b>`\n3. Line 3: `Product: <a * b>`",
    starterCode: `#include <stdio.h>

int main() {
    int a, b;
    // Read input and print results
    
    return 0;
}`,
    solutionTemplate: `#include <stdio.h>

int main() {
    int a, b;
    if (scanf("%d %d", &a, &b) == 2) {
        printf("Sum: %d\\n", a + b);
        printf("Diff: %d\\n", a - b);
        printf("Product: %d\\n", a * b);
    }
    return 0;
}`,
    testCases: [
      {
        input: "10 4\n",
        expectedOutput: "Sum: 14\nDiff: 6\nProduct: 40\n",
        description: "Positive numbers (10 and 4)"
      },
      {
        input: "-5 3\n",
        expectedOutput: "Sum: -2\nDiff: -8\nProduct: -15\n",
        description: "Negative and positive numbers (-5 and 3)"
      }
    ],
    rubric: "Check for correct scanf reading, correct arithmetic formatting, and proper newline handling.",
    explanation: "Use `scanf(\"%d %d\", &a, &b)` to parse integers, then format the output with `printf`."
  },
  {
    id: "t3-mcq-2",
    tier: 3,
    type: "mcq",
    topic: "Operators & Expressions",
    question: "What is the result of `10 % 3` in C?",
    options: [
      "3",
      "1",
      "0",
      "3.33"
    ],
    correctAnswerIndex: 1,
    explanation: "The modulo operator `%` returns the remainder of integer division. `10 / 3 = 3` with remainder `1`, so `10 % 3 = 1`."
  },
  {
    id: "t3-fib-2",
    tier: 3,
    type: "fill-blank",
    topic: "Operators",
    question: "Complete the expression to check if an integer `n` is even.",
    templateCode: `if (n ___BLANK_1___ 2 ___BLANK_2___ 0) {
    printf("Even");
}`,
    blanks: [
      {
        id: "b1",
        placeholder: "operator",
        expectedAnswer: "%",
        acceptableAnswers: ["%"],
        hint: "The modulo operator gives the remainder of division"
      },
      {
        id: "b2",
        placeholder: "comparison",
        expectedAnswer: "==",
        acceptableAnswers: ["=="],
        hint: "Equality comparison operator"
      }
    ],
    explanation: "An even number has a remainder of 0 when divided by 2: `n % 2 == 0`."
  },

  // ================= TIER 4 ($500) =================
  {
    id: "t4-mcq-1",
    tier: 4,
    type: "mcq",
    topic: "Conditionals & Control Flow",
    question: "What happens if you omit the `break` statement inside a `case` block in a `switch` statement?",
    options: [
      "Compilation error occurs immediately",
      "Execution falls through into the subsequent case blocks",
      "The program terminates with an exit code 1",
      "The switch statement restarts from the beginning"
    ],
    correctAnswerIndex: 1,
    explanation: "In C, omission of `break` causes 'fall-through', executing the subsequent case statements regardless of whether their condition matches."
  },
  {
    id: "t4-fib-1",
    tier: 4,
    type: "fill-blank",
    topic: "Control Flow",
    question: "Fill in the missing ternary operator tokens to find the maximum of `a` and `b`.",
    templateCode: `int max = (a > b) ___BLANK_1___ a ___BLANK_2___ b;`,
    blanks: [
      {
        id: "b1",
        placeholder: "first operator",
        expectedAnswer: "?",
        acceptableAnswers: ["?"],
        hint: "Question mark initiates the conditional ternary"
      },
      {
        id: "b2",
        placeholder: "second operator",
        expectedAnswer: ":",
        acceptableAnswers: [":"],
        hint: "Colon separates true expression from false expression"
      }
    ],
    explanation: "The ternary operator in C follows the syntax: `condition ? value_if_true : value_if_false`."
  },
  {
    id: "t4-mcq-2",
    tier: 4,
    type: "mcq",
    topic: "Conditionals & Control Flow",
    question: "What is the output of the following code?\n\nint x = 10;\nif (x > 5)\n    printf(\"A\");\n    printf(\"B\");",
    options: [
      "A",
      "B",
      "AB",
      "Only A when x > 5, otherwise B"
    ],
    correctAnswerIndex: 2,
    explanation: "Without braces, only `printf(\"A\")` is controlled by the `if`. `printf(\"B\")` always executes regardless of the condition. This is a common pitfall in C."
  },

  // ================= TIER 5 ($1,000) [SAFE HAVEN 1] =================
  {
    id: "t5-mcq-1",
    tier: 5,
    type: "mcq",
    topic: "Loops & Iteration",
    question: "Which of the following loops is guaranteed to execute its body at least once?",
    options: [
      "for loop",
      "while loop",
      "do-while loop",
      "none of them"
    ],
    correctAnswerIndex: 2,
    explanation: "A `do-while` loop evaluates its condition at the end of the iteration, guaranteeing that the body executes at least once."
  },
  {
    id: "t5-code-1",
    tier: 5,
    type: "code-challenge",
    topic: "Loops & Control Flow",
    question: "Write a C program that reads a positive integer `N` and prints the factorial of `N` (`N!`).",
    problemDescription: "Calculate `N!` (factorial). For example, `5! = 5 * 4 * 3 * 2 * 1 = 120`. If `N` is 0, the output should be 1.\nPrint only the number followed by a newline.",
    starterCode: `#include <stdio.h>

int main() {
    int n;
    // Read n and compute factorial
    
    return 0;
}`,
    solutionTemplate: `#include <stdio.h>

int main() {
    int n;
    if (scanf("%d", &n) == 1) {
        long long fact = 1;
        for (int i = 1; i <= n; i++) {
            fact *= i;
        }
        printf("%lld\\n", fact);
    }
    return 0;
}`,
    testCases: [
      {
        input: "5\n",
        expectedOutput: "120\n",
        description: "Factorial of 5"
      },
      {
        input: "0\n",
        expectedOutput: "1\n",
        description: "Factorial of 0 is 1"
      },
      {
        input: "7\n",
        expectedOutput: "5040\n",
        description: "Factorial of 7"
      }
    ],
    rubric: "Ensure edge case of 0! is handled (evaluates to 1), correct loop bounds, and suitable integer type.",
    explanation: "Using an accumulator initialized to 1 and looping from 1 to N computes `N!` reliably."
  },
  {
    id: "t5-mcq-2",
    tier: 5,
    type: "mcq",
    topic: "Loops & Iteration",
    question: "What is the output of the following code?\n\nfor (int i = 0; i < 5; i++) {\n    if (i == 3) continue;\n    printf(\"%d \", i);\n}",
    options: [
      "0 1 2 3 4",
      "0 1 2 4",
      "0 1 2",
      "3"
    ],
    correctAnswerIndex: 1,
    explanation: "The `continue` statement skips the rest of the loop body for the current iteration. When `i == 3`, `printf` is skipped, so the output is `0 1 2 4`."
  },
  {
    id: "t5-fib-2",
    tier: 5,
    type: "fill-blank",
    topic: "Loops",
    question: "Complete the while loop to print numbers from 1 to 5.",
    templateCode: `int i = 1;
while (i ___BLANK_1___ 5) {
    printf("%d ", i);
    i___BLANK_2___;
}`,
    blanks: [
      {
        id: "b1",
        placeholder: "comparison",
        expectedAnswer: "<=",
        acceptableAnswers: ["<="],
        hint: "Less than or equal comparison"
      },
      {
        id: "b2",
        placeholder: "increment",
        expectedAnswer: "++",
        acceptableAnswers: ["++"],
        hint: "Post-increment operator"
      }
    ],
    explanation: "The loop runs while `i <= 5`, and `i++` increments `i` after each iteration."
  },

  // ================= TIER 6 ($2,000) =================
  {
    id: "t6-mcq-1",
    tier: 6,
    type: "mcq",
    topic: "Functions & Scope",
    question: "In C, all function arguments are passed by:",
    options: [
      "Reference by default",
      "Value by default",
      "Pointer reference automatically",
      "Depends on compiler optimization flag"
    ],
    correctAnswerIndex: 1,
    explanation: "C strictly uses pass-by-value. To simulate pass-by-reference, a caller must explicitly pass the address (pointer) of the variable."
  },
  {
    id: "t6-fib-1",
    tier: 6,
    type: "fill-blank",
    topic: "Pointers in Functions",
    question: "Complete the swap function that swaps two integers via their pointers.",
    templateCode: `void swap(int *a, int *b) {
    int temp = ___BLANK_1___a;
    *a = *b;
    ___BLANK_2___b = temp;
}`,
    blanks: [
      {
        id: "b1",
        placeholder: "dereference",
        expectedAnswer: "*",
        acceptableAnswers: ["*"],
        hint: "Asterisk dereferences the pointer to get the value"
      },
      {
        id: "b2",
        placeholder: "dereference",
        expectedAnswer: "*",
        acceptableAnswers: ["*"],
        hint: "Asterisk to write to the memory location pointed to by b"
      }
    ],
    explanation: "Dereferencing `*a` retrieves the value at address `a`, and `*b = temp` assigns the value into the address of `b`."
  },
  {
    id: "t6-mcq-2",
    tier: 6,
    type: "mcq",
    topic: "Functions & Scope",
    question: "What is the scope of a variable declared inside a function in C?",
    options: [
      "Global — accessible from any function",
      "Local — accessible only within the function",
      "File-scoped — accessible within the same .c file",
      "Depends on the storage class specifier"
    ],
    correctAnswerIndex: 1,
    explanation: "Variables declared inside a function are local (automatic) by default. They are created when the function is called and destroyed when it returns."
  },
  {
    id: "t6-mcq-3",
    tier: 6,
    type: "mcq",
    topic: "Functions",
    question: "What does the `void` keyword indicate as a function's return type?",
    options: [
      "The function returns NULL",
      "The function returns 0",
      "The function does not return a value",
      "The function can return any type"
    ],
    correctAnswerIndex: 2,
    explanation: "`void` as a return type means the function does not return a value. Attempting to return a value from a `void` function is a compiler error."
  },

  // ================= TIER 7 ($4,000) =================
  {
    id: "t7-mcq-1",
    tier: 7,
    type: "mcq",
    topic: "Arrays & Strings",
    question: "What character marks the end of a C string in memory?",
    options: [
      "'\\n' (newline)",
      "'\\0' (null terminator)",
      "EOF",
      "' ' (space)"
    ],
    correctAnswerIndex: 1,
    explanation: "C strings are null-terminated byte sequences ending with the ASCII character `\\0` (numerical value 0)."
  },
  {
    id: "t7-code-1",
    tier: 7,
    type: "code-challenge",
    topic: "String Manipulation",
    question: "Write a C program that reads a single word (no spaces, max 100 characters) and prints it in reverse.",
    problemDescription: "Read a string from stdin (e.g. `codrillion`) and print its reverse (`noillirdoc`) followed by a newline.",
    starterCode: `#include <stdio.h>
#include <string.h>

int main() {
    char str[101];
    // Read string and print reversed
    
    return 0;
}`,
    solutionTemplate: `#include <stdio.h>
#include <string.h>

int main() {
    char str[101];
    if (scanf("%100s", str) == 1) {
        int len = strlen(str);
        for (int i = len - 1; i >= 0; i--) {
            putchar(str[i]);
        }
        putchar('\\n');
    }
    return 0;
}`,
    testCases: [
      {
        input: "hello\n",
        expectedOutput: "olleh\n",
        description: "Standard word: hello"
      },
      {
        input: "Codrillion\n",
        expectedOutput: "noillirdoC\n",
        description: "Mixed case: Codrillion"
      },
      {
        input: "c\n",
        expectedOutput: "c\n",
        description: "Single character"
      }
    ],
    rubric: "Ensure string boundary is respected and null-terminator is preserved or handled properly.",
    explanation: "Iterate from `strlen(str) - 1` down to 0, printing each character."
  },
  {
    id: "t7-mcq-2",
    tier: 7,
    type: "mcq",
    topic: "Arrays",
    question: "What is the index of the first element in a C array?",
    options: [
      "1",
      "0",
      "Depends on the declaration",
      "-1"
    ],
    correctAnswerIndex: 1,
    explanation: "C arrays are zero-indexed. The first element is at index 0, the second at index 1, and so on."
  },
  {
    id: "t7-fib-2",
    tier: 7,
    type: "fill-blank",
    topic: "Strings",
    question: "Complete the code to find the length of a string without using `strlen()`.",
    templateCode: `int length = 0;
while (str[___BLANK_1___] != '___BLANK_2___') {
    length++;
}`,
    blanks: [
      {
        id: "b1",
        placeholder: "index variable",
        expectedAnswer: "length",
        acceptableAnswers: ["length"],
        hint: "Use the counter variable as the index"
      },
      {
        id: "b2",
        placeholder: "terminator",
        expectedAnswer: "\\0",
        acceptableAnswers: ["\\0"],
        hint: "The null terminator character"
      }
    ],
    explanation: "Walk through the string one character at a time until you hit the null terminator `\\0`. The counter gives the length."
  },

  // ================= TIER 8 ($8,000) =================
  {
    id: "t8-mcq-1",
    tier: 8,
    type: "mcq",
    topic: "Pointer Arithmetic",
    question: "Given `int arr[5] = {10, 20, 30, 40, 50}; int *p = arr + 2;`, what is the value of `*(p + 1)`?",
    options: [
      "20",
      "30",
      "40",
      "50"
    ],
    correctAnswerIndex: 2,
    explanation: "`arr + 2` points to `arr[2]` (value 30). Adding 1 gives `p + 1` pointing to `arr[3]`, which has value 40."
  },
  {
    id: "t8-fib-1",
    tier: 8,
    type: "fill-blank",
    topic: "Pointers & Arrays",
    question: "Complete the statement to access the 3rd element of array `arr` using pointer arithmetic.",
    templateCode: `int arr[5] = {1, 2, 3, 4, 5};
int val = ___BLANK_1___(arr + ___BLANK_2___);`,
    blanks: [
      {
        id: "b1",
        placeholder: "dereference",
        expectedAnswer: "*",
        acceptableAnswers: ["*"],
        hint: "Dereference symbol"
      },
      {
        id: "b2",
        placeholder: "index offset",
        expectedAnswer: "2",
        acceptableAnswers: ["2"],
        hint: "3rd element is at 0-based offset 2"
      }
    ],
    explanation: "In C, `arr[i]` is strictly equivalent to `*(arr + i)`. The 3rd element is at index 2."
  },
  {
    id: "t8-mcq-2",
    tier: 8,
    type: "mcq",
    topic: "Pointers",
    question: "What does the `&` operator do when placed before a variable name?",
    options: [
      "Performs bitwise AND",
      "Dereferences a pointer",
      "Returns the memory address of the variable",
      "Declares a reference variable"
    ],
    correctAnswerIndex: 2,
    explanation: "The unary `&` operator returns the memory address of its operand. This is essential when passing variables to functions like `scanf()`."
  },

  // ================= TIER 9 ($16,000) =================
  {
    id: "t9-mcq-1",
    tier: 9,
    type: "mcq",
    topic: "Sizeof & Pointers",
    question: "On a 64-bit architecture, what is the output of `sizeof(char*)` and `sizeof(int*)`?",
    options: [
      "1 and 4 bytes",
      "8 and 8 bytes",
      "4 and 8 bytes",
      "Depends on the size of the target pointed to"
    ],
    correctAnswerIndex: 1,
    explanation: "On a 64-bit architecture, all memory pointers occupy 8 bytes (64 bits), regardless of the data type they point to."
  },
  {
    id: "t9-code-1",
    tier: 9,
    type: "code-challenge",
    topic: "Array Filtering & Counting",
    question: "Write a C program that reads an integer `N`, followed by `N` integers, and prints the count of even numbers and odd numbers.",
    problemDescription: "Input format:\nFirst line: integer `N`\nSecond line: `N` space-separated integers\n\nOutput format:\n`Evens: <count>`\n`Odds: <count>`",
    starterCode: `#include <stdio.h>

int main() {
    int n;
    // Read n and the integers, then output counts
    
    return 0;
}`,
    solutionTemplate: `#include <stdio.h>

int main() {
    int n;
    if (scanf("%d", &n) == 1) {
        int evens = 0, odds = 0;
        for (int i = 0; i < n; i++) {
            int val;
            scanf("%d", &val);
            if (val % 2 == 0) evens++;
            else odds++;
        }
        printf("Evens: %d\\n", evens);
        printf("Odds: %d\\n", odds);
    }
    return 0;
}`,
    testCases: [
      {
        input: "5\n1 2 3 4 5\n",
        expectedOutput: "Evens: 2\nOdds: 3\n",
        description: "5 numbers: 1 to 5"
      },
      {
        input: "4\n2 4 6 8\n",
        expectedOutput: "Evens: 4\nOdds: 0\n",
        description: "All evens"
      }
    ],
    rubric: "Ensure correct modulo condition `val % 2 == 0` and proper looping.",
    explanation: "Read `n`, iterate `n` times reading each number and increment the respective counter."
  },
  {
    id: "t9-mcq-2",
    tier: 9,
    type: "mcq",
    topic: "Type Casting",
    question: "What is the output of `printf(\"%d\", (int)3.9);` in C?",
    options: [
      "4",
      "3",
      "3.9",
      "Compilation error"
    ],
    correctAnswerIndex: 1,
    explanation: "Casting a float/double to `int` truncates the decimal part (rounds toward zero). So `(int)3.9` evaluates to `3`."
  },
  {
    id: "t9-fib-2",
    tier: 9,
    type: "fill-blank",
    topic: "Sizeof Operator",
    question: "Complete the code to dynamically allocate memory for `n` integers.",
    templateCode: `int *arr = (int *)___BLANK_1___(___BLANK_2___ * sizeof(int));`,
    blanks: [
      {
        id: "b1",
        placeholder: "allocation function",
        expectedAnswer: "malloc",
        acceptableAnswers: ["malloc"],
        hint: "Memory ALLOCation function from stdlib.h"
      },
      {
        id: "b2",
        placeholder: "count variable",
        expectedAnswer: "n",
        acceptableAnswers: ["n"],
        hint: "The variable holding the number of elements"
      }
    ],
    explanation: "`malloc(n * sizeof(int))` allocates enough contiguous memory for `n` integers on the heap."
  },

  // ================= TIER 10 ($32,000) [SAFE HAVEN 2] =================
  {
    id: "t10-mcq-1",
    tier: 10,
    type: "mcq",
    topic: "Dynamic Memory Allocation",
    question: "What does `malloc()` return if the operating system cannot allocate the requested memory block?",
    options: [
      "-1",
      "NULL pointer",
      "Throws an `OutOfMemoryException`",
      "0xFFFFFFFF"
    ],
    correctAnswerIndex: 1,
    explanation: "If memory allocation fails, `malloc()` returns `NULL`. It is essential in robust C code to always verify that the returned pointer is not `NULL`."
  },
  {
    id: "t10-fib-1",
    tier: 10,
    type: "fill-blank",
    topic: "Dynamic Memory Allocation",
    question: "Complete the dynamic allocation of an integer array of size `n` and safely release it.",
    templateCode: `int *arr = (int *)malloc(n * ___BLANK_1___(int));
if (arr != NULL) {
    // perform work
    ___BLANK_2___(arr);
}`,
    blanks: [
      {
        id: "b1",
        placeholder: "operator",
        expectedAnswer: "sizeof",
        acceptableAnswers: ["sizeof"],
        hint: "Compile-time operator to determine byte size of a type"
      },
      {
        id: "b2",
        placeholder: "deallocation function",
        expectedAnswer: "free",
        acceptableAnswers: ["free"],
        hint: "Standard library function to return allocated heap memory"
      }
    ],
    explanation: "`sizeof(int)` gives the byte requirement per element, and `free(arr)` deallocates the heap memory."
  },
  {
    id: "t10-mcq-2",
    tier: 10,
    type: "mcq",
    topic: "Dynamic Memory",
    question: "What is the difference between `malloc()` and `calloc()`?",
    options: [
      "`calloc()` is faster than `malloc()`",
      "`calloc()` initializes memory to zero, `malloc()` does not",
      "`malloc()` works on the stack, `calloc()` on the heap",
      "There is no difference"
    ],
    correctAnswerIndex: 1,
    explanation: "`calloc(n, size)` allocates memory for `n` elements of `size` bytes each and initializes all bytes to zero. `malloc(size)` allocates but does not initialize."
  },

  // ================= TIER 11 ($64,000) =================
  {
    id: "t11-mcq-1",
    tier: 11,
    type: "mcq",
    topic: "Structures & Unions",
    question: "If `ptr` is a pointer to a struct `struct Point { int x; int y; } *ptr;`, how do you access member `x`?",
    options: [
      "ptr.x",
      "ptr->x",
      "*ptr.x",
      "ptr::x"
    ],
    correctAnswerIndex: 1,
    explanation: "The arrow operator `ptr->x` is syntactic sugar for `(*ptr).x`, used to dereference a structure pointer and access its member."
  },
  {
    id: "t11-code-1",
    tier: 11,
    type: "code-challenge",
    topic: "Structures & Computation",
    question: "Write a C program that defines a struct `Point` with `x` and `y` (integers), reads two points from stdin, and prints the Manhattan distance between them.",
    problemDescription: "Manhattan Distance between $(x_1, y_1)$ and $(x_2, y_2)$ is $|x_1 - x_2| + |y_1 - y_2|$.\n\nInput format:\n`x1 y1 x2 y2`\n\nOutput format:\n`Distance: <result>`",
    starterCode: `#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int x;
    int y;
} Point;

int main() {
    Point p1, p2;
    // Read p1 and p2, calculate and print Manhattan distance
    
    return 0;
}`,
    solutionTemplate: `#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int x;
    int y;
} Point;

int main() {
    Point p1, p2;
    if (scanf("%d %d %d %d", &p1.x, &p1.y, &p2.x, &p2.y) == 4) {
        int dist = abs(p1.x - p2.x) + abs(p1.y - p2.y);
        printf("Distance: %d\\n", dist);
    }
    return 0;
}`,
    testCases: [
      {
        input: "1 2 4 6\n",
        expectedOutput: "Distance: 7\n",
        description: "Points (1,2) and (4,6) -> |1-4| + |2-6| = 3 + 4 = 7"
      },
      {
        input: "0 0 -3 -4\n",
        expectedOutput: "Distance: 7\n",
        description: "Negative coordinates"
      }
    ],
    rubric: "Check for correct struct member assignment and absolute value calculation.",
    explanation: "Using `abs(p1.x - p2.x) + abs(p1.y - p2.y)` accurately computes Manhattan distance."
  },
  {
    id: "t11-mcq-2",
    tier: 11,
    type: "mcq",
    topic: "Structures",
    question: "What is a `union` in C?",
    options: [
      "A collection of variables where each has its own memory",
      "A data type where all members share the same memory location",
      "An alias for a struct",
      "A type-safe container like a class"
    ],
    correctAnswerIndex: 1,
    explanation: "In a `union`, all members share the same memory location. The size of a union is the size of its largest member. Only one member can hold a value at a time."
  },

  // ================= TIER 12 ($125,000) =================
  {
    id: "t12-mcq-1",
    tier: 12,
    type: "mcq",
    topic: "Memory Management Pitfalls",
    question: "What dangerous bug occurs when code attempts to access memory through a pointer after `free(ptr)` has been called?",
    options: [
      "Memory Leak",
      "Use-After-Free / Dangling Pointer",
      "Stack Overflow",
      "Syntax Warning"
    ],
    correctAnswerIndex: 1,
    explanation: "After `free(ptr)`, the pointer becomes a 'dangling pointer'. Accessing it results in undefined behavior known as Use-After-Free (UAF)."
  },
  {
    id: "t12-fib-1",
    tier: 12,
    type: "fill-blank",
    topic: "Pointer Safety",
    question: "What best practice assignment should be performed immediately after freeing a pointer to prevent accidental reuse?",
    templateCode: `free(ptr);
ptr = ___BLANK_1___;`,
    blanks: [
      {
        id: "b1",
        placeholder: "null constant",
        expectedAnswer: "NULL",
        acceptableAnswers: ["NULL", "0"],
        hint: "The standard null pointer constant in C"
      }
    ],
    explanation: "Setting `ptr = NULL` ensures that any subsequent inadvertent dereference will immediately segfault safely rather than corrupting arbitrary memory."
  },
  {
    id: "t12-mcq-2",
    tier: 12,
    type: "mcq",
    topic: "Memory Management",
    question: "What is a memory leak in C?",
    options: [
      "Accessing memory out of array bounds",
      "Allocating memory with malloc but never freeing it",
      "Using a pointer after it has been freed",
      "Writing to read-only memory"
    ],
    correctAnswerIndex: 1,
    explanation: "A memory leak occurs when dynamically allocated memory (`malloc`/`calloc`/`realloc`) is never freed. Over time, this can exhaust available memory."
  },
  {
    id: "t12-fib-2",
    tier: 12,
    type: "fill-blank",
    topic: "File I/O",
    question: "Complete the code to open a file for reading and check if it opened successfully.",
    templateCode: `FILE *fp = ___BLANK_1___("data.txt", "r");
if (fp == ___BLANK_2___) {
    printf("Error opening file\\n");
    return 1;
}`,
    blanks: [
      {
        id: "b1",
        placeholder: "file open function",
        expectedAnswer: "fopen",
        acceptableAnswers: ["fopen"],
        hint: "Standard C function to open a file"
      },
      {
        id: "b2",
        placeholder: "null check",
        expectedAnswer: "NULL",
        acceptableAnswers: ["NULL"],
        hint: "What fopen returns on failure"
      }
    ],
    explanation: "`fopen()` returns `NULL` if the file cannot be opened. Always check the return value before using the file pointer."
  },

  // ================= TIER 13 ($250,000) =================
  {
    id: "t13-mcq-1",
    tier: 13,
    type: "mcq",
    topic: "Preprocessor & Macros",
    question: "Given `#define SQUARE(x) x * x`, what is the evaluated result of `SQUARE(2 + 3)`?",
    options: [
      "25",
      "11",
      "15",
      "Compilation error"
    ],
    correctAnswerIndex: 1,
    explanation: "Text replacement expands `SQUARE(2 + 3)` to `2 + 3 * 2 + 3`. Due to operator precedence: `2 + (3 * 2) + 3` = `2 + 6 + 3` = 11! To fix this, always parenthesize macro parameters: `((x) * (x))`."
  },
  {
    id: "t13-code-1",
    tier: 13,
    type: "code-challenge",
    topic: "Bitwise Manipulation",
    question: "Write a C program that reads an unsigned integer and determines if it is a power of two using bitwise operators.",
    problemDescription: "A positive integer `n` is a power of two if it has exactly one bit set in binary (e.g. 1, 2, 4, 8, 16...).\nIf `n` is a power of 2, print `YES`.\nOtherwise, print `NO`.",
    starterCode: `#include <stdio.h>

int main() {
    unsigned int n;
    // Read n and check if power of 2
    
    return 0;
}`,
    solutionTemplate: `#include <stdio.h>

int main() {
    unsigned int n;
    if (scanf("%u", &n) == 1) {
        if (n > 0 && (n & (n - 1)) == 0) {
            printf("YES\\n");
        } else {
            printf("NO\\n");
        }
    }
    return 0;
}`,
    testCases: [
      {
        input: "16\n",
        expectedOutput: "YES\n",
        description: "16 is 2^4"
      },
      {
        input: "18\n",
        expectedOutput: "NO\n",
        description: "18 is not a power of 2"
      },
      {
        input: "1\n",
        expectedOutput: "YES\n",
        description: "1 is 2^0"
      },
      {
        input: "0\n",
        expectedOutput: "NO\n",
        description: "0 is not a power of 2"
      }
    ],
    rubric: "Verify correct handling of 0 (not power of 2) and bitwise trick `(n & (n - 1)) == 0`.",
    explanation: "In binary, subtracting 1 from a power of 2 flips all bits from the least significant bit up to the set bit. Thus `n & (n - 1) == 0` for all powers of 2."
  },
  {
    id: "t13-mcq-2",
    tier: 13,
    type: "mcq",
    topic: "Preprocessor",
    question: "What does `#include` do in a C program?",
    options: [
      "Imports a module like Python's import statement",
      "Textually inserts the contents of the specified file at that point",
      "Links a shared library at runtime",
      "Declares function prototypes automatically"
    ],
    correctAnswerIndex: 1,
    explanation: "`#include` is a preprocessor directive that textually copies the entire contents of the specified header file into the source file before compilation."
  },
  {
    id: "t13-fib-2",
    tier: 13,
    type: "fill-blank",
    topic: "Bitwise Operations",
    question: "Complete the expression to check if the 3rd bit (bit index 2) of an integer `x` is set.",
    templateCode: `if (x ___BLANK_1___ (1 ___BLANK_2___ 2)) {
    printf("Bit 2 is set\\n");
}`,
    blanks: [
      {
        id: "b1",
        placeholder: "bitwise operator",
        expectedAnswer: "&",
        acceptableAnswers: ["&"],
        hint: "Bitwise AND operator to mask a specific bit"
      },
      {
        id: "b2",
        placeholder: "shift operator",
        expectedAnswer: "<<",
        acceptableAnswers: ["<<"],
        hint: "Left shift operator to create a bitmask"
      }
    ],
    explanation: "`x & (1 << 2)` creates a mask with only bit 2 set, then ANDs it with `x`. If the result is non-zero, bit 2 is set."
  },

  // ================= TIER 14 ($500,000) =================
  {
    id: "t14-mcq-1",
    tier: 14,
    type: "mcq",
    topic: "Data Structures & Linked Lists",
    question: "In a singly linked list node `struct Node { int data; struct Node *next; };`, what indicates the end of the list?",
    options: [
      "`next == head`",
      "`next == NULL`",
      "`data == -1`",
      "`sizeof(next) == 0`"
    ],
    correctAnswerIndex: 1,
    explanation: "In a standard singly linked list, the final node's `next` pointer holds `NULL` to signify the termination of the list."
  },
  {
    id: "t14-fib-1",
    tier: 14,
    type: "fill-blank",
    topic: "Linked List Traversal",
    question: "Fill in the loop condition to traverse a linked list until reaching the end.",
    templateCode: `struct Node *curr = head;
while (curr ___BLANK_1___ NULL) {
    printf("%d -> ", curr->data);
    curr = curr->___BLANK_2___;
}`,
    blanks: [
      {
        id: "b1",
        placeholder: "comparison",
        expectedAnswer: "!=",
        acceptableAnswers: ["!=", "!=="],
        hint: "Not equal operator"
      },
      {
        id: "b2",
        placeholder: "pointer member",
        expectedAnswer: "next",
        acceptableAnswers: ["next"],
        hint: "Field pointing to the next node"
      }
    ],
    explanation: "Loop while `curr != NULL`, advancing each iteration with `curr = curr->next`."
  },
  {
    id: "t14-mcq-2",
    tier: 14,
    type: "mcq",
    topic: "Recursion",
    question: "What happens if a recursive function in C does not have a base case?",
    options: [
      "It returns 0 by default",
      "It enters an infinite recursion and eventually causes a stack overflow",
      "The compiler automatically adds a base case",
      "It terminates after 1000 iterations"
    ],
    correctAnswerIndex: 1,
    explanation: "Without a base case, a recursive function calls itself indefinitely. Each call uses stack space, eventually exhausting the stack and causing a stack overflow crash."
  },

  // ================= TIER 15 ($1 CODRILLION!) =================
  {
    id: "t15-code-1",
    tier: 15,
    type: "code-challenge",
    topic: "CODRILLION GRANDMASTER: In-Place Array Rotation",
    question: "Write an efficient C program that rotates an array of `N` integers to the right by `K` steps in-place.",
    problemDescription: "Given `N` and `K`, followed by `N` integers:\nRotate the array to the right by `K` positions and print the resulting elements separated by spaces, followed by a newline.\n\nExample:\nN = 5, K = 2\nArray: 1 2 3 4 5\nRotated by 2: 4 5 1 2 3",
    starterCode: `#include <stdio.h>
#include <stdlib.h>

// Reverse helper function or in-place rotation
void reverse(int *arr, int start, int end) {
    // Implement reverse
}

int main() {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    
    int *arr = (int *)malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) {
        scanf("%d", &arr[i]);
    }
    
    // Complete the rotation logic and output
    
    free(arr);
    return 0;
}`,
    solutionTemplate: `#include <stdio.h>
#include <stdlib.h>

void reverse(int *arr, int start, int end) {
    while (start < end) {
        int temp = arr[start];
        arr[start] = arr[end];
        arr[end] = temp;
        start++;
        end--;
    }
}

int main() {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    
    int *arr = (int *)malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) {
        scanf("%d", &arr[i]);
    }
    
    if (n > 0) {
        k = k % n;
        reverse(arr, 0, n - 1);
        reverse(arr, 0, k - 1);
        reverse(arr, k, n - 1);
    }
    
    for (int i = 0; i < n; i++) {
        printf("%d%c", arr[i], (i == n - 1) ? '\\n' : ' ');
    }
    
    free(arr);
    return 0;
}`,
    testCases: [
      {
        input: "5 2\n1 2 3 4 5\n",
        expectedOutput: "4 5 1 2 3\n",
        description: "5 elements rotated by 2"
      },
      {
        input: "6 0\n10 20 30 40 50 60\n",
        expectedOutput: "10 20 30 40 50 60\n",
        description: "6 elements rotated by 0"
      },
      {
        input: "4 7\n1 2 3 4\n",
        expectedOutput: "2 3 4 1\n",
        description: "K > N (7 % 4 = 3 positions right)"
      }
    ],
    rubric: "Check for memory deallocation, `k = k % n` normalization, and correct 3-step reverse algorithm.",
    explanation: "Reversing the entire array, then reversing the first `k` elements, then reversing the remaining `n-k` elements achieves $O(n)$ time and $O(1)$ extra space rotation."
  },
  {
    id: "t15-mcq-1",
    tier: 15,
    type: "mcq",
    topic: "CODRILLION GRANDMASTER: Undefined Behavior & Sequencing",
    question: "According to the C11/C17 standard, what is the consequence of executing `i = i++ + 1;` in C?",
    options: [
      "i increments by 2 consistently across all platforms",
      "Undefined Behavior (unsequenced modification and value computation on the same scalar object)",
      "Implementation-defined behavior that always increments by 1",
      "It raises a SIGILL (Illegal Instruction) hardware interrupt at runtime"
    ],
    correctAnswerIndex: 1,
    explanation: "Under ISO C standard rules, modifying a scalar object more than once between two sequence points (or unsequenced in C11/C17) results in Undefined Behavior (UB). The compiler can generate arbitrary machine code."
  },
  {
    id: "t15-mcq-2",
    tier: 15,
    type: "mcq",
    topic: "CODRILLION GRANDMASTER: volatile & Optimization",
    question: "What is the purpose of the `volatile` keyword in C?",
    options: [
      "Makes the variable constant and read-only",
      "Tells the compiler the variable may change at any time and should not be optimized away",
      "Allocates the variable on the heap instead of the stack",
      "Makes the variable thread-safe"
    ],
    correctAnswerIndex: 1,
    explanation: "The `volatile` qualifier tells the compiler that a variable's value may change unexpectedly (e.g., hardware registers, signal handlers, or memory-mapped I/O) and must not be optimized away or cached in a register."
  },
];
