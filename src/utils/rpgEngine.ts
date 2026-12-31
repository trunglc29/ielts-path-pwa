import type {
  ErrorLogItem,
  GrammarUnit,
  IdeaCard,
  LevelHistoryPoint,
  QuestNodeProgress,
  ReviewCycleLog,
  ReviewHistoryDay,
  RpgProfileState,
  RpgStats,
  ShiftDayRecord,
  VocabCard,
  WritingEntry
} from '../types/models';
import { addDays, getLocalDateString } from './shiftEngine';

export const DEFAULT_RPG_STATE: RpgProfileState = {
  id: 'singleton',
  activeLevel: 1.0,
  peakLevel: 1.0,
  updatedAt: new Date().toISOString()
};

export const MAX_RPG_LEVEL = 999.0;

export interface ScholarAvatarTier {
  tier: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  titleVi: string;
  titleEn: string;
  descVi: string;
  bandLabel: string;
  rangeLabel: string;
  minLv: number;
  maxLv: number;
  isExpansion?: boolean;
  ascensionTier?: number; // >= 2 when level > 999
}

/** Open-ended level rounding (allows transcending past Lv. 999 into Thế Giới Thụ • Tầng N / Hoàng Đế • Cảnh N / Chân Đế • Cảnh N) */
export function roundLevel(lv: number): number {
  return Math.max(1.0, Math.round(lv * 10) / 10);
}

/**
 * 9-Tier Botanical Evolution (ShiftHealth-synced) + Open Ceiling past Lv. 999:
 * 1: Lv.1–25   Hạt Mầm
 * 2: Lv.26–60  Chồi Non
 * 3: Lv.61–100 Trúc Non
 * 4: Lv.101–200 Cây Non
 * 5: Lv.201–320 Cây Nở Hoa
 * 6: Lv.321–450 Khóm Trúc
 * 7: Lv.451–600 Cổ Thụ
 * 8: Lv.601–800 Linh Thụ
 * 9: Lv.801–999 Thế Giới Thụ (Lv.1000+: Thế Giới Thụ • Tầng 2+)
 */
export const SCHOLAR_9_TIERS: ScholarAvatarTier[] = [
  {
    tier: 1,
    titleVi: 'Hạt Mầm',
    titleEn: 'Dew Seed',
    descVi: '2 lá non, giọt sương trên mô đất xanh',
    bandLabel: 'A2',
    rangeLabel: 'Lv. 1–25',
    minLv: 1,
    maxLv: 25
  },
  {
    tier: 2,
    titleVi: 'Chồi Non',
    titleEn: 'Bamboo Shoot',
    descVi: 'Măng trúc nhú cao khỏe khoắn',
    bandLabel: 'A2+',
    rangeLabel: 'Lv. 26–60',
    minLv: 26,
    maxLv: 60
  },
  {
    tier: 3,
    titleVi: 'Trúc Non',
    titleEn: 'Young Bamboo',
    descVi: 'Thân trúc thanh mảnh, 1–2 hoa hồng pastel',
    bandLabel: 'A2+ → B1',
    rangeLabel: 'Lv. 61–100',
    minLv: 61,
    maxLv: 100
  },
  {
    tier: 4,
    titleVi: 'Cây Non',
    titleEn: 'Sapling',
    descVi: 'Tán tròn nhiều lớp xanh mát',
    bandLabel: 'B1 → 5.5',
    rangeLabel: 'Lv. 101–200',
    minLv: 101,
    maxLv: 200
  },
  {
    tier: 5,
    titleVi: 'Cây Nở Hoa',
    titleEn: 'Blooming Tree',
    descVi: 'Tán rậm rạp, hoa hồng & nụ san hô',
    bandLabel: '5.5 → 6.5',
    rangeLabel: 'Lv. 201–320',
    minLv: 201,
    maxLv: 320
  },
  {
    tier: 6,
    titleVi: 'Khóm Trúc',
    titleEn: 'Bamboo Grove',
    descVi: 'Cụm nhiều thân trúc vươn cao, thảm hoa dại',
    bandLabel: '6.5 → 7.0',
    rangeLabel: 'Lv. 321–450',
    minLv: 321,
    maxLv: 450
  },
  {
    tier: 7,
    titleVi: 'Cổ Thụ',
    titleEn: 'Ancient Tree',
    descVi: 'Thân lớn vững chãi tỏa bóng mát',
    bandLabel: '7.0 → 7.5',
    rangeLabel: 'Lv. 451–600',
    minLv: 451,
    maxLv: 600
  },
  {
    tier: 8,
    titleVi: 'Linh Thụ',
    titleEn: 'Spirit Tree',
    descVi: 'Cây cổ phát quang vàng dịu',
    bandLabel: '7.5 → 8.5',
    rangeLabel: 'Lv. 601–800',
    minLv: 601,
    maxLv: 800,
    isExpansion: true
  },
  {
    tier: 9,
    titleVi: 'Thế Giới Thụ',
    titleEn: 'World Tree',
    descVi: 'Đại thụ phát quang thiên địa',
    bandLabel: '8.5 → 9.0',
    rangeLabel: 'Lv. 801–999',
    minLv: 801,
    maxLv: 999,
    isExpansion: true
  }
];

