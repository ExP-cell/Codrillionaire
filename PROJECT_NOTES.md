# Codrillion — Project Tracking Note

> **Purpose**: Persistent engineering note in `./` for humans and AI assistants to track what has been built, fixed, connected, and what remains on the backlog.

---

## 1. Project Overview
- **App**: Codrillion ("Who Wants to Be a Codrillionaire? — C Edition")
- **Stack**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons, `canvas-confetti`
- **Root Launcher**: `./run.bat`
- **App Directory**: `./Codrillion/`

---

## 2. Changelog (What Has Been Done)

### 2026-11-23 — Setup & Launcher
- Verified Node.js (`v26.13.1`) and npm (`11.20.0`) availability.
- Created `./run.bat` to auto-detect Node.js, locate `package.json`, install `node_modules` if missing, launch `http://localhost:3000`, and start `npm.cmd run dev`.
- Fixed Windows Batch parse error in `run.bat` (`from: was unexpected at this time` caused by unescaped parentheses inside an `if (...)` block) by switching to label/goto flow and calling `npm.cmd` directly.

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

---

## 3. Architecture & File Map

| Path | Role |
|---|---|
| `./run.bat` | Windows one-click launcher (`npm.cmd run dev` + opens browser) |
| `Codrillion/src/app/page.tsx` | Main game loop, daily GMT+8 state, lifelines, timer, modals |
| `Codrillion/src/types/game.ts` | Question types (`mcq`, `fill-blank`, `code-challenge`), `PRIZE_LADDER` (8 tiers) |
| `Codrillion/src/data/defaultQuestions.ts` | Question bank (30 questions across difficulty tiers 1–15) |
| `Codrillion/src/utils/dailyQuestions.ts` | GMT+8 daily seeded selection (maps tiers 1–15 into 8 slots) & progress storage |
| `Codrillion/src/utils/geminiClient.ts` | Shared Google Gemini `gemini-1.5-flash` REST helper |
| `Codrillion/src/utils/settingsStorage.ts` | `localStorage` persistence for Gemini API key, timer, and sound |
| `Codrillion/src/utils/soundEffects.ts` | Web Audio API sound effects |
| `Codrillion/src/app/api/compile/route.ts` | Local GCC (`gcc -O2 -Wall`) compiler + test case runner |
| `Codrillion/src/app/api/ai-evaluate/route.ts` | Gemini code evaluation with heuristic fallback |
| `Codrillion/src/app/api/ai-hint/route.ts` | Gemini "Ask AI Host" lifeline with static fallback |
| `Codrillion/src/components/*` | UI cards (`MCQCard`, `FillBlankCard`, `CodeChallengeCard`) & modals |

---

## 4. How to Add Custom Questions
Edit `Codrillion/src/data/defaultQuestions.ts` and append objects to `DEFAULT_QUESTIONS` using `tier: 1` through `15` (see `Codrillion/QUESTIONS_GUIDE.md` for full templates of `mcq`, `fill-blank`, and `code-challenge`).

---

## 5. Backlog (What to Add / Fix / Connect Next)
- [ ] **ESLint config**: `npm run lint` currently prompts for interactive ESLint setup; add `.eslintrc.json` (`next/core-web-vitals`) if automated linting is desired.
- [ ] **GCC on Windows**: `api/compile/route.ts` requires `gcc` in system `PATH` for live C compilation (can verify with `node scripts/verify_gcc.js`).
- [ ] **Optional cloud compiler fallback**: If `gcc` is not installed locally, consider adding a Piston API fallback in `api/compile/route.ts`.
- [ ] **Tests**: No automated unit/integration test suite exists yet.
