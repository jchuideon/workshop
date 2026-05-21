import { formatElapsed } from './utils';

export function buildShareText(params: {
  elapsedMs: number;
  winningWord: string;
  categoryName: string;
  filledCount: number;
}): string {
  const { elapsedMs, winningWord, categoryName, filledCount } = params;
  const url = window.location.href;
  return [
    `🎯 I got BINGO in ${formatElapsed(elapsedMs)}!`,
    `Winning word: "${winningWord}" (${categoryName} pack)`,
    `${filledCount}/24 squares filled`,
    ``,
    `Play Meeting Bingo → ${url}`,
  ].join('\n');
}

export async function shareResult(text: string): Promise<'shared' | 'copied'> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ text });
      return 'shared';
    } catch {
      // User cancelled or API unsupported — fall through to clipboard
    }
  }
  await navigator.clipboard.writeText(text);
  return 'copied';
}
