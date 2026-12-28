import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Circle, Lock, Settings, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { StageGateStatus } from '../utils/levelGate';

export type LockedTarget = 'stage2' | 'stage3' | 'stretch8';

interface LockedGateModalProps {
  target: LockedTarget;
  levelGate: StageGateStatus;
  onClose: () => void;
}

export const LockedGateModal: React.FC<LockedGateModalProps> = ({ target, levelGate, onClose }) => {
  const navigate = useNavigate();
  const { t } = useApp();

  const isStage2 = target === 'stage2';
  const isStage3 = target === 'stage3';

  const title = isStage2
    ? t('Stage 2 (B1 → 6.0) đang được khóa bảo vệ', 'Stage 2 (B1 → 6.0) is currently locked')
    : isStage3
      ? t('Stage 3 (6.0 → 7.5+) đang được khóa bảo vệ', 'Stage 3 (6.0 → 7.5+) is currently locked')
      : t('8.0+ Stretch đang được khóa bảo vệ', '8.0+ Stretch is currently locked');

  const whyLocked = isStage2
    ? t(
        'Khi ở giai đoạn A2 → B1, mở sớm rubric 6.0+ và luyện đề Cambridge dễ gây quá tải và hổng nền. Khóa Stage 2 giúp bạn tập trung 100% vào 4 trụ cột cốt lõi để lên B1 chắc và nhanh nhất.',
        'At the A2 → B1 stage, opening Band 6.0+ rubrics and Cambridge tests too early causes overwhelm and weak foundations. Keeping Stage 2 locked protects your focus on the 4 core pillars.'
      )
    : isStage3
      ? t(
          'Từ vựng C1–C2 và chế độ nâng cấp cấu trúc chỉ phát huy tác dụng khi bạn đã vững mạch câu ở Band 6.0 và quen vòng lặp chữa đề. Khóa Stage 3 giúp tránh nhồi nhét từ khó gượng ép.',
          'C1–C2 vocabulary and stretch upgrades only work well once your Band 6.0 foundation and test review loop are solid. Locking Stage 3 prevents forced, unnatural phrasing.'
        )
      : t(
          'Hãy chạm chắc Band 7.0+ trước. Tab 8.0+ Stretch tự mở khi Diagnostic Log đạt ≥ 7.0 để không làm loãng trọng tâm hiện tại.',
          'Lock in Band 7.0+ first. The 8.0+ Stretch tab unlocks automatically once your Diagnostic Log reaches ≥ 7.0 so your current focus stays sharp.'
        );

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
              <span className="text-[11px] font-semibold text-blush">
                {t('Tại sao nên khóa bây giờ?', 'Why keep this locked now?')}
              </span>
              <h2 className="text-base font-bold text-ink leading-snug">{title}</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-subtle"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-ink/85 leading-relaxed rounded-xl bg-blush-soft/55 border border-blush-border p-3.5">
          {whyLocked}
        </p>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-ink">{t('Tiến độ tự mở khóa', 'Auto-unlock progress')}</span>
            <span className="font-mono font-semibold text-coral">{pct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-subtle overflow-hidden border border-line">
            <div className="h-full bg-blush rounded-full transition-all" style={{ width: `${Math.max(4, pct)}%` }} />
          </div>
        </div>

        <div className="rounded-xl bg-subtle border border-line p-3.5 space-y-2 text-xs">
          {isStage2 && (
            <>
              <div className="font-semibold text-ink">
                {t('Đạt MỘT TRONG HAI điều kiện sau:', 'Complete EITHER path below:')}
              </div>
              <div className="space-y-1.5 pl-0.5">
                <div className="font-medium text-muted">
                  {t('Cách 1 — Hoàn thành nền Stage 1:', 'Path 1 — Stage 1 Mastery:')}
                </div>
                <ReqRow
                  done={r2.vocabBook1Done}
                  text={t(`≥80% từ Book 1 hiện có (${r2.vocabBook1Pct}%)`, `≥80% of Book 1 vocabulary (${r2.vocabBook1Pct}%)`)}
                />
                <ReqRow
                  done={r2.grammarDone}
                  text={t(
                    `Thực hành đủ 4 nhóm Grammar (${r2.grammarGroupsDone}/${r2.grammarGroupsTotal})`,
                    `Practice all 4 core Grammar groups (${r2.grammarGroupsDone}/${r2.grammarGroupsTotal})`
                  )}
                />
                <ReqRow
                  done={r2.studyDaysDone}
                  text={t(`Duy trì học đủ 21 ngày (${r2.studyDaysCount}/21)`, `21 study / maintenance days (${r2.studyDaysCount}/21)`)}
                />
              </div>
              <div className="border-t border-line pt-2 space-y-1.5">
                <div className="font-medium text-muted">
                  {t('Cách 2 — Nhập kết quả tự test chẩn đoán:', 'Path 2 — Diagnostic Log score:')}
                </div>
                <ReqRow
                  done={r2.diagnosticPathMet}
                  text={t(
                    `Diagnostic Log ≥ Band 4.5 (hiện ${r2.highestOverall.toFixed(1)}) hoặc Study4/YouPass ≥ 50% (hiện ${r2.highestStudy4Pct}%)`,
                    `Diagnostic Log ≥ Band 4.5 (now ${r2.highestOverall.toFixed(1)}) or Study4/YouPass ≥ 50% (now ${r2.highestStudy4Pct}%)`
                  )}
                />
              </div>
            </>
          )}

          {isStage3 && (
            <div className="space-y-1.5">
              <div className="font-semibold text-ink">
                {t('Điều kiện tự mở khóa Stage 3:', 'Stage 3 auto-unlock requirements:')}
              </div>
              <ReqRow
                done={r3.band6Met}
                text={t(
                  `Diagnostic Log ≥ Band 6.0 (hiện ${r3.highestOverall.toFixed(1)})`,
                  `Diagnostic Log ≥ Band 6.0 (now ${r3.highestOverall.toFixed(1)})`
                )}
              />
              <ReqRow
                done={r3.reviewCountMet}
                text={t(
                  `Hoàn thành ≥5 lượt vòng lặp chữa đề Stage 2 (${r3.stage2ReviewCount}/5)`,
                  `Complete ≥5 Stage 2 test review cycles (${r3.stage2ReviewCount}/5)`
                )}
              />
            </div>
          )}

          {target === 'stretch8' && (
            <div className="space-y-1.5">
              <div className="font-semibold text-ink">
                {t('Điều kiện tự mở khóa 8.0+ Stretch:', '8.0+ Stretch auto-unlock requirement:')}
              </div>
              <ReqRow
                done={levelGate.stretch8Unlocked}
                text={t(
                  `Diagnostic Log ≥ Band 7.0 (hiện ${r3.highestOverall.toFixed(1)})`,
                  `Diagnostic Log ≥ Band 7.0 (now ${r3.highestOverall.toFixed(1)})`
                )}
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
            {t('Đã tự lên trình ngoài app? Mở khóa sớm trong Cài đặt', 'Already leveled up? Manual override in Settings')}
          </button>
          <button type="button" onClick={onClose} className="btn-primary text-xs py-2">
            {t('Tiếp tục tập trung', 'Stay focused')}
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