export function getScholarAvatarTier(activeLevel: number): ScholarAvatarTier {
  if (activeLevel > 999) {
    const ascensionTier = Math.floor((activeLevel - 1000) / 200) + 2;
    const base = SCHOLAR_9_TIERS[8];
    return {
      ...base,
      titleVi: `Thế Giới Thụ • Tầng ${ascensionTier}`,
      titleEn: `World Tree • Tier ${ascensionTier}`,
      rangeLabel: `Lv. ${Math.floor(activeLevel)}+`,
      bandLabel: '9.0+',
      ascensionTier
    };
  }
  return (
    SCHOLAR_9_TIERS.find((t) => activeLevel >= t.minLv && activeLevel <= t.maxLv) ??
    SCHOLAR_9_TIERS[0]
  );
}

/**
 * Star criteria per real lesson node:
 * 1★: 75–84% | 2★: 85–94% | 3★: ≥95% (no hint)
 */
export function computeStarsFromScore(scorePct: number, usedHint = false): 0 | 1 | 2 | 3 {
  if (scorePct >= 95 && !usedHint) return 3;
  if (scorePct >= 85) return 2;
  if (scorePct >= 75) return 1;
  return 0;
}

/**
 * Dynamic Mastery Level adjustment with automatic 1.5x Recovery Boost
 * whenever Active Level < Peak Level!
 */
export function applyDynamicLevelDelta(
  current: RpgProfileState,
  rawDelta: number,
  options?: { allowRecoveryBoost?: boolean; nowIso?: string }
): { nextState: RpgProfileState; appliedDelta: number; boosted: boolean } {
  const nowIso = options?.nowIso ?? new Date().toISOString();
  const allowBoost = options?.allowRecoveryBoost ?? true;

  let applied = rawDelta;
  let boosted = false;

  if (rawDelta > 0 && allowBoost && current.activeLevel < current.peakLevel) {
    const gap = current.peakLevel - current.activeLevel;
    const boostedGain = rawDelta * 1.5;
    if (boostedGain <= gap) {
      applied = boostedGain;
      boosted = true;
    } else {
      // Boost up to peakLevel, then normal 1.0x beyond peak
      const rawUsedToReachPeak = gap / 1.5;
      const remainderRaw = Math.max(0, rawDelta - rawUsedToReachPeak);
      applied = gap + remainderRaw;
      boosted = true;
    }
  }

  const nextActive = roundLevel(current.activeLevel + applied);
  const nextPeak = roundLevel(Math.max(current.peakLevel, nextActive));

  return {
    nextState: {
      ...current,
      activeLevel: nextActive,
      peakLevel: nextPeak,
      updatedAt: nowIso
    },
    appliedDelta: Math.round((nextActive - current.activeLevel) * 10) / 10,
    boosted
  };
}

