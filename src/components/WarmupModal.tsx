import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Check, Volume2, X, Eye } from 'lucide-react';
import { db } from '../db/database';
import { useApp } from '../context/AppContext';
import { speakText } from '../utils/tts';
import type { ErrorLogItem } from '../types/models';

export const WarmupModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { settings, t, markStepCompleted, shiftContext, showToast } = useApp();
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
  const [revealed, setRevealed] = useState(false);

  const current = deck[index];

  const handleNext = async () => {
    if (current) {
      await db.errorLogs.update(current.id, {
        reviewCount: (current.reviewCount || 0) + 1,
        lastReviewedAt: new Date().toISOString()
      });
    }
    if (index + 1 >= deck.length) {
      const warmupStep = shiftContext.steps.find((s) => s.id.includes('warmup'));
      if (warmupStep) {
        await markStepCompleted(warmupStep.id, warmupStep.minutes);
      }
      showToast(t('Hoàn thành Ôn nhanh 2 phút!', '2-min Flash Warmup completed!'), 'blush');
      onClose();
      return;
    }
    setRevealed(false);
    setIndex((i) => i + 1);
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="card w-full max-w-lg p-5 sm:p-6 space-y-5 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <span className="inline-block text-xs font-medium px-2.5 py-0.5 rounded-full bg-blush-soft text-blush border border-blush-border mb-1">
              {t('Ôn nhanh 2 phút · Sổ lỗi sai', '2-Min Flash Warmup · Error Log')}
            </span>
            <h2 className="text-lg font-semibold text-ink">
              {deck.length > 0
                ? t(`Thẻ ${index + 1} / ${deck.length}`, `Card ${index + 1} / ${deck.length}`)
                : t('Chưa có mục lỗi sai', 'No error log items yet')}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-muted hover:text-ink hover:bg-subtle"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!current ? (
          <div className="py-6 text-center space-y-3">
            <p className="text-sm text-muted">
              {t(
                'Sổ lỗi sai đang trống. Hãy thêm vài lỗi hoặc cụm từ hay dùng để ôn mỗi ngày.',
                'Your Error Log is empty. Add a few recurring mistakes or useful chunks to warm up daily.'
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
                <span>
                  {t('Nhãn', 'Tag')}: {current.tag}
                </span>
                <span>{t(`Đã ôn ${current.reviewCount} lần`, `Reviewed ${current.reviewCount}×`)}</span>
              </div>
              <p className="text-base font-medium text-coral">
                {current.tab === 'mistake' || current.tab === 'dictation'
                  ? `${t('Lỗi hay gặp', 'Common mistake')}: ${current.wrongText}`
                  : current.wrongText}
              </p>
            </div>

            {!revealed ? (
              <button
                onClick={() => setRevealed(true)}
                className="w-full py-3.5 rounded-xl bg-blush-soft border border-blush-border text-blush font-medium text-sm flex items-center justify-center gap-2 hover:opacity-90"
              >
                <Eye className="w-4 h-4" />
                {t('Hiện cách sửa đúng', 'Show correct form')}
              </button>
            ) : (
              <div className="rounded-2xl bg-sage-soft border border-sage-border p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-base font-semibold text-sage">{current.rightText}</p>
                  <button
                    onClick={() => speakText(current.rightText)}
                    className="p-1.5 rounded-lg bg-surface border border-sage-border text-sage shrink-0"
                    title={t('Nghe phát âm', 'Listen')}
                    aria-label="Listen"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                {/* Always keep Vietnamese explanation/note visible for clear comprehension */}
                {current.noteVi && <p className="text-sm text-ink/85 leading-relaxed">{current.noteVi}</p>}
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <button onClick={onClose} className="btn-ghost text-xs">
                {t('Để sau', 'Later')}
              </button>
              <button onClick={handleNext} className="btn-primary" disabled={!revealed}>
                <Check className="w-4 h-4" />
                {index + 1 >= deck.length
                  ? t('Hoàn thành Warmup', 'Finish Warmup')
                  : t('Đã nhớ · Thẻ tiếp theo', 'Got it · Next card')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
