import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { useGame } from '../context/GameContext';
import { BingoCard } from './BingoCard';
import { countFilled } from '../lib/bingoChecker';
import { formatElapsed } from '../lib/utils';
import { buildShareText, shareResult } from '../lib/shareUtils';
import { CATEGORIES } from '../data/categories';

interface Props {
  onPlayAgain: () => void;
  onHome: () => void;
}

function fireCelebration() {
  confetti({ particleCount: 70, spread: 60, origin: { x: 0.35, y: 0.45 } });
  confetti({ particleCount: 70, spread: 60, origin: { x: 0.65, y: 0.45 } });
}

export function WinScreen({ onPlayAgain, onHome }: Props) {
  const { game } = useGame();
  const [shareState, setShareState] = useState<'idle' | 'success' | 'error'>('idle');

  // Fire confetti once on mount
  useEffect(() => {
    fireCelebration();
  }, []);

  if (!game.card || !game.winningLine) return null;

  const winningSquareIds = new Set(game.winningLine.squares);
  const elapsed =
    game.completedAt && game.startedAt ? game.completedAt - game.startedAt : 0;
  const filledCount = countFilled(game.card) - 1;
  const category = CATEGORIES.find((c) => c.id === game.category);
  const categoryName = category?.name ?? '';

  const handleShare = async () => {
    if (!game.winningWord) return;
    const text = buildShareText({
      elapsedMs: elapsed,
      winningWord: game.winningWord,
      categoryName,
      filledCount,
    });
    try {
      await shareResult(text);
      setShareState('success');
      setTimeout(() => setShareState('idle'), 2000);
    } catch {
      setShareState('error');
      setTimeout(() => setShareState('idle'), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center px-4 py-8">
      <div className="text-5xl font-extrabold text-green-600 mb-1 tracking-tight">BINGO!</div>
      <p className="text-gray-500 text-sm mb-6">
        {game.winningWord && <>&ldquo;{game.winningWord}&rdquo; sealed it</>}
      </p>

      {/* Stats */}
      <div className="flex gap-6 mb-6 text-center">
        <div>
          <div className="text-2xl font-bold text-gray-900">{formatElapsed(elapsed)}</div>
          <div className="text-xs text-gray-500">time to BINGO</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-gray-900">{filledCount}/24</div>
          <div className="text-xs text-gray-500">squares filled</div>
        </div>
        <div>
          <div className="text-xl font-bold text-gray-900">{categoryName.split(' ')[0]}</div>
          <div className="text-xs text-gray-500">category</div>
        </div>
      </div>

      {/* Card — winning line green, other filled squares dimmed */}
      <div className="w-full max-w-sm mb-6">
        <BingoCard
          card={game.card}
          winningSquareIds={winningSquareIds}
          nearBingoWords={new Set()}
          onSquareClick={() => undefined}
          dimNonWinning
        />
      </div>

      {/* Actions */}
      <div className="w-full max-w-sm space-y-2">
        <button
          onClick={handleShare}
          className={`w-full py-3 rounded-lg font-semibold text-sm transition-colors ${
            shareState === 'success'
              ? 'bg-green-500 text-white'
              : shareState === 'error'
              ? 'bg-red-100 text-red-700 border border-red-300'
              : 'bg-gray-900 text-white hover:bg-gray-700'
          }`}
        >
          {shareState === 'success'
            ? '✓ Copied!'
            : shareState === 'error'
            ? 'Copy failed — try again'
            : '📤 Share Result'}
        </button>
        <button
          onClick={onPlayAgain}
          className="w-full py-3 rounded-lg font-semibold text-sm bg-blue-500 text-white hover:bg-blue-600 transition-colors"
        >
          Play Again
        </button>
        <button
          onClick={onHome}
          className="w-full py-2 rounded-lg text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          Home
        </button>
      </div>
    </div>
  );
}

