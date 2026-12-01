# Codrillion — Project Tracking Note

> **Purpose**: Persistent engineering note in `./` for humans and AI assistants to track what has been built, fixed, connected, and what remains on the backlog.

---

## 1. Project Overview
- **App**: Codrillion ("Who Wants to Be a Codrillionaire? — C Edition")
- **Stack**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons, `canvas-confetti`
- **Root Launcher**: `./Codrillion/run.bat`
- **App Directory**: `./Codrillion/`

---

## 2. Changelog (What Has Been Done)

### 2026-12-01 — Game Logic Overhaul & Content Expansion

#### ✅ More Daily Questions (Question Bank: 30 → 54)
- Expanded `defaultQuestions.ts` from **30** to **54** questions across difficulty tiers 1–15.
- Added 2–3 extra MCQ, fill-in-the-blank, and code-challenge questions per tier so the daily seeded selector has much more variety day-to-day.
- Daily reset still picks **8 questions** per day (1 from each tier group), but the larger pool means far fewer repeats across days.

#### ✅ Wrong Answer → Continue (No More Instant Game Over)
- **Old behavior**: A wrong answer immediately ended the game with a "GAME OVER" modal.
- **New behavior**: Wrong answers are marked (progress dot turns red ✗), the correct answer + explanation is shown for 2 seconds, then the game **auto-continues** to the next question.
- Players answer **all 8 questions** regardless of right/wrong. The final score determines the prize.
- A live **score counter** (`correctCount/totalAnswered`) is shown in the header and lifelines bar during gameplay.

#### ✅ Timer Expiry = Wrong Answer
- **Old behavior**: Running out of time triggered the "GAME OVER" modal.
- **New behavior**: When the 90-second timer hits 0, it counts as a **wrong answer** (same as answering incorrectly). A wrong-answer sound plays, and after a 2-second delay the game auto-advances to the next question.
- Timer is now **always enabled** at a fixed **90 seconds** per question (no longer configurable).

#### ✅ New End-of-Game Results Screen
- Replaced both `VictoryModal` and `GameOverModal` with a single **`GameResultsModal`** component.
- Results screen shows:
  - **Final score** (e.g. `6/8`, `75% Correct`)
  - **Prize earned** based on correct count (maps to the PRIZE_LADDER tier)
  - **Rating label** (e.g. "Outstanding Performance!", "Keep Practicing!", "🏆 CODRILLIONAIRE GRANDMASTER!")
  - **Visual question breakdown**: row of ✓/✗ icons for each of the 8 questions
  - **Daily message**: "New questions at midnight GMT+8"
- **No "Play Again" button** — the game is daily; the restart button in the header still works for retries.
- Perfect score (8/8) triggers confetti + victory sound.

#### ✅ Settings Removed Entirely
- **Deleted from UI**: Settings gear icon removed from header, "Gemini AI Settings" link removed from footer.
- **SettingsModal** is no longer rendered or imported in `page.tsx` (file still exists but is unused; can be deleted).
- **Gemini API key**: No longer passed to `CodeChallengeCard` or the AI hint endpoint. The `userApiKey` prop was removed from `CodeChallengeCard`.
- **Timer config**: No longer user-configurable; hardcoded to 90 seconds in `page.tsx`.
- **Sound toggle**: Still available via the speaker icon in the header (not removed).

#### ✅ Prize Ladder & Progress Dots Updated
- **Progress dots** now show three states: ✓ green (correct), ✗ red (wrong), numbered (pending).
- **Prize Ladder sidebar** highlights correct (green), wrong (red), and current (amber) tiers.
- Ladder footer shows the running prize earned based on correct count.

#### ✅ Launcher Moved
- `run.bat` moved from project root (`./run.bat`) into `./Codrillion/run.bat`.

---

### 2026-11-27 — Codebase Alignment & Cleanup
- **Removed dead/redundant code**:
  - Deleted unused `Codrillion/src/components/QuestionManagerModal.tsx` and `Codrillion/src/utils/questionStorage.ts` (questions are managed directly in `src/data/defaultQuestions.ts`).
  - Removed duplicate `Codrillion/run.bat` (kept single launcher at `./run.bat`).
  - Removed unused `testRunnerWrapper` field from `CodeChallengeQuestion` and `CodeChallengeCard.tsx`, plus unused icon imports (`Lock`, `Trophy`, `ShieldCheck`).
- **Fixed 8-tier vs 15-tier mismatch**:
  - `defaultQuestions.ts` contains 30 questions across difficulty tiers `1–15`, while `PRIZE_LADDER` has `8` daily slots (`$100` to `$1 CODRILLION`, Safe Haven at Slot 4 / `$5,000`).
  - Updated `src/utils/dailyQuestions.ts` so the 8 daily slots pull from all 15 difficulty tiers (`[1,2]`, `[3,4]`, `[5,6]`, `[7,8]`, `[9,10]`, `[11,12]`, `[13,14]`, `[15]`).
  - Updated `src/app/page.tsx` to derive `currentTier = currentIndex + 1` (1–8) so `Header` and `PrizeLadder` always align with `PRIZE_LADDER`.
  - Updated stale "15 tiers" copy/comments in `layout.tsx`, `VictoryModal.tsx`, `PrizeLadder.tsx`, and `QUESTIONS_GUIDE.md`.
