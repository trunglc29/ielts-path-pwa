export interface DiffToken {
  expected: string;
  actual?: string;
  status: 'correct' | 'wrong' | 'missing';
}

function normalizeWord(w: string): string {
  return w
    .toLowerCase()
    .replace(/[.,!?;:"'()—–-]/g, '')
    .trim();
}

export function diffDictation(expectedSentence: string, userInput: string): {
  tokens: DiffToken[];
  accuracy: number;
  missedWords: Array<{ wrong: string; right: string }>;
} {
  const expectedWords = expectedSentence.trim().split(/\s+/).filter(Boolean);
  const actualWords = userInput.trim().split(/\s+/).filter(Boolean);

  // LCS-based alignment so a single skipped word does not mark the entire rest wrong
  const m = expectedWords.length;
  const n = actualWords.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (normalizeWord(expectedWords[i - 1]) === normalizeWord(actualWords[j - 1])) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const tokens: DiffToken[] = [];
  const missedWords: Array<{ wrong: string; right: string }> = [];

  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && normalizeWord(expectedWords[i - 1]) === normalizeWord(actualWords[j - 1])) {
      tokens.push({ expected: expectedWords[i - 1], actual: actualWords[j - 1], status: 'correct' });
      i--;
      j--;
    } else if (i > 0 && j > 0 && dp[i - 1][j - 1] >= dp[i - 1][j] && dp[i - 1][j - 1] >= dp[i][j - 1]) {
      tokens.push({ expected: expectedWords[i - 1], actual: actualWords[j - 1], status: 'wrong' });
      missedWords.push({ wrong: actualWords[j - 1], right: expectedWords[i - 1].replace(/[.,!?;:]+$/g, '') });
      i--;
      j--;
    } else if (i > 0 && (j === 0 || dp[i - 1][j] >= dp[i][j - 1])) {
      tokens.push({ expected: expectedWords[i - 1], status: 'missing' });
      missedWords.push({ wrong: '(bỏ sót)', right: expectedWords[i - 1].replace(/[.,!?;:]+$/g, '') });
      i--;
    } else {
      // Extra word typed by user — skip attaching as expected token
      j--;
    }
  }

  tokens.reverse();
  missedWords.reverse();

  const correctCount = tokens.filter((t) => t.status === 'correct').length;
  const accuracy = expectedWords.length ? Math.round((correctCount / expectedWords.length) * 100) : 0;

  return { tokens, accuracy, missedWords };
}
