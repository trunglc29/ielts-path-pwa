import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Circle, Settings, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RibbonLockSticker } from './CozyArt';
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
    ? t('Góc Stage 2 (B1 → 6.0) đang được buộc nơ chờ bạn', 'Stage 2 (B1 → 6.0) is ribbon-wrapped for later')
    : isStage3
      ? t('Góc Stage 3 (6.0 → 7.5+) đang chờ đủ độ chín', 'Stage 3 (6.0 → 7.5+) is waiting until you’re ready')
      : t('8.0+ Stretch đang cất gọn cho chặng sau', '8.0+ Stretch is tucked away for later');

  const whyLocked = isStage2
    ? t(
        'Ở chặng A2 → B1, mở sớm rubric 6.0+ và đề Cambridge rất dễ làm bạn ngợp. Buộc nơ Stage 2 lại giúp bạn học nhẹ đầu và lên B1 thật chắc.',
        'At A2 → B1, opening Band 6.0+ rubrics too early causes overwhelm. Keeping Stage 2 tucked away lets you build a calm, rock-solid B1 base.'
      )
    : isStage3
      ? t(
          'Cụm từ C1–C2 và chế độ nâng cấp cấu trúc chỉ thực sự tự nhiên khi bạn vững Band 6.0. Chậm một nhịp để không bị nhồi từ gượng ép nhé.',
          'C1–C2 phrasing feels natural only once Band 6.0 is steady. Waiting prevents forced, awkward expressions.'
        )
      : t(
          'Mình chạm chắc Band 7.0+ trước nhé! Góc 8.0+ Stretch sẽ tự mở ngay khi Diagnostic Log đạt ≥ 7.0.',
          'Let’s reach Band 7.0+ steadily first — 8.0+ Stretch opens automatically at ≥ 7.0.'
        );

  const pct = isStage2
    ? levelGate.stage2ProgressPct
    : isStage3
      ? levelGate.stage3ProgressPct
      : levelGate.stretch8ProgressPct;

  const r2 = levelGate.stage2Requirements;
  const r3 = levelGate.stage3Requirements;

  return (
    <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[3px] flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-5 sm:p-6 space-y-4 border-blush-border shadow-cozy-float">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <RibbonLockSticker className="w-13 h-13 shrink-0" />
            <div>
              <span className="inline-block text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full bg-blush-soft text-blush border border-blush-border mb-1">
                {t('Tại sao nên khóa bây giờ?', 'Why keep this locked?')}
              </span>
              <h2 className="text-base font-extrabold text-ink leading-snug">{title}</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-muted hover:text-ink hover:bg-subtle"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-ink/85 leading-relaxed rounded-2xl bg-blush-soft/60 border border-blush-border p-3.5">
          {whyLocked}
        </p>

        {/* Rounded h-3 pastel progress bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-display font-bold text-ink">{t('Tiến độ tự mở khóa', 'Auto-unlock progress')}</span>
            <span className="font-display font-extrabold text-coral">{pct}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill-blush" style={{ width: `${Math.max(5, pct)}%` }} />
          </div>
        </div>

        <div className="rounded-2xl bg-subtle border border-line p-3.5 space-y-2 text-xs">
          {isStage2 && (
            <>
              <div className="font-display font-bold text-ink">
                {t('Đạt MỘT TRONG HAI điều kiện:', 'Complete EITHER path:')}
              </div>
              <div className="space-y-1.5 pl-0.5">
                <div className="font-medium text-muted">
                  {t('Cách 1 — Vững nền Stage 1:', 'Path 1 — Stage 1 Mastery:')}
                </div>
                <ReqRow
                  done={r2.vocabBook1Done}
                  text={t(`≥80% từ Book 1 hiện có (${r2.vocabBook1Pct}%)`, `≥80% of Book 1 vocabulary (${r2.vocabBook1Pct}%)`)}
                />
                <ReqRow
                  done={r2.grammarDone}
                  text={t(
                    `Thực hành đủ 4 nhóm Grammar (${r2.grammarGroupsDone}/${r2.grammarGroupsTotal})`,
                    `Practice all 4 Grammar groups (${r2.grammarGroupsDone}/${r2.grammarGroupsTotal})`
                  )}
                />
                <ReqRow
                  done={r2.studyDaysDone}
                  text={t(`Duy trì học đủ 21 ngày (${r2.studyDaysCount}/21)`, `21 study days (${r2.studyDaysCount}/21)`)}
                />
              </div>
              <div className="border-t border-line pt-2 space-y-1.5">
                <div className="font-medium text-muted">
                  {t('Cách 2 — Điểm tự test chẩn đoán:', 'Path 2 — Diagnostic Log:')}
                </div>
                <ReqRow
                  done={r2.diagnosticPathMet}
                  text={t(
                    `Band ≥ 4.5 (hiện ${r2.highestOverall.toFixed(1)}) hoặc Study4/YouPass ≥ 50% (hiện ${r2.highestStudy4Pct}%)`,
                    `Band ≥ 4.5 (now ${r2.highestOverall.toFixed(1)}) or Study4/YouPass ≥ 50% (now ${r2.highestStudy4Pct}%)`
                  )}
                />
              </div>
            </>
          )}

          {isStage3 && (
            <div className="space-y-1.5">
              <div className="font-display font-bold text-ink">
                {t('Điều kiện tự mở Stage 3:', 'Stage 3 unlock requirements:')}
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
                  `Hoàn thành ≥5 phiếu chữa đề Stage 2 (${r3.stage2ReviewCount}/5)`,
                  `Complete ≥5 Stage 2 review sheets (${r3.stage2ReviewCount}/5)`
                )}
              />
            </div>
          )}

          {target === 'stretch8' && (
            <div className="space-y-1.5">
              <div className="font-display font-bold text-ink">
                {t('Điều kiện mở 8.0+ Stretch:', '8.0+ Stretch requirement:')}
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
            {t('Mở khóa sớm trong Cài đặt', 'Manual override in Settings')}
          </button>
          <button type="button" onClick={onClose} className="btn-primary text-xs py-2">
            {t('Quay lại học chắc nhé', 'Keep focusing')}
          </button>
        </div>
      </div>
    </div>
  );
};

const ReqRow: React.FC<{ done: boolean; text: string }> = ({ done, text }) => (
  <div className="flex items-start gap-2">
    {done ? (
      <CheckCircle2 className="w-3.5 h-3.5 text-sage shrink-0 mt-0.5" strokeWidth={2.2} />
    ) : (
      <Circle className="w-3.5 h-3.5 text-muted shrink-0 mt-0.5" strokeWidth={2} />
    )}
    <span className={done ? 'text-sage font-medium' : 'text-ink/85'}>{text}</span>
  </div>
);
