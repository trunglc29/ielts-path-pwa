import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { CheckCircle2, Sparkles, Wrench, X, Zap } from 'lucide-react';
import { db } from '../db/database';
import { useApp } from '../context/AppContext';
import type { ErrorLogItem, GrammarUnit, VocabCard } from '../types/models';

interface RecoveryQuestion {
  id: string;
  source: 'vocab' | 'error' | 'grammar';
  badge: string;
  prompt: string;
  hint: string;
  expected: string;
}

interface RecoveryPolishModalProps {
  onClose: () => void;
}

/**
 * 1-Tap "Đánh bóng kiến thức (Hồi Lv nhanh 1.5x)" modal:
 * Pulls overdue FSRS cards + unresolved Error Log + quick Grammar items from real IndexedDB data.
 * Scoring >= 85% restores Active Level at 1.5x speed and polishes all Rusty/Cracked nodes.
 */
export const RecoveryPolishModal: React.FC<RecoveryPolishModalProps> = ({ onClose }) => {
  const { settings, todayStr, t, isWarrior, isCultivation, rpgState, memoryShield, polishRustyKnowledge } = useApp();

  const vocabCards = useLiveQuery(
    () => db.vocabCards.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as VocabCard[]
  );
  const errorLogs = useLiveQuery(
    () => db.errorLogs.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as ErrorLogItem[]
  );
  const grammarUnits = useLiveQuery(
    () => db.grammarUnits.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as GrammarUnit[]
  );

  const questions = useMemo<RecoveryQuestion[]>(() => {
    const list: RecoveryQuestion[] = [];

    // 1. Overdue / Leech FSRS vocab (up to 3)
    const vocabPool = vocabCards
      .filter((c) => !c.suspended && (!c.isNew || c.dueDate <= todayStr))
      .sort((a, b) => (b.lapses ?? 0) - (a.lapses ?? 0) || a.dueDate.localeCompare(b.dueDate))
      .slice(0, 3);
    for (const c of vocabPool) {
      list.push({
        id: `rec-v-${c.id}`,
        source: 'vocab',
        badge: 'FSRS Vocab',
        prompt: c.clozeSentence || `(${c.pos}) ${c.meaningVi} → _____`,
        hint: `${c.meaningVi} ${c.pronunciation}`,
        expected: c.clozeAnswer || c.word
      });
    }

    // 2. Unresolved Error Log items (up to 2)
    const errPool = errorLogs
      .filter((e) => (e.consecutiveCorrect ?? 0) < 3)
      .slice(0, 2);
    for (const e of errPool) {
      list.push({
        id: `rec-e-${e.id}`,
        source: 'error',
        badge: `Error · ${e.tag}`,
        prompt: `${t('Sửa lỗi:', 'Fix error:')} "${e.wrongText}"`,
        hint: e.noteVi || e.tag,
        expected: e.rightText
      });
    }

    // 3. Quick Grammar questions (up to 3)
    for (const u of grammarUnits.filter((g) => g.stage === 1).slice(0, 3)) {
      const ex = u.exercises[0];
      if (!ex) continue;
      list.push({
        id: `rec-g-${u.id}-${ex.id}`,
        source: 'grammar',
        badge: `Grammar · ${u.unitRange}`,
        prompt: ex.prompt,
        hint: u.titleVi || u.title,
        expected: ex.answer
      });
    }

    return list.slice(0, 7);
  }, [vocabCards, errorLogs, grammarUnits, todayStr, t]);

  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'ok' | 'wrong'>('idle');
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [recoveredLv, setRecoveredLv] = useState<number>(0);

  const current = questions[idx];

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current || !answer.trim()) return;
    const norm = (s: string) => s.trim().toLowerCase().replace(/[.,!?;:'"()]/g, '').replace(/\s+/g, ' ');
    const isRight = norm(answer) === norm(current.expected);
    setFeedback(isRight ? 'ok' : 'wrong');
    if (isRight) setCorrectCount((c) => c + 1);
  };

  const handleNext = async () => {
    if (idx + 1 >= questions.length) {
      const pct = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 100;
      const gained = await polishRustyKnowledge(pct);
      setRecoveredLv(gained);
      setFinished(true);
      return;
    }
    setIdx((i) => i + 1);
    setAnswer('');
    setFeedback('idle');
  };

  const finalPct = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 bg-ink/45 flex items-center justify-center p-4">
      <div className="card w-full max-w-lg p-5 sm:p-6 space-y-4 border-coral-border shadow-cozy-float max-h-[90dvh] overflow-y-auto">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full bg-coral-soft text-coral border border-coral-border">
              <Wrench className="w-3 h-3" />
              {isCultivation
                ? t('Tu Bổ Căn Cơ · Hồi Lv nhanh 1.5x', '1.5x Recovery Boost · Stabilize Core')
                : isWarrior
                  ? t('Recovery Boost 1.5x · Tái chiếm cứ điểm', '1.5x Recovery Boost · Retake Stronghold')
                  : t('Recovery Boost 1.5x · Đánh bóng kiến thức', '1.5x Recovery Boost · Knowledge Polish')}
            </span>
            <h2 className="text-lg font-extrabold text-ink mt-1">
              {isCultivation
                ? t('Tâm Ma Quấy Nhiễu — Tu Bổ Căn Cơ', 'Heart-Demon Check — Stabilize Core')
                : isWarrior
                  ? t('Tái chiếm cứ điểm & Hồi Lv nhanh', 'Retake Besieged Strongholds & Fast Recovery')
                  : t('Hồi Lv nhanh & Làm sáng ải Rỉ sét', 'Fast Level Recovery & Polish Rusty Nodes')}
            </h2>
            <p className="text-xs text-muted mt-0.5">
              {t(
                `Lv hiện tại ${rpgState.activeLevel.toFixed(1)} / Đỉnh ${rpgState.peakLevel.toFixed(1)} · ${memoryShield.rustyCount} ải rỉ sét · Đạt ≥85% để hồi Lv gấp 1.5x!`,
                `Active Lv.${rpgState.activeLevel.toFixed(1)} / Peak Lv.${rpgState.peakLevel.toFixed(1)} · ${memoryShield.rustyCount} rusty · Hit ≥85% for 1.5x Recovery!`
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-muted hover:text-ink hover:bg-subtle"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {finished ? (
          <div className="rounded-2xl bg-sage-soft/55 border border-sage-border p-5 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-surface border border-sage-border flex items-center justify-center mx-auto text-sage">
              {finalPct >= 85 ? <Zap className="w-6 h-6" /> : <Sparkles className="w-6 h-6 text-coral" />}
            </div>
            <div className="text-lg font-display font-extrabold text-ink">
              {t(`Kết quả: ${correctCount}/${questions.length} (${finalPct}%)`, `Result: ${correctCount}/${questions.length} (${finalPct}%)`)}
            </div>
            {finalPct >= 85 ? (
              <p className="text-xs text-sage font-semibold">
                {t(
                  `Tuyệt vời! Toàn bộ ải Rỉ sét đã sáng lại & bạn hồi được +${recoveredLv.toFixed(1)} Lv (tốc độ 1.5x)!`,
                  `Awesome! All Rusty nodes polished & you recovered +${recoveredLv.toFixed(1)} Lv (1.5x boost)!`
                )}
              </p>
            ) : (
              <p className="text-xs text-coral">
                {t(
                  'Chưa chạm mốc 85% — hãy thử đánh bóng lại 1 lượt ngắn để hồi phục trọn vẹn nhé!',
                  'Below 85% threshold — run one more quick polish pass to fully restore your level!'
                )}
              </p>
            )}
            <div className="flex justify-center gap-2 pt-1">
              {finalPct < 85 && (
                <button
                  type="button"
                  onClick={() => {
                    setIdx(0);
                    setAnswer('');
                    setFeedback('idle');
                    setCorrectCount(0);
                    setFinished(false);
                  }}
                  className="btn-secondary text-xs"
                >
                  {t('Thử lại ngay', 'Retry Polish')}
                </button>
              )}
              <button type="button" onClick={onClose} className="btn-primary text-xs">
                <CheckCircle2 className="w-4 h-4" />
                {t('Quay về học tiếp', 'Back to Study')}
              </button>
            </div>
          </div>
        ) : current ? (
          <form onSubmit={handleCheck} className="space-y-4">
            <div className="flex items-center justify-between text-xs text-muted">
              <span className="px-2.5 py-0.5 rounded-full bg-blush-soft text-blush font-display font-bold">
                {current.badge}
              </span>
              <span className="font-display font-bold">
                {idx + 1} / {questions.length} · {t('Đúng', 'Correct')}: {correctCount}
              </span>
            </div>

            <div className="rounded-2xl bg-subtle border border-line p-4 space-y-2">
              <p className="text-sm font-bold text-ink leading-relaxed">{current.prompt}</p>
              <p className="text-xs text-muted">{t('Gợi ý:', 'Hint:')} {current.hint}</p>
            </div>

            <input
              type="text"
              autoFocus
              disabled={feedback !== 'idle'}
              className="input-field text-sm"
              placeholder={t('Gõ chính xác đáp án để đánh bóng...', 'Type the exact answer to polish...')}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />

            {feedback !== 'idle' && (
              <div
                className={`rounded-2xl px-3.5 py-2.5 text-xs font-semibold ${
                  feedback === 'ok' ? 'grade-correct-box' : 'grade-wrong-box'
                }`}
              >
                {feedback === 'ok'
                  ? t(`Chuẩn xác! (${current.expected})`, `Exact match! (${current.expected})`)
                  : t(`Chưa khớp — Đáp án đúng: "${current.expected}"`, `Not quite — Correct: "${current.expected}"`)}
              </div>
            )}

            <div className="flex justify-end gap-2">
              {feedback === 'idle' ? (
                <button type="submit" disabled={!answer.trim()} className="btn-primary text-xs">
                  {t('Kiểm tra', 'Check')}
                </button>
              ) : (
                <button type="button" onClick={handleNext} className="btn-primary text-xs">
                  {idx + 1 >= questions.length ? t('Xem kết quả hồi Lv', 'Finish & Recover Lv') : t('Câu tiếp theo →', 'Next →')}
                </button>
              )}
            </div>
          </form>
        ) : (
          <div className="text-center py-6 text-xs text-muted">
            {t('Chưa đủ dữ liệu ôn tập — hãy học vài thẻ SRS trước nhé.', 'Not enough review items yet — learn a few SRS cards first.')}
          </div>
        )}
      </div>
    </div>
  );
};
