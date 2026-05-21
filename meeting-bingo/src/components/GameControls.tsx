interface Props {
  isListening: boolean;
  isSupported: boolean;
  onToggleListening: () => void;
  onNewCard: () => void;
  onNewGame: () => void;
}

export function GameControls({
  isListening,
  isSupported,
  onToggleListening,
  onNewCard,
  onNewGame,
}: Props) {
  return (
    <div className="mt-3 space-y-2">
      {isSupported && (
        <button
          onClick={onToggleListening}
          className={`w-full py-2.5 rounded-lg font-semibold text-sm transition-colors ${
            isListening
              ? 'bg-red-100 text-red-700 border border-red-300 hover:bg-red-200'
              : 'bg-blue-500 text-white hover:bg-blue-600'
          }`}
        >
          {isListening ? '⏹ Stop Listening' : '🎤 Start Listening'}
        </button>
      )}
      <div className="flex gap-2">
        <button
          onClick={onNewCard}
          className="flex-1 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
        >
          New Card
        </button>
        <button
          onClick={onNewGame}
          className="flex-1 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
        >
          New Game
        </button>
      </div>
    </div>
  );
}
