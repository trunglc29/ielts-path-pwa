import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Check, Eye, Sparkles, Volume2, X } from 'lucide-react';
import { db } from '../db/database';
import { useApp } from '../context/AppContext';
import { CozyDoneSticker } from './CozyArt';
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
      showToast(t('Xong 1 chặng rồi! Khởi động mượt mà.', 'Warmup complete! Nice steady start.'), 'blush');
      onClose();
      return;
    }
    setRevealed(false);
    setIndex((i) => i + 1);
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[3px] flex items-center justify-center p-4">
      <div className="card w-full max-w-lg p-5 sm:p-6 space-y-5 shadow-cozy-float border-blush-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-full bg-blush-soft border border-blush-border text-blush flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" strokeWidth={2} />
            </span>
            <div>
              <span className="inline-block text-[11px] font-display font-bold text-blush">
                {t('Khởi động 2 phút nhé', '2-Min Cozy Warmup')}
              </span>
              <h2 className="text-lg font-extrabold text-ink leading-tight">
                {deck.length > 0
                  ? t(`Thẻ ${index + 1} / ${deck.length}`, `Card ${index + 1} / ${deck.length}`)
                  : t('Sổ lỗi đang trống', 'Error Log is empty')}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-muted hover:text-ink hover:bg-subtle"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!current ? (
          <div className="py-5 text-center space-y-3">
            <CozyDoneSticker className="w-16 h-16 mx-auto" />
            <p className="text-sm text-muted max-w-xs mx-auto">
              {t(
                'Lưu lỗi để nhớ lâu hơn — thêm vài lỗi hay gặp vào Sổ lỗi sai rồi quay lại khởi động nhé.',
                'Capture recurring mistakes in your Error Log to warm up here daily.'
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
              <p className="text-base font-semibold text-coral pt-1">
                {current.tab === 'mistake' || current.tab === 'dictation'
                  ? `${t('Hay nhầm', 'Watch out')}: ${current.wrongText}`
                  : current.wrongText}
              </p>
            </div>

            {!revealed ? (
              <button
                onClick={() => setRevealed(true)}
                className="w-full py-3.5 rounded-2xl bg-blush-soft border border-blush-border border-b-2 text-blush font-display font-bold text-sm flex items-center justify-center gap-2 hover:opacity-95 active:translate-y-[1px] transition-all"
              >
                <Eye className="w-4 h-4" strokeWidth={2} />
                {t('Lật xem cách sửa đúng', 'Flip for correct form')}
              </button>
            ) : (
              <div className="rounded-2xl bg-sage-soft border border-sage-border p-4 space-y-2 animate-cozy-pop">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-base font-bold text-sage">{current.rightText}</p>
                  <button
                    onClick={() => speakText(current.rightText)}
                    className="p-2 rounded-full bg-surface border border-sage-border text-sage shrink-0 active:scale-95"
                    title={t('Nghe phát âm', 'Listen')}
                    aria-label="Listen"
                  >
                    <Volume2 className="w-4 h-4" strokeWidth={2} />
                  </button>
                </div>
                {current.noteVi && <p className="text-sm text-ink/85 leading-relaxed">{current.noteVi}</p>}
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
