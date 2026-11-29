import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { sounds } from '@/utils/soundEffects';
import { Crown, Sparkles, RotateCcw } from 'lucide-react';

interface VictoryModalProps {
  isOpen: boolean;
  onPlayAgain: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({ isOpen, onPlayAgain }) => {
  useEffect(() => {
    if (isOpen) {
      sounds.playVictory();

      // Confetti burst
      const duration = 4000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 4,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#f59e0b', '#06b6d4', '#10b981', '#ffffff'],
        });
        confetti({
          particleCount: 4,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#f59e0b', '#06b6d4', '#10b981', '#ffffff'],
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-lg bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-amber-400/80 rounded-3xl p-8 shadow-2xl text-center overflow-hidden">
        {/* Glow backdrop */}
        <div className="absolute -top-20 -left-20 w-48 h-48 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="flex justify-center mb-4">
          <div className="relative p-4 rounded-3xl bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 shadow-glow-gold animate-bounce">
            <Crown className="w-12 h-12" />
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 font-bold text-xs uppercase tracking-widest mb-3">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          C CODING GRANDMASTER
        </span>

        <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-2">
          YOU WON{' '}
          <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-500 bg-clip-text text-transparent">
            $1 CODRILLION!
          </span>
        </h2>

        <p className="text-sm text-slate-300 max-w-sm mx-auto leading-relaxed mb-6">
          Incredible mastery! You conquered all 8 daily tiers of C programming questions, memory challenges, and algorithmic tests.
        </p>

        <div className="bg-slate-900/90 border border-amber-500/40 rounded-2xl p-4 mb-6 shadow-inner">
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-mono">
            Final Certified Prize Amount
          </div>
          <div className="text-3xl font-black font-mono text-amber-400 mt-1">
            $1,000,000,000,000,000
          </div>
        </div>

        <button
          onClick={onPlayAgain}
          className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-sm uppercase tracking-wider shadow-glow-gold transition-all active:scale-95"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Play Another Round</span>
        </button>
      </div>
    </div>
  );
};
