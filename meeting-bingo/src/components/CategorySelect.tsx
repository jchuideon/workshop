import type { CategoryId } from '../types';
import { CATEGORIES } from '../data/categories';

interface Props {
  onSelect: (id: CategoryId) => void;
  onBack: () => void;
}

export function CategorySelect({ onSelect, onBack }: Props) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose a Category</h2>
      <p className="text-gray-500 mb-8">Pick the buzzword pack that matches your meeting</p>
      <div className="grid gap-4 w-full max-w-sm">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className="flex items-start gap-4 p-4 bg-white rounded-xl border-2 border-gray-200 hover:border-blue-400 transition-colors text-left"
          >
            <span className="text-3xl">{cat.icon}</span>
            <div>
              <div className="font-semibold text-gray-900">{cat.name}</div>
              <div className="text-sm text-gray-500">{cat.description}</div>
              <div className="text-xs text-gray-400 mt-1">
                {cat.words.slice(0, 4).join(', ')}…
              </div>
            </div>
          </button>
        ))}
      </div>
      <button onClick={onBack} className="mt-6 text-sm text-gray-400 hover:text-gray-600">
        ← Back
      </button>
    </div>
  );
}
