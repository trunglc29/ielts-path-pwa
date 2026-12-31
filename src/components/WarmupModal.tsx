import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Check, Eye, Keyboard, Sparkles, Volume2, X } from 'lucide-react';
import { db } from '../db/database';
import { useApp } from '../context/AppContext';
import { CozyDoneSticker } from './CozyArt';
import { WarriorDoneSticker } from './WarriorIllustrations';
import { CultivationDoneSticker } from './CultivationIllustrations';
import { speakText } from '../utils/tts';
import type { ErrorLogItem } from '../types/models';

function normalizeCompare(str: string): string {
  return str
    .toLowerCase()
    .replace(/[.,!?;:"'()—–-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const WarmupModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { settings, t, isWarrior, isCultivation, markStepCompleted, shiftContext, adjustActiveLevel, showToast } = useApp();
  const items = useLiveQuery(
    () => db.errorLogs.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as ErrorLogItem[]
  );

  const deck = useMemo(() => {
    return [...items]
      .sort((a, b) => (a.reviewCount || 0) - (b.reviewCount || 0))
      .slice(0, 8);
  }, [items]);

  const [index, setIndex] = useState(0);
  const [hardcore, setHardcore] = useState(settings.hardcoreRecall ?? true);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [revealed, setRevealed] = useState(false);

  const current = deck[index];

  const handleCheckTyped = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current || !typedAnswer.trim()) return;
    const expected = normalizeCompare(current.rightText.replace(/\([^)]*\)/g, ''));
    const actual = normalizeCompare(typedAnswer);
    const matched = actual === expected || (expected.length >= 4 && actual.includes(expected));
    setFeedback(matched ? 'correct' : 'wrong');
    setRevealed(true);
    speakText(current.rightText.replace(/\([^)]*\)/g, ''));
  };

  const handleNext = async () => {
    if (current) {
      const prevStreak = current.consecutiveCorrect ?? 0;
      if (hardcore && feedback === 'correct') {
        const nextStreak = prevStreak + 1;
        await db.errorLogs.update(current.id, {
          reviewCount: (current.reviewCount || 0) + 1,
          consecutiveCorrect: nextStreak,
          lastReviewedAt: new Date().toISOString()
        });
        if (nextStreak === 3) {
          await adjustActiveLevel(0.3, 'Triệt tiêu lỗi lặp lại (3 lần đúng liên tiếp)');
        }
      } else if (hardcore && feedback === 'wrong') {
        await db.errorLogs.update(current.id, {
          reviewCount: (current.reviewCount || 0) + 1,
          consecutiveCorrect: 0,
          lastReviewedAt: new Date().toISOString()
        });
        await adjustActiveLevel(-0.2, 'Lặp lại lỗi đã ghi trong Sổ lỗi sai', { allowRecoveryBoost: false });
      } else {
        await db.errorLogs.update(current.id, {
          reviewCount: (current.reviewCount || 0) + 1,
          lastReviewedAt: new Date().toISOString()
        });
      }
    }
    if (index + 1 >= deck.length) {
      const warmupStep = shiftContext.steps.find((s) => s.id.includes('warmup') || s.id.includes('errors'));
      if (warmupStep) {
        await markStepCompleted(warmupStep.id, warmupStep.minutes);
      }
      showToast(t('Xong chặng gõ sửa lỗi cũ rồi!', 'Error Recall Warmup complete!'), 'blush');
      onClose();
      return;
    }
    setRevealed(false);
    setTypedAnswer('');
    setFeedback('idle');
    setIndex((i) => i + 1);
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/45 flex items-center justify-center p-4">
      <div className="card w-full max-w-lg p-5 sm:p-6 space-y-4 shadow-cozy-float border-blush-border">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-full bg-blush-soft border border-blush-border text-blush flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" strokeWidth={2} />
            </span>
            <div>
              <span className="inline-block text-[11px] font-display font-bold text-blush">
                {hardcore
                  ? t('Hardcore Recall · Gõ đúng sửa lỗi', 'Hardcore Recall · Type exact fix')
                  : t('Khởi động 2 phút nhé', '2-Min Cozy Warmup')}
              </span>
              <h2 className="text-lg font-extrabold text-ink leading-tight">
                {deck.length > 0
                  ? t(`Thẻ ${index + 1} / ${deck.length}`, `Card ${index + 1} / ${deck.length}`)
                  : t('Sổ lỗi đang trống', 'Error Log is empty')}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setHardcore((v) => !v);
                setFeedback('idle');
              }}
              className={`px-2.5 py-1 rounded-full text-[11px] font-display font-bold border ${
                hardcore ? 'bg-coral-soft border-coral-border text-coral' : 'bg-subtle border-line text-muted'
              }`}
              title={t('Bật/tắt chế độ bắt buộc gõ sửa lỗi', 'Toggle mandatory error-typing drill')}
            >
              <Keyboard className="w-3 h-3 inline mr-1" />
              {hardcore ? 'Hardcore' : 'Flip'}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-muted hover:text-ink hover:bg-subtle"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {!current ? (
          <div className="py-5 text-center space-y-3">
            {isCultivation ? (
              <CultivationDoneSticker className="w-16 h-16 mx-auto" />
            ) : isWarrior ? (
              <WarriorDoneSticker className="w-16 h-16 mx-auto" />
            ) : (
              <CozyDoneSticker className="w-16 h-16 mx-auto" />
            )}
            <p className="text-sm text-muted max-w-xs mx-auto">
              {t(
                'Lưu lỗi để nhớ lâu hơn — thêm vài lỗi hay gặp vào Sổ lỗi sai rồi quay lại khởi động nhé.',
                'Capture recurring mistakes in your Error Log to drill them here daily.'
              )}
            </p>
            <button onClick={onClose} className="btn-primary">
              {t('Đóng lại', 'Close')}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl bg-subtle border border-line p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-muted">
                <span className="px-2.5 py-0.5 rounded-full bg-coral-soft text-coral font-display font-bold">
                  {current.tag}
                </span>
                <span>{t(`Đã ôn ${current.reviewCount} lần`, `Reviewed ${current.reviewCount}×`)}</span>
              </div>
              <p className="text-base font-semibold pt-1">
                {current.tab === 'mistake' || current.tab === 'dictation' ? (
                  <>
                    <span className="text-muted text-xs mr-1.5">{t('Câu/từ sai', 'Fix this')}:</span>
                    <span className={isWarrior || isCultivation ? 'grade-wrong-strike' : 'text-coral'}>{current.wrongText}</span>
                  </>
                ) : (
                  <span className="text-ink">{current.wrongText}</span>
                )}
              </p>
              {current.noteVi && !revealed && (
                <p className="text-xs text-muted">{t('Gợi ý:', 'Hint:')} {current.noteVi}</p>
              )}
            </div>

            {hardcore && !revealed ? (
              <form onSubmit={handleCheckTyped} className="space-y-2.5">
                <input
                  type="text"
                  className="input-field font-sans"
                  placeholder={t('Gõ câu/cụm đã sửa đúng trước khi mở đáp án...', 'Type the corrected sentence/phrase first...')}
                  value={typedAnswer}
                  onChange={(e) => setTypedAnswer(e.target.value)}
                  autoFocus
                  spellCheck={false}
                />
                <button type="submit" disabled={!typedAnswer.trim()} className="btn-blush w-full py-3 text-sm">
                  {t('Kiểm tra câu sửa của tôi', 'Check my correction')}
                </button>
              </form>
            ) : !revealed ? (
              <button
                onClick={() => setRevealed(true)}
                className="w-full py-3.5 rounded-2xl bg-blush-soft border border-blush-border border-b-2 text-blush font-display font-bold text-sm flex items-center justify-center gap-2 hover:opacity-95"
              >
                <Eye className="w-4 h-4" strokeWidth={2} />
                {t('Lật xem cách sửa đúng', 'Flip for correct form')}
              </button>
            ) : (
              <div className="space-y-2.5">
                {feedback !== 'idle' && (
                  <div
                    className={`rounded-2xl px-3.5 py-2 text-xs font-semibold ${
                      feedback === 'correct' ? 'grade-correct-box' : 'grade-wrong-box'
                    }`}
                  >
                    {feedback === 'correct'
                      ? t('Chuẩn xác! Bạn đã sửa đúng hoàn toàn.', 'Spot on! Exact correction.')
                      : t(`Bạn gõ: "${typedAnswer}" — hãy xem kỹ đáp án chuẩn bên dưới.`, `You typed: "${typedAnswer}" — compare carefully below.`)}
                  </div>
                )}
                <div className="rounded-2xl grade-correct-box p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-base font-bold grade-correct-text">{current.rightText}</p>
                    <button
                      onClick={() => speakText(current.rightText)}
                      className="p-2 rounded-full bg-surface border border-line grade-correct-text shrink-0"
                      aria-label="Listen"
                    >
                      <Volume2 className="w-4 h-4" strokeWidth={2} />
                    </button>
                  </div>
                  {current.noteVi && <p className="text-sm text-ink/85 leading-relaxed">{current.noteVi}</p>}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <button onClick={onClose} className="btn-ghost text-xs">
                {t('Để sau', 'Later')}
              </button>
              <button onClick={handleNext} className="btn-primary" disabled={!revealed}>
                <Check className="w-4 h-4" strokeWidth={2.2} />
                {index + 1 >= deck.length
                  ? t('Xong Warmup rồi!', 'Finish Warmup')
                  : t('Nhớ rồi · Thẻ tiếp', 'Got it · Next')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
