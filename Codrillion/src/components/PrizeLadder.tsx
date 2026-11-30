import React from 'react';
import { PRIZE_LADDER, PrizeLevel } from '@/types/game';
import { ShieldCheck, Crown, CheckCircle2, XCircle } from 'lucide-react';

interface PrizeLadderProps {
  currentTier: number;
  correctCount?: number;
  questionResults?: Record<number, 'correct' | 'wrong'>;
}

export const PrizeLadder: React.FC<PrizeLadderProps> = ({ currentTier, correctCount = 0, questionResults = {} }) => {
  // Classic display: Reverse order (8 on top, 1 at bottom)
  const reversedLadder = [...PRIZE_LADDER].reverse();

  return (
    <aside className="w-full lg:w-72 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 backdrop-blur-md shadow-2xl flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Prize Ladder</h2>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
            Tier {currentTier} / 8
          </span>
        </div>

        <div className="space-y-1">
          {reversedLadder.map((level: PrizeLevel) => {
            const isCurrent = level.tier === currentTier;
            const tierIndex = level.tier - 1; // 0-based index
            const result = questionResults[tierIndex];
            const isCompleted = result === 'correct';
            const isFailed = result === 'wrong';
            const isSafeHaven = level.isSafeHaven;
            const isCodrillion = level.tier === 8;

            let rowBg = 'bg-slate-950/40 text-slate-400 border-transparent';
            if (isCurrent && !result) {
              rowBg = 'bg-gradient-to-r from-amber-500/20 to-yellow-500/10 text-amber-300 border-amber-500/60 shadow-glow-gold font-bold scale-[1.02]';
            } else if (isCompleted) {
              rowBg = 'bg-emerald-950/20 text-emerald-400/80 border-emerald-900/30';
            } else if (isFailed) {
              rowBg = 'bg-rose-950/20 text-rose-400/60 border-rose-900/30';
            } else if (isSafeHaven) {
              rowBg = 'bg-slate-800/40 text-slate-200 border-slate-700/60 font-semibold';
            }

            return (
              <div
                key={level.tier}
                className={`flex items-center justify-between px-3 py-1.5 rounded-lg border text-xs transition-all duration-200 ${rowBg}`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-5 font-mono text-[11px] ${
                    isCurrent && !result ? 'text-amber-400 font-black' : isCompleted ? 'text-emerald-500' : isFailed ? 'text-rose-500' : 'text-slate-500'
                  }`}>
                    {String(level.tier).padStart(2, '0')}
                  </span>
                  
                  {isCodrillion ? (
                    <Crown className="w-3.5 h-3.5 text-amber-400" />
                  ) : isSafeHaven ? (
                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                  ) : isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : isFailed ? (
                    <XCircle className="w-3.5 h-3.5 text-rose-400" />
                  ) : (
                    <div className="w-3.5 h-3.5" />
                  )}

                  <span className={`truncate max-w-[100px] text-[11px] ${isCurrent && !result ? 'text-white' : 'text-slate-400'}`}>
                    {isCodrillion ? 'GRAND PRIZE' : level.label.split(':')[0]}
                  </span>
                </div>

                <span
                  className={`font-mono text-right font-extrabold tracking-tight ${
                    isCodrillion
                      ? 'text-amber-300 font-black'
                      : isCurrent && !result
                      ? 'text-amber-400'
                      : isSafeHaven
                      ? 'text-slate-100'
                      : 'text-slate-400'
                  }`}
                >
                  {level.formattedPrize}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 space-y-1">
        {correctCount > 0 && (
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="text-emerald-400 font-bold">
              {correctCount} correct — {PRIZE_LADDER[Math.min(correctCount, PRIZE_LADDER.length) - 1]?.formattedPrize || '$0'}
            </span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span>Safe Haven: $5,000 (Tier 4)</span>
        </div>
        <div className="flex items-center gap-2">
          <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>Grand Prize: $1 CODRILLION (Tier 8)</span>
        </div>
      </div>
    </aside>
  );
};
