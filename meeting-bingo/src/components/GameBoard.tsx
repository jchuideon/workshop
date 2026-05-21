import { useEffect, useState, useRef, useCallback } from 'react';
import { useGame } from '../context/GameContext';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { BingoCard } from './BingoCard';
import { TranscriptPanel } from './TranscriptPanel';
import { GameControls } from './GameControls';
import { countFilled } from '../lib/bingoChecker';
import { detectWords } from '../lib/wordDetector';
import type { GameState } from '../types';

interface ToastItem {
  id: string;
  message: string;
}

interface Props {
  onWin: () => void;
  onHome: () => void;
}

export function GameBoard({ onWin, onHome }: Props) {
  const { game, fillSquare, regenerateCard, setListening } = useGame();
  const speech = useSpeechRecognition();

  const [detectedWords, setDetectedWords] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Stable ref so the speech callback always reads the latest game state
  const gameRef = useRef<GameState>(game);
  useEffect(() => { gameRef.current = game; }, [game]);

  // Stop listening and navigate to win screen when game is won
  useEffect(() => {
    if (game.status === 'won') {
      speech.stopListening();
      setListening(false);
      onWin();
    }
  }, [game.status, onWin, speech.stopListening, setListening]);

  const showToast = useCallback((message: string) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  }, []);

  // Stable callback — reads latest card via ref, safe to pass to startListening once
  const handleSpeechResult = useCallback(
    (transcript: string) => {
      const { card } = gameRef.current;
      if (!card) return;

      const alreadyFilled = new Set(
        card.squares
          .flat()
          .filter((s) => s.isFilled && !s.isFreeSpace)
          .map((s) => s.word.toLowerCase()),
      );

      const detected = detectWords(transcript, card.words, alreadyFilled);
      if (detected.length === 0) return;

      setDetectedWords((prev) => [...prev, ...detected]);
      showToast(detected.map((w) => `"${w}"`).join(', '));

      for (const word of detected) {
        const squares = gameRef.current.card?.squares;
        if (!squares) break;
        for (let ri = 0; ri < 5; ri++) {
          for (let ci = 0; ci < 5; ci++) {
            const sq = squares[ri][ci];
            if (!sq.isFilled && sq.word.toLowerCase() === word.toLowerCase()) {
              fillSquare(ri, ci, word, true);
            }
          }
        }
      }
    },
    [fillSquare, showToast],
  );

  if (!game.card) return null;

  const winningSquareIds = new Set(game.winningLine?.squares ?? []);
  const nearBingoWords = new Set(game.nearBingoLines.map((l) => l.missingWord));
  const filledByUser = countFilled(game.card) - 1;
  const topNearBingo = game.nearBingoLines[0] ?? null;
  const micError =
    speech.error === 'not-allowed' ||
    speech.error === 'service-not-allowed' ||
    speech.error === 'microphone_unavailable';

  const handleSquareClick = (row: number, col: number, word: string) => {
    fillSquare(row, col, word, false);
  };

  const handleToggleListening = () => {
    if (speech.isListening) {
      speech.stopListening();
      setListening(false);
    } else {
      speech.startListening(handleSpeechResult);
      setListening(true);
    }
  };

  const handleNewCard = () => {
    regenerateCard();
    setDetectedWords([]);
    speech.resetTranscript();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <h1 className="text-lg font-bold text-gray-900">Meeting Bingo</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">{filledByUser}/24</span>
          {speech.isListening && (
            <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" title="Listening" />
          )}
        </div>
      </header>

      {/* Mic error banner */}
      {micError && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-2 text-sm text-red-700 text-center">
          Microphone access lost — tap squares manually
        </div>
      )}

      {/* Near-bingo banner */}
      {!micError && topNearBingo && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-sm text-amber-800 font-medium text-center">
          ⚡ One away! Need: &ldquo;{topNearBingo.missingWord}&rdquo;
        </div>
      )}

      {/* Toast notifications — detected word announcements */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="bg-green-600 text-white text-sm px-4 py-2 rounded-full shadow-lg"
          >
            ✨ {toast.message}
          </div>
        ))}
      </div>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center px-3 py-4 max-w-sm mx-auto w-full">
        <BingoCard
          card={game.card}
          winningSquareIds={winningSquareIds}
          nearBingoWords={nearBingoWords}
          onSquareClick={handleSquareClick}
        />

        <TranscriptPanel
          transcript={speech.transcript}
          interimTranscript={speech.interimTranscript}
          detectedWords={detectedWords}
          isListening={speech.isListening}
          isSupported={speech.isSupported}
        />

        <GameControls
          isListening={speech.isListening}
          isSupported={speech.isSupported}
          onToggleListening={handleToggleListening}
          onNewCard={handleNewCard}
          onNewGame={onHome}
        />
      </main>
    </div>
  );
}

