import { trNow } from '../i18n/translations';
import type {
  GrammarUnit,
  LevelGateState,
  MockScore,
  ReviewCycleLog,
  ShiftDayRecord,
  StageId,
  VocabCard
} from '../types/models';

export interface StageGateStatus {
  stage1Active: boolean;
  stage2Unlocked: boolean;
  stage2UnlockReason: string | null;
  stage2ProgressPct: number;
  stage2Requirements: {
    vocabBook1Pct: number;
    vocabBook1Done: boolean;
    grammarGroupsDone: number;
    grammarGroupsTotal: number;
    grammarDone: boolean;
    studyDaysCount: number;
    studyDaysDone: boolean;
    highestOverall: number;
    highestStudy4Pct: number;
    diagnosticPathMet: boolean;
    studyPathMet: boolean;
  };
  stage3Unlocked: boolean;
  stage3UnlockReason: string | null;
  stage3ProgressPct: number;
  stage3Requirements: {
    highestOverall: number;
    band6Met: boolean;
    stage2ReviewCount: number;
    reviewCountMet: boolean;
  };
  stretch8Unlocked: boolean;
  stretch8ProgressPct: number;
  highestUnlockedStage: StageId;
  /** Stage 3 rule: 1 Test = 1 Deep Review */
  pendingDeepReviewTest: ReviewCycleLog | null;
}

const PRIORITY_GRAMMAR_GROUPS = ['tenses', 'articles', 'relatives', 'modals-passive'] as const;