- **Shared Gemini client & hydration fixes**:
  - Extracted `src/utils/geminiClient.ts` to deduplicate `gemini-1.5-flash` API calls across `/api/ai-hint` and `/api/ai-evaluate`.
  - Fixed `settings` SSR hydration mismatch in `src/app/page.tsx` (initialize with `DEFAULT_SETTINGS`, load `localStorage` in `useEffect`) and removed `as any` casts on question cards.

### 2026-11-23 — Setup & Launcher
- Verified Node.js (`v26.13.1`) and npm (`11.20.0`) availability.
- Created `./run.bat` to auto-detect Node.js, locate `package.json`, install `node_modules` if missing, launch `http://localhost:3000`, and start `npm.cmd run dev`.
- Fixed Windows Batch parse error in `run.bat` (`from: was unexpected at this time` caused by unescaped parentheses inside an `if (...)` block) by switching to label/goto flow and calling `npm.cmd` directly.

---

## 3. Architecture & File Map

| Path | Role |
|---|---|
| `Codrillion/run.bat` | Windows one-click launcher (`npm.cmd run dev` + opens browser) |
| `Codrillion/src/app/page.tsx` | Main game loop, daily GMT+8 state, lifelines, timer, score tracking, results modal |
| `Codrillion/src/types/game.ts` | Question types (`mcq`, `fill-blank`, `code-challenge`), `PRIZE_LADDER` (8 tiers) |
| `Codrillion/src/data/defaultQuestions.ts` | Question bank (**54 questions** across difficulty tiers 1–15) |
| `Codrillion/src/utils/dailyQuestions.ts` | GMT+8 daily seeded selection (maps tiers 1–15 into 8 slots) & progress storage |
| `Codrillion/src/utils/geminiClient.ts` | Shared Google Gemini `gemini-1.5-flash` REST helper |
| `Codrillion/src/utils/soundEffects.ts` | Web Audio API sound effects |
| `Codrillion/src/app/api/compile/route.ts` | Local GCC (`gcc -O2 -Wall`) compiler + test case runner |
| `Codrillion/src/app/api/ai-evaluate/route.ts` | Gemini code evaluation with heuristic fallback |
| `Codrillion/src/app/api/ai-hint/route.ts` | Gemini "Ask AI Host" lifeline with static fallback |
| `Codrillion/src/components/GameResultsModal.tsx` | **NEW** — End-of-game score, prize earned, question breakdown |
| `Codrillion/src/components/MCQCard.tsx` | Multiple choice card with lock-in & explain |
| `Codrillion/src/components/FillBlankCard.tsx` | Fill-in-the-blank card with per-blank hints |
| `Codrillion/src/components/CodeChallengeCard.tsx` | Code editor with GCC tests & AI accuracy check |
| `Codrillion/src/components/Header.tsx` | Top bar: brand, timer, score, sound toggle, restart |
| `Codrillion/src/components/PrizeLadder.tsx` | Sidebar: 8-tier ladder with correct/wrong/current indicators |
| `Codrillion/src/components/Lifelines.tsx` | 50:50, Ask AI, Time Freeze buttons |
| `Codrillion/src/components/AiHintModal.tsx` | AI hint overlay |

#### Unused / Legacy (can be deleted)
| Path | Status |
|---|---|
| `Codrillion/src/components/SettingsModal.tsx` | No longer imported; settings removed |
| `Codrillion/src/components/VictoryModal.tsx` | Replaced by `GameResultsModal` |
| `Codrillion/src/components/GameOverModal.tsx` | Replaced by `GameResultsModal` |
| `Codrillion/src/utils/settingsStorage.ts` | No longer imported; settings removed |

---

## 4. How to Add Custom Questions
Edit `Codrillion/src/data/defaultQuestions.ts` and append objects to `DEFAULT_QUESTIONS` using `tier: 1` through `15` (see `Codrillion/QUESTIONS_GUIDE.md` for full templates of `mcq`, `fill-blank`, and `code-challenge`).

---

## 5. Backlog (What to Add / Fix / Connect Next)
- [ ] **Delete unused files**: Remove `SettingsModal.tsx`, `VictoryModal.tsx`, `GameOverModal.tsx`, `settingsStorage.ts` once confirmed not needed.
- [ ] **ESLint config**: `npm run lint` currently prompts for interactive ESLint setup; add `.eslintrc.json` (`next/core-web-vitals`) if automated linting is desired.
- [ ] **GCC on Windows**: `api/compile/route.ts` requires `gcc` in system `PATH` for live C compilation (can verify with `node scripts/verify_gcc.js`).
- [ ] **Cloud compiler fallback (Piston API)**: If `gcc` is not installed locally, consider adding a Piston API fallback in `api/compile/route.ts` for hosted deployments.
- [ ] **Tests**: No automated unit/integration test suite exists yet.
- [ ] **More questions**: Bank has 54 questions (3–4 per tier); aim for 100+ for maximum daily variety.
- [ ] **Beautify / UI polish**: Visual overhaul deferred — animations, gradients, mobile responsiveness improvements planned.
