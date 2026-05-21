# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

Workshop repo for a "Zero to One Agentic AI" workshop. The project to build is **Meeting Bingo** — a browser-based bingo game that auto-detects meeting buzzwords via live speech recognition. No application code exists yet; the repo contains planning documents that define what to build.

The definitive implementation guide is `implementation-plan.md` (reviewed 2026-05-21 by VP Product/Engineering/Design). The `meeting-bingo-architecture.md` and `meeting-bingo-prd.md` files are the underlying sources it synthesizes.

> **Standards**: [standards.md](standards.md)

## Stack

React 18 + TypeScript · Vite · Tailwind CSS · Web Speech API · canvas-confetti · Vercel (zero-cost, all client-side, no backend)

## Bootstrap Commands

```bash
npm create vite@latest meeting-bingo -- --template react-ts
cd meeting-bingo
npm install
npm install canvas-confetti
npm install -D @types/canvas-confetti tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

## Build Commands

```bash
npm run dev          # start dev server on port 3000
npm run build        # tsc && vite build
npm run typecheck    # tsc --noEmit
npm run lint         # eslint . --ext ts,tsx
npx vercel --prod    # deploy
```

## Architecture

**State ownership**: `GameContext` is the single source of truth for all game state. `App.tsx` holds only screen routing (`'landing' | 'category' | 'game' | 'win'`) in local `useState`. Components read from context and never manage game state locally.

**Screen flow**: Landing → Category → Game → Win. Transitions use a 150ms CSS fade (`transition-opacity duration-150`). No router — conditional rendering.

**Key source files** (to be created under `meeting-bingo/src/`):

| Path | Responsibility |
|------|---------------|
| `types/index.ts` | All TypeScript interfaces — define first |
| `data/categories.ts` | Buzzword lists (40+ words per category: agile, corporate, tech) |
| `lib/cardGenerator.ts` | Fisher-Yates shuffle → 5×5 grid; center (2,2) always FREE |
| `lib/bingoChecker.ts` | `checkForBingo` (12 lines) + `checkNearBingo` (lines with 4/5 filled) |
| `lib/wordDetector.ts` | Regex word-boundary matching + aliases (CI/CD, MVP, ROI) |
| `hooks/useSpeechRecognition.ts` | Web Speech API wrapper with auto-restart backoff and unmount guard |
| `context/GameContext.tsx` | Game state + dispatch |
| `components/GameBoard.tsx` | Main game container; wires speech hook to card state |

## Critical Implementation Details

**`BingoSquare` type**: No `row`/`col` fields — position is derived from array index only (`squares[row][col]`).

**TypeScript**: `strict: true` and `strictNullChecks: true` required in `tsconfig.json`.

**Speech hook**: Auto-restart on `onend` only if `isListening === true` AND retry count < 3 (1s/2s/4s backoff). Track a `mounted` ref; check `if (!mounted.current) return` before every `setState` in event handlers. Handle `'not-allowed'`/`'service-not-allowed'` errors with a non-blocking banner — game continues in manual mode.

**Word detection**: Single words use `\b${escaped}\b` regex. Multi-word phrases (e.g. "story points") use `\b${escaped}\b` too — this prevents "API" from matching inside "RAPID". Skip `alreadyFilled` words.

**localStorage**: Serialize only on: square filled, game status change, `isListening` toggle. Debounce 500ms. Never serialize on interim transcript events. On load, restore if `status === 'playing'` or `'won'`.

**Near-bingo**: After every fill, call `checkNearBingo` and update `nearBingoLines` in GameState. Squares on those lines get an amber pulse. Show `"One away! Need: [word]"` banner — this is the peak engagement moment, do not skip.

**WinScreen**: Winning line squares = green. Other filled squares = 40% opacity. Empty squares = full opacity.

**Copy standards**: "New Card" = regenerate card only, stay in game. "New Game" = full reset to Category screen.

**Share URL**: Use placeholder `[DEPLOY_URL]` until Vercel deployment is live; replace post-deploy.
