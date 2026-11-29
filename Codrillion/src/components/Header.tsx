import React from 'react';
import { Volume2, VolumeX, Settings, RotateCcw, Clock, ShieldCheck, Crown, CalendarDays } from 'lucide-react';
import { PRIZE_LADDER } from '@/types/game';

interface HeaderProps {
  currentTier: number;
  timeRemaining: number;
  timerEnabled: boolean;
  soundMuted: boolean;
  dailyCountdown: string; // e.g. "12:34:56 until reset"
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onRestartGame: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTier,
  timeRemaining,
  timerEnabled,
  soundMuted,
  dailyCountdown,
  onToggleSound,
  onOpenSettings,
  onRestartGame,
}) => {
  const currentPrize = PRIZE_LADDER.find((p) => p.tier === currentTier) || PRIZE_LADDER[0];

  return (
    <header className="w-full bg-slate-950/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40 px-4 py-3">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 via-amber-600 to-yellow-600 text-slate-950 font-black text-xl shadow-glow-gold border border-amber-300/40">
            C
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl md:text-2xl font-black tracking-wider bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-500 bg-clip-text text-transparent">
                CODRILLION
              </h1>
              <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800">
                C Edition
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">Who Wants to Be a Codrillionaire?</p>
          </div>
        </div>

        {/* Current Prize & Timer Status */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Daily Reset Countdown */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-400">
            <CalendarDays className="w-3.5 h-3.5 text-purple-400" />
            <span className="font-mono text-purple-300">{dailyCountdown}</span>
          </div>

          {/* Active Prize Ladder indicator */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
            <div className="text-right">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Playing For</span>
              <span className="text-base font-extrabold text-amber-400 tracking-wide font-mono">
                {currentPrize.formattedPrize}
              </span>
            </div>
            {currentPrize.tier === 8 ? (
              <Crown className="w-5 h-5 text-amber-400 animate-bounce" />
            ) : currentPrize.isSafeHaven ? (
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            ) : null}
          </div>

          {/* Timer */}
          {timerEnabled && (
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono font-bold text-sm transition-all ${
                timeRemaining <= 15
                  ? 'bg-red-950/80 border-red-500 text-red-400 animate-pulse'
                  : 'bg-slate-900 border-slate-800 text-slate-200'
              }`}
            >
              <Clock className={`w-4 h-4 ${timeRemaining <= 15 ? 'text-red-400' : 'text-cyan-400'}`} />
              <span>{timeRemaining}s</span>
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-500 text-slate-300 hover:text-amber-400 transition-all"
            title="Game & AI Settings"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            onClick={onToggleSound}
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-slate-100 transition-all"
            title={soundMuted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {soundMuted ? <VolumeX className="w-4 h-4 text-slate-500" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>

          <button
            onClick={onRestartGame}
            className="p-2 rounded-lg bg-slate-900 hover:bg-rose-950 border border-slate-700 hover:border-rose-500 text-slate-300 hover:text-rose-400 transition-all"
            title="Restart Game"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
