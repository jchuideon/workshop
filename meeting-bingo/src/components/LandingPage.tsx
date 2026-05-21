const HOW_IT_WORKS = [
  { icon: '🎲', text: 'Pick a buzzword category for your meeting' },
  { icon: '🎤', text: 'Enable your mic — audio never leaves your device' },
  { icon: '✅', text: 'Squares fill automatically as buzzwords are spoken' },
  { icon: '🎉', text: 'Get five in a row to win BINGO!' },
];

interface Props {
  onStart: () => void;
}

export function LandingPage({ onStart }: Props) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <h1 className="text-5xl font-extrabold text-gray-900 tracking-tight mb-2">
        Meeting Bingo
      </h1>
      <p className="text-gray-500 mb-8 text-center max-w-xs">
        Turn buzzword-filled meetings into a game.
      </p>

      <button
        onClick={onStart}
        className="bg-blue-500 hover:bg-blue-600 active:bg-blue-700 text-white font-bold px-10 py-3.5 rounded-xl text-lg transition-colors shadow-sm"
      >
        New Game
      </button>

      {/* Privacy trust signal — must be prominent, directly under CTA */}
      <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-500 bg-white border border-gray-200 px-3 py-1.5 rounded-full shadow-sm">
        <span>🔒</span>
        <span>Audio processed locally — never recorded or transmitted</span>
      </div>

      {/* How it works */}
      <ul className="mt-10 space-y-3 w-full max-w-xs">
        {HOW_IT_WORKS.map(({ icon, text }) => (
          <li key={text} className="flex items-center gap-3 text-sm text-gray-600">
            <span className="text-xl w-7 text-center flex-shrink-0">{icon}</span>
            <span>{text}</span>
          </li>
        ))}
      </ul>

      {/* Provenance */}
      <p className="mt-10 text-[10px] text-gray-300 tracking-wide">
        {__BUILD_CODE__} · {__ASSEMBLY_DATE__} · {__SIGNOFF_DATE__}
      </p>
    </div>
  );
}
