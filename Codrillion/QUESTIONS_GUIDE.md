# 🎯 Codrillion Question Bank Guide

Welcome to the **Codrillion Question Customization Guide**!

To add, edit, or customize C coding questions, edit `src/data/defaultQuestions.ts` directly by appending new question objects to the `DEFAULT_QUESTIONS` array.

---

## 🏆 Daily Prize Ladder (8 Slots Mapped from Tiers 1–15)

Each day (resetting at `00:00 GMT+8`), the game picks **8 questions** progressing from difficulty **Tier 1** up to **Tier 15**:

| Daily Slot | Prize Value | Difficulty Tiers Pulled | Milestone / Label |
|---|---|---|---|
| **Slot 1** | $100 | Tiers 1–2 | Novice: C Basics, `#include <stdio.h>`, Format Specifiers |
| **Slot 2** | $500 | Tiers 3–4 | Apprentice: Operators, `if/else`, `switch/case` |
| **Slot 3** | $1,000 | Tiers 5–6 | Syntax Cadet: Loops & Functions |
| **Slot 4** | **$5,000** | Tiers 7–8 | 🛡️ **SAFE HAVEN**: Arrays, Strings & Pointers |
| **Slot 5** | $25,000 | Tiers 9–10 | Function Crafter: Pointer Arithmetic & `malloc`/`free` |
| **Slot 6** | $100,000 | Tiers 11–12 | Pointer Master: Structs & Heap Safety |
| **Slot 7** | $500,000 | Tiers 13–14 | Memory Architect: Macros, Bitwise & Data Structures |
| **Slot 8** | **$1 CODRILLION** | Tier 15 | 👑 **CODRILLIONAIRE GRANDMASTER**: Advanced C Algorithms |

---

## 📝 3 Question Formats

### 1. Multiple Choice Question (MCQ)
```typescript
{
  id: "custom-mcq-1",
  tier: 1,
  type: "mcq",
  topic: "C Fundamentals",
  question: "Which header file is needed for printf?",
  codeSnippet: "#include <stdio.h>\\nint main() { ... }", // optional
  options: [
    "<stdlib.h>",
    "<stdio.h>",
    "<string.h>",
    "<math.h>"
  ],
  correctAnswerIndex: 1, // 0-based index (0 = A, 1 = B, 2 = C, 3 = D)
  explanation: "<stdio.h> contains the standard I/O declarations."
}
```

### 2. Fill in the Blanks Question
```typescript
{
  id: "custom-fib-1",
  tier: 2,
  type: "fill-blank",
  topic: "Pointers",
  question: "Fill in the missing tokens to swap two integers.",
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
      hint: "Dereference symbol"
    },
    {
      id: "b2",
      placeholder: "dereference",
      expectedAnswer: "*",
      acceptableAnswers: ["*"],
      hint: "Target memory write"
    }
  ],
  explanation: "Dereferencing * accesses the memory address."
}
```

### 3. Make Your Own Code (Code Challenge)
```typescript
{
  id: "custom-code-1",
  tier: 5,
  type: "code-challenge",
  topic: "Loops & Accumulation",
  question: "Write a C program that prints the factorial of N.",
  problemDescription: "Read integer N from stdin and print its factorial.",
  starterCode: `#include <stdio.h>

int main() {
    int n;
    // Your code here
    return 0;
}`,
  solutionTemplate: `...`,
  testCases: [
    {
      input: "5\\n",
      expectedOutput: "120\\n",
      description: "Factorial of 5"
    },
    {
      input: "0\\n",
      expectedOutput: "1\\n",
      description: "Factorial of 0"
    }
  ],
  rubric: "Checks edge cases for 0 and negative inputs."
}
```

---

##  Live GCC & AI Code Checker
When players submit their code for a **Code Challenge**:
1. **Real GCC Execution**: Code is compiled using GCC (`gcc -O2 -Wall`) and run in a safe sandbox against all test cases.
2. **Gemini AI Evaluation**: If an API key is provided, Gemini analyzes:
   - Code correctness & syntax accuracy (0–100%)
   - Memory management & pointer safety (checks for leaks, dangling pointers)
   - Edge case handling
   - Code style and optimal algorithmic approach
