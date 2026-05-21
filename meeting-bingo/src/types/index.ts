export type CategoryId = 'agile' | 'corporate' | 'tech' | 'gen-z-brainrot';

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
  icon: string;
  words: string[];
}

// Position is derived from squares[row][col] — no row/col stored on the square
export interface BingoSquare {
  id: string; // "row-col"
  word: string;
  isFilled: boolean;
  isAutoFilled: boolean;
  isFreeSpace: boolean;
  filledAt: number | null;
}

export interface BingoCard {
  squares: BingoSquare[][];
  words: string[]; // flat list for detection
}

export type GameStatus = 'idle' | 'setup' | 'playing' | 'won';

export interface WinningLine {
  type: 'row' | 'column' | 'diagonal';
  index: number;
  squares: string[]; // square IDs
}

export interface NearBingoLine {
  type: 'row' | 'column' | 'diagonal';
  index: number;
  filled: number; // always 4
  missingWord: string; // the one unfilled word on this line
}

export interface GameState {
  status: GameStatus;
  category: CategoryId | null;
  card: BingoCard | null;
  isListening: boolean;
  startedAt: number | null;
  completedAt: number | null;
  winningLine: WinningLine | null;
  winningWord: string | null;
  nearBingoLines: NearBingoLine[];
}

export interface SpeechRecognitionState {
  isSupported: boolean;
  isListening: boolean;
  transcript: string;
  interimTranscript: string;
  error: string | null;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
  duration?: number;
}
