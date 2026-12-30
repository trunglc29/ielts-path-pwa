import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card, type Grade } from 'ts-fsrs';
import type { FsrsCardState, UiLang, VocabCard } from '../types/models';
import { addDays, getLocalDateString } from './shiftEngine';

export type FsrsRatingKey = 'again' | 'hard' | 'good' | 'easy';

const RATING_MAP: Record<FsrsRatingKey, Grade> = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy
};

export function createFsrsScheduler(desiredRetention = 0.92) {
  const clamped = Math.min(0.97, Math.max(0.8, desiredRetention || 0.92));
  const params = generatorParameters({
    request_retention: clamped,
    enable_fuzz: true,
    enable_short_term: true,
    learning_steps: ['1m', '10m'],
    relearning_steps: ['10m']
  });
  return fsrs(params);
}

/** Converts our persisted VocabCard (legacy SM-2 or existing FSRS) into a ts-fsrs Card */
export function toTsFsrsCard(card: VocabCard, now = new Date()): Card {
  if (card.fsrs) {
    return {
      due: new Date(card.fsrs.due),
      stability: card.fsrs.stability,
      difficulty: card.fsrs.difficulty,
      elapsed_days: card.fsrs.elapsed_days,
      scheduled_days: card.fsrs.scheduled_days,
      learning_steps: card.fsrs.learning_steps ?? 0,
      reps: card.fsrs.reps,
      lapses: card.fsrs.lapses,
      state: card.fsrs.state as State,
      last_review: card.fsrs.last_review ? new Date(card.fsrs.last_review) : undefined
    };
  }

  // Seamless migration from legacy SM-2 card
  const empty = createEmptyCard(now);
  if (card.isNew) return empty;

  return {
    ...empty,
    due: new Date(`${card.dueDate}T00:00:00`),
    stability: Math.max(1, card.interval || 1),
    difficulty: Math.min(10, Math.max(1, 10 - (card.easeFactor || 2.5) * 2)),
    scheduled_days: card.interval || 1,
    reps: card.repetitions || 1,
    lapses: card.lapses || 0,
    state: (card.interval || 0) >= 1 ? State.Review : State.Learning,
    last_review: card.lastReviewedAt ? new Date(card.lastReviewedAt) : undefined
  };
}

export function fromTsFsrsCard(c: Card): FsrsCardState {
  return {
    due: c.due.toISOString(),
    stability: Number(c.stability.toFixed(4)),
    difficulty: Number(c.difficulty.toFixed(4)),
    elapsed_days: c.elapsed_days,
    scheduled_days: c.scheduled_days,
    learning_steps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: Number(c.state),
    last_review: c.last_review ? c.last_review.toISOString() : undefined
  };
}

export interface FsrsReviewOutcome {
  fsrs: FsrsCardState;
  dueDate: string;
  interval: number;
  repetitions: number;
  lapses: number;
  isNew: boolean;
  leech: boolean;
  becameLeechNow: boolean;
  lastReviewedAt: string;
  isIntradayLearning: boolean;
}

export function scheduleFsrsReview(
  card: VocabCard,
  ratingKey: FsrsRatingKey,
  desiredRetention = 0.92,
  now = new Date()
): FsrsReviewOutcome {
  const scheduler = createFsrsScheduler(desiredRetention);
  const tsCard = toTsFsrsCard(card, now);
  const record = scheduler.next(tsCard, now, RATING_MAP[ratingKey]);
  const nextCard = record.card;
  const serialized = fromTsFsrsCard(nextCard);

  const isIntradayLearning =
    (nextCard.state === State.Learning || nextCard.state === State.Relearning) &&
    nextCard.due.getTime() - now.getTime() < 12 * 60 * 60 * 1000;

  const dueDate = getLocalDateString(nextCard.due);
  const prevLapses = card.lapses || 0;
  const nextLapses = Math.max(serialized.lapses, ratingKey === 'again' ? prevLapses + 1 : prevLapses);
  const leech = nextLapses > 6;
  const becameLeechNow = leech && !card.leech;

  return {
    fsrs: { ...serialized, lapses: nextLapses },
    dueDate,
    interval: Math.max(0, nextCard.scheduled_days),
    repetitions: nextCard.reps,
    lapses: nextLapses,
    isNew: false,
    leech,
    becameLeechNow,
    lastReviewedAt: now.toISOString(),
    isIntradayLearning
  };
}

export function previewFsrsLabel(
  card: VocabCard,
  ratingKey: FsrsRatingKey,
  desiredRetention = 0.92,
  lang: UiLang = 'vi',
  now = new Date()
): string {
  const scheduler = createFsrsScheduler(desiredRetention);
  const tsCard = toTsFsrsCard(card, now);
  const next = scheduler.next(tsCard, now, RATING_MAP[ratingKey]).card;
  const diffMs = Math.max(60_000, next.due.getTime() - now.getTime());
  const diffMin = Math.round(diffMs / 60_000);
  const en = lang === 'en';

  if (diffMin < 60) {
    return en ? `${diffMin}m` : `${diffMin} phút`;
  }
  const diffHours = Math.round(diffMin / 60);
  if (diffHours < 24) {
    return en ? `${diffHours}h` : `${diffHours} giờ`;
  }
  const days = Math.max(1, Math.round(diffMs / (24 * 60 * 60 * 1000)));
  if (days === 1) return en ? '1 day' : '1 ngày';
  if (days < 30) return en ? `${days}d` : `${days} ngày`;
  const months = (days / 30).toFixed(1).replace(/\.0$/, '');
  return en ? `${months}mo` : `${months} tháng`;
}

/** Anki-style card maturity breakdown */
export function computeDeckMaturity(cards: VocabCard[]) {
  let newCount = 0;
  let learningCount = 0;
  let youngCount = 0;
  let matureCount = 0;
  let leechCount = 0;

  for (const c of cards) {
    if (c.suspended) continue;
    if (c.leech || (c.lapses || 0) > 6) leechCount++;
    if (c.isNew) {
      newCount++;
    } else if (c.fsrs && (c.fsrs.state === State.Learning || c.fsrs.state === State.Relearning)) {
      learningCount++;
    } else if ((c.interval || 0) >= 21) {
      matureCount++;
    } else {
      youngCount++;
    }
  }

  return { newCount, learningCount, youngCount, matureCount, leechCount };
}

/** 7-day upcoming review workload forecast */
export function compute7DayForecast(cards: VocabCard[], todayStr = getLocalDateString()) {
  return Array.from({ length: 7 }, (_, i) => {
    const dateStr = addDays(todayStr, i);
    const count = cards.filter((c) => {
      if (c.suspended || c.isNew) return false;
      if (i === 0) return c.dueDate <= dateStr;
      return c.dueDate === dateStr;
    }).length;
    return {
      dateStr,
      label: i === 0 ? 'Today' : dateStr.slice(5).replace('-', '/'),
      count
    };
  });
}
