'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Question, LifelineState, MCQQuestion } from '@/types/game';
import { DEFAULT_QUESTIONS } from '@/data/defaultQuestions';
import { getSettings, DEFAULT_SETTINGS, UserSettings } from '@/utils/settingsStorage';
import { sounds } from '@/utils/soundEffects';
import {
  DAILY_QUESTION_COUNT,
  getDailyQuestions,
  getMsUntilNextGMT8Midnight,
  formatCountdown,
  getGMT8DateString,
  loadDailyProgress,
  saveDailyProgress,
  DailyProgress,
} from '@/utils/dailyQuestions';

import { Header } from '@/components/Header';
import { PrizeLadder } from '@/components/PrizeLadder';
import { Lifelines } from '@/components/Lifelines';
import { MCQCard } from '@/components/MCQCard';
import { FillBlankCard } from '@/components/FillBlankCard';
import { CodeChallengeCard } from '@/components/CodeChallengeCard';
import { AiHintModal } from '@/components/AiHintModal';
import { SettingsModal } from '@/components/SettingsModal';
import { VictoryModal } from '@/components/VictoryModal';
import { GameOverModal } from '@/components/GameOverModal';

import { CalendarDays, Trophy, Code, CheckCircle2 } from 'lucide-react';

export default function CodrillionApp() {
  // Daily question pool for today (seeded by GMT+8 date)
  const [dailyQuestions, setDailyQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0); // 0–7
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);

  // Map daily slot index (0–7) to PRIZE_LADDER tier (1–8)
  const currentTier = currentIndex + 1;

  // Lifelines reset per game session (not per daily set)
  const [lifelines, setLifelines] = useState<LifelineState>({
    fiftyFifty: true,
    aiHint: true,
    timeFreeze: true,
  });
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([]);

  // Settings & Sound (initialized with defaults to avoid SSR hydration mismatch)
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [soundMuted, setSoundMuted] = useState<boolean>(false);

  // Timer
  const [timeRemaining, setTimeRemaining] = useState<number>(settings.timerDuration || 90);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Daily countdown display (countdown to GMT+8 midnight)
  const [dailyCountdown, setDailyCountdown] = useState<string>('--:--:--');

  // Modals
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showVictory, setShowVictory] = useState<boolean>(false);
  const [showGameOver, setShowGameOver] = useState<boolean>(false);
  const [failedTier, setFailedTier] = useState<number>(1);

  // AI Hint Modal
  const [showAiHint, setShowAiHint] = useState<boolean>(false);
  const [aiHintText, setAiHintText] = useState<string>('');
  const [isAiHintLoading, setIsAiHintLoading] = useState<boolean>(false);
  const [isAiHintAiGenerated, setIsAiHintAiGenerated] = useState<boolean>(false);

  // Daily progress state
  const [dailyProgress, setDailyProgress] = useState<DailyProgress>({
    completedQuestionIds: [],
    currentIndex: 0,
    isComplete: false,
    won: false,
  });
  const [gameStarted, setGameStarted] = useState<boolean>(false);
  const [todayDate, setTodayDate] = useState<string>('');

  // ─── Init daily questions ───────────────────────────────────────────────────
  useEffect(() => {
    const loaded = getSettings();
    setSettings(loaded);
    setSoundMuted(sounds.getMuted());
    setTimeRemaining(loaded.timerDuration || 90);

    const today = getGMT8DateString();
    setTodayDate(today);

    const questions = getDailyQuestions(DEFAULT_QUESTIONS);
    setDailyQuestions(questions);

    // Load saved progress for today
    const saved = loadDailyProgress();
    if (saved) {
      setDailyProgress(saved);
      if (!saved.isComplete) {
        // Resume where they left off
        const idx = Math.min(saved.currentIndex, questions.length - 1);
        setCurrentIndex(idx);
        setCurrentQuestion(questions[idx] || null);
      }
    } else {
      setCurrentIndex(0);
      setCurrentQuestion(questions[0] || null);
    }
  }, []);

  // ─── Daily countdown ticker ─────────────────────────────────────────────────
  useEffect(() => {
    const updateCountdown = () => {
      const ms = getMsUntilNextGMT8Midnight();
      setDailyCountdown(formatCountdown(ms) + ' until reset');
    };
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // ─── Question timer ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!settings.timerEnabled || !isTimerRunning || showVictory || showGameOver) return;

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsTimerRunning(false);
          sounds.playWrong();
          setFailedTier(currentTier);
          setShowGameOver(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [settings.timerEnabled, isTimerRunning, showVictory, showGameOver, currentTier]);

  // ─── Start game ─────────────────────────────────────────────────────────────
  const handleStartGame = () => {
    setGameStarted(true);
    setIsTimerRunning(true);
    setEliminatedOptions([]);
    sounds.playSelect();
  };

  // ─── Restart session (same daily questions) ─────────────────────────────────
  const handleRestartGame = () => {
    const freshProgress: DailyProgress = {
      completedQuestionIds: [],
      currentIndex: 0,
      isComplete: false,
      won: false,
    };
    setDailyProgress(freshProgress);
    saveDailyProgress(freshProgress);
    setCurrentIndex(0);
    setCurrentQuestion(dailyQuestions[0] || null);
    setLifelines({ fiftyFifty: true, aiHint: true, timeFreeze: true });
    setEliminatedOptions([]);
    setTimeRemaining(settings.timerDuration || 90);
    setShowVictory(false);
    setShowGameOver(false);
    setGameStarted(true);
    setIsTimerRunning(true);
    sounds.playSelect();
  };

  // ─── Sound toggle ───────────────────────────────────────────────────────────
  const handleToggleSound = () => {
    const isMuted = sounds.toggleMute();
    setSoundMuted(isMuted);
  };

  // ─── Lifeline: 50:50 ────────────────────────────────────────────────────────
  const handleUseFiftyFifty = () => {
    if (!currentQuestion || currentQuestion.type !== 'mcq' || !lifelines.fiftyFifty) return;
    sounds.playLifeline();
    const mcq = currentQuestion as MCQQuestion;
    const correctIdx = mcq.correctAnswerIndex;
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== correctIdx);
    const toEliminate = wrongIndices.sort(() => 0.5 - Math.random()).slice(0, 2);
    setEliminatedOptions(toEliminate);
    setLifelines((prev) => ({ ...prev, fiftyFifty: false }));
  };

  // ─── Lifeline: Ask AI ───────────────────────────────────────────────────────
  const handleUseAiHint = async () => {
    if (!currentQuestion || !lifelines.aiHint) return;
    sounds.playLifeline();
    setLifelines((prev) => ({ ...prev, aiHint: false }));
    setShowAiHint(true);
    setIsAiHintLoading(true);
    try {
      const res = await fetch('/api/ai-hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: currentQuestion, apiKey: settings.geminiApiKey }),
      });
      const data = await res.json();
      setAiHintText(data.hint || 'Review C fundamentals carefully.');
      setIsAiHintAiGenerated(Boolean(data.isAiGenerated));
    } catch {
      setAiHintText('Focus on the core C concept being tested.');
      setIsAiHintAiGenerated(false);
    } finally {
      setIsAiHintLoading(false);
    }
  };

  // ─── Lifeline: Time Freeze ──────────────────────────────────────────────────
  const handleUseTimeFreeze = () => {
    if (!lifelines.timeFreeze) return;
    sounds.playLifeline();
    setTimeRemaining((prev) => prev + 45);
    setLifelines((prev) => ({ ...prev, timeFreeze: false }));
  };

  // ─── Answer submitted ───────────────────────────────────────────────────────
  const handleAnswerSubmit = useCallback((isCorrect: boolean) => {
    setIsTimerRunning(false);

    if (!isCorrect) {
      setFailedTier(currentTier);
      setShowGameOver(true);
      // Save progress: they failed here
      const updated: DailyProgress = {
        ...dailyProgress,
        currentIndex,
        isComplete: false,
        won: false,
      };
      setDailyProgress(updated);
      saveDailyProgress(updated);
      return;
    }

    const nextIndex = currentIndex + 1;
    const updatedCompleted = [...dailyProgress.completedQuestionIds, currentQuestion?.id ?? ''];

    if (nextIndex >= DAILY_QUESTION_COUNT || nextIndex >= dailyQuestions.length) {
      // Won all 8 daily questions!
      const updated: DailyProgress = {
        completedQuestionIds: updatedCompleted,
        currentIndex: nextIndex,
        isComplete: true,
        won: true,
      };
      setDailyProgress(updated);
      saveDailyProgress(updated);
      setShowVictory(true);
    } else {
      // Advance to next daily question
      const updated: DailyProgress = {
        completedQuestionIds: updatedCompleted,
        currentIndex: nextIndex,
        isComplete: false,
        won: false,
      };
      setDailyProgress(updated);
      saveDailyProgress(updated);

      setCurrentIndex(nextIndex);
      setCurrentQuestion(dailyQuestions[nextIndex]);
      setEliminatedOptions([]);
      setTimeRemaining(settings.timerDuration || 90);
      setIsTimerRunning(true);
    }
  }, [currentIndex, currentQuestion, currentTier, dailyProgress, dailyQuestions, settings.timerDuration]);

  // ─── Render ─────────────────────────────────────────────────────────────────
  const isAlreadyCompleted = dailyProgress.isComplete;

  return (
    <div className="min-h-screen flex flex-col bg-codrillion-900 text-slate-100">
      <Header
        currentTier={currentTier}
        timeRemaining={timeRemaining}
        timerEnabled={settings.timerEnabled}
        soundMuted={soundMuted}
        dailyCountdown={dailyCountdown}
        onToggleSound={handleToggleSound}
        onOpenSettings={() => setShowSettings(true)}
        onRestartGame={handleRestartGame}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col lg:flex-row gap-6 items-start">
        {/* Left: Game Area */}
        <section className="flex-1 w-full space-y-6">

          {/* Daily Challenge Banner */}
          <div className="bg-gradient-to-r from-purple-950/60 to-slate-900/80 border border-purple-800/50 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CalendarDays className="w-6 h-6 text-purple-400" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-purple-300">Daily Challenge</p>
                <p className="text-sm font-black text-slate-100">
                  {todayDate} &nbsp;·&nbsp; 8 C Questions &nbsp;·&nbsp;
                  <span className="text-amber-400">GMT+8 Reset</span>
                </p>
              </div>
            </div>

            {/* Progress Dots */}
            <div className="flex items-center gap-2">
              {dailyQuestions.map((q, i) => {
                const done = i < currentIndex || dailyProgress.completedQuestionIds.includes(q.id);
                const active = i === currentIndex && gameStarted;
                return (
                  <div
                    key={q.id}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-black border transition-all ${
                      done
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                        : active
                        ? 'bg-amber-400 border-amber-300 text-slate-950 scale-110 shadow-glow-gold'
                        : 'bg-slate-800 border-slate-700 text-slate-500'
                    }`}
                    title={`Question ${i + 1}: Tier ${q.tier} - ${q.topic}`}
                  >
                    {done ? '✓' : i + 1}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Already Completed Today */}
          {isAlreadyCompleted && !showVictory && (
            <div className="bg-emerald-950/40 border border-emerald-500/50 rounded-2xl p-8 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <h2 className="text-xl font-black text-emerald-300">Daily Challenge Completed!</h2>
              <p className="text-sm text-slate-300 max-w-sm mx-auto">
                {dailyProgress.won
                  ? "🏆 You conquered today's C challenge! Come back after the GMT+8 reset for 8 new questions."
                  : "You've already attempted today's challenge. New questions arrive at midnight GMT+8!"}
              </p>
              <div className="text-xs font-mono text-purple-300 flex items-center justify-center gap-1.5">
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Next reset in: {dailyCountdown}</span>
              </div>
              <button
                onClick={handleRestartGame}
                className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs transition-all"
              >
                Retry Today's Questions
              </button>
            </div>
          )}

          {/* Pre-game Splash Screen */}
          {!gameStarted && !isAlreadyCompleted && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-8 text-center space-y-5 shadow-xl">
              <div className="flex justify-center">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-400 text-slate-950 shadow-glow-gold">
                  <Trophy className="w-10 h-10" />
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-black text-white">Today's C Daily Challenge</h2>
                <p className="text-sm text-slate-400 mt-1">{todayDate} &nbsp;·&nbsp; Resets at midnight GMT+8</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-sm mx-auto">
                {[
                  { label: 'Questions', value: '8' },
                  { label: 'Question Types', value: '3' },
                  { label: 'Safe Havens', value: '2' },
                  { label: 'Grand Prize', value: '$1Cr' },
                ].map((stat) => (
                  <div key={stat.label} className="bg-slate-800/60 border border-slate-700 rounded-xl p-3 text-center">
                    <div className="text-lg font-black text-amber-400">{stat.value}</div>
                    <div className="text-[10px] text-slate-400 uppercase tracking-wider">{stat.label}</div>
                  </div>
                ))}
              </div>
              <button
                onClick={handleStartGame}
                className="px-10 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-base uppercase tracking-wider shadow-glow-gold active:scale-95 transition-all"
              >
                Start Today's Challenge
              </button>
              <p className="text-xs text-slate-500">
                3 Lifelines: 50:50 · Ask AI Host · +45s Time Freeze
              </p>
            </div>
          )}

          {/* Active Gameplay */}
          {gameStarted && !isAlreadyCompleted && currentQuestion && (
            <>
              {/* Lifelines */}
              <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-2xl border border-slate-800 backdrop-blur-sm">
                <Lifelines
                  lifelines={lifelines}
                  questionType={currentQuestion.type}
                  onUseFiftyFifty={handleUseFiftyFifty}
                  onUseAiHint={handleUseAiHint}
                  onUseTimeFreeze={handleUseTimeFreeze}
                  disabled={showVictory || showGameOver}
                />
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Question</span>
                  <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                    {currentIndex + 1} / {DAILY_QUESTION_COUNT}
                  </span>
                </div>
              </div>

              {/* Question Card */}
              {currentQuestion.type === 'mcq' && (
                <MCQCard
                  key={currentQuestion.id}
                  question={currentQuestion as MCQQuestion}
                  eliminatedOptions={eliminatedOptions}
                  onAnswerSubmit={handleAnswerSubmit}
                  disabled={showGameOver || showVictory}
                />
              )}
              {currentQuestion.type === 'fill-blank' && (
                <FillBlankCard
                  key={currentQuestion.id}
                  question={currentQuestion}
                  onAnswerSubmit={handleAnswerSubmit}
                  disabled={showGameOver || showVictory}
                />
              )}
              {currentQuestion.type === 'code-challenge' && (
                <CodeChallengeCard
                  key={currentQuestion.id}
                  question={currentQuestion}
                  userApiKey={settings.geminiApiKey}
                  onAnswerSubmit={handleAnswerSubmit}
                  disabled={showGameOver || showVictory}
                />
              )}
            </>
          )}

          {/* No question available */}
          {gameStarted && !isAlreadyCompleted && !currentQuestion && (
            <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800 text-center space-y-3">
              <Code className="w-10 h-10 text-cyan-400 mx-auto" />
              <p className="text-sm text-slate-400">No questions available for today. Check back tomorrow!</p>
            </div>
          )}
        </section>

        {/* Right: Prize Ladder */}
        <PrizeLadder currentTier={currentTier} />
      </main>

      <footer className="w-full border-t border-slate-800/80 py-4 px-6 text-center text-xs text-slate-500 bg-slate-950/40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Codrillion &bull; 8 Daily C Questions &bull; Resets at 00:00 GMT+8</span>
          <button onClick={() => setShowSettings(true)} className="hover:text-amber-400 transition-colors">
            Gemini AI Settings
          </button>
        </div>
      </footer>

      {/* Modals */}
      <AiHintModal
        isOpen={showAiHint}
        hint={aiHintText}
        isLoading={isAiHintLoading}
        isAiGenerated={isAiHintAiGenerated}
        onClose={() => setShowAiHint(false)}
      />

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onSettingsUpdated={(newSettings) => {
          setSettings(newSettings);
          setSoundMuted(!newSettings.soundEnabled);
        }}
      />

      <VictoryModal isOpen={showVictory} onPlayAgain={handleRestartGame} />

      <GameOverModal
        isOpen={showGameOver}
        failedTier={failedTier}
        onPlayAgain={handleRestartGame}
      />
    </div>
  );
}