/**
 * Memory Shield (HP Kiến thức: 10–100%)
 * Computed live from overdue ts-fsrs cards, Leech count, unresolved Error Log items & Rusty nodes.
 */
export function computeMemoryShieldHp(params: {
  vocabCards: VocabCard[];
  errorLogs: ErrorLogItem[];
  questNodes: QuestNodeProgress[];
  todayStr: string;
  campfireShieldActive: boolean;
}): {
  hp: number;
  overdueCount: number;
  leechCount: number;
  unresolvedErrors: number;
  rustyCount: number;
} {
  const { vocabCards, errorLogs, questNodes, todayStr, campfireShieldActive } = params;

  const activeLearned = vocabCards.filter((c) => !c.suspended && !c.isNew);
  const overdueCount = activeLearned.filter((c) => c.dueDate < todayStr).length;
  const leechCount = vocabCards.filter((c) => !c.suspended && (c.leech || (c.lapses || 0) > 6)).length;
  const unresolvedErrors = errorLogs.filter((e) => (e.consecutiveCorrect ?? 0) < 3).length;
  const rustyCount = questNodes.filter((q) => q.status === 'rusty').length;

  let hp = 100;
  // Overdue FSRS cards penalty (up to -36 HP)
  if (activeLearned.length > 0) {
    const overdueRatio = overdueCount / Math.max(10, activeLearned.length);
    hp -= Math.min(36, Math.round(overdueRatio * 50));
  }
  // Leech penalty (-4 HP each, max -20)
  hp -= Math.min(20, leechCount * 4);
  // Unresolved Error Log backlog penalty beyond 4 starter items (-2 HP each, max -18)
  hp -= Math.min(18, Math.max(0, unresolvedErrors - 4) * 2);
  // Rusty nodes penalty (-6 HP each, max -24)
  hp -= Math.min(24, rustyCount * 6);

  if (campfireShieldActive) {
    hp = Math.max(hp, 75);
  }

  return {
    hp: Math.max(10, Math.min(100, hp)),
    overdueCount,
    leechCount,
    unresolvedErrors,
    rustyCount
  };
}

/**
 * 5 Real RPG Stats calculated purely from actual IndexedDB records (0–100 scale):
 * VOC | GRM | EAR | OUT | ACC
 */
export function computeFiveRpgStats(params: {
  vocabCards: VocabCard[];
  grammarUnits: GrammarUnit[];
  reviewLogs: ReviewCycleLog[];
  writingEntries: WritingEntry[];
  ideaCards: IdeaCard[];
  errorLogs: ErrorLogItem[];
  shiftDays: ShiftDayRecord[];
  reviewHistory: ReviewHistoryDay[];
}): RpgStats {
  const { vocabCards, grammarUnits, reviewLogs, writingEntries, ideaCards, errorLogs, shiftDays, reviewHistory } = params;

  // VOC: Young (interval >= 1) + Mature (interval >= 21 weighted 2x)
  const activeCards = vocabCards.filter((c) => !c.suspended);
  const young = activeCards.filter((c) => !c.isNew && (c.interval || 0) >= 1 && (c.interval || 0) < 21).length;
  const mature = activeCards.filter((c) => !c.isNew && (c.interval || 0) >= 21).length;
  const vocTarget = Math.max(40, activeCards.length);
  const voc = Math.min(100, Math.round(((young * 0.7 + mature * 1.5) / vocTarget) * 100));

  // GRM: Mastered units (full Re-drill + paragraph) + practiced units
  const stage1Units = grammarUnits.filter((u) => u.stage === 1);
  const grmTarget = Math.max(4, stage1Units.length);
  const masteredUnits = grammarUnits.filter((u) => u.mastered).length;
  const practicedOnly = grammarUnits.filter((u) => !u.mastered && u.bestScore !== undefined).length;
  const grm = Math.min(100, Math.round(((masteredUnits + practicedOnly * 0.4) / grmTarget) * 100));

  // EAR: Strict Dictation cycles + Immersion minutes
  const dictCompleted = reviewLogs.filter((r) => r.sourceType === 'dictation' && r.completed).length;
  const totalImmersionMin = shiftDays.reduce((sum, d) => sum + (d.immersionMinutes ?? 0), 0);
  const ear = Math.min(100, Math.round(dictCompleted * 12 + Math.min(60, (totalImmersionMin / 300) * 60)));

  // OUT: Writing entries + Idea Cards + Grammar paragraph outputs
  const grammarParas = grammarUnits.reduce((sum, u) => sum + (u.paragraphOutputs?.length ?? 0), 0);
  const out = Math.min(100, Math.round(writingEntries.length * 14 + grammarParas * 10 + Math.max(0, ideaCards.length - 5) * 6));

  // ACC: FSRS Good/(Good+Again) retention + Error Log elimination ratio
  const totalGood = reviewHistory.reduce((sum, h) => sum + (h.goodCount ?? 0), 0);
  const totalAgain = reviewHistory.reduce((sum, h) => sum + (h.againCount ?? 0), 0);
  const fsrsAcc = totalGood + totalAgain > 0 ? (totalGood / (totalGood + totalAgain)) * 100 : 78;
  const eliminatedErrors = errorLogs.filter((e) => (e.consecutiveCorrect ?? 0) >= 3).length;
  const errorCleanBonus = errorLogs.length > 0 ? (eliminatedErrors / errorLogs.length) * 20 : 10;
  const acc = Math.min(100, Math.round(fsrsAcc * 0.8 + errorCleanBonus));

  return { voc, grm, ear, out, acc };
}

