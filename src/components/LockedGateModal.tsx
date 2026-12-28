import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Circle, Lock, Settings, X } from 'lucide-react';
import type { StageGateStatus } from '../utils/levelGate';

export type LockedTarget = 'stage2' | 'stage3' | 'stretch8';

interface LockedGateModalProps {
  target: LockedTarget;
  levelGate: StageGateStatus;
  onClose: () => void;
}

export const LockedGateModal: React.FC<LockedGateModalProps> = ({ target, levelGate, onClose }) => {
  const navigate = useNavigate();

  const isStage2 = target === 'stage2';
  const isStage3 = target === 'stage3';

  const title = isStage2
    ? 'Stage 2 (B1 → 6.0) đang được khóa bảo vệ'
    : isStage3
      ? 'Stage 3 (6.0 → 7.5) đang được khóa bảo vệ'
      : '8.0 Stretch đang được khóa bảo vệ';

  const whyLocked = isStage2
    ? 'Khi ở giai đoạn A2 → B1, mở sớm rubric 6.0+ và luyện đề Cambridge dễ gây quá tải và hổng nền. Khóa Stage 2 giúp bạn tập trung 100% vào 4 trụ cột cốt lõi để lên B1 chắc và nhanh nhất.'
    : isStage3
      ? 'Từ vựng C1–C2 và chế độ nâng cấp cấu trúc chỉ phát huy tác dụng khi bạn đã vững mạch câu ở Band 6.0 và quen vòng lặp chữa đề. Khóa Stage 3 giúp tránh nhồi nhét từ khó gượng ép.'
      : 'Mục tiêu chính là chạm chắc IELTS 7.5 trước. Tab 8.0 Stretch chỉ tự mở khi kết quả tự test của bạn đạt từ 7.0 trở lên để không làm loãng trọng tâm hiện tại.';

  const pct = isStage2
    ? levelGate.stage2ProgressPct
    : isStage3
      ? levelGate.stage3ProgressPct
      : levelGate.stretch8ProgressPct;

  const r2 = levelGate.stage2Requirements;
  const r3 = levelGate.stage3Requirements;

  return (
    <div className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-5 space-y-4 border-blush-border shadow-lg">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-coral-soft border border-coral-border text-coral flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-blush">Tại sao nên khóa bây giờ?</span>
              <h2 className="text-base font-bold text-ink leading-snug">{title}</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-subtle"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-ink/85 leading-relaxed rounded-xl bg-blush-soft/55 border border-blush-border p-3.5">
          {whyLocked}
        </p>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-ink">Tiến độ tự mở khóa</span>
            <span className="font-mono font-semibold text-coral">{pct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-subtle overflow-hidden border border-line">
            <div
              className="h-full bg-blush rounded-full transition-all"
              style={{ width: `${Math.max(4, pct)}%` }}
            />
          </div>
        </div>

        {/* Specific Requirements */}
        <div className="rounded-xl bg-subtle border border-line p-3.5 space-y-2 text-xs">
          {isStage2 && (
            <>
              <div className="font-semibold text-ink">Đạt MỘT TRONG HAI điều kiện sau:</div>
              <div className="space-y-1.5 pl-0.5">
                <div className="font-medium text-muted">Cách 1 — Hoàn thành nền Stage 1:</div>
                <ReqRow done={r2.vocabBook1Done} text={`≥80% từ Book 1 hiện có (${r2.vocabBook1Pct}%)`} />
                <ReqRow done={r2.grammarDone} text={`Thực hành đủ 4 nhóm Grammar (${r2.grammarGroupsDone}/${r2.grammarGroupsTotal})`} />
                <ReqRow done={r2.studyDaysDone} text={`Duy trì học đủ 21 ngày (${r2.studyDaysCount}/21)`} />
              </div>
              <div className="border-t border-line pt-2 space-y-1.5">
                <div className="font-medium text-muted">Cách 2 — Nhập kết quả tự test chẩn đoán:</div>
                <ReqRow
                  done={r2.diagnosticPathMet}
                  text={`Diagnostic Log ≥ Band 4.5 (hiện ${r2.highestOverall.toFixed(1)}) hoặc Study4/YouPass ≥ 50% (hiện ${r2.highestStudy4Pct}%)`}
                />
              </div>
            </>
          )}

          {isStage3 && (
            <div className="space-y-1.5">
              <div className="font-semibold text-ink">Điều kiện tự mở khóa Stage 3:</div>
              <ReqRow done={r3.band6Met} text={`Diagnostic Log ≥ Band 6.0 (hiện ${r3.highestOverall.toFixed(1)})`} />
              <ReqRow
                done={r3.reviewCountMet}
                text={`Hoàn thành ≥5 lượt vòng lặp chữa đề Stage 2 (${r3.stage2ReviewCount}/5)`}
              />
            </div>
          )}

          {target === 'stretch8' && (
            <div className="space-y-1.5">
              <div className="font-semibold text-ink">Điều kiện tự mở khóa 8.0 Stretch:</div>
              <ReqRow
                done={levelGate.stretch8Unlocked}
                text={`Diagnostic Log ≥ Band 7.0 (hiện ${r3.highestOverall.toFixed(1)})`}
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate('/library#level-override');
            }}
            className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink"
          >
            <Settings className="w-3.5 h-3.5" />
            Đã tự lên trình ngoài app? Mở khóa sớm trong Cài đặt
          </button>
          <button type="button" onClick={onClose} className="btn-primary text-xs py-2">
            Tiếp tục tập trung
          </button>
        </div>
      </div>
    </div>
  );
};

const ReqRow: React.FC<{ done: boolean; text: string }> = ({ done, text }) => (
  <div className="flex items-start gap-2">
    {done ? (
      <CheckCircle2 className="w-3.5 h-3.5 text-sage shrink-0 mt-0.5" />
    ) : (
      <Circle className="w-3.5 h-3.5 text-muted shrink-0 mt-0.5" />
    )}
    <span className={done ? 'text-sage font-medium' : 'text-ink/85'}>{text}</span>
  </div>
);
