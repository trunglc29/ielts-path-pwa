import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle,
  BookmarkPlus,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  Plus,
  Send
} from 'lucide-react';
import { db } from '../db/database';
import { DIAGNOSTIC_QUESTIONS } from '../data/seedGrammar';
import { useApp } from '../context/AppContext';
import { QuickLinksStrip } from '../components/QuickLinksStrip';
import { FourStepCycleBar } from '../components/FourStepCycleBar';
import type { GrammarUnit } from '../types/models';

export const GrammarPage: React.FC = () => {
  const {
    settings,
    t,
    levelGate,
    updateSettings,
    markStepCompleted,
    saveReviewCycle,
    shiftContext,
    setWarmupOpen,
    showToast
  } = useApp();

  const allUnits = useLiveQuery(
    () => db.grammarUnits.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as GrammarUnit[]
  );

  // Level-gated visibility: hide Stage 2/3 grammar units until unlocked
  const units = useMemo(
    () =>
      allUnits.filter((u) => {
        const req = u.requiredStage ?? u.stage ?? 1;
        return req <= levelGate.highestUnlockedStage;
      }),
    [allUnits, levelGate.highestUnlockedStage]
  );

  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [practiceMode, setPracticeMode] = useState<'odd50' | 'full100'>('odd50');
  const [showViExplain, setShowViExplain] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [learnedThisUnit, setLearnedThisUnit] = useState(false);

  // Personal 2-sentence inputs
  const [sentence1, setSentence1] = useState('');
  const [sentence2, setSentence2] = useState('');

  // Diagnostic quiz state
  const [diagOpen, setDiagOpen] = useState(false);
  const [diagAnswers, setDiagAnswers] = useState<Record<string, string>>({});
  const [diagSubmitted, setDiagSubmitted] = useState(false);

  const activeUnit = useMemo(
    () => units.find((u) => u.id === selectedUnitId) ?? units[0],
    [units, selectedUnitId]
  );

  const groupedUnits = useMemo(() => {
    const groups = new Map<string, GrammarUnit[]>();
    for (const u of units) {
      const list = groups.get(u.groupName) ?? [];
      list.push(u);
      groups.set(u.groupName, list);
    }
    return Array.from(groups.entries());
  }, [units]);

  const displayedExercises = useMemo(() => {
    if (!activeUnit) return [];
    if (practiceMode === 'odd50') {
      return activeUnit.exercises.filter((_, idx) => idx % 2 === 0);
    }
    return activeUnit.exercises;
  }, [activeUnit, practiceMode]);

  const selectUnit = (unitId: string) => {
    setSelectedUnitId(unitId);
    setAnswers({});
    setChecked(false);
    setLearnedThisUnit(false);
    setSentence1('');
    setSentence2('');
  };

  const isAnswerCorrect = (ex: GrammarUnit['exercises'][number], raw: string | undefined) => {
    const clean = (raw ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!clean) return false;
    const accepted = (ex.acceptedAnswers ?? [ex.answer]).map((a) => a.trim().toLowerCase());
    return accepted.includes(clean);
  };

  const finalizeGrammarCycle = async (unit: GrammarUnit, noNewErrorConfirmed = false) => {
    setLearnedThisUnit(true);
    const now = new Date().toISOString();
    await saveReviewCycle({
      id: `cycle-grammar-${unit.id}-${now.slice(0, 10)}`,
      trackId: settings.activeTrack,
      stage: unit.stage ?? 1,
      sourceType: 'grammar',
      sourceId: unit.id,
      title: `${unit.unitRange}: ${unit.title}`,
      stepsDone: { do: true, review: true, learn: true, repeat: true },
      noNewErrorConfirmed,
      completed: true,
      createdAt: now,
      updatedAt: now
    });

    const grammarStep = shiftContext.steps.find((s) => s.id.includes('grammar'));
    if (grammarStep) {
      await markStepCompleted(grammarStep.id, grammarStep.minutes);
    }
  };

  const handleCheckExercises = async () => {
    if (!activeUnit) return;
    setChecked(true);
    const total = displayedExercises.length;
    const correct = displayedExercises.filter((ex) => isAnswerCorrect(ex, answers[ex.id])).length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

    await db.grammarUnits.update(activeUnit.id, {
      bestScore: Math.max(activeUnit.bestScore ?? 0, pct),
      completedMode: practiceMode,
      weakFlag: pct < 70,
      lastPracticedAt: new Date().toISOString()
    });

    showToast(
      `Đã chấm ${activeUnit.unitRange}: ${correct}/${total} đúng (${pct}%). Hãy lưu lỗi sai hoặc xác nhận bước 3 (Học) để chốt bài!`,
      pct >= 70 ? 'sage' : 'coral'
    );
  };

  const handleSaveExerciseToErrorLog = async (ex: GrammarUnit['exercises'][number]) => {
    if (!activeUnit) return;
    const userVal = answers[ex.id] || '(chưa điền)';
    await db.errorLogs.put({
      id: `gram-err-${ex.id}-${Date.now()}`,
      trackId: settings.activeTrack,
      tab: 'mistake',
      wrongText: `${ex.prompt.replace('_____', `[${userVal}]`)}`,
      rightText: `${ex.prompt.replace('_____', ex.answer)}`,
      tag: activeUnit.groupId === 'articles' ? 'a/an/the' : activeUnit.groupId === 'tenses' ? 'Tense/Verb' : 'Sentence Structure',
      noteVi: ex.explanationVi,
      createdAt: new Date().toISOString(),
      reviewCount: 0
    });
    await finalizeGrammarCycle(activeUnit, false);
    showToast('Đã lưu lỗi vào Sổ lỗi sai & chốt hoàn thành vòng lặp 4 bước!', 'blush');
  };

  const handleSavePersonalSentences = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUnit) return;
    const items = [sentence1.trim(), sentence2.trim()].filter(Boolean);
    if (items.length === 0) return;

    const updatedSentences = Array.from(new Set([...(activeUnit.personalSentences ?? []), ...items]));
    await db.grammarUnits.update(activeUnit.id, { personalSentences: updatedSentences });

    const now = new Date().toISOString();
    for (const text of items) {
      await db.errorLogs.put({
        id: `ps-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        trackId: settings.activeTrack,
        tab: 'sentence',
        wrongText: `Câu cá nhân · ${activeUnit.unitRange} (${activeUnit.title})`,
        rightText: text,
        tag: 'Sentence Structure',
        noteVi: `Tự viết khi học ${activeUnit.unitRange}: ${activeUnit.titleVi}`,
        createdAt: now,
        reviewCount: 0
      });
    }

    if (checked) {
      await finalizeGrammarCycle(activeUnit, false);
    }

    setSentence1('');
    setSentence2('');
    showToast(`Đã lưu ${items.length} câu cá nhân vào ngân hàng câu & Pre-Study Warmup`, 'blush');
  };

  const handleSubmitDiagnostic = async () => {
    setDiagSubmitted(true);
    let correct = 0;
    const weakUnitIds = new Set<string>();

    for (const q of DIAGNOSTIC_QUESTIONS) {
      if (diagAnswers[q.id] === q.answer) {
        correct++;
      } else {
        q.targetUnitIds.forEach((id) => weakUnitIds.add(id));
      }
    }

    const scorePct = Math.round((correct / DIAGNOSTIC_QUESTIONS.length) * 100);

    for (const u of units) {
      if (u.diagnosticCategory) {
        await db.grammarUnits.update(u.id, { weakFlag: weakUnitIds.has(u.id) });
      }
    }

    updateSettings({ diagnosticCompleted: true, diagnosticScore: scorePct });
    showToast(
      `Chẩn đoán xong: ${correct}/${DIAGNOSTIC_QUESTIONS.length} câu đúng. Đã đánh dấu đỏ ${weakUnitIds.size} Unit cần ưu tiên.`,
      weakUnitIds.size > 0 ? 'coral' : 'sage'
    );
  };

  const hasAnsweredAny = Object.values(answers).some((v) => v.trim().length > 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted">
            English Grammar in Use ·{' '}
            {levelGate.stage2Unlocked
              ? t('Giai đoạn 1 + Nội dung mở rộng', 'Stage 1 + Unlocked Extensions')
              : t('4 nhóm trọng tâm Giai đoạn 1', '4 Core Priority Groups (Stage 1)')}
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-0.5">Grammar Studio</h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setDiagOpen((v) => !v);
            setDiagSubmitted(false);
          }}
          className={`btn-secondary text-xs py-2 ${
            !settings.diagnosticCompleted ? 'border-coral-border bg-coral-soft/60 text-coral' : ''
          }`}
        >
          <ClipboardCheck className="w-4 h-4" />
          {diagOpen
            ? t('Đóng bài test chẩn đoán', 'Close diagnostic test')
            : settings.diagnosticCompleted
              ? t(`Làm lại test chẩn đoán (${settings.diagnosticScore ?? 0}%)`, `Retake diagnostic (${settings.diagnosticScore ?? 0}%)`)
              : t('Test chẩn đoán đầu vào (12 câu)', 'Entry diagnostic test (12 Qs)')}
        </button>
      </div>

      {/* Diagnostic Quick Test Drawer */}
      {diagOpen && (
        <section className="card p-5 space-y-4 border-coral-border">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-ink">
              Bài test chẩn đoán nhanh (12 câu — Thì cơ bản & a/an/the)
            </h2>
            <p className="text-xs text-muted">
              Làm trong 3–4 phút. Những câu bạn làm sai sẽ tự động tô đỏ Unit tương ứng để bạn ưu tiên học trước.
            </p>
          </div>

          <div className="space-y-3">
            {DIAGNOSTIC_QUESTIONS.map((q, idx) => {
              const picked = diagAnswers[q.id];
              const right = picked === q.answer;
              return (
                <div key={q.id} className="rounded-xl bg-subtle border border-line p-3.5 space-y-2">
                  <p className="text-sm font-medium text-ink">
                    {idx + 1}. {q.prompt}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {q.options.map((opt) => {
                      const active = picked === opt;
                      let cls = 'bg-surface border-line text-ink hover:border-sage';
                      if (diagSubmitted) {
                        if (opt === q.answer) cls = 'bg-sage-soft border-sage text-sage font-semibold';
                        else if (active && !right) cls = 'bg-coral-soft border-coral text-coral';
                      } else if (active) {
                        cls = 'bg-sage text-white border-sage font-medium';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={diagSubmitted}
                          onClick={() => setDiagAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                          className={`px-2.5 py-2 rounded-lg text-xs border text-left transition-colors ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {diagSubmitted && showViExplain && (
                    <p className={`text-xs ${right ? 'text-sage' : 'text-coral'}`}>{q.explanationVi}</p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-muted">
              Đã chọn {Object.keys(diagAnswers).length}/{DIAGNOSTIC_QUESTIONS.length} câu
            </span>
            {!diagSubmitted ? (
              <button
                type="button"
                onClick={handleSubmitDiagnostic}
                className="btn-primary text-xs"
                disabled={Object.keys(diagAnswers).length < DIAGNOSTIC_QUESTIONS.length}
              >
                Chấm điểm & đánh dấu Unit yếu
              </button>
            ) : (
              <button type="button" onClick={() => setDiagOpen(false)} className="btn-primary text-xs">
                Xem Unit cần học ngay
              </button>
            )}
          </div>
        </section>
      )}

      {/* Priority Groups Unit Picker */}
      <section className="space-y-3">
        {groupedUnits.map(([groupName, groupUnits]) => (
          <div key={groupName} className="space-y-1.5">
            <h2 className="text-xs font-semibold text-muted px-0.5">{groupName}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {groupUnits.map((unit) => {
                const selected = activeUnit?.id === unit.id;
                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => selectUnit(unit.id)}
                    className={`text-left rounded-xl p-3 border transition-colors ${
                      selected
                        ? 'bg-sage-soft border-sage text-ink'
                        : unit.weakFlag
                          ? 'bg-coral-soft/65 border-coral-border text-ink hover:border-coral'
                          : 'bg-surface border-line text-ink hover:border-sage-border'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-sage">{unit.unitRange}</span>
                      <div className="flex items-center gap-1.5">
                        {unit.weakFlag && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-coral-soft text-coral border border-coral-border">
                            <AlertTriangle className="w-3 h-3" />
                            Ưu tiên
                          </span>
                        )}
                        {unit.bestScore !== undefined && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-sage">
                            <CheckCircle2 className="w-3 h-3" />
                            {unit.bestScore}%
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-sm font-semibold mt-1 truncate">{unit.title}</div>
                    <div className="text-xs text-muted truncate">{unit.titleVi}</div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      {/* Selected Unit Interactive Studio */}
      {activeUnit && (
        <section className="card p-5 space-y-5">
          {/* Mandatory 4-step study loop bar */}
          <FourStepCycleBar
            stepDo={hasAnsweredAny || checked}
            stepReview={checked}
            stepLearn={learnedThisUnit}
            stepRepeat={learnedThisUnit}
            onConfirmNoNewErrors={() => {
              finalizeGrammarCycle(activeUnit, true);
              showToast('Đã xác nhận không có lỗi mới & hoàn thành bài!', 'sage');
            }}
            onOpenWarmup={() => setWarmupOpen(true)}
            learnHint="Lưu 1 câu sai vào Sổ lỗi sai, viết câu cá nhân bên dưới, hoặc bấm xác nhận không có lỗi mới để chốt bài."
          />

          {/* Unit Header & Summary */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-sage-soft text-sage border border-sage-border font-semibold">
                {activeUnit.unitRange}
              </span>
              <button
                type="button"
                onClick={() => setShowViExplain((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-subtle border border-line text-xs font-medium text-muted hover:text-ink"
              >
                {showViExplain ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {t(`Giải thích tiếng Việt: ${showViExplain ? 'Bật' : 'Tắt'}`, `Vietnamese notes: ${showViExplain ? 'On' : 'Off'}`)}
              </button>
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-ink">{activeUnit.title}</h2>
            {showViExplain && <p className="text-sm text-muted leading-relaxed">{activeUnit.summaryVi}</p>}

            <div className="rounded-xl bg-subtle border border-line p-3.5 space-y-1.5">
              {activeUnit.formulas.map((f) => (
                <p key={f} className="font-mono text-xs sm:text-[13px] text-ink">
                  {f}
                </p>
              ))}
            </div>

            {showViExplain && (
              <div className="space-y-2">
                <ul className="space-y-1.5 text-sm text-ink/90 list-disc pl-5">
                  {activeUnit.keyRulesVi.map((rule) => (
                    <li key={rule} className="leading-relaxed">
                      {rule}
                    </li>
                  ))}
                </ul>
                <div className="rounded-xl bg-coral-soft border border-coral-border px-3.5 py-2.5 text-xs text-coral">
                  <strong>Lỗi người Việt hay gặp:</strong> {activeUnit.commonMistakeVi}
                </div>
              </div>
            )}
          </div>

          {/* Interactive Exercises */}
          <div className="space-y-3 pt-4 border-t border-line">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-ink">
                {t(`Bài tập thực hành (${displayedExercises.length} câu)`, `Practice exercises (${displayedExercises.length} Qs)`)}
              </h3>
              <div className="inline-flex rounded-xl bg-subtle p-1 border border-line">
                <button
                  type="button"
                  onClick={() => {
                    setPracticeMode('odd50');
                    setChecked(false);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    practiceMode === 'odd50' ? 'bg-sage text-white' : 'text-muted'
                  }`}
                >
                  {t('Làm nhanh 50% câu lẻ', 'Quick 50% odd')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPracticeMode('full100');
                    setChecked(false);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    practiceMode === 'full100' ? 'bg-sage text-white' : 'text-muted'
                  }`}
                >
                  100% ({activeUnit.exercises.length})
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {displayedExercises.map((ex, idx) => {
                const userVal = answers[ex.id] ?? '';
                const right = isAnswerCorrect(ex, userVal);

                return (
                  <div
                    key={ex.id}
                    className={`rounded-xl border p-3.5 space-y-2.5 ${
                      !checked
                        ? 'bg-subtle/60 border-line'
                        : right
                          ? 'bg-sage-soft/60 border-sage-border'
                          : 'bg-coral-soft/60 border-coral-border'
                    }`}
                  >
                    <p className="text-sm font-medium text-ink">
                      {idx + 1}. {ex.prompt}
                    </p>

                    {ex.type === 'choice' && ex.options ? (
                      <div className="flex flex-wrap gap-2">
                        {ex.options.map((opt) => {
                          const picked = userVal === opt;
                          let cls = 'bg-surface border-line text-ink hover:border-sage';
                          if (checked) {
                            if (opt === ex.answer) cls = 'bg-sage-soft border-sage text-sage font-semibold';
                            else if (picked && !right) cls = 'bg-coral-soft border-coral text-coral';
                          } else if (picked) {
                            cls = 'bg-sage text-white border-sage';
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                setAnswers((prev) => ({ ...prev, [ex.id]: opt }));
                                if (checked) setChecked(false);
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <input
                        type="text"
                        className="input-field max-w-sm text-sm py-2"
                        placeholder="Gõ đáp án..."
                        value={userVal}
                        onChange={(e) => {
                          setAnswers((prev) => ({ ...prev, [ex.id]: e.target.value }));
                          if (checked) setChecked(false);
                        }}
                      />
                    )}

                    {checked && (
                      <div className="flex flex-wrap items-start justify-between gap-2 text-xs">
                        <div className="space-y-0.5 flex-1">
                          <p className={right ? 'text-sage font-semibold' : 'text-coral font-semibold'}>
                            {right ? 'Chính xác!' : `Đáp án đúng: ${ex.answer}`}
                          </p>
                          {showViExplain && <p className="text-ink/80">{ex.explanationVi}</p>}
                        </div>
                        {!right && (
                          <button
                            type="button"
                            onClick={() => handleSaveExerciseToErrorLog(ex)}
                            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface border border-coral-border text-coral font-medium hover:bg-coral-soft"
                          >
                            <BookmarkPlus className="w-3.5 h-3.5" />
                            Lưu lỗi này
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-2">
              {checked && (
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({});
                    setChecked(false);
                    setLearnedThisUnit(false);
                  }}
                  className="btn-secondary text-xs"
                >
                  {t('Làm lại', 'Retry')}
                </button>
              )}
              <button type="button" onClick={handleCheckExercises} className="btn-primary text-xs">
                {t('Chấm điểm ngay (Bước 2: Chữa)', 'Check answers (Step 2: Review)')}
              </button>
            </div>
          </div>

          {/* Personal 2-sentence output */}
          <form onSubmit={handleSavePersonalSentences} className="space-y-3 pt-4 border-t border-line">
            <div>
              <h3 className="text-sm font-bold text-ink flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-blush" />
                {t(
                  `Tự viết 2 câu về bản thân áp dụng ${activeUnit.unitRange}`,
                  `Write 2 personal sentences using ${activeUnit.unitRange}`
                )}
              </h3>
              <p className="text-xs text-muted mt-0.5">
                {t(
                  'Câu tự viết sẽ được lưu vào ngân hàng câu của Unit này và tự động đưa vào Sổ lỗi sai để ôn lại.',
                  'Saved sentences go to this unit’s sentence bank and your Error Log for 2-min warmups.'
                )}
              </p>
            </div>

            <div className="space-y-2">
              <input
                type="text"
                className="input-field"
                placeholder={t('Câu 1 về công việc, lịch ca hoặc thói quen của bạn...', 'Sentence 1 about your work, shift, or daily habit...')}
                value={sentence1}
                onChange={(e) => setSentence1(e.target.value)}
              />
              <input
                type="text"
                className="input-field"
                placeholder={t('Câu 2 áp dụng cùng cấu trúc vừa học...', 'Sentence 2 applying the same structure...')}
                value={sentence2}
                onChange={(e) => setSentence2(e.target.value)}
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="btn-primary bg-blush text-white text-xs"
                disabled={!sentence1.trim() && !sentence2.trim()}
              >
                <Send className="w-3.5 h-3.5" />
                {t('Lưu vào ngân hàng câu', 'Save to sentence bank')}
              </button>
            </div>

            {activeUnit.personalSentences.length > 0 && (
              <div className="rounded-xl bg-blush-soft/55 border border-blush-border p-3 space-y-1.5">
                <div className="text-xs font-semibold text-blush">
                  Câu bạn đã viết ({activeUnit.personalSentences.length})
                </div>
                {activeUnit.personalSentences.map((s) => (
                  <p key={s} className="text-sm text-ink">
                    • {s}
                  </p>
                ))}
              </div>
            )}
          </form>
        </section>
      )}

      <QuickLinksStrip context="grammar" title="Tài liệu PDF & NotebookLM Ngữ pháp" />
    </div>
  );
};
