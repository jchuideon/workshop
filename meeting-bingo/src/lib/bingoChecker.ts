import type { BingoCard, WinningLine, NearBingoLine, BingoSquare } from '../types';

type Line = { squares: BingoSquare[]; descriptor: WinningLine };

function buildLines(card: BingoCard): Line[] {
  const { squares } = card;
  const lines: Line[] = [];

  for (let i = 0; i < 5; i++) {
    lines.push({
      squares: squares[i],
      descriptor: { type: 'row', index: i, squares: squares[i].map((s) => s.id) },
    });
  }
  for (let i = 0; i < 5; i++) {
    const col = squares.map((row) => row[i]);
    lines.push({
      descriptor: { type: 'column', index: i, squares: col.map((s) => s.id) },
      squares: col,
    });
  }
  const diag1 = [0, 1, 2, 3, 4].map((i) => squares[i][i]);
  lines.push({
    descriptor: { type: 'diagonal', index: 0, squares: diag1.map((s) => s.id) },
    squares: diag1,
  });
  const diag2 = [0, 1, 2, 3, 4].map((i) => squares[i][4 - i]);
  lines.push({
    descriptor: { type: 'diagonal', index: 1, squares: diag2.map((s) => s.id) },
    squares: diag2,
  });

  return lines;
}

export function checkForBingo(card: BingoCard): WinningLine | null {
  for (const line of buildLines(card)) {
    if (line.squares.every((s) => s.isFilled)) return line.descriptor;
  }
  return null;
}

export function checkNearBingo(card: BingoCard): NearBingoLine[] {
  const result: NearBingoLine[] = [];
  for (const line of buildLines(card)) {
    const filled = line.squares.filter((s) => s.isFilled).length;
    if (filled === 4) {
      const missing = line.squares.find((s) => !s.isFilled);
      result.push({
        type: line.descriptor.type,
        index: line.descriptor.index,
        filled: 4,
        missingWord: missing?.word ?? '',
      });
    }
  }
  return result;
}

export function countFilled(card: BingoCard): number {
  return card.squares.flat().filter((s) => s.isFilled).length;
}
