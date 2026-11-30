'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Question, MCQQuestion, PRIZE_LADDER } from '@/types/game';
import { DEFAULT_QUESTIONS } from '@/data/defaultQuestions';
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
import { GameResultsModal } from '@/components/GameResultsModal';

import { CalendarDays, Trophy, Code, CheckCircle2, XCircle } from 'lucide-react';

const TIMER_DURATION = 90; // hardcoded 90 seconds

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

  // Sound
  const [soundMuted, setSoundMuted] = useState<boolean>(false);

  // Timer (always enabled, hardcoded 90s)
  const [timeRemaining, setTimeRemaining] = useState<number>(TIMER_DURATION);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Daily countdown display (countdown to GMT+8 midnight)
  const [dailyCountdown, setDailyCountdown] = useState<string>('--:--:--');

  // Game state tracking
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [wrongQuestionIndices, setWrongQuestionIndices] = useState<number[]>([]);
  const [questionResults, setQuestionResults] = useState<Record<number, 'correct' | 'wrong'>>({});

  // Modals
  const [showGameResults, setShowGameResults] = useState<boolean>(false);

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
    setSoundMuted(sounds.getMuted());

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

  // ─── Question timer (always enabled) ───────────────────────────────────────
  useEffect(() => {
    if (!isTimerRunning || showGameResults) return;

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsTimerRunning(false);
          sounds.playWrong();
          // Timer ran out = wrong answer, auto-continue
          handleTimerExpired();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isTimerRunning, showGameResults, currentIndex]);

  // ─── Timer expired handler ──────────────────────────────────────────────────
  const handleTimerExpired = useCallback(() => {
    // Mark current question as wrong
    setWrongQuestionIndices((prev) => [...prev, currentIndex]);
    setQuestionResults((prev) => ({ ...prev, [currentIndex]: 'wrong' }));

    const nextIndex = currentIndex + 1;
    const updatedCompleted = [...dailyProgress.completedQuestionIds, currentQuestion?.id ?? ''];

    if (nextIndex >= DAILY_QUESTION_COUNT || nextIndex >= dailyQuestions.length) {
      // Game over — show results
      const updated: DailyProgress = {
        completedQuestionIds: updatedCompleted,
        currentIndex: nextIndex,
        isComplete: true,
        won: false,
      };
      setDailyProgress(updated);
      saveDailyProgress(updated);

      // Small delay so the user sees the timeout feedback
      setTimeout(() => {
        setShowGameResults(true);
      }, 1500);
    } else {
      // Move to next question after a delay
      const updated: DailyProgress = {
        completedQuestionIds: updatedCompleted,
        currentIndex: nextIndex,
        isComplete: false,
        won: false,
      };
      setDailyProgress(updated);
      saveDailyProgress(updated);

      setTimeout(() => {
        setCurrentIndex(nextIndex);
        setCurrentQuestion(dailyQuestions[nextIndex]);
        setEliminatedOptions([]);
        setTimeRemaining(TIMER_DURATION);
        setIsTimerRunning(true);
      }, 2000);
    }
  }, [currentIndex, currentQuestion, dailyProgress, dailyQuestions]);

  // ─── Start game ─────────────────────────────────────────────────────────────
  const handleStartGame = () => {
    setGameStarted(true);
    setIsTimerRunning(true);
    setEliminatedOptions([]);
    setCorrectCount(0);
    setWrongQuestionIndices([]);
    setQuestionResults({});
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
    setTimeRemaining(TIMER_DURATION);
    setShowGameResults(false);
    setCorrectCount(0);
    setWrongQuestionIndices([]);
    setQuestionResults({});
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
        body: JSON.stringify({ question: currentQuestion }),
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

    if (isCorrect) {
      setCorrectCount((prev) => prev + 1);
      setQuestionResults((prev) => ({ ...prev, [currentIndex]: 'correct' }));
    } else {
      setWrongQuestionIndices((prev) => [...prev, currentIndex]);
      setQuestionResults((prev) => ({ ...prev, [currentIndex]: 'wrong' }));
    }

    const nextIndex = currentIndex + 1;
    const updatedCompleted = [...dailyProgress.completedQuestionIds, currentQuestion?.id ?? ''];

    if (nextIndex >= DAILY_QUESTION_COUNT || nextIndex >= dailyQuestions.length) {
      // All questions answered — show results
      const finalCorrect = isCorrect ? correctCount + 1 : correctCount;
      const updated: DailyProgress = {
        completedQuestionIds: updatedCompleted,
        currentIndex: nextIndex,
        isComplete: true,
        won: finalCorrect === DAILY_QUESTION_COUNT,
      };
      setDailyProgress(updated);
      saveDailyProgress(updated);

      // Brief delay so user sees last answer feedback
      setTimeout(() => {
        setShowGameResults(true);
        if (finalCorrect === DAILY_QUESTION_COUNT) {
          sounds.playVictory();
        }
      }, 2000);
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

      // Auto-continue to next question after showing answer
      setTimeout(() => {
        setCurrentIndex(nextIndex);
        setCurrentQuestion(dailyQuestions[nextIndex]);
        setEliminatedOptions([]);
        setTimeRemaining(TIMER_DURATION);
        setIsTimerRunning(true);
      }, 2000);
    }
  }, [currentIndex, currentQuestion, correctCount, dailyProgress, dailyQuestions]);

  // ─── Render ─────────────────────────────────────────────────────────────────
  const isAlreadyCompleted = dailyProgress.isComplete;

  return (
    <div className="min-h-screen flex flex-col bg-codrillion-900 text-slate-100">
      <Header
        currentTier={currentTier}
        timeRemaining={timeRemaining}
        soundMuted={soundMuted}
        dailyCountdown={dailyCountdown}
        onToggleSound={handleToggleSound}
        onRestartGame={handleRestartGame}
        correctCount={correctCount}
        totalAnswered={Object.keys(questionResults).length}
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
                const result = questionResults[i];
                const active = i === currentIndex && gameStarted && !isAlreadyCompleted;
                return (
                  <div
                    key={q.id}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-black border transition-all ${
                      result === 'correct'
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                        : result === 'wrong'
                        ? 'bg-rose-500 border-rose-400 text-white'
                        : active
                        ? 'bg-amber-400 border-amber-300 text-slate-950 scale-110 shadow-glow-gold'
                        : 'bg-slate-800 border-slate-700 text-slate-500'
                    }`}
                    title={`Question ${i + 1}: Tier ${q.tier} - ${q.topic}`}
                  >
                    {result === 'correct' ? '✓' : result === 'wrong' ? '✗' : i + 1}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Already Completed Today */}
          {isAlreadyCompleted && !showGameResults && (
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
                  { label: 'Time Per Q', value: '90s' },
                  { label: 'Grand Prize', value: '$1Cr' },
                ].map((stat) => (
                  <div key={stat.label} className="bg-slate-800/60 border border-slate-700 rounded-xl p-3 text-center">
                    <div className="text-lg font-black text-amber-400">{stat.value}</div>
                    <div className="text-[10px] text-slate-400 uppercase tracking-wider">{stat.label}</div>
                  </div>
                ))}
              </div>
              <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-3 max-w-sm mx-auto text-xs text-slate-400">
                <p className="font-bold text-slate-300 mb-1">📋 How it works:</p>
                <p>Answer all 8 questions. Wrong answers don't end the game — your final score determines your prize level!</p>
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
                  disabled={showGameResults}
                />
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Score</span>
                    <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20">
                      {correctCount}/{Object.keys(questionResults).length}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Question</span>
                    <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                      {currentIndex + 1} / {DAILY_QUESTION_COUNT}
                    </span>
                  </div>
                </div>
              </div>

              {/* Question Card */}
              {currentQuestion.type === 'mcq' && (
                <MCQCard
                  key={currentQuestion.id}
                  question={currentQuestion as MCQQuestion}
                  eliminatedOptions={eliminatedOptions}
                  onAnswerSubmit={handleAnswerSubmit}
                  disabled={showGameResults}
                />
              )}
              {currentQuestion.type === 'fill-blank' && (
                <FillBlankCard
                  key={currentQuestion.id}
                  question={currentQuestion}
                  onAnswerSubmit={handleAnswerSubmit}
                  disabled={showGameResults}
                />
              )}
              {currentQuestion.type === 'code-challenge' && (
                <CodeChallengeCard
                  key={currentQuestion.id}
                  question={currentQuestion}
                  onAnswerSubmit={handleAnswerSubmit}
                  disabled={showGameResults}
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
        <PrizeLadder currentTier={currentTier} correctCount={correctCount} questionResults={questionResults} />
      </main>

      <footer className="w-full border-t border-slate-800/80 py-4 px-6 text-center text-xs text-slate-500 bg-slate-950/40">
        <div className="max-w-7xl mx-auto">
          <span>Codrillion &bull; 8 Daily C Questions &bull; Resets at 00:00 GMT+8</span>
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

      <GameResultsModal
        isOpen={showGameResults}
        correctCount={correctCount}
        totalCount={DAILY_QUESTION_COUNT}
        wrongQuestionIndices={wrongQuestionIndices}
      />
    </div>
  );
}

// Inline type for LifelineState (since we removed settings imports)
interface LifelineState {
  fiftyFifty: boolean;
  aiHint: boolean;
  timeFreeze: boolean;
}
