import React from 'react';
import { PRIZE_LADDER } from '@/types/game';
import { Trophy, XCircle, CheckCircle2, CalendarDays, Crown } from 'lucide-react';

interface GameResultsModalProps {
  isOpen: boolean;
  correctCount: number;
  totalCount: number;
  wrongQuestionIndices: number[];
}

export const GameResultsModal: React.FC<GameResultsModalProps> = ({
  isOpen,
  correctCount,
  totalCount,
  wrongQuestionIndices,
}) => {
  if (!isOpen) return null;

  // Find the prize level based on how many they got correct
  // correctCount maps to the tier (1-indexed) in the prize ladder
  const prizeLevel = PRIZE_LADDER.find((p) => p.tier === correctCount) || null;
  const isPerfect = correctCount === totalCount;
  const scorePercent = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  // Determine rating label & color
  let ratingLabel = 'Better Luck Tomorrow!';
  let ratingColor = 'text-rose-400';
  if (isPerfect) {
    ratingLabel = '🏆 CODRILLIONAIRE GRANDMASTER!';
    ratingColor = 'text-amber-400';
  } else if (correctCount >= 7) {
    ratingLabel = 'Outstanding Performance!';
    ratingColor = 'text-emerald-400';
  } else if (correctCount >= 5) {
    ratingLabel = 'Solid Knowledge!';
    ratingColor = 'text-cyan-400';
  } else if (correctCount >= 3) {
    ratingLabel = 'Keep Practicing!';
    ratingColor = 'text-amber-400';
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-md bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl text-center overflow-hidden">
        {/* Decorative glow */}
        {isPerfect && (
          <>
            <div className="absolute -top-20 -left-20 w-48 h-48 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -right-20 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
          </>
        )}

        {/* Icon */}
        <div className="flex justify-center mb-4">
          <div className={`p-3.5 rounded-2xl border ${
            isPerfect
              ? 'bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 border-amber-300/40 shadow-glow-gold animate-bounce'
              : correctCount >= 5
              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
              : 'bg-slate-800/60 text-slate-400 border-slate-700'
          }`}>
            {isPerfect ? <Crown className="w-10 h-10" /> : <Trophy className="w-10 h-10" />}
          </div>
        </div>

        {/* Rating */}
        <h3 className={`text-xl font-black mb-1 ${ratingColor}`}>
          {ratingLabel}
        </h3>

        {/* Score */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 my-5">
          <div className="text-xs uppercase tracking-wider text-slate-400 mb-2 font-mono">
            Final Score
          </div>
          <div className="text-5xl font-black font-mono text-white mb-1">
            {correctCount}<span className="text-slate-500 text-2xl">/{totalCount}</span>
          </div>
          <div className="text-sm font-bold text-slate-400">
            {scorePercent}% Correct
          </div>
        </div>

        {/* Prize Earned */}
        {prizeLevel && correctCount > 0 && (
          <div className={`border rounded-2xl p-4 mb-5 ${
            isPerfect
              ? 'bg-amber-950/40 border-amber-500/50'
              : 'bg-slate-900/80 border-slate-800'
          }`}>
            <div className="text-xs uppercase tracking-wider text-slate-400 mb-1 font-mono">
              Prize Earned
            </div>
            <div className={`text-2xl font-black font-mono ${
              isPerfect ? 'text-amber-400' : 'text-cyan-300'
            }`}>
              {prizeLevel.formattedPrize}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {prizeLevel.label}
            </div>
          </div>
        )}

        {correctCount === 0 && (
          <div className="bg-rose-950/30 border border-rose-800/50 rounded-2xl p-4 mb-5">
            <div className="text-xs uppercase tracking-wider text-slate-400 mb-1 font-mono">
              Prize Earned
            </div>
            <div className="text-2xl font-black font-mono text-rose-400">
              $0
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              No correct answers
            </div>
          </div>
        )}

        {/* Question results breakdown */}
        <div className="flex flex-wrap justify-center gap-2 mb-5">
          {Array.from({ length: totalCount }, (_, i) => {
            const isWrong = wrongQuestionIndices.includes(i);
            return (
              <div
                key={i}
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-black border ${
                  isWrong
                    ? 'bg-rose-950/60 border-rose-500/50 text-rose-400'
                    : 'bg-emerald-950/60 border-emerald-500/50 text-emerald-400'
                }`}
                title={`Question ${i + 1}: ${isWrong ? 'Wrong' : 'Correct'}`}
              >
                {isWrong ? (
                  <XCircle className="w-4 h-4" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
              </div>
            );
          })}
        </div>

        {/* Daily message */}
        <div className="text-xs text-slate-500 flex items-center justify-center gap-1.5">
          <CalendarDays className="w-3.5 h-3.5 text-purple-400" />
          <span>New questions at midnight GMT+8</span>
        </div>
      </div>
    </div>
  );
};
