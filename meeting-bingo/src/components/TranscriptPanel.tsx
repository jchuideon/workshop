import { useEffect, useRef } from 'react';
import { cn } from '../lib/utils';

interface Props {
  transcript: string;
  interimTranscript: string;
  detectedWords: string[];
  isListening: boolean;
  isSupported: boolean;
}

export function TranscriptPanel({
  transcript,
  interimTranscript,
  detectedWords,
  isListening,
  isSupported,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript]);

  if (!isSupported) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-3 text-sm text-amber-700">
        Speech recognition not available in this browser. Tap squares manually.
      </div>
    );
  }

  return (
    <div className="bg-gray-100 rounded-lg p-3 mt-3">
      <div className="flex items-center gap-2 mb-2">
        <div
          className={cn(
            'w-2.5 h-2.5 rounded-full flex-shrink-0',
            isListening ? 'bg-red-500 animate-pulse' : 'bg-gray-400',
          )}
        />
        <span className="text-xs font-medium text-gray-600">
          {isListening ? 'Listening…' : 'Microphone off'}
        </span>
      </div>

      <div
        ref={scrollRef}
        className="text-xs text-gray-700 min-h-[36px] max-h-[60px] overflow-y-auto"
      >
        <span>{transcript.slice(-300) || (isListening ? '' : 'Start listening to detect buzzwords')}</span>
        <span className="text-gray-400 italic">{interimTranscript}</span>
      </div>

      {detectedWords.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-2 mt-1 border-t border-gray-200">
          {detectedWords.slice(-10).map((word, i) => (
            <span
              key={i}
              className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full"
            >
              ✨ {word}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
