import React, { useState } from 'react';
import { CodeChallengeQuestion, AIReviewResult, CompileExecutionResult } from '@/types/game';
import { sounds } from '@/utils/soundEffects';
import {
  Play,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Terminal,
  BrainCircuit,
  ArrowRight,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface CodeChallengeCardProps {
  question: CodeChallengeQuestion;
  userApiKey?: string;
  onAnswerSubmit: (isCorrect: boolean) => void;
  disabled?: boolean;
}

export const CodeChallengeCard: React.FC<CodeChallengeCardProps> = ({
  question,
  userApiKey,
  onAnswerSubmit,
  disabled = false,
}) => {
  const [code, setCode] = useState<string>(question.starterCode);
  const [isCompiling, setIsCompiling] = useState<boolean>(false);
  const [isAiEvaluating, setIsAiEvaluating] = useState<boolean>(false);
  const [compileResult, setCompileResult] = useState<CompileExecutionResult | null>(null);
  const [aiResult, setAiResult] = useState<AIReviewResult | null>(null);
  const [activeTab, setActiveTab] = useState<'tests' | 'ai' | 'compiler'>('tests');
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);
  const [showProblemDetails, setShowProblemDetails] = useState<boolean>(true);

  // Tab key support in textarea
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const newCode = code.substring(0, start) + '    ' + code.substring(end);
      setCode(newCode);
      // Restore cursor position
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      }, 0);
    }
  };

  const handleResetCode = () => {
    if (confirm('Reset code back to starting template?')) {
      setCode(question.starterCode);
      setCompileResult(null);
      setAiResult(null);
    }
  };

  // 1. Run local GCC tests
  const handleRunGcc = async (): Promise<CompileExecutionResult | null> => {
    setIsCompiling(true);
    sounds.playSelect();

    try {
      const res = await fetch('/api/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          testCases: question.testCases,
        }),
      });

      const data: CompileExecutionResult = await res.json();
      setCompileResult(data);
      setActiveTab('tests');

      if (data.success) {
        sounds.playCorrect();
      } else {
        sounds.playWrong();
      }
      return data;
    } catch (err) {
      console.error('Compilation failed:', err);
      sounds.playWrong();
      return null;
    } finally {
      setIsCompiling(false);
    }
  };

  // 2. Run GCC + AI Evaluation
  const handleAiEvaluate = async () => {
    setIsAiEvaluating(true);
    sounds.playLockIn();

    try {
      // First compile & test
      const compRes = await handleRunGcc();

      // Now call AI evaluation
      const res = await fetch('/api/ai-evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          questionTitle: question.topic,
          problemDescription: question.problemDescription,
          rubric: question.rubric,
          apiKey: userApiKey,
          compileResult: compRes || undefined,
        }),
      });

      const aiData: AIReviewResult = await res.json();
      setAiResult(aiData);
      setActiveTab('ai');

      if (aiData.accuracyScore >= 80) {
        sounds.playCorrect();
      } else {
        sounds.playWrong();
      }
    } catch (err) {
      console.error('AI evaluation failed:', err);
      sounds.playWrong();
    } finally {
      setIsAiEvaluating(false);
    }
  };

  const handleFinalSubmit = (pass: boolean) => {
    setHasSubmitted(true);
    onAnswerSubmit(pass);
  };

  const lineCount = code.split('\n').length;
  const isPassingScore = (aiResult && aiResult.accuracyScore >= 75) || (compileResult && compileResult.success);

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Problem Specification Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-amber-950 text-amber-400 border border-amber-800">
              {question.topic}
            </span>
            <span className="text-xs font-medium text-slate-400">Make Your Own Code</span>
          </div>

          <button
            onClick={() => setShowProblemDetails(!showProblemDetails)}
            className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1"
          >
            <span>{showProblemDetails ? 'Collapse Description' : 'Expand Description'}</span>
            {showProblemDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        <h3 className="text-lg md:text-xl font-bold text-slate-100 leading-snug">
          {question.question}
        </h3>

        {showProblemDetails && (
          <div className="mt-4 space-y-3 text-xs md:text-sm text-slate-300 leading-relaxed font-sans bg-slate-950/50 p-4 rounded-xl border border-slate-800/80">
            <div className="whitespace-pre-line">{question.problemDescription}</div>

            {question.rubric && (
              <div className="pt-2 border-t border-slate-800/60 text-xs text-amber-300/90 flex items-start gap-1.5">
                <ShieldCheck className="w-4 h-4 shrink-0 text-amber-400" />
                <span><strong>AI Rubric:</strong> {question.rubric}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Code Editor Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 px-4 py-2.5 rounded-t-2xl border border-b-0 border-slate-800">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
            solution.c
          </span>
          <span className="text-[11px] text-slate-500 font-mono">({lineCount} lines)</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetCode}
            disabled={disabled || isCompiling || isAiEvaluating}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all"
            title="Reset to starter code"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            onClick={() => handleRunGcc()}
            disabled={disabled || isCompiling || isAiEvaluating}
            className="flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-700/60 transition-all hover:shadow-glow-cyan active:scale-95"
            title="Compile using GCC and run test suites"
          >
            {isCompiling ? (
              <div className="w-3.5 h-3.5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5 text-cyan-400 fill-cyan-400" />
            )}
            <span>{isCompiling ? 'Compiling...' : 'Run Tests (GCC)'}</span>
          </button>

          <button
            onClick={handleAiEvaluate}
            disabled={disabled || isCompiling || isAiEvaluating}
            className="flex items-center gap-1.5 px-4 py-1 text-xs font-bold rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md transition-all active:scale-95"
            title="Run GCC tests + Gemini AI accuracy score"
          >
            {isAiEvaluating ? (
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            )}
            <span>{isAiEvaluating ? 'AI Evaluating...' : 'AI Accuracy Check'}</span>
          </button>
        </div>
      </div>

      {/* Code Textarea with Line Numbers */}
      <div className="relative flex bg-slate-950 border border-slate-800 rounded-b-2xl overflow-hidden font-mono text-xs md:text-sm shadow-2xl">
        {/* Line Numbers Column */}
        <div className="select-none py-3 px-3 bg-slate-950 text-slate-600 border-r border-slate-800/80 text-right leading-6 text-xs">
          {Array.from({ length: Math.max(lineCount, 12) }, (_, i) => (
            <div key={i + 1}>{i + 1}</div>
          ))}
        </div>

        {/* Text Area */}
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || isCompiling || isAiEvaluating}
          spellCheck={false}
          className="flex-1 w-full bg-transparent text-slate-100 p-3 leading-6 resize-y min-h-[280px] focus:outline-none placeholder:text-slate-600 font-mono text-xs md:text-sm selection:bg-cyan-500/30"
          placeholder="// Write your C solution here..."
        />
      </div>

      {/* Results Drawer (Tabs: Automated Tests, AI Review, GCC Output) */}
      {(compileResult || aiResult) && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl animate-fade-in">
          {/* Tab Navigation */}
          <div className="flex items-center justify-between px-4 border-b border-slate-800 bg-slate-950/60">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('tests')}
                className={`py-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
                  activeTab === 'tests'
                    ? 'border-cyan-400 text-cyan-300 bg-cyan-950/20'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Test Cases {compileResult ? `(${compileResult.passedTests}/${compileResult.totalTests})` : ''}</span>
              </button>

              <button
                onClick={() => setActiveTab('ai')}
                className={`py-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
                  activeTab === 'ai'
                    ? 'border-purple-400 text-purple-300 bg-purple-950/20'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <BrainCircuit className="w-3.5 h-3.5" />
                <span>AI Accuracy Meter {aiResult ? `(${aiResult.accuracyScore}%)` : ''}</span>
              </button>

              <button
                onClick={() => setActiveTab('compiler')}
                className={`py-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
                  activeTab === 'compiler'
                    ? 'border-amber-400 text-amber-300 bg-amber-950/20'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>GCC Compiler Log</span>
              </button>
            </div>

            {/* Quick Badge */}
            {aiResult && (
              <div
                className={`px-3 py-1 rounded-full text-xs font-mono font-bold ${
                  aiResult.accuracyScore >= 80
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-700'
                    : aiResult.accuracyScore >= 50
                    ? 'bg-amber-950 text-amber-400 border border-amber-700'
                    : 'bg-rose-950 text-rose-400 border border-rose-700'
                }`}
              >
                Accuracy: {aiResult.accuracyScore}%
              </div>
            )}
          </div>

          {/* Tab Content */}
          <div className="p-5">
            {/* Tab 1: Test Cases */}
            {activeTab === 'tests' && (
              <div className="space-y-3">
                {compileResult?.testCaseResults.length ? (
                  compileResult.testCaseResults.map((tc, idx) => (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-xl border text-xs font-mono ${
                        tc.passed
                          ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-200'
                          : 'bg-rose-950/30 border-rose-800/60 text-rose-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 font-bold">
                          {tc.passed ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-400" />
                          )}
                          <span>Test Case #{idx + 1}: {tc.description}</span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            tc.passed ? 'bg-emerald-900 text-emerald-300' : 'bg-rose-900 text-rose-300'
                          }`}
                        >
                          {tc.passed ? 'PASSED' : 'FAILED'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
                        <div>
                          <span className="text-slate-400 block font-semibold">Expected Output:</span>
                          <pre className="text-slate-200 whitespace-pre-wrap">{tc.expectedOutput}</pre>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-semibold">Actual Output:</span>
                          <pre className={tc.passed ? 'text-emerald-400' : 'text-rose-400'}>
                            {tc.actualOutput || '(no output)'}
                          </pre>
                        </div>
                      </div>

                      {tc.error && (
                        <div className="mt-2 text-rose-400 text-[11px] bg-rose-950/40 p-2 rounded border border-rose-900/50">
                          <strong>Error:</strong> {tc.error}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-slate-400 p-4 text-center">
                    {compileResult?.compiled === false
                      ? 'Code failed to compile. Inspect the GCC Compiler Log tab.'
                      : 'No test case results yet. Click "Run Tests (GCC)".'}
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: AI Review & Accuracy Score */}
            {activeTab === 'ai' && (
              <div className="space-y-4">
                {aiResult ? (
                  <>
                    {/* Score Bar & Summary */}
                    <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <div className="flex flex-col items-center justify-center w-24 h-24 rounded-full bg-slate-900 border-4 border-purple-500/80 shadow-glow-cyan shrink-0">
                        <span className="text-2xl font-black text-purple-300 font-mono">
                          {aiResult.accuracyScore}%
                        </span>
                        <span className="text-[9px] uppercase tracking-wider text-slate-400">Score</span>
                      </div>

                      <div className="flex-1 text-center sm:text-left">
                        <h4 className="text-sm font-bold text-slate-100 flex items-center justify-center sm:justify-start gap-1.5">
                          <Sparkles className="w-4 h-4 text-amber-400" />
                          <span>AI Judge Verdict</span>
                          {aiResult.isAiGenerated && (
                            <span className="text-[10px] text-purple-400 font-mono px-2 py-0.5 rounded-full bg-purple-950/80 border border-purple-800 ml-1">
                              Gemini
                            </span>
                          )}
                        </h4>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          {aiResult.summary}
                        </p>
                      </div>
                    </div>

                    {/* Strengths & Improvements */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="bg-emerald-950/20 border border-emerald-900/40 rounded-xl p-3.5">
                        <h5 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 mb-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Code Strengths</span>
                        </h5>
                        <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                          {aiResult.strengths.map((str, i) => (
                            <li key={i}>{str}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-amber-950/20 border border-amber-900/40 rounded-xl p-3.5">
                        <h5 className="text-xs font-bold text-amber-400 flex items-center gap-1.5 mb-2">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                          <span>Areas for Improvement</span>
                        </h5>
                        <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                          {aiResult.improvements.map((imp, i) => (
                            <li key={i}>{imp}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Critique Text */}
                    {aiResult.codeCritique && (
                      <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 text-xs text-slate-400 leading-relaxed">
                        <strong className="text-slate-300 block mb-1">Detailed Technical Critique:</strong>
                        {aiResult.codeCritique}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-xs text-slate-400 p-4 text-center">
                    Click "AI Accuracy Check" above to generate a comprehensive AI evaluation of your C code!
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: GCC Compiler Log */}
            {activeTab === 'compiler' && (
              <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 font-mono text-xs overflow-x-auto">
                <span className="text-slate-500 block mb-1">// GCC 14.1.0 output:</span>
                <pre
                  className={
                    compileResult?.compiled === false
                      ? 'text-rose-400 whitespace-pre-wrap'
                      : 'text-emerald-400 whitespace-pre-wrap'
                  }
                >
                  {compileResult?.compilerOutput || 'No compiler output generated yet.'}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Submission Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-xs text-slate-400">
          {isPassingScore ? (
            <span className="text-emerald-400 font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Solution verified! Ready to lock in this prize tier.
            </span>
          ) : (
            <span>Run tests and verify your solution before locking in.</span>
          )}
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {!hasSubmitted ? (
            <>
              <button
                onClick={() => handleFinalSubmit(false)}
                disabled={disabled}
                className="w-1/2 sm:w-auto px-4 py-2.5 rounded-xl border border-rose-900/50 hover:bg-rose-950 text-rose-300 text-xs font-bold transition-all"
              >
                Walk Away / Give Up
              </button>

              <button
                onClick={() => handleFinalSubmit(true)}
                disabled={disabled || !isPassingScore}
                className={`w-1/2 sm:w-auto flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-black text-sm tracking-wider uppercase transition-all duration-200 ${
                  !isPassingScore || disabled
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
                    : 'bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black shadow-glow-green active:scale-95'
                }`}
              >
                <span>Lock In Solution</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          ) : (
            <button
              onClick={() => onAnswerSubmit(Boolean(isPassingScore))}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-black text-sm tracking-wider uppercase bg-cyan-600 hover:bg-cyan-500 text-white shadow-glow-cyan active:scale-95"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
