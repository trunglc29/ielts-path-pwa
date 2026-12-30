import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { AlertTriangle, BarChart2, CheckCircle2, Lock, Plus, Trash2 } from 'lucide-react';
import { db } from '../db/database';
import { useApp } from '../context/AppContext';
import type {
  IeltsQuestionType,
  QuestionTypeEntry,
  QuestionTypeStatRecord
} from '../types/models';
import {
  accumulateQuestionTypeStats,
  ALL_QUESTION_TYPE_META,
  evaluateQuestionDiagnostics,
  LISTENING_QUESTION_TYPES,
  READING_QUESTION_TYPES
} from '../utils/questionDiagnostics';

/**
 * Reusable Question-Type Breakdown Builder (used inside Review Cycle Logs & Mini-Passage / Single-Section Exam Mode)
 */
export const QuestionTypeBreakdownPicker: React.FC<{
  defaultSkill?: 'reading' | 'listening';
  entries: QuestionTypeEntry[];
  onChange: (next: QuestionTypeEntry[]) => void;
}> = ({ defaultSkill = 'reading', entries, onChange }) => {
  const { uiLang, t } = useApp();
  const [skill, setSkill] = useState<'reading' | 'listening'>(defaultSkill);
  const [selectedType, setSelectedType] = useState<IeltsQuestionType>(
    defaultSkill === 'reading' ? 'tfng' : 'form-note-table'
  );
  const [wrongCount, setWrongCount] = useState('1');
  const [totalCount, setTotalCount] = useState('5');

  const options = skill === 'reading' ? READING_QUESTION_TYPES : LISTENING_QUESTION_TYPES;

  const handleSwitchSkill = (nextSkill: 'reading' | 'listening') => {
    setSkill(nextSkill);
    setSelectedType(nextSkill === 'reading' ? 'tfng' : 'form-note-table');
  };

  const handleAddEntry = () => {
    const total = Math.max(1, Number(totalCount) || 1);
    const wrong = Math.max(0, Math.min(total, Number(wrongCount) || 0));
    const idx = entries.findIndex((e) => e.skill === skill && e.questionType === selectedType);
    if (idx >= 0) {
      const next = [...entries];
      next[idx] = { skill, questionType: selectedType, wrongCount: wrong, totalCount: total };
      onChange(next);
    } else {
      onChange([...entries, { skill, questionType: selectedType, wrongCount: wrong, totalCount: total }]);
    }
  };

  return (
    <div className="rounded-2xl bg-surface border border-line p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-display font-bold text-ink">
          {t('Bắt bệnh theo dạng câu hỏi IELTS (sai / tổng câu):', 'Tag IELTS Question Types (wrong / total):')}
        </span>
        <div className="inline-flex rounded-full bg-subtle p-0.5 border border-line text-[11px]">
          <button
            type="button"
            onClick={() => handleSwitchSkill('reading')}
            className={`px-2.5 py-0.5 rounded-full font-display font-bold ${
              skill === 'reading' ? 'bg-sage text-white' : 'text-muted hover:text-ink'
            }`}
          >
            Reading (7)
          </button>
          <button
            type="button"
            onClick={() => handleSwitchSkill('listening')}
            className={`px-2.5 py-0.5 rounded-full font-display font-bold ${
              skill === 'listening' ? 'bg-blush text-white' : 'text-muted hover:text-ink'
            }`}
          >
            Listening (5)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[1fr,78px,78px,auto] gap-2 items-center">
        <select
          className="input-field py-1.5 text-xs"
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value as IeltsQuestionType)}
          aria-label="IELTS question type"
        >
          {options.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {uiLang === 'en' ? opt.labelEn : opt.labelVi}
            </option>
          ))}
        </select>

        <label className="flex items-center gap-1 text-[11px] text-muted">
          <span>{t('Sai', 'Wrong')}</span>
          <input
            type="number"
            min={0}
            max={40}
            value={wrongCount}
            onChange={(e) => setWrongCount(e.target.value)}
            className="input-field py-1 px-2 text-xs text-center"
          />
        </label>

        <label className="flex items-center gap-1 text-[11px] text-muted">
          <span>/{t('Tổng', 'Tot')}</span>
          <input
            type="number"
            min={1}
            max={40}
            value={totalCount}
            onChange={(e) => setTotalCount(e.target.value)}
            className="input-field py-1 px-2 text-xs text-center"
          />
        </label>

        <button type="button" onClick={handleAddEntry} className="btn-secondary text-xs py-1.5 px-3">
          <Plus className="w-3.5 h-3.5" />
          {t('Gắn dạng', 'Add')}
        </button>
      </div>

      {entries.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {entries.map((item) => {
            const meta = ALL_QUESTION_TYPE_META[item.questionType];
            const acc = Math.round(((item.totalCount - item.wrongCount) / item.totalCount) * 100);
            return (
              <span
                key={`${item.skill}:${item.questionType}`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-display font-bold border ${
                  acc < 70
                    ? 'bg-coral-soft border-coral-border text-coral'
                    : 'bg-sage-soft border-sage-border text-sage'
                }`}
              >
                <span>
                  [{item.skill === 'reading' ? 'R' : 'L'}] {meta?.labelEn ?? item.questionType}: {t('sai', 'wrong')}{' '}
                  {item.wrongCount}/{item.totalCount} ({acc}%)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange(entries.filter((e) => !(e.skill === item.skill && e.questionType === item.questionType)))
                  }
                  className="hover:opacity-75"
                  aria-label="Remove question type"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};

/** Helper to persist question-type breakdowns into IndexedDB `questionTypeStats` */
export async function commitQuestionBreakdownsToDb(entries: QuestionTypeEntry[]): Promise<void> {
  if (entries.length === 0) return;
  const existing = await db.questionTypeStats.toArray();
  const next = accumulateQuestionTypeStats(existing, entries, new Date().toISOString());
  await db.questionTypeStats.bulkPut(next);
}

/**
 * Full Question-Type Diagnostics Dashboard Card (Gated to Stage 2-3 in ProgressPage)
 * Automatically highlights Top 3 weakest question types with accuracy bars & action tips.
 */
export const QuestionTypeDiagnosticsCard: React.FC<{
  unlocked: boolean;
  onLockedClick?: () => void;
}> = ({ unlocked, onLockedClick }) => {
  const { uiLang, t, showToast } = useApp();
  const stats = useLiveQuery(() => db.questionTypeStats.toArray(), [], [] as QuestionTypeStatRecord[]);
  const [skillTab, setSkillTab] = useState<'reading' | 'listening'>('reading');
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickEntries, setQuickEntries] = useState<QuestionTypeEntry[]>([]);

  const diag = useMemo(() => evaluateQuestionDiagnostics(stats), [stats]);

  if (!unlocked) {
    return (
      <section className="card p-5 border-blush-border flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1 text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full bg-blush-soft text-blush border border-blush-border">
            <Lock className="w-3 h-3" />
            Stage 2–3 · Study4 / YouPass Diagnostics
          </span>
          <h2 className="text-sm font-extrabold text-ink">
            {t('Bảng "Bắt bệnh" theo Dạng câu hỏi IELTS (12 dạng Reading & Listening)', 'IELTS Question-Type Diagnostics (12 Reading & Listening Types)')}
          </h2>
          <p className="text-xs text-muted">
            {t(
              'Mở khóa ở Stage 2 (B1 → 6.0) để tự động đo độ chính xác từng dạng bài và chỉ rõ Top 3 điểm yếu cần khắc phục.',
              'Unlocks at Stage 2 (B1 → 6.0) to track accuracy per IELTS question type and surface your Top 3 weaknesses.'
            )}
          </p>
        </div>
        {onLockedClick && (
          <button type="button" onClick={onLockedClick} className="btn-secondary text-xs shrink-0">
            <Lock className="w-3.5 h-3.5 text-coral" />
            {t('Xem điều kiện mở khóa', 'Unlock Criteria')}
          </button>
        )}
      </section>
    );
  }

  const rows = skillTab === 'reading' ? diag.reading : diag.listening;

  const handleSaveQuickLog = async () => {
    if (quickEntries.length === 0) return;
    await commitQuestionBreakdownsToDb(quickEntries);
    setQuickEntries([]);
    setQuickOpen(false);
    showToast(t('Đã cập nhật bảng Bắt bệnh dạng câu hỏi IELTS!', 'Updated IELTS Question-Type Diagnostics!'), 'sage');
  };

  return (
    <section className="card p-5 space-y-4 border-sage-border">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1 text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full bg-sage-soft text-sage border border-sage-border">
            <BarChart2 className="w-3 h-3" />
            Study4 / YouPass · Question-Type Diagnostics
          </span>
          <h2 className="text-base font-extrabold text-ink mt-1">
            {t('Bảng "Bắt bệnh" Dạng câu hỏi IELTS', 'IELTS Question-Type Diagnostics')}
          </h2>
          <p className="text-xs text-muted">
            {t(
              'Tổng hợp độ chính xác từng dạng Reading (7 dạng) & Listening (5 dạng) từ đề làm trên Study4, YouPass hoặc Exam Mode.',
              'Tracks per-type accuracy across 7 Reading & 5 Listening IELTS question types from Study4, YouPass, or Exam Mode.'
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setQuickOpen((v) => !v)}
          className="btn-secondary text-xs py-1.5 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          {t('Nhập nhanh lỗi dạng bài', 'Log Question Breakdown')}
        </button>
      </div>

      {quickOpen && (
        <div className="space-y-2.5 rounded-2xl bg-subtle border border-line p-3.5">
          <QuestionTypeBreakdownPicker
            defaultSkill={skillTab}
            entries={quickEntries}
            onChange={setQuickEntries}
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setQuickOpen(false)} className="btn-ghost text-xs">
              {t('Đóng', 'Close')}
            </button>
            <button
              type="button"
              disabled={quickEntries.length === 0}
              onClick={handleSaveQuickLog}
              className="btn-primary text-xs py-1.5"
            >
              {t('Lưu vào Bảng Bắt bệnh', 'Save to Diagnostics')}
            </button>
          </div>
        </div>
      )}

      {/* Top 3 Weakest Question Types Highlight */}
      <div className="rounded-2xl bg-coral-soft border border-coral-border p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-display font-extrabold text-coral inline-flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" />
            {t('Top 3 dạng bài cần khắc phục nhất', 'Top 3 Weakest Question Types to Fix')}
          </h3>
          <span className="text-[11px] font-mono text-coral">
            {diag.topWeakest.length > 0 ? t('Xếp từ tỷ lệ đúng thấp nhất', 'Lowest accuracy first') : t('Chưa có dữ liệu đề', 'No test data yet')}
          </span>
        </div>

        {diag.topWeakest.length === 0 ? (
          <p className="text-xs text-ink/80">
            {t(
              'Ghi nhận số câu sai theo dạng bài ở Phiếu chữa đề (hoặc nút "Nhập nhanh" phía trên) — hệ thống sẽ tự động bắt đúng 3 dạng bài yếu nhất của bạn.',
              'Log wrong/total counts per question type above or in your Test Review Sheet to automatically pinpoint your Top 3 weaknesses.'
            )}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {diag.topWeakest.map((item, idx) => (
              <div key={item.id} className="rounded-2xl bg-surface border border-coral-border p-3 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-display font-extrabold px-2 py-0.5 rounded-full bg-coral text-white">
                    #{idx + 1} · {item.skill === 'reading' ? 'Reading' : 'Listening'}
                  </span>
                  <span className="text-xs font-display font-extrabold text-coral">{item.accuracyPct}%</span>
                </div>
                <div className="text-xs font-bold text-ink leading-snug">
                  {uiLang === 'en' ? item.labelEn : item.labelVi}
                </div>
                <div className="text-[11px] text-muted">
                  {t('Sai', 'Missed')} {item.wrongQuestions}/{item.totalQuestions} {t('câu', 'Qs')} ({item.sessionsCount} {t('lượt', 'logs')})
                </div>
                <p className="text-[11px] text-sage leading-snug pt-0.5">{item.tipVi}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reading (7) vs Listening (5) Accuracy Table */}
      <div className="space-y-3">
        <div className="inline-flex rounded-full bg-subtle p-1 border border-line text-xs">
          <button
            type="button"
            onClick={() => setSkillTab('reading')}
            className={`px-3 py-1 rounded-full font-display font-bold ${
              skillTab === 'reading' ? 'bg-sage text-white' : 'text-muted hover:text-ink'
            }`}
          >
            Reading (7 {t('dạng', 'types')})
          </button>
          <button
            type="button"
            onClick={() => setSkillTab('listening')}
            className={`px-3 py-1 rounded-full font-display font-bold ${
              skillTab === 'listening' ? 'bg-blush text-white' : 'text-muted hover:text-ink'
            }`}
          >
            Listening (5 {t('dạng', 'types')})
          </button>
        </div>

        <div className="space-y-2">
          {rows.map((row) => {
            const hasData = row.totalQuestions > 0;
            const weak = hasData && row.accuracyPct < 70;
            const strong = hasData && row.accuracyPct >= 85;
            return (
              <div key={row.id} className="rounded-2xl bg-subtle border border-line px-3.5 py-2.5 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-ink">{uiLang === 'en' ? row.labelEn : row.labelVi}</span>
                  {hasData ? (
                    <span
                      className={`font-display font-extrabold inline-flex items-center gap-1 ${
                        weak ? 'text-coral' : strong ? 'text-sage' : 'text-butter-deep dark:text-butter'
                      }`}
                    >
                      {strong && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {row.accuracyPct}% ({row.totalQuestions - row.wrongQuestions}/{row.totalQuestions})
                    </span>
                  ) : (
                    <span className="text-[11px] text-muted">{t('Chưa có lượt làm', 'No attempts yet')}</span>
                  )}
                </div>
                <div className="h-2 rounded-full bg-surface overflow-hidden border border-line">
                  <div
                    className={`h-full rounded-full ${
                      !hasData ? 'bg-line' : weak ? 'bg-coral' : strong ? 'bg-sage' : 'bg-butter'
                    }`}
                    style={{ width: `${hasData ? Math.max(6, row.accuracyPct) : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
