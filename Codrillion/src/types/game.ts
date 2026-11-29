export type QuestionType = 'mcq' | 'fill-blank' | 'code-challenge';

export interface BaseQuestion {
  id: string;
  tier: number; // Difficulty tier 1 to 15 (mapped into 8 daily prize slots)
  type: QuestionType;
  topic: string;
  question: string;
  explanation: string;
}

export interface MCQQuestion extends BaseQuestion {
  type: 'mcq';
  codeSnippet?: string;
  options: [string, string, string, string];
  correctAnswerIndex: number; // 0, 1, 2, 3
}

export interface BlankItem {
  id: string;
  placeholder: string;
  expectedAnswer: string;
  acceptableAnswers?: string[];
  hint?: string;
}

export interface FillBlankQuestion extends BaseQuestion {
  type: 'fill-blank';
  templateCode: string; // e.g. "int *arr = (int*)malloc(10 * ___BLANK_1___);"
  blanks: BlankItem[];
}

export interface TestCase {
  input: string;
  expectedOutput: string;
  description: string;
  isHidden?: boolean;
}

export interface CodeChallengeQuestion extends BaseQuestion {
  type: 'code-challenge';
  problemDescription: string;
  starterCode: string;
  solutionTemplate?: string;
  testCases: TestCase[];
  rubric?: string;
}

export type Question = MCQQuestion | FillBlankQuestion | CodeChallengeQuestion;

export interface PrizeLevel {
  tier: number;
  prize: number;
  formattedPrize: string;
  isSafeHaven: boolean;
  label: string;
}

export const PRIZE_LADDER: PrizeLevel[] = [
  { tier: 1, prize: 100,              formattedPrize: "$100",          isSafeHaven: false, label: "Novice" },
  { tier: 2, prize: 500,              formattedPrize: "$500",          isSafeHaven: false, label: "Apprentice" },
  { tier: 3, prize: 1000,             formattedPrize: "$1,000",        isSafeHaven: false, label: "Syntax Cadet" },
  { tier: 4, prize: 5000,             formattedPrize: "$5,000",        isSafeHaven: true,  label: "SAFE HAVEN: Loop Master" },
  { tier: 5, prize: 25000,            formattedPrize: "$25,000",       isSafeHaven: false, label: "Function Crafter" },
  { tier: 6, prize: 100000,           formattedPrize: "$100,000",      isSafeHaven: false, label: "Pointer Master" },
  { tier: 7, prize: 500000,           formattedPrize: "$500,000",      isSafeHaven: false, label: "Memory Architect" },
  { tier: 8, prize: 1000000000000000, formattedPrize: "$1 CODRILLION", isSafeHaven: true,  label: "CODRILLIONAIRE GRANDMASTER" },
];

export interface LifelineState {
  fiftyFifty: boolean;
  aiHint: boolean;
  timeFreeze: boolean;
}

export interface TestCaseResult {
  description: string;
  passed: boolean;
  actualOutput: string;
  expectedOutput: string;
  error?: string;
}

export interface CompileExecutionResult {
  success: boolean;
  compiled: boolean;
  compilerOutput: string;
  testCaseResults: TestCaseResult[];
  passedTests: number;
  totalTests: number;
  runtimeError?: string;
}

export interface AIReviewResult {
  accuracyScore: number; // 0 - 100
  compilationSuccess: boolean;
  testCasesPassed: number;
  totalTestCases: number;
  testCaseResults: TestCaseResult[];
  summary: string;
  strengths: string[];
  improvements: string[];
  codeCritique: string;
  compilerOutput: string;
  isAiGenerated: boolean;
}
