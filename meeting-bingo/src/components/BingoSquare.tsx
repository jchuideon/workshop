import { cn } from '../lib/utils';
import type { BingoSquare as BingoSquareType } from '../types';

interface Props {
  square: BingoSquareType;
  isWinningSquare: boolean;
  isNearBingo: boolean;
  dimmed?: boolean;
  onClick: () => void;
}

export function BingoSquare({ square, isWinningSquare, isNearBingo, dimmed = false, onClick }: Props) {
  const { word, isFilled, isFreeSpace } = square;

  return (
    <button
      onClick={onClick}
      disabled={isFreeSpace}
      aria-label={`${word}, ${isFilled ? 'filled' : 'not filled'}`}
      aria-pressed={isFilled}
      className={cn(
        'aspect-square p-1 border-2 rounded-lg transition-all duration-200',
        'flex items-center justify-center text-center w-full',
        'text-[9px] sm:text-[11px] font-medium leading-tight',
        dimmed && 'opacity-40',
        // State priority: winning > filled > near-bingo > free > default
        isWinningSquare
          ? 'bg-green-500 border-green-600 text-white ring-2 ring-green-300'
          : isFreeSpace
          ? 'bg-amber-100 border-amber-300 text-amber-700 cursor-default'
          : isFilled
          ? 'bg-blue-500 border-blue-600 text-white'
          : isNearBingo
          ? 'bg-amber-100 border-amber-400 text-amber-800 animate-pulse'
          : 'bg-white border-gray-200 text-gray-700 hover:border-blue-300 hover:scale-[1.02] active:scale-[0.98]',
      )}
    >
      <span
        className={cn(
          'break-words hyphens-auto w-full',
          isFilled && !isFreeSpace && !isWinningSquare && 'line-through opacity-80',
        )}
      >
        {isFreeSpace ? '⭐ FREE' : word}
      </span>
    </button>
  );
}
