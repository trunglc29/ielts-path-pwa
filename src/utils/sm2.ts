import type { UiLang, VocabCard } from '../types/models';
import { addDays, getLocalDateString } from './shiftEngine';

export type Sm2Rating = 'again' | 'hard' | 'good' | 'easy';

export interface Sm2Result {
  easeFactor: number;
  interval: number;
  repetitions: number;
  dueDate: string;
  lapses: number;
  isNew: boolean;
  lastReviewedAt: string;
}

const QUALITY_MAP: Record<Sm2Rating, number> = {
  again: 1,
  hard: 3,
  good: 4,
  easy: 5
};

/**
 * Standard SM-2 algorithm tuned for practical daily vocabulary study.
 */
export function calculateSm2(
  card: Pick<VocabCard, 'easeFactor' | 'interval' | 'repetitions' | 'lapses' | 'isNew'>,
  rating: Sm2Rating,
  baseDateStr = getLocalDateString()
): Sm2Result {
  const quality = QUALITY_MAP[rating];
  let easeFactor = card.easeFactor || 2.5;
  let repetitions = card.repetitions || 0;
  let interval = card.interval || 0;
  let lapses = card.lapses || 0;

  if (rating === 'again') {
    repetitions = 0;
    interval = 1;
    lapses += 1;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
  } else {
    if (repetitions === 0) {
      interval = rating === 'hard' ? 1 : rating === 'good' ? 1 : 3;
    } else if (repetitions === 1) {
      interval = rating === 'hard' ? 3 : rating === 'good' ? 6 : 8;
    } else {
      const factor = rating === 'hard' ? 1.2 : rating === 'easy' ? easeFactor * 1.3 : easeFactor;
      interval = Math.max(1, Math.round(interval * factor));
    }
    repetitions += 1;
    const nextEf = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    easeFactor = Math.max(1.3, Number(nextEf.toFixed(2)));
  }

  return {
    easeFactor,
    interval,
    repetitions,
    lapses,
    isNew: false,
    dueDate: addDays(baseDateStr, interval),
    lastReviewedAt: new Date().toISOString()
  };
}

export function previewIntervalLabel(
  card: Pick<VocabCard, 'easeFactor' | 'interval' | 'repetitions' | 'lapses' | 'isNew'>,
  rating: Sm2Rating,
  lang: UiLang = 'vi'
): string {
  const en = lang === 'en';
  if (rating === 'again') return en ? 'Retry · 1d' : 'Ôn lại ngay · 1 ngày';
  const res = calculateSm2(card, rating);
  if (res.interval === 1) return en ? '1 day' : '1 ngày';
  if (res.interval < 30) return en ? `${res.interval} days` : `${res.interval} ngày`;
  const months = (res.interval / 30).toFixed(1).replace(/\.0$/, '');
  return en ? `${months} mo` : `${months} tháng`;
}
