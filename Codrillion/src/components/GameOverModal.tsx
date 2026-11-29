import React from 'react';
import { RotateCcw, AlertOctagon, ShieldCheck } from 'lucide-react';
import { PRIZE_LADDER } from '@/types/game';

interface GameOverModalProps {
  isOpen: boolean;
  failedTier: number;
  onPlayAgain: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  failedTier,
  onPlayAgain,
}) => {
  if (!isOpen) return null;

  // Calculate guaranteed safe haven prize:
  // With 8 questions, safe haven is at tier 4 (8 / 2 = 4)
  // Tiers 1-4: $0
  // Tiers 5-8: $5,000 (Safe Haven at tier 4)
  let safeHavenPrize = '$0';
  let safeHavenTier = 0;

  if (failedTier > 4) {
    safeHavenPrize = '$5,000';
    safeHavenTier = 4;
  }

  const reachedLevel = PRIZE_LADDER.find((p) => p.tier === failedTier);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-md bg-gradient-to-b from-slate-900 to-slate-950 border border-rose-500/50 rounded-3xl p-6 sm:p-8 shadow-2xl text-center overflow-hidden">
        <div className="flex justify-center mb-4">
          <div className="p-3.5 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
            <AlertOctagon className="w-10 h-10" />
          </div>
        </div>

        <h3 className="text-2xl font-black text-white mb-1">GAME OVER</h3>
        <p className="text-xs text-slate-400 mb-5">
          Eliminated on Tier {failedTier} ({reachedLevel?.formattedPrize})
        </p>

        {/* Guaranteed Walk-Away Prize */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 mb-6">
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 mb-1">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span>Guaranteed Safe Haven Bank</span>
          </div>
          <div className="text-2xl font-black font-mono text-cyan-300">
            {safeHavenPrize}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {safeHavenTier > 0
              ? `Locked in from reaching Safe Haven Milestone at Tier ${safeHavenTier}`
              : 'Did not reach Safe Haven (Tier 4)'}
          </p>
        </div>

        <button
          onClick={onPlayAgain}
          className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-2xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg transition-all active:scale-95"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Try Again</span>
        </button>
      </div>
    </div>
  );
};
