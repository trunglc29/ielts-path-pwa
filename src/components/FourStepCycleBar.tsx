import React from 'react';
import { CheckCircle2, Circle, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface FourStepCycleBarProps {
  stepDo: boolean;
  stepReview: boolean;
  stepLearn: boolean;
  stepRepeat: boolean;
  onConfirmNoNewErrors?: () => void;
  onOpenWarmup?: () => void;
  learnHint?: string;
}

export const FourStepCycleBar: React.FC<FourStepCycleBarProps> = ({
  stepDo,
  stepReview,
  stepLearn,
  stepRepeat,
  onConfirmNoNewErrors,
  onOpenWarmup,
  learnHint
}) => {
  const { t } = useApp();

  const steps = [
    { key: 'do', label: t('1. Làm', '1. Do'), done: stepDo },
    { key: 'review', label: t('2. Chữa', '2. Review'), done: stepReview },
    { key: 'learn', label: t('3. Học', '3. Learn'), done: stepLearn },
    { key: 'repeat', label: t('4. Lặp lại', '4. Repeat'), done: stepRepeat }
  ];

  const isCompleted = stepDo && stepReview && stepLearn;
  const hint =
    learnHint ??
    t(
      'Lưu ít nhất 1 lỗi/cụm từ hoặc xác nhận không có lỗi mới để chốt hoàn thành bài.',
      'Save at least 1 mistake/phrase or confirm "No new errors" to finish this lesson.'
    );

  return (
    <div
      className={`rounded-2xl border p-3.5 space-y-2 ${
        isCompleted ? 'bg-sage-soft/55 border-sage-border' : 'bg-subtle/75 border-line'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="grid grid-cols-4 gap-1.5 flex-1 min-w-[240px]">
          {steps.map((s) => (
            <div
              key={s.key}
              className={`inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-full text-[11px] font-display font-bold border ${
                s.done ? 'bg-sage-soft border-sage-border text-sage' : 'bg-surface border-line text-muted'
              }`}
            >
              {s.done ? <CheckCircle2 className="w-3 h-3 shrink-0" strokeWidth={2.2} /> : <Circle className="w-3 h-3 shrink-0 opacity-60" strokeWidth={2} />}
              <span className="truncate">{s.label}</span>
            </div>
          ))}
        </div>

        {isCompleted && <span className="text-[11px] font-display font-extrabold text-sage">{t('Xong 1 chặng rồi!', 'Completed!')}</span>}
      </div>

      {stepReview && !stepLearn && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-line">
          <p className="text-[11px] text-coral leading-snug">{hint}</p>
          {onConfirmNoNewErrors && (
            <button
              type="button"
              onClick={onConfirmNoNewErrors}
              className="shrink-0 px-2.5 py-1 rounded-lg bg-surface border border-sage-border text-sage text-[11px] font-semibold hover:bg-sage-soft"
            >
              {t('Không có lỗi mới · Hoàn thành', 'No new errors · Complete')}
            </button>
          )}
        </div>
      )}

      {isCompleted && onOpenWarmup && (
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-sage-border/60">
          <span className="text-[11px] text-muted">
            {t(
              'Các lỗi/cụm đã lưu tự động đưa vào Pre-Study Warmup 2 phút.',
              'Saved mistakes and phrases automatically feed your 2-min Pre-Study Warmup.'
            )}
          </span>
          <button
            type="button"
            onClick={onOpenWarmup}
            className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-blush hover:underline"
          >
            <Sparkles className="w-3 h-3" />
            {t('Ôn ngay', 'Warm up')}
          </button>
        </div>
      )}
    </div>
  );
};
