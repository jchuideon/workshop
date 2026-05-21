function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/['']/g, "'").replace(/[""]/g, '"').trim();
}

const WORD_ALIASES: Record<string, string[]> = {
  'ci/cd': ['cicd', 'ci cd', 'continuous integration'],
  'mvp': ['minimum viable product'],
  'roi': ['return on investment'],
  'api': ['a p i'],
  'devops': ['dev ops', 'dev-ops'],
  'a/b test': ['a b test', 'ab test'],
};

export function detectWords(
  transcript: string,
  cardWords: string[],
  alreadyFilled: Set<string>,
): string[] {
  const norm = normalize(transcript);
  const detected: string[] = [];

  for (const word of cardWords) {
    const key = word.toLowerCase();
    if (alreadyFilled.has(key)) continue;

    const normWord = normalize(word);
    const pattern = new RegExp(`\\b${escapeRegex(normWord)}\\b`, 'i');
    if (pattern.test(norm)) {
      detected.push(word);
      continue;
    }

    const aliases = WORD_ALIASES[key];
    if (aliases) {
      for (const alias of aliases) {
        const aliasPattern = new RegExp(`\\b${escapeRegex(alias)}\\b`, 'i');
        if (aliasPattern.test(norm)) {
          detected.push(word);
          break;
        }
      }
    }
  }

  return detected;
}
