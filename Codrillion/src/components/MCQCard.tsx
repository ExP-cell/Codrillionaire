import React, { useState } from 'react';
import { MCQQuestion } from '@/types/game';
import { sounds } from '@/utils/soundEffects';
import { CheckCircle2, XCircle, ArrowRight, HelpCircle } from 'lucide-react';

interface MCQCardProps {
  question: MCQQuestion;
  eliminatedOptions: number[]; // indices of 50:50 eliminated options
  onAnswerSubmit: (isCorrect: boolean) => void;
  disabled?: boolean;
}

export const MCQCard: React.FC<MCQCardProps> = ({
  question,
  eliminatedOptions,
  onAnswerSubmit,
  disabled = false,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [hasEvaluated, setHasEvaluated] = useState<boolean>(false);

  const optionLabels = ['A', 'B', 'C', 'D'];

  const handleSelect = (index: number) => {
    if (isLocked || disabled || eliminatedOptions.includes(index)) return;
    sounds.playSelect();
    setSelectedIndex(index);
  };

  const handleLockIn = () => {
    if (selectedIndex === null || isLocked || disabled) return;
    setIsLocked(true);
    sounds.playLockIn();

    // Dramatic delay of 700ms like the game show
    setTimeout(() => {
      const isCorrect = selectedIndex === question.correctAnswerIndex;
      setHasEvaluated(true);
      if (isCorrect) {
        sounds.playCorrect();
      } else {
        sounds.playWrong();
      }
    }, 700);
  };

  const handleContinue = () => {
    if (selectedIndex === null) return;
    const isCorrect = selectedIndex === question.correctAnswerIndex;
    onAnswerSubmit(isCorrect);
  };

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Question Prompt */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-cyan-950 text-cyan-400 border border-cyan-800">
            {question.topic}
          </span>
          <span className="text-xs font-medium text-slate-400">Multiple Choice</span>
        </div>
        <h3 className="text-lg md:text-xl font-bold text-slate-100 leading-snug">
          {question.question}
        </h3>

        {/* Optional Code Snippet */}
        {question.codeSnippet && (
          <div className="mt-4 rounded-xl bg-slate-950 border border-slate-800 p-4 font-mono text-xs md:text-sm text-cyan-300 overflow-x-auto shadow-inner">
            <pre>{question.codeSnippet}</pre>
          </div>
        )}
      </div>

      {/* 4 Choices (A, B, C, D) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {question.options.map((option, idx) => {
          const isEliminated = eliminatedOptions.includes(idx);
          const isSelected = selectedIndex === idx;
          const isCorrect = idx === question.correctAnswerIndex;

          let btnClass = 'bg-slate-900/80 border-slate-800 text-slate-200 hover:border-slate-700 hover:bg-slate-800/80';

          if (isEliminated) {
            btnClass = 'bg-slate-950/30 border-slate-900 text-slate-700 opacity-25 cursor-not-allowed pointer-events-none line-through';
          } else if (hasEvaluated) {
            if (isCorrect) {
              btnClass = 'bg-emerald-950/80 border-emerald-500 text-emerald-200 shadow-glow-green font-bold animate-pulse';
            } else if (isSelected) {
              btnClass = 'bg-rose-950/80 border-rose-500 text-rose-200 font-bold';
            } else {
              btnClass = 'bg-slate-950/50 border-slate-800 text-slate-500';
            }
          } else if (isLocked && isSelected) {
            btnClass = 'bg-amber-950/80 border-amber-400 text-amber-200 shadow-glow-gold animate-pulse font-bold';
          } else if (isSelected) {
            btnClass = 'bg-amber-950/60 border-amber-500 text-amber-300 shadow-glow-gold font-semibold';
          }

          return (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              disabled={disabled || isLocked || isEliminated}
              className={`flex items-center gap-3 p-4 rounded-xl border text-left text-sm md:text-base transition-all duration-200 ${btnClass} active:scale-[0.99]`}
            >
              <div
                className={`flex items-center justify-center w-7 h-7 rounded-lg font-mono text-xs font-black shrink-0 ${
                  hasEvaluated && isCorrect
                    ? 'bg-emerald-500 text-slate-950'
                    : hasEvaluated && isSelected
                    ? 'bg-rose-500 text-white'
                    : isSelected
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {optionLabels[idx]}
              </div>
              <span className="flex-1 font-mono">{option}</span>
            </button>
          );
        })}
      </div>

      {/* Lock In or Continue Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-2">
        <div className="text-xs text-slate-400 flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-slate-500" />
          <span>Select your answer, then lock in to verify.</span>
        </div>

        {!hasEvaluated ? (
          <button
            onClick={handleLockIn}
            disabled={selectedIndex === null || isLocked || disabled}
            className={`w-full sm:w-auto px-8 py-3 rounded-xl font-bold text-sm tracking-wider uppercase transition-all duration-200 ${
              selectedIndex === null || isLocked || disabled
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
                : 'bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-black shadow-glow-gold active:scale-95'
            }`}
          >
            {isLocked ? 'Locking in...' : 'Lock In Answer'}
          </button>
        ) : (
          <button
            onClick={handleContinue}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-black text-sm tracking-wider uppercase bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-glow-cyan active:scale-95 transition-all"
          >
            <span>Proceed</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Post-Answer Explanation Box */}
      {hasEvaluated && (
        <div
          className={`p-4 rounded-xl border animate-fade-in ${
            selectedIndex === question.correctAnswerIndex
              ? 'bg-emerald-950/40 border-emerald-600/50 text-emerald-200'
              : 'bg-rose-950/40 border-rose-600/50 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2 font-bold mb-1">
            {selectedIndex === question.correctAnswerIndex ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>CORRECT!</span>
              </>
            ) : (
              <>
                <XCircle className="w-5 h-5 text-rose-400" />
                <span>INCORRECT! Correct Answer: Option {optionLabels[question.correctAnswerIndex]}</span>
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
