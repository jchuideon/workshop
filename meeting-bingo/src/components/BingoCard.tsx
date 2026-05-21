import type { BingoCard as BingoCardType } from '../types';
import { BingoSquare } from './BingoSquare';

interface Props {
  card: BingoCardType;
  winningSquareIds: Set<string>;
  nearBingoWords: Set<string>;
  onSquareClick: (row: number, col: number, word: string) => void;
  dimNonWinning?: boolean;
}

export function BingoCard({
  card,
  winningSquareIds,
  nearBingoWords,
  onSquareClick,
  dimNonWinning = false,
}: Props) {
  return (
    <div className="grid grid-cols-5 gap-1 w-full">
      {card.squares.map((row, ri) =>
        row.map((square, ci) => {
          const isWinning = winningSquareIds.has(square.id);
          const isNearBingo = !square.isFilled && nearBingoWords.has(square.word);
          const dimmed = dimNonWinning && square.isFilled && !isWinning && !square.isFreeSpace;
          return (
            <BingoSquare
              key={square.id}
              square={square}
              isWinningSquare={isWinning}
              isNearBingo={isNearBingo}
              dimmed={dimmed}
              onClick={() => onSquareClick(ri, ci, square.word)}
            />
          );
        }),
      )}
    </div>
  );
}
