import React from 'react';
import { CheckCircle2, Circle, Sparkles } from 'lucide-react';

interface FourStepCycleBarProps {
  stepDo: boolean;
  stepReview: boolean;
  stepLearn: boolean;
  stepRepeat: boolean;
  onConfirmNoNewErrors?: () => void;
  onOpenWarmup?: () => void;
  learnHint?: string;
}

/**
 * Mandatory 4-step study loop bar (Làm -> Chữa -> Học -> Lặp lại)
 * embedded cleanly inside Dictation, Grammar, and Reading exercises.
 */
export const FourStepCycleBar: React.FC<FourStepCycleBarProps> = ({
  stepDo,
  stepReview,
  stepLearn,
  stepRepeat,
  onConfirmNoNewErrors,
  onOpenWarmup,
  learnHint = 'Lưu ít nhất 1 lỗi/cụm từ hoặc xác nhận không có lỗi mới để chốt hoàn thành bài.'
}) => {
  const steps = [
    { key: 'do', label: '1. Làm', done: stepDo },
    { key: 'review', label: '2. Chữa', done: stepReview },
    { key: 'learn', label: '3. Học', done: stepLearn },
    { key: 'repeat', label: '4. Lặp lại', done: stepRepeat }
  ];

  const isCompleted = stepDo && stepReview && stepLearn;

  return (
    <div
      className={`rounded-xl border p-3 space-y-2 ${
        isCompleted
          ? 'bg-sage-soft/55 border-sage-border'
          : 'bg-subtle/75 border-line'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="grid grid-cols-4 gap-1.5 flex-1 min-w-[240px]">
          {steps.map((s) => (
            <div
              key={s.key}
              className={`inline-flex items-center justify-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border ${
                s.done
                  ? 'bg-sage-soft border-sage-border text-sage'
                  : 'bg-surface border-line text-muted'
              }`}
            >
              {s.done ? <CheckCircle2 className="w-3 h-3 shrink-0" /> : <Circle className="w-3 h-3 shrink-0 opacity-60" />}
              <span className="truncate">{s.label}</span>
            </div>
          ))}
        </div>

        {isCompleted && (
          <span className="text-[11px] font-semibold text-sage">Đã chốt bài</span>
        )}
      </div>

      {stepReview && !stepLearn && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-line">
          <p className="text-[11px] text-coral leading-snug">{learnHint}</p>
          {onConfirmNoNewErrors && (
            <button
              type="button"
              onClick={onConfirmNoNewErrors}
              className="shrink-0 px-2.5 py-1 rounded-lg bg-surface border border-sage-border text-sage text-[11px] font-semibold hover:bg-sage-soft"
            >
              Không có lỗi mới · Hoàn thành
            </button>
          )}
        </div>
      )}

      {isCompleted && onOpenWarmup && (
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-sage-border/60">
          <span className="text-[11px] text-muted">
            Các lỗi/cụm đã lưu tự động đưa vào Pre-Study Warmup 2 phút.
          </span>
          <button
            type="button"
            onClick={onOpenWarmup}
            className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-blush hover:underline"
          >
            <Sparkles className="w-3 h-3" />
            Ôn ngay
          </button>
        </div>
      )}
    </div>
  );
};
