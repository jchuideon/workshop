import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { GameState, CategoryId, WinningLine, BingoCard } from '../types';
import { generateCard } from '../lib/cardGenerator';
import { checkForBingo, checkNearBingo } from '../lib/bingoChecker';

const STORAGE_KEY = 'meeting-bingo-state';

const initialState: GameState = {
  status: 'idle',
  category: null,
  card: null,
  isListening: false,
  startedAt: null,
  completedAt: null,
  winningLine: null,
  winningWord: null,
  nearBingoLines: [],
};

interface GameContextValue {
  game: GameState;
  startGame: (categoryId: CategoryId) => void;
  regenerateCard: () => void;
  fillSquare: (row: number, col: number, word: string, isAuto: boolean) => WinningLine | null;
  setListening: (value: boolean) => void;
  resetGame: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

function persistState(state: GameState) {
  try {
    // Don't persist transient listening state or in-progress transcripts
    const toSave = { ...state, isListening: false };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch { /* quota exceeded or private mode */ }
}

function loadState(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (parsed.status === 'playing' || parsed.status === 'won') return parsed;
    return null;
  } catch {
    return null;
  }
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [game, setGame] = useState<GameState>(() => loadState() ?? initialState);

  // Persist on meaningful state changes (debounced)
  useEffect(() => {
    if (game.status === 'idle') return;
    const timer = setTimeout(() => persistState(game), 500);
    return () => clearTimeout(timer);
  }, [game.card, game.status, game.winningLine]);

  const startGame = useCallback((categoryId: CategoryId) => {
    const card = generateCard(categoryId);
    setGame({
      ...initialState,
      status: 'playing',
      category: categoryId,
      card,
      startedAt: Date.now(),
      nearBingoLines: [],
    });
  }, []);

  const regenerateCard = useCallback(() => {
    setGame((prev) => {
      if (!prev.category) return prev;
      return {
        ...prev,
        card: generateCard(prev.category),
        nearBingoLines: [],
        winningLine: null,
        winningWord: null,
      };
    });
  }, []);

  const fillSquare = useCallback(
    (row: number, col: number, word: string, isAuto: boolean): WinningLine | null => {
      let detectedWin: WinningLine | null = null;

      setGame((prev) => {
        if (!prev.card) return prev;
        const newSquares = prev.card.squares.map((r, ri) =>
          r.map((sq, ci) => {
            if (ri === row && ci === col && !sq.isFilled) {
              return { ...sq, isFilled: true, isAutoFilled: isAuto, filledAt: Date.now() };
            }
            return sq;
          }),
        );
        const newCard: BingoCard = { ...prev.card, squares: newSquares };
        const win = checkForBingo(newCard);
        const nearBingo = win ? [] : checkNearBingo(newCard);
        detectedWin = win;
        return {
          ...prev,
          card: newCard,
          status: win ? 'won' : prev.status,
          winningLine: win ?? prev.winningLine,
          winningWord: win ? word : prev.winningWord,
          completedAt: win ? Date.now() : prev.completedAt,
          nearBingoLines: nearBingo,
        };
      });

      return detectedWin;
    },
    [],
  );

  const setListening = useCallback((value: boolean) => {
    setGame((prev) => {
      const next = { ...prev, isListening: value };
      persistState(next);
      return next;
    });
  }, []);

  const resetGame = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setGame(initialState);
  }, []);

  return (
    <GameContext.Provider value={{ game, startGame, regenerateCard, fillSquare, setListening, resetGame }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
