import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ChevronDown, ChevronUp, Flame, Lock, Plus, Trash2 } from 'lucide-react';
import { db } from '../db/database';
import { useApp } from '../context/AppContext';
import { UPCOMING_ROADMAP_STAGES } from '../data/seedErrorsAndLinks';
import { QuickLinksStrip } from '../components/QuickLinksStrip';
import type { ErrorLogItem, ErrorTag, GrammarUnit, MockScore, ShiftDayRecord, VocabCard } from '../types/models';
import { addDays, getLocalDateString, SHIFT_META } from '../utils/shiftEngine';

const ALL_ERROR_TAGS: ErrorTag[] = [
  'a/an/the',
  'Tense/Verb',
  'Spelling',
  'Word Choice',
  'Preposition',
  'Sentence Structure'
];

function calcIeltsOverall(l: number, r: number, w: number, s: number): number {
  const avg = (l + r + w + s) / 4;
  return Math.round(avg * 2) / 2;
}

export const ProgressPage: React.FC = () => {
  const { settings, streak, todayStr, showToast } = useApp();

  const vocabCards = useLiveQuery(
    () => db.vocabCards.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as VocabCard[]
  );
  const grammarUnits = useLiveQuery(
    () => db.grammarUnits.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as GrammarUnit[]
  );
  const errorLogs = useLiveQuery(
    () => db.errorLogs.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as ErrorLogItem[]
  );
  const shiftDays = useLiveQuery(() => db.shiftDays.toArray(), [], [] as ShiftDayRecord[]);
  const mockScores = useLiveQuery(() => db.mockScores.orderBy('date').reverse().toArray(), [], [] as MockScore[]);

  const [expandedStage, setExpandedStage] = useState<number | null>(null);

  // Add mock score form state
  const [label, setLabel] = useState('');
  const [listening, setListening] = useState('4.5');
  const [reading, setReading] = useState('5.0');
  const [writing, setWriting] = useState('4.5');
  const [speaking, setSpeaking] = useState('4.5');
  const [note, setNote] = useState('');

  // Stage 1 metrics
  const stage1Metrics = useMemo(() => {
    const activeVocab = vocabCards.filter((c) => !c.suspended && c.book === 1);
    const learnedVocab = activeVocab.filter((c) => !c.isNew).length;
    const practicedGrammar = grammarUnits.filter((u) => u.bestScore !== undefined).length;
    return {
      vocabLearned: learnedVocab,
      vocabTotal: activeVocab.length,
      grammarDone: practicedGrammar,
      grammarTotal: grammarUnits.length
    };
  }, [vocabCards, grammarUnits]);

  // Top error tags chart data
  const errorTagStats = useMemo(() => {
    const counts = ALL_ERROR_TAGS.map((tag) => ({
      tag,
      count: errorLogs.filter((e) => e.tag === tag).length
    })).sort((a, b) => b.count - a.count);
    const max = Math.max(1, counts[0]?.count ?? 1);
    return { counts, max };
  }, [errorLogs]);

  // Last 7 days shift & completion history
  const last7Days = useMemo(() => {
    const byDate = new Map(shiftDays.map((d) => [d.date, d]));
    return Array.from({ length: 7 }, (_, i) => {
      const dateStr = addDays(todayStr, -(6 - i));
      const rec = byDate.get(dateStr);
      return {
        dateStr,
        shortDate: dateStr.slice(5).replace('-', '/'),
        shift: rec?.shift ?? null,
        completed: Boolean(rec?.completedSession || (rec && rec.completedStepIds.length > 0)),
        minutes: rec?.studyMinutes ?? 0
      };
    });
  }, [shiftDays, todayStr]);

  const handleAddScore = async (e: React.FormEvent) => {
    e.preventDefault();
    const l = Number(listening) || 0;
    const r = Number(reading) || 0;
    const w = Number(writing) || 0;
    const s = Number(speaking) || 0;
    const overall = calcIeltsOverall(l, r, w, s);

    await db.mockScores.put({
      id: `mock-${Date.now()}`,
      date: getLocalDateString(),
      label: label.trim() || `Tự test ${getLocalDateString()}`,
      listening: l,
      reading: r,
      writing: w,
      speaking: s,
      overall,
      note: note.trim()
    });

    setLabel('');
    setNote('');
    showToast(`Đã ghi điểm tự test — Overall ${overall.toFixed(1)}`, 'sage');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted">Theo dõi lộ trình A2 → B1 → IELTS 7.5 và các điểm yếu cốt lõi</p>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-0.5">Lộ trình & Tiến độ</h1>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blush-soft border border-blush-border text-xs font-semibold text-blush">
          <Flame className="w-4 h-4" />
          Streak hiện tại: {streak} ngày
        </span>
      </div>

      {/* Stage 1 Active Card + Collapsed Stage 2 & 3 */}
      <section className="space-y-2.5">
        <div className="card p-5 border-sage space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sage text-white">
              Đang hoạt động · Giai đoạn 1
            </span>
            <span className="text-xs text-muted">A2 → B1 (~Band 4.5–5.0 · 4–6 tuần đầu)</span>
          </div>
          <h2 className="text-base font-bold text-ink">4 trụ cột nền tảng bắt buộc</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="rounded-xl bg-subtle p-3 border border-line space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-ink">4000 Words (Book 1)</span>
                <span className="font-mono text-sage">
                  {stage1Metrics.vocabLearned}/{stage1Metrics.vocabTotal}
                </span>
              </div>
              <div className="h-2 rounded-full bg-surface overflow-hidden border border-line">
                <div
                  className="h-full bg-sage rounded-full transition-all"
                  style={{
                    width: `${stage1Metrics.vocabTotal ? Math.round((stage1Metrics.vocabLearned / stage1Metrics.vocabTotal) * 100) : 0}%`
                  }}
                />
              </div>
            </div>

            <div className="rounded-xl bg-subtle p-3 border border-line space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-ink">Grammar in Use (4 nhóm lõi)</span>
                <span className="font-mono text-sage">
                  {stage1Metrics.grammarDone}/{stage1Metrics.grammarTotal} mục
                </span>
              </div>
              <div className="h-2 rounded-full bg-surface overflow-hidden border border-line">
                <div
                  className="h-full bg-sage rounded-full transition-all"
                  style={{
                    width: `${stage1Metrics.grammarTotal ? Math.round((stage1Metrics.grammarDone / stage1Metrics.grammarTotal) * 100) : 0}%`
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Stage 2 & Stage 3 (Collapsed by default to avoid distraction) */}
        {UPCOMING_ROADMAP_STAGES.map((st) => {
          const isOpen = expandedStage === st.stage;
          return (
            <div key={st.stage} className="card overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedStage(isOpen ? null : st.stage)}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-subtle/60 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-muted shrink-0" />
                    <span className="text-xs font-medium text-muted">{st.badge}</span>
                  </div>
                  <div className="text-sm font-semibold text-ink mt-0.5">{st.title}</div>
                </div>
                {isOpen ? <ChevronUp className="w-4 h-4 text-muted shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted shrink-0" />}
              </button>

              {isOpen && (
                <div className="px-4 pb-4 pt-1 border-t border-line space-y-2.5 bg-subtle/40">
                  <p className="text-xs text-blush font-medium">{st.unlockHint}</p>
                  <div className="space-y-2">
                    {st.items.map((item) => (
                      <div key={item.name} className="rounded-xl bg-surface border border-line p-3">
                        <div className="text-xs font-semibold text-ink">{item.name}</div>
                        <p className="text-xs text-muted mt-0.5">{item.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* 7-Day Shift & Study History */}
      <section className="card p-5 space-y-3">
        <h2 className="text-sm font-bold text-ink">Lịch sử đi ca & học tập 7 ngày gần nhất</h2>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {last7Days.map((d) => (
            <div
              key={d.dateStr}
              className={`rounded-xl p-2 text-center border ${
                d.completed
                  ? 'bg-sage-soft border-sage-border'
                  : 'bg-subtle border-line'
              }`}
            >
              <div className="text-[11px] font-mono text-muted">{d.shortDate}</div>
              <div
                className={`text-xs font-bold mt-1 ${
                  d.shift === 'K3' ? 'text-coral' : d.completed ? 'text-sage' : 'text-ink'
                }`}
              >
                {d.shift ? SHIFT_META[d.shift].shortLabel : '—'}
              </div>
              <div className="text-[10px] text-muted mt-0.5">
                {d.minutes > 0 ? `${d.minutes}p` : d.completed ? 'Xong' : '0p'}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Top Error Tags Bar Chart */}
      <section className="card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-ink">Biểu đồ Top lỗi sai theo nhãn</h2>
          <span className="text-xs text-muted">Tổng {errorLogs.length} mục</span>
        </div>
        <div className="space-y-2.5">
          {errorTagStats.counts.map((row) => (
            <div key={row.tag} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-ink">{row.tag}</span>
                <span className="font-mono text-muted">{row.count}</span>
              </div>
              <div className="h-2.5 rounded-full bg-subtle overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    row.count > 0 ? 'bg-coral' : 'bg-line'
                  }`}
                  style={{ width: `${row.count > 0 ? Math.max(8, Math.round((row.count / errorTagStats.max) * 100)) : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Band 7.5 Mock Score Tracker */}
      <section className="card p-5 space-y-4">
        <div>
          <h2 className="text-sm font-bold text-ink">Bảng theo dõi điểm tự test 4 kỹ năng (A2 → IELTS 7.5)</h2>
          <p className="text-xs text-muted mt-0.5">
            Ghi lại kết quả sau mỗi bài tự test trên YouPass / Study4 / Cambridge để thấy đường tăng band thực tế.
          </p>
        </div>

        <form onSubmit={handleAddScore} className="rounded-xl bg-subtle border border-line p-3.5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              className="input-field py-2 text-xs"
              placeholder="Tên bài test (VD: Cam 15 Test 1 / Tuần 4)"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
            <input
              type="text"
              className="input-field py-2 text-xs"
              placeholder="Ghi chú ngắn (tùy chọn)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: 'Listening', val: listening, set: setListening },
              { label: 'Reading', val: reading, set: setReading },
              { label: 'Writing', val: writing, set: setWriting },
              { label: 'Speaking', val: speaking, set: setSpeaking }
            ].map((f) => (
              <label key={f.label} className="block space-y-1">
                <span className="text-[11px] text-muted">{f.label}</span>
                <input
                  type="number"
                  min={0}
                  max={9}
                  step={0.5}
                  value={f.val}
                  onChange={(e) => f.set(e.target.value)}
                  className="input-field py-1.5 text-xs font-mono"
                />
              </label>
            ))}
          </div>
          <div className="flex justify-end">
            <button type="submit" className="btn-primary text-xs py-2">
              <Plus className="w-3.5 h-3.5" />
              Lưu mốc điểm
            </button>
          </div>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="py-2 pr-2 font-semibold">Ngày / Mốc</th>
                <th className="py-2 px-1.5 font-mono text-center">L</th>
                <th className="py-2 px-1.5 font-mono text-center">R</th>
                <th className="py-2 px-1.5 font-mono text-center">W</th>
                <th className="py-2 px-1.5 font-mono text-center">S</th>
                <th className="py-2 px-1.5 font-mono text-center">Overall</th>
                <th className="py-2 pl-1"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {mockScores.map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 pr-2">
                    <div className="font-medium text-ink">{s.label}</div>
                    <div className="text-[11px] text-muted">{s.date}{s.note ? ` · ${s.note}` : ''}</div>
                  </td>
                  <td className="py-2.5 px-1.5 font-mono text-center">{s.listening.toFixed(1)}</td>
                  <td className="py-2.5 px-1.5 font-mono text-center">{s.reading.toFixed(1)}</td>
                  <td className="py-2.5 px-1.5 font-mono text-center">{s.writing.toFixed(1)}</td>
                  <td className="py-2.5 px-1.5 font-mono text-center">{s.speaking.toFixed(1)}</td>
                  <td className="py-2.5 px-1.5 font-mono text-center">
                    <span className="px-2 py-0.5 rounded-md bg-sage-soft text-sage font-bold">
                      {s.overall.toFixed(1)}
                    </span>
                  </td>
                  <td className="py-2.5 pl-1 text-right">
                    <button
                      type="button"
                      onClick={() => db.mockScores.delete(s.id)}
                      className="p-1 text-muted hover:text-coral"
                      aria-label="Xóa mốc điểm"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <QuickLinksStrip context="progress" title="Bài tự test chẩn đoán & NotebookLM phương pháp" />
    </div>
  );
};
