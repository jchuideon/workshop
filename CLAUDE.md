# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

Workshop repo for a "Zero to One Agentic AI" workshop. The deliverable is **Meeting Bingo** (`meeting-bingo/`) — a fully built, client-side bingo game that auto-detects meeting buzzwords via live speech recognition. Deployed at `https://meeting-bingo-fawn.vercel.app`.

Planning documents at repo root (`implementation-plan.md`, `meeting-bingo-architecture.md`, `meeting-bingo-prd.md`) are reference only — the implementation is complete.

> **Standards**: [standards.md](standards.md)

## Stack

React 18 + TypeScript · Vite · Tailwind CSS v3 · Web Speech API · canvas-confetti · Vercel (zero-cost, all client-side, no backend)

## Build Commands

All commands run from `meeting-bingo/`:

```bash
npm run dev          # dev server on port 3000
npm run build        # tsc && vite build
npm run typecheck    # tsc -b --noEmit
npm run lint         # eslint
npx vercel --prod    # deploy
```

From repo root:

```bash
npm run audit:standards   # governance compliance check
```

## Architecture

**State ownership**: `GameContext` (`src/context/GameContext.tsx`) is the single source of truth for all game state. `App.tsx` holds only screen routing (`'landing' | 'category' | 'game' | 'win'`) in local `useState`. Components never manage game state locally.

**Screen flow**: Landing → Category → Game → Win. No router — conditional rendering with a 150ms CSS fade.

**Key source files** under `meeting-bingo/src/`:

| Path | Responsibility |
|------|---------------|
| `types/index.ts` | All TypeScript interfaces |
| `data/categories.ts` | Buzzword lists (40+ words per category) |
| `lib/cardGenerator.ts` | Fisher-Yates shuffle → 5×5 grid; center (2,2) always FREE |
| `lib/bingoChecker.ts` | `checkForBingo` + `checkNearBingo` (lines with 4/5 filled) |
| `lib/wordDetector.ts` | Regex word-boundary matching + aliases (CI/CD, MVP, ROI) |
| `hooks/useSpeechRecognition.ts` | Web Speech API wrapper with backoff and unmount guard |
| `context/GameContext.tsx` | Game state + `fillSquare` action + localStorage persistence |
| `components/GameBoard.tsx` | Main game container; wires speech hook to card state |

## Critical Implementation Details

**`BingoSquare` type**: No `row`/`col` fields — position is derived from array index only (`squares[row][col]`).

**Speech hook**: Auto-restart on `onend` only if `isListening === true` AND retry count < 3 (1s/2s/4s backoff). `mounted` ref guards all `setState` calls in event handlers. `'not-allowed'`/`'service-not-allowed'` errors show a non-blocking banner — game continues in manual mode.

**Word detection**: `\b${escaped}\b` for both single words and multi-word phrases — prevents "API" matching inside "RAPID". Skips already-filled words.

**Stable speech callback pattern**: `gameRef = useRef(game)` updated via `useEffect` so `handleSpeechResult` (stable `useCallback([], [])`) always reads current card state without re-subscribing.

**localStorage**: Persists on square fill, status change, and `isListening` toggle (debounced 500ms). Never on interim transcripts. Restores `playing`/`won` states on load.

**Near-bingo**: `checkNearBingo` runs after every fill; matching squares get an amber pulse. Banner shows `"⚡ One away! Need: [word]"`.

**WinScreen**: Winning line squares = green. Other filled squares = 40% opacity. Empty squares = full opacity.

**Adding a category**: Add words array to `data/categories.ts` and add the new id to the `CategoryId` union in `types/index.ts`.
