export interface DiffToken {
  expected: string;
  actual?: string;
  status: 'correct' | 'wrong' | 'missing';
  strictReason?: string;
}

function normalizeRelaxed(w: string): string {
  return w
    .toLowerCase()
    .replace(/[.,!?;:"'()—–-]/g, '')
    .trim();
}

function normalizeStrict(w: string): string {
  // Keeps punctuation, plural -s/-es, past -ed, articles intact; case-insensitive only on first letter unless pronoun I
  return w.trim().toLowerCase();
}

function detectStrictReason(expected: string, actual: string): string | undefined {
  const expNoPunct = normalizeRelaxed(expected);
  const actNoPunct = normalizeRelaxed(actual);
  if (expNoPunct === actNoPunct && expected.toLowerCase() !== actual.toLowerCase()) {
    return 'Sai/thiếu dấu câu';
  }
  if (expNoPunct === `${actNoPunct}s` || expNoPunct === `${actNoPunct}es`) {
    return 'Thiếu số nhiều / -s/-es';
  }
  if (expNoPunct === `${actNoPunct}ed` || expNoPunct === `${actNoPunct}d`) {
    return 'Thiếu đuôi quá khứ -ed';
  }
  if (['a', 'an', 'the'].includes(expNoPunct)) {
    return 'Nhầm/thiếu mạo từ a/an/the';
  }
  return undefined;
}

export function diffDictation(
  expectedSentence: string,
  userInput: string,
  strictMode = false
): {
  tokens: DiffToken[];
  accuracy: number;
  missedWords: Array<{ wrong: string; right: string; reason?: string }>;
  strictIssueCount: number;
} {
  const expectedWords = expectedSentence.trim().split(/\s+/).filter(Boolean);
  const actualWords = userInput.trim().split(/\s+/).filter(Boolean);
  const norm = strictMode ? normalizeStrict : normalizeRelaxed;

  const m = expectedWords.length;
  const n = actualWords.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (norm(expectedWords[i - 1]) === norm(actualWords[j - 1])) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const tokens: DiffToken[] = [];
  const missedWords: Array<{ wrong: string; right: string; reason?: string }> = [];
  let strictIssueCount = 0;

  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && norm(expectedWords[i - 1]) === norm(actualWords[j - 1])) {
      tokens.push({ expected: expectedWords[i - 1], actual: actualWords[j - 1], status: 'correct' });
      i--;
      j--;
    } else if (i > 0 && j > 0 && dp[i - 1][j - 1] >= dp[i - 1][j] && dp[i - 1][j - 1] >= dp[i][j - 1]) {
      const reason = strictMode ? detectStrictReason(expectedWords[i - 1], actualWords[j - 1]) : undefined;
      if (reason) strictIssueCount++;
      tokens.push({
        expected: expectedWords[i - 1],
        actual: actualWords[j - 1],
        status: 'wrong',
        strictReason: reason
      });
      missedWords.push({
        wrong: actualWords[j - 1],
        right: strictMode ? expectedWords[i - 1] : expectedWords[i - 1].replace(/[.,!?;:]+$/g, ''),
        reason
      });
      i--;
      j--;
    } else if (i > 0 && (j === 0 || dp[i - 1][j] >= dp[i][j - 1])) {
      const reason = ['a', 'an', 'the'].includes(normalizeRelaxed(expectedWords[i - 1]))
        ? 'Thiếu mạo từ a/an/the'
        : undefined;
      if (reason) strictIssueCount++;
      tokens.push({ expected: expectedWords[i - 1], status: 'missing', strictReason: reason });
      missedWords.push({
        wrong: '(bỏ sót)',
        right: strictMode ? expectedWords[i - 1] : expectedWords[i - 1].replace(/[.,!?;:]+$/g, ''),
        reason
      });
      i--;
    } else {
      j--;
    }
  }

  tokens.reverse();
  missedWords.reverse();

  const correctCount = tokens.filter((t) => t.status === 'correct').length;
  const accuracy = expectedWords.length ? Math.round((correctCount / expectedWords.length) * 100) : 0;

  return { tokens, accuracy, missedWords, strictIssueCount };
}