/**
 * Weekly Active Level change (today vs ~7 days ago) for Hero Card ▲ / ▼ badge
 */
export function computeWeeklyLevelDelta(history: LevelHistoryPoint[], currentLevel: number, todayStr: string): number {
  if (history.length === 0) return 0;
  const cutoff = addDays(todayStr, -7);
  const sorted = [...history].sort((a, b) => a.date.localeCompare(b.date));
  const baseline =
    sorted.filter((p) => p.date <= cutoff).pop() ??
    sorted[0];
  if (!baseline) return 0;
  return Math.round((currentLevel - baseline.activeLevel) * 10) / 10;
}

/**
 * Evaluates Inactivity Decay once per calendar day:
 * - 0 or 1 missed day: NO drop (1 missed day -> gentle warning only)
 * - ≥2 consecutive missed days (without K3 Campfire shield): -0.3 Lv/day + mark 1–2 cleared nodes Rusty!
 */
export function evaluateInactivityDecay(params: {
  rpgState: RpgProfileState;
  shiftDays: ShiftDayRecord[];
  questNodes: QuestNodeProgress[];
  todayStr: string;
}): {
  missedDays: number;
  decayApplied: number;
  warningOnly: boolean;
  newlyRustyIds: string[];
  nextRpgState: RpgProfileState;
} {
  const { rpgState, shiftDays, questNodes, todayStr } = params;

  // Already evaluated today or protected by K3 Campfire Shield yesterday/today
  if (rpgState.lastDecayDate === todayStr) {
    return { missedDays: 0, decayApplied: 0, warningOnly: false, newlyRustyIds: [], nextRpgState: rpgState };
  }

  const activeDates = shiftDays
    .filter((d) => d.date < todayStr && (d.completedSession || d.completedStepIds.length > 0 || d.reviewedVocabToday > 0 || (d.immersionMinutes ?? 0) >= 10))
    .map((d) => d.date)
    .sort();

  // Brand-new learner with no prior history yet -> never penalize!
  if (activeDates.length === 0) {
    return {
      missedDays: 0,
      decayApplied: 0,
      warningOnly: false,
      newlyRustyIds: [],
      nextRpgState: { ...rpgState, lastDecayDate: todayStr }
    };
  }

  const lastActive = activeDates[activeDates.length - 1];
  const yesterday = addDays(todayStr, -1);

  // K3 Campfire shield protects yesterday
  if (rpgState.campfireShieldDate === yesterday || rpgState.campfireShieldDate === todayStr) {
    return {
      missedDays: 0,
      decayApplied: 0,
      warningOnly: false,
      newlyRustyIds: [],
      nextRpgState: { ...rpgState, lastDecayDate: todayStr }
    };
  }

  const msDiff = Date.parse(`${todayStr}T00:00:00`) - Date.parse(`${lastActive}T00:00:00`);
  const dayGap = Math.max(0, Math.round(msDiff / (24 * 60 * 60 * 1000)) - 1); // 0 if studied yesterday

  if (dayGap <= 0) {
    return {
      missedDays: 0,
      decayApplied: 0,
      warningOnly: false,
      newlyRustyIds: [],
      nextRpgState: { ...rpgState, lastDecayDate: todayStr }
    };
  }

  if (dayGap === 1) {
    // Missed 1 day: gentle warning ONLY, no level drop!
    return {
      missedDays: 1,
      decayApplied: 0,
      warningOnly: true,
      newlyRustyIds: [],
      nextRpgState: { ...rpgState, lastDecayDate: todayStr }
    };
  }

  // ≥2 consecutive missed days: -0.3 Lv/day (for days beyond day 1, capped at -3.0 Lv)
  const decayDays = dayGap - 1;
  const decayPenalty = Math.min(3.0, Math.round(decayDays * 0.3 * 10) / 10);
  const nextActive = roundLevel(rpgState.activeLevel - decayPenalty);

  // Pick 1–2 oldest / lowest-score cleared nodes to mark Rusty
  const clearedCandidates = questNodes
    .filter((q) => q.status === 'cleared')
    .sort((a, b) => (a.bestScore ?? 85) - (b.bestScore ?? 85) || (a.lastClearedAt ?? '').localeCompare(b.lastClearedAt ?? ''));
  const countToRust = Math.min(2, dayGap >= 3 ? 2 : 1, clearedCandidates.length);
  const newlyRustyIds = clearedCandidates.slice(0, countToRust).map((q) => q.id);

  return {
    missedDays: dayGap,
    decayApplied: Math.round((rpgState.activeLevel - nextActive) * 10) / 10,
    warningOnly: false,
    newlyRustyIds,
    nextRpgState: {
      ...rpgState,
      activeLevel: nextActive,
      lastDecayDate: todayStr,
      updatedAt: new Date().toISOString()
    }
  };
}

