import React from 'react';
import { Sparkles, SplitSquareVertical, Hourglass } from 'lucide-react';
import { LifelineState, QuestionType } from '@/types/game';

interface LifelinesProps {
  lifelines: LifelineState;
  questionType: QuestionType;
  onUseFiftyFifty: () => void;
  onUseAiHint: () => void;
  onUseTimeFreeze: () => void;
  disabled?: boolean;
}

export const Lifelines: React.FC<LifelinesProps> = ({
  lifelines,
  questionType,
  onUseFiftyFifty,
  onUseAiHint,
  onUseTimeFreeze,
  disabled = false,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-xs uppercase font-bold tracking-wider text-slate-400">Lifelines:</span>
      
      {/* 50:50 Lifeline */}
      <button
        onClick={onUseFiftyFifty}
        disabled={disabled || !lifelines.fiftyFifty || questionType !== 'mcq'}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-sm ${
          !lifelines.fiftyFifty || questionType !== 'mcq'
            ? 'bg-slate-900/40 border-slate-800 text-slate-600 line-through cursor-not-allowed'
            : 'bg-gradient-to-r from-cyan-950 to-slate-900 border-cyan-500/50 text-cyan-300 hover:border-cyan-400 hover:shadow-glow-cyan active:scale-95'
        }`}
        title={
          questionType !== 'mcq'
            ? '50:50 is only available on Multiple Choice questions'
            : !lifelines.fiftyFifty
            ? 'Already used'
            : 'Eliminate two incorrect answers'
        }
      >
        <SplitSquareVertical className="w-4 h-4 text-cyan-400" />
        <span>50 : 50</span>
      </button>

      {/* Ask AI Lifeline */}
      <button
        onClick={onUseAiHint}
        disabled={disabled || !lifelines.aiHint}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-sm ${
          !lifelines.aiHint
            ? 'bg-slate-900/40 border-slate-800 text-slate-600 line-through cursor-not-allowed'
            : 'bg-gradient-to-r from-purple-950 to-slate-900 border-purple-500/50 text-purple-300 hover:border-purple-400 hover:shadow-purple-500/30 active:scale-95'
        }`}
        title={!lifelines.aiHint ? 'Already used' : 'Ask AI Lifeline for a smart clue'}
      >
        <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
        <span>Ask AI Host</span>
      </button>

      {/* Time Freeze Lifeline */}
      <button
        onClick={onUseTimeFreeze}
        disabled={disabled || !lifelines.timeFreeze}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-sm ${
          !lifelines.timeFreeze
            ? 'bg-slate-900/40 border-slate-800 text-slate-600 line-through cursor-not-allowed'
            : 'bg-gradient-to-r from-amber-950 to-slate-900 border-amber-500/50 text-amber-300 hover:border-amber-400 hover:shadow-glow-gold active:scale-95'
        }`}
        title={!lifelines.timeFreeze ? 'Already used' : 'Freeze timer for 45 extra seconds'}
      >
        <Hourglass className="w-4 h-4 text-amber-400" />
        <span>+45s Freeze</span>
      </button>
    </div>
  );
};