export function evaluateLevelGate(params: {
  vocabCards: VocabCard[];
  grammarUnits: GrammarUnit[];
  shiftDays: ShiftDayRecord[];
  mockScores: MockScore[];
  reviewLogs: ReviewCycleLog[];
  gateState?: LevelGateState;
}): StageGateStatus {
  const { vocabCards, grammarUnits, shiftDays, mockScores, reviewLogs, gateState } = params;

  // 1. Book 1 completion percentage
  const book1Active = vocabCards.filter((c) => c.trackId === 'en-ielts' && c.book === 1 && !c.suspended);
  const book1Learned = book1Active.filter((c) => !c.isNew).length;
  const vocabBook1Pct = book1Active.length > 0 ? Math.round((book1Learned / book1Active.length) * 100) : 0;
  const vocabBook1Done = vocabBook1Pct >= 80;

  // 2. 4 priority Grammar groups practiced
  const grammarGroupsDone = PRIORITY_GRAMMAR_GROUPS.filter((g) => {
    const groupUnits = grammarUnits.filter((u) => u.trackId === 'en-ielts' && u.groupId === g);
    if (groupUnits.length === 0) return false;
    return groupUnits.every((u) => u.bestScore !== undefined);
  }).length;
  const grammarDone = grammarGroupsDone >= PRIORITY_GRAMMAR_GROUPS.length;

  // 3. Total study / maintenance days (K3 maintenance counts!)
  const studyDaysCount = shiftDays.filter((d) => d.completedSession || d.completedStepIds.length > 0).length;
  const studyDaysDone = studyDaysCount >= 21;

  // 4. Highest diagnostic band & Study4/YouPass percentage
  const highestOverall = mockScores.reduce((max, s) => Math.max(max, s.overall || 0), 0);
  const highestStudy4Pct = mockScores.reduce((max, s) => Math.max(max, s.study4Percent || 0), 0);

  const studyPathMet = vocabBook1Done && grammarDone && studyDaysDone;
  const diagnosticPathMet = highestOverall >= 4.5 || highestStudy4Pct >= 50;
  const stage2Override = Boolean(gateState?.stage2Override);
  const stage2Unlocked = studyPathMet || diagnosticPathMet || stage2Override;

  let stage2UnlockReason: string | null = null;
  if (stage2Override) stage2UnlockReason = trNow('Đã mở khóa thủ công trong Cài đặt', 'Manually unlocked in Settings');
  else if (diagnosticPathMet)
    stage2UnlockReason = trNow(
      'Đạt mốc Diagnostic Log ≥ 4.5 hoặc Study4/YouPass ≥ 50%',
      'Reached Diagnostic Log ≥ 4.5 or Study4/YouPass ≥ 50%'
    );
  else if (studyPathMet)
    stage2UnlockReason = trNow(
      'Hoàn thành ≥80% Book 1 + 4 nhóm Grammar + 21 ngày duy trì',
      'Completed ≥80% Book 1 + 4 Grammar groups + 21 study days'
    );

  // Stage 2 progress %: reflect real study progress unless user logged a diagnostic score above A2 baseline (4.0) or Study4 %
  const vocabPart = Math.min(1, vocabBook1Pct / 80);
  const grammarPart = grammarGroupsDone / PRIORITY_GRAMMAR_GROUPS.length;
  const daysPart = Math.min(1, studyDaysCount / 21);
  const studyPathPct = Math.round(((vocabPart + grammarPart + daysPart) / 3) * 100);
  const study4Part = Math.min(1, highestStudy4Pct / 50);
  const bandPart = highestOverall > 4.0 ? Math.min(1, (highestOverall - 4.0) / 0.5) : 0;
  const diagPathPct = Math.round(Math.max(study4Part, bandPart) * 100);
  const stage2ProgressPct = stage2Unlocked ? 100 : Math.min(99, Math.max(studyPathPct, diagPathPct));

  // Stage 3 requirements: Diagnostic >= 6.0 AND >= 5 Stage 2 review cycles
  const stage2ReviewCount = reviewLogs.filter(
    (r) => r.stage === 2 && r.completed && (r.sourceType === 'stage2-test' || r.sourceType === 'reading' || r.sourceType === 'dictation')
  ).length;
  const band6Met = highestOverall >= 6.0;
  const reviewCountMet = stage2ReviewCount >= 5;
  const stage3Override = Boolean(gateState?.stage3Override);
  const stage3Unlocked = (band6Met && reviewCountMet) || stage3Override;

  let stage3UnlockReason: string | null = null;
  if (stage3Override) stage3UnlockReason = trNow('Đã mở khóa thủ công trong Cài đặt', 'Manually unlocked in Settings');
  else if (band6Met && reviewCountMet)
    stage3UnlockReason = trNow(
      'Đạt Diagnostic ≥ 6.0 và hoàn thành ≥ 5 lượt review đề Stage 2',
      'Reached Diagnostic ≥ 6.0 and completed ≥ 5 Stage 2 review cycles'
    );

  const stage3ProgressPct = stage3Unlocked
    ? 100
    : Math.min(99, Math.round(((Math.min(1, highestOverall / 6.0) + Math.min(1, stage2ReviewCount / 5)) / 2) * 100));

  // 8.0 Stretch: Diagnostic >= 7.0
  const stretch8Override = Boolean(gateState?.stretch8Override);
  const stretch8Unlocked = highestOverall >= 7.0 || stretch8Override;
  const stretch8ProgressPct = stretch8Unlocked ? 100 : Math.min(99, Math.round((highestOverall / 7.0) * 100));

  const highestUnlockedStage: StageId = stage3Unlocked ? 3 : stage2Unlocked ? 2 : 1;

  // Stage 3 "1 Test = 1 Deep Review" check: find any incomplete stage3-full-test
  const pendingDeepReviewTest =
    reviewLogs
      .filter((r) => r.sourceType === 'stage3-full-test' && !r.completed)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;

  return {
    stage1Active: true,
    stage2Unlocked,
    stage2UnlockReason,
    stage2ProgressPct,
    stage2Requirements: {
      vocabBook1Pct,
      vocabBook1Done,
      grammarGroupsDone,
      grammarGroupsTotal: PRIORITY_GRAMMAR_GROUPS.length,
      grammarDone,
      studyDaysCount,
      studyDaysDone,
      highestOverall,
      highestStudy4Pct,
      diagnosticPathMet,
      studyPathMet
    },
    stage3Unlocked,
    stage3UnlockReason,
    stage3ProgressPct,
    stage3Requirements: {
      highestOverall,
      band6Met,
      stage2ReviewCount,
      reviewCountMet
    },
    stretch8Unlocked,
    stretch8ProgressPct,
    highestUnlockedStage,
    pendingDeepReviewTest
  };
}

/**
 * Helper to highlight a target word inside its original context sentence using **word** markdown.
 */
export function buildBoldContextSentence(sentence: string, targetWord: string): string {
  const trimmed = sentence.trim();
  const cleanWord = targetWord.trim();
  if (!trimmed || !cleanWord) return trimmed;
  const escaped = cleanWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`\\b(${escaped})\\b`, 'i');
  if (re.test(trimmed)) {
    return trimmed.replace(re, '**$1**');
  }
  return trimmed;
}

/**
 * Extracts the specific sentence from a paragraph that contains the clicked word.
 */
export function extractContextSentence(paragraph: string, targetWord: string): string {
  const sentences = paragraph
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const escaped = targetWord.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`\\b${escaped}\\b`, 'i');
  const found = sentences.find((s) => re.test(s)) ?? paragraph.trim();
  return buildBoldContextSentence(found, targetWord);
}