/** Build last N days (7 or 30) continuous chart series for Active vs Peak Level Line Chart */
export function buildLevelTrendSeries(
  history: LevelHistoryPoint[],
  currentState: RpgProfileState,
  currentHp: number,
  days: 7 | 30,
  todayStr = getLocalDateString()
): Array<{ date: string; shortLabel: string; activeLevel: number; peakLevel: number; hp: number }> {
  const byDate = new Map(history.map((p) => [p.date, p]));
  const sorted = [...history].sort((a, b) => a.date.localeCompare(b.date));
  const startDate = addDays(todayStr, -(days - 1));

  let carryActive = sorted.find((p) => p.date <= startDate)?.activeLevel ?? currentState.activeLevel;
  let carryPeak = sorted.find((p) => p.date <= startDate)?.peakLevel ?? currentState.peakLevel;
  let carryHp = sorted.find((p) => p.date <= startDate)?.hp ?? currentHp;

  return Array.from({ length: days }, (_, i) => {
    const dt = addDays(startDate, i);
    const point = byDate.get(dt);
    if (point) {
      carryActive = point.activeLevel;
      carryPeak = point.peakLevel;
      carryHp = point.hp;
    } else if (dt === todayStr) {
      carryActive = currentState.activeLevel;
      carryPeak = currentState.peakLevel;
      carryHp = currentHp;
    }
    return {
      date: dt,
      shortLabel: dt.slice(5).replace('-', '/'),
      activeLevel: carryActive,
      peakLevel: carryPeak,
      hp: carryHp
    };
  });
}
