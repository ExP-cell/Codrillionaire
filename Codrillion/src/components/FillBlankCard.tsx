import React, { useState } from 'react';
import { FillBlankQuestion } from '@/types/game';
import { sounds } from '@/utils/soundEffects';
import { CheckCircle2, XCircle, ArrowRight, HelpCircle, Lightbulb } from 'lucide-react';

interface FillBlankCardProps {
  question: FillBlankQuestion;
  onAnswerSubmit: (isCorrect: boolean) => void;
  disabled?: boolean;
}

export const FillBlankCard: React.FC<FillBlankCardProps> = ({
  question,
  onAnswerSubmit,
  disabled = false,
}) => {
  // Store values for each blank: key is index
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [activeHints, setActiveHints] = useState<Record<string, boolean>>({});
  const [hasEvaluated, setHasEvaluated] = useState<boolean>(false);
  const [blankResults, setBlankResults] = useState<Record<string, boolean>>({});
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  const handleInputChange = (id: string, value: string) => {
    if (hasEvaluated || disabled) return;
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const toggleHint = (id: string) => {
    setActiveHints((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleVerify = () => {
    if (disabled || hasEvaluated) return;
    sounds.playLockIn();

    const results: Record<string, boolean> = {};
    let allCorrect = true;

    question.blanks.forEach((blank, idx) => {
      const userVal = (answers[blank.id] || '').trim();
      const acceptable = [blank.expectedAnswer, ...(blank.acceptableAnswers || [])].map((s) => s.trim());
      const isMatch = acceptable.includes(userVal);
      results[blank.id] = isMatch;
      if (!isMatch) allCorrect = false;
    });

    setBlankResults(results);
    setIsSuccess(allCorrect);
    setHasEvaluated(true);

    if (allCorrect) {
      sounds.playCorrect();
    } else {
      sounds.playWrong();
    }
  };

  const handleProceed = () => {
    onAnswerSubmit(isSuccess);
  };

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Question Prompt */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-purple-950 text-purple-400 border border-purple-800">
            {question.topic}
          </span>
          <span className="text-xs font-medium text-slate-400">Fill in the Blanks</span>
        </div>
        <h3 className="text-lg md:text-xl font-bold text-slate-100 leading-snug">
          {question.question}
        </h3>

        {/* Code Snippet with Highlighted Blank Markers */}
        <div className="mt-4 rounded-xl bg-slate-950 border border-slate-800 p-4 font-mono text-xs md:text-sm text-cyan-300 overflow-x-auto shadow-inner leading-relaxed">
          <pre>
            {question.templateCode.split('\n').map((line, i) => {
              // Highlight placeholder tokens
              const parts = line.split(/(___BLANK_\d+___)/g);
              return (
                <div key={i}>
                  {parts.map((part, pIdx) => {
                    const match = part.match(/___BLANK_(\d+)___/);
                    if (match) {
                      const blankNum = match[1];
                      return (
                        <span
                          key={pIdx}
                          className="px-2 py-0.5 mx-1 rounded bg-purple-900/70 border border-purple-500/60 text-purple-200 font-bold"
                        >
                          [Blank #{blankNum}]
                        </span>
                      );
                    }
                    return <span key={pIdx}>{part}</span>;
                  })}
                </div>
              );
            })}
          </pre>
        </div>
      </div>

      {/* Interactive Blank Inputs */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Your Code Inputs:
        </h4>
        <div className="space-y-4">
          {question.blanks.map((blank, index) => {
            const blankId = blank.id;
            const userVal = answers[blankId] || '';
            const isCorrect = blankResults[blankId];

            let inputBorder = 'border-slate-700 focus:border-cyan-500';
            if (hasEvaluated) {
              inputBorder = isCorrect
                ? 'border-emerald-500 bg-emerald-950/30 text-emerald-300'
                : 'border-rose-500 bg-rose-950/30 text-rose-300';
            }

            return (
              <div
                key={blankId}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-slate-800 text-purple-400 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                    #{index + 1}
                  </span>
                  <div>
                    <span className="text-xs text-slate-400 block font-mono">
                      Target: {blank.placeholder}
                    </span>
                    {blank.hint && (
                      <button
                        onClick={() => toggleHint(blankId)}
                        className="text-[11px] text-amber-400/80 hover:text-amber-300 flex items-center gap-1 mt-0.5"
                      >
                        <Lightbulb className="w-3 h-3" />
                        <span>{activeHints[blankId] ? 'Hide hint' : 'Show hint'}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={userVal}
                    onChange={(e) => handleInputChange(blankId, e.target.value)}
                    disabled={hasEvaluated || disabled}
                    placeholder={`Enter code token`}
                    className={`px-3 py-2 rounded-lg bg-slate-900 border font-mono text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none transition-all w-full sm:w-64 ${inputBorder}`}
                  />
                  {hasEvaluated && (
                    <div className="shrink-0">
                      {isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-400" />
                      )}
                    </div>
                  )}
                </div>

                {/* Expanded Hint */}
                {activeHints[blankId] && blank.hint && (
                  <div className="w-full text-xs text-amber-300/90 bg-amber-950/30 border border-amber-900/40 p-2.5 rounded-lg mt-2 font-mono">
                    💡 Hint: {blank.hint}
                  </div>
                )}

                {/* Show Correct answer on failure */}
                {hasEvaluated && !isCorrect && (
                  <div className="w-full text-xs text-rose-300 bg-rose-950/40 border border-rose-900/40 p-2 rounded-lg mt-1 font-mono">
                    Expected: <span className="font-bold underline">{blank.expectedAnswer}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Verification / Proceed Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-xs text-slate-400 flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-slate-500" />
          <span>Fill in all blanks with exact C syntax, then click Verify.</span>
        </div>

        {!hasEvaluated ? (
          <button
            onClick={handleVerify}
            disabled={disabled || Object.keys(answers).length < question.blanks.length}
            className={`w-full sm:w-auto px-8 py-3 rounded-xl font-bold text-sm tracking-wider uppercase transition-all duration-200 ${
              Object.keys(answers).length < question.blanks.length || disabled
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
                : 'bg-gradient-to-r from-purple-500 via-indigo-500 to-purple-600 hover:from-purple-400 hover:to-indigo-500 text-white font-black shadow-glow-cyan active:scale-95'
            }`}
          >
            Verify Code
          </button>
        ) : (
          <button
            onClick={handleProceed}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-black text-sm tracking-wider uppercase bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-glow-cyan active:scale-95 transition-all"
          >
            <span>Proceed</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Explanation after verification */}
      {hasEvaluated && (
        <div
          className={`p-4 rounded-xl border animate-fade-in ${
            isSuccess
              ? 'bg-emerald-950/40 border-emerald-600/50 text-emerald-200'
              : 'bg-rose-950/40 border-rose-600/50 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2 font-bold mb-1">
            {isSuccess ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>EXCELLENT! All blanks filled accurately!</span>
              </>
            ) : (
              <>
                <XCircle className="w-5 h-5 text-rose-400" />
                <span>Some blanks were incorrect. Review the solutions above.</span>
              </>
            )}
          </div>
          <p className="text-xs md:text-sm text-slate-300 mt-2 font-sans leading-relaxed">
            {question.explanation}
          </p>
        </div>
      )}
    </div>
  );
};
