import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle,
  BookmarkPlus,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Eye,
  EyeOff,
  PenLine,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles
} from 'lucide-react';
import { db } from '../db/database';
import { DIAGNOSTIC_QUESTIONS } from '../data/seedGrammar';
import { useApp } from '../context/AppContext';
import { QuickLinksStrip } from '../components/QuickLinksStrip';
import { FourStepCycleBar } from '../components/FourStepCycleBar';
import { AiGradeResultCard, AiStatusBanner } from '../components/AiGradeResultCard';
import {
  gradeWritingOrGrammar,
  hasGeminiKey,
  isOnline,
  type AiGradeResult
} from '../services/geminiGrader';
import { buildAiFeedbackPrompt } from '../utils/aiPrompts';
import type { GrammarExercise, GrammarUnit } from '../types/models';

const GROUP_TARGET_PATTERNS: Record<string, string[]> = {
  tenses: ['usually', 'every', 'right now', 'currently', 'yesterday', 'was', 'were', 'have', 'has', 'since', 'for', 'did'],
  articles: [' a ', ' an ', ' the ', 'for breakfast', 'for lunch', 'go to work', 'go to bed'],
  relatives: ['who', 'which', 'that', 'whose', 'where'],
  'modals-passive': ['can', 'could', 'must', 'should', 'have to', 'be able to', 'is ', 'are ', 'was ', 'were ', 'been '],
  advanced: ['although', 'whereas', 'illustrates', 'moreover', 'consequently']
};

export const GrammarPage: React.FC = () => {
  const {
    settings,
    t,
    levelGate,
    updateSettings,
    markStepCompleted,
    saveReviewCycle,
    adjustActiveLevel,
    completeQuestNode,
    shiftContext,
    setWarmupOpen,
    showToast
  } = useApp();

  const allUnits = useLiveQuery(
    () => db.grammarUnits.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as GrammarUnit[]
  );

  const units = useMemo(
    () =>
      allUnits.filter((u) => {
        const req = u.requiredStage ?? u.stage ?? 1;
        return req <= levelGate.highestUnlockedStage;
      }),
    [allUnits, levelGate.highestUnlockedStage]
  );

  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  // Intensive Fast-Track default: 100% exercises!
  const [practiceMode, setPracticeMode] = useState<'full100' | 'odd50'>('full100');
  const [showViExplain, setShowViExplain] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  // Error Re-drill state (must fix wrong items 100% before marking unit mastered!)
  const [redrillIds, setRedrillIds] = useState<string[]>([]);
  const [redrillAnswers, setRedrillAnswers] = useState<Record<string, string>>({});
  const [redrillPassed, setRedrillPassed] = useState(false);
  const [learnedThisUnit, setLearnedThisUnit] = useState(false);

  // Mandatory 50–80 word paragraph output with auto-structure highlighting
  const [paragraphText, setParagraphText] = useState('');
  const [aiBusyKey, setAiBusyKey] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<{ key: string; data: AiGradeResult } | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiNoticeKey, setAiNoticeKey] = useState<string | null>(null);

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

  const redrillExercises = useMemo(() => {
    if (!activeUnit || redrillIds.length === 0) return [];
    return activeUnit.exercises.filter((ex) => redrillIds.includes(ex.id));
  }, [activeUnit, redrillIds]);

  const targetKeywords = useMemo(() => {
    if (!activeUnit) return [];
    return activeUnit.targetPatterns?.length
      ? activeUnit.targetPatterns
      : GROUP_TARGET_PATTERNS[activeUnit.groupId] ?? GROUP_TARGET_PATTERNS.tenses;
  }, [activeUnit]);

  const paragraphStats = useMemo(() => {
    const words = paragraphText.trim().split(/\s+/).filter(Boolean);
    const padded = ` ${paragraphText.toLowerCase()} `;
    const matched = targetKeywords.filter((kw) => padded.includes(kw.toLowerCase()));
    return {
      wordCount: words.length,
      matchedPatterns: Array.from(new Set(matched.map((m) => m.trim())))
    };
  }, [paragraphText, targetKeywords]);

  const selectUnit = (unitId: string) => {
    setSelectedUnitId(unitId);
    setAnswers({});
    setChecked(false);
    setRedrillIds([]);
    setRedrillAnswers({});
    setRedrillPassed(false);
    setLearnedThisUnit(false);
    setParagraphText('');
    setAiResult(null);
    setAiError(null);
    setAiNoticeKey(null);
  };

  const handleGradeGrammarOutput = async (text: string, key: string) => {
    if (!activeUnit || !text.trim()) return;
    setAiError(null);
    setAiNoticeKey(null);
    if (!isOnline() || !hasGeminiKey(settings.geminiApiKey)) {
      setAiNoticeKey(key);
      return;
    }
    setAiBusyKey(key);
    try {
      const res = await gradeWritingOrGrammar({
        apiKey: settings.geminiApiKey!,
        model: settings.geminiModel,
        stage: levelGate.highestUnlockedStage,
        trackId: settings.activeTrack,
        mode: 'grammar',
        grammarFocus: `${activeUnit.unitRange}: ${activeUnit.title} (${activeUnit.titleVi})`,
        promptTopic: activeUnit.summaryVi || activeUnit.title,
        userText: text
      });
      setAiResult({ key, data: res });
    } catch (err) {
      setAiError((err as Error).message || t('Không thể chấm bài bằng Gemini AI.', 'Could not grade with Gemini AI.'));
    } finally {
      setAiBusyKey(null);
    }
  };

  const handleCopyGrammarFallbackPrompt = async (text: string) => {
    if (!activeUnit || !text.trim()) return;
    const prompt = buildAiFeedbackPrompt({
      skill: 'writing',
      stage: levelGate.highestUnlockedStage,
      promptTopic: `Grammar ${activeUnit.unitRange} (${activeUnit.title}): ${activeUnit.summaryVi}`,
      userText: text,
      strictExaminer: levelGate.highestUnlockedStage >= 2
    });
    try {
      await navigator.clipboard.writeText(prompt);
      showToast(t('Đã copy Prompt chấm AI (chế độ dự phòng)!', 'Copied fallback AI prompt!'), 'blush');
    } catch {
      showToast(t('Trình duyệt chặn copy tự động.', 'Clipboard blocked.'), 'coral');
    }
  };

  const isAnswerCorrect = (ex: GrammarExercise, raw: string | undefined) => {
    const clean = (raw ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!clean) return false;
    const accepted = (ex.acceptedAnswers ?? [ex.answer]).map((a) => a.trim().toLowerCase());
    return accepted.includes(clean);
  };

  const finalizeGrammarCycle = async (unit: GrammarUnit, noNewErrorConfirmed = false) => {
    setLearnedThisUnit(true);
    const now = new Date().toISOString();
    await db.grammarUnits.update(unit.id, { mastered: true, weakFlag: false, lastPracticedAt: now });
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
    const wrong = displayedExercises.filter((ex) => !isAnswerCorrect(ex, answers[ex.id]));
    const correct = total - wrong.length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

    await db.grammarUnits.update(activeUnit.id, {
      bestScore: Math.max(activeUnit.bestScore ?? 0, pct),
      completedMode: practiceMode,
      weakFlag: pct < 80,
      mastered: wrong.length === 0 ? true : activeUnit.mastered,
      lastPracticedAt: new Date().toISOString()
    });

    if (wrong.length > 0) {
      setRedrillIds(wrong.map((w) => w.id));
      setRedrillAnswers({});
      setRedrillPassed(false);
      if (pct < 70) {
        await adjustActiveLevel(-0.3, `${activeUnit.unitRange} (<70%)`, { allowRecoveryBoost: false });
      }
      showToast(
        t(
          `Đúng ${correct}/${total} (${pct}%). Còn ${wrong.length} câu sai — hãy vượt vòng Re-drill 100% để chốt Unit!`,
          `${correct}/${total} correct (${pct}%). Clear the ${wrong.length}-item Error Re-drill at 100% to master this unit!`
        ),
        'coral'
      );
    } else {
      setRedrillIds([]);
      setRedrillPassed(true);
      const nodeIdMap: Record<string, string> = {
        tenses: 'q-ch1-02',
        articles: 'q-ch1-07',
        relatives: 'q-ch1-11',
        'modals-passive': 'q-ch1-13'
      };
      const targetNode = nodeIdMap[activeUnit.groupId];
      if (targetNode) await completeQuestNode(targetNode, pct, false);
      showToast(
        t(`Xuất sắc ${correct}/${total} (100%)! Viết đoạn 50–80 chữ bên dưới để chốt Unit.`, `Perfect ${correct}/${total} (100%)! Write your 50–80w paragraph below.`),
        'sage'
      );
    }
  };

  const handleCheckRedrill = async () => {
    if (!activeUnit || redrillExercises.length === 0) return;
    const stillWrong = redrillExercises.filter((ex) => !isAnswerCorrect(ex, redrillAnswers[ex.id]));
    if (stillWrong.length === 0) {
      setRedrillPassed(true);
      await db.grammarUnits.update(activeUnit.id, { mastered: true, weakFlag: false });
      const nodeIdMap: Record<string, string> = {
        tenses: 'q-ch1-02',
        articles: 'q-ch1-07',
        relatives: 'q-ch1-11',
        'modals-passive': 'q-ch1-13'
      };
      const targetNode = nodeIdMap[activeUnit.groupId];
      if (targetNode) await completeQuestNode(targetNode, Math.max(85, activeUnit.bestScore ?? 85), false);
      showToast(
        t('Vượt vòng Re-drill 100% thành công! Unit đã mở khóa trạng thái Hoàn thành.', 'Error Re-drill passed 100%! Unit mastered.'),
        'sage'
      );
    } else {
      setRedrillIds(stillWrong.map((w) => w.id));
      setRedrillAnswers({});
      showToast(
        t(`Vẫn còn ${stillWrong.length} câu chưa chuẩn — sửa lại ngay cho đến khi đạt 100% nhé!`, `${stillWrong.length} still wrong — keep drilling until 100%!`),
        'coral'
      );
    }
  };

  const handleSaveExerciseToErrorLog = async (ex: GrammarExercise) => {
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
    showToast(t('Đã lưu lỗi vào Sổ lỗi sai!', 'Saved mistake to Error Log!'), 'blush');
  };

  const handleSaveParagraphOutput = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUnit || !paragraphText.trim()) return;

    const entry = {
      text: paragraphText.trim(),
      wordCount: paragraphStats.wordCount,
      matchedCount: paragraphStats.matchedPatterns.length,
      createdAt: new Date().toISOString()
    };

    const nextOutputs = [entry, ...(activeUnit.paragraphOutputs ?? [])];
    await db.grammarUnits.update(activeUnit.id, {
      paragraphOutputs: nextOutputs,
      personalSentences: Array.from(new Set([...(activeUnit.personalSentences ?? []), entry.text]))
    });

    await db.errorLogs.put({
      id: `para-${Date.now()}`,
      trackId: settings.activeTrack,
      tab: 'sentence',
      wrongText: `Đoạn 50–80 chữ · ${activeUnit.unitRange} (${paragraphStats.wordCount} từ)`,
      rightText: entry.text,
      tag: 'Sentence Structure',
      noteVi: `Áp dụng ${paragraphStats.matchedPatterns.length} cấu trúc: ${paragraphStats.matchedPatterns.join(', ')}`,
      createdAt: entry.createdAt,
      reviewCount: 0
    });

    if (checked && (redrillIds.length === 0 || redrillPassed)) {
      await finalizeGrammarCycle(activeUnit, false);
    }

    setParagraphText('');
    showToast(
      t(
        `Đã lưu đoạn viết (${entry.wordCount} từ · ${entry.matchedCount} cấu trúc) vào ngân hàng & Sổ lỗi sai!`,
        `Saved paragraph (${entry.wordCount} words · ${entry.matchedCount} patterns)!`
      ),
      'blush'
    );
  };

  const handleSubmitDiagnostic = async () => {
    setDiagSubmitted(true);
    let correct = 0;
    const weakUnitIds = new Set<string>();

    for (const q of DIAGNOSTIC_QUESTIONS) {
      if (diagAnswers[q.id] === q.answer) correct++;
      else q.targetUnitIds.forEach((id) => weakUnitIds.add(id));
    }

    const scorePct = Math.round((correct / DIAGNOSTIC_QUESTIONS.length) * 100);
    for (const u of units) {
      if (u.diagnosticCategory) {
        await db.grammarUnits.update(u.id, { weakFlag: weakUnitIds.has(u.id) });
      }
    }

    updateSettings({ diagnosticCompleted: true, diagnosticScore: scorePct });
    showToast(
      t(
        `Chẩn đoán xong: ${correct}/${DIAGNOSTIC_QUESTIONS.length} đúng. Tô đỏ ${weakUnitIds.size} Unit cần ưu tiên.`,
        `Diagnostic done: ${correct}/${DIAGNOSTIC_QUESTIONS.length}. Flagged ${weakUnitIds.size} priority units.`
      ),
      weakUnitIds.size > 0 ? 'coral' : 'sage'
    );
  };

  const hasAnsweredAny = Object.values(answers).some((v) => v.trim().length > 0);
  const canConfirmFinish = checked && (redrillIds.length === 0 || redrillPassed);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted">
            Grammar Mastery Gate · {t('100% bài tập + Error Re-drill + Đoạn văn 50–80 chữ', '100% Exercises + Error Re-drill + 50–80w Output')}
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink mt-0.5">{t('Xưởng Ngữ pháp', 'Grammar Studio')}</h1>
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
            ? t('Đóng test chẩn đoán', 'Close diagnostic')
            : settings.diagnosticCompleted
              ? t(`Test chẩn đoán (${settings.diagnosticScore ?? 0}%)`, `Diagnostic (${settings.diagnosticScore ?? 0}%)`)
              : t('Test chẩn đoán (12 câu)', 'Diagnostic (12 Qs)')}
        </button>
      </div>

      {/* Diagnostic Drawer */}
      {diagOpen && (
        <section className="card p-5 space-y-4 border-coral-border">
          <h2 className="text-base font-extrabold text-ink">
            {t('Bài test chẩn đoán đầu vào (12 câu — Thì cơ bản & a/an/the)', 'Entry Diagnostic (12 Qs — Core Tenses & Articles)')}
          </h2>
          <div className="space-y-3">
            {DIAGNOSTIC_QUESTIONS.map((q, idx) => {
              const picked = diagAnswers[q.id];
              const right = picked === q.answer;
              return (
                <div key={q.id} className="rounded-2xl bg-subtle border border-line p-3.5 space-y-2">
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
                          className={`px-2.5 py-2 rounded-xl text-xs border text-left transition-colors ${cls}`}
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
              {Object.keys(diagAnswers).length}/{DIAGNOSTIC_QUESTIONS.length}
            </span>
            {!diagSubmitted ? (
              <button
                type="button"
                onClick={handleSubmitDiagnostic}
                className="btn-primary text-xs"
                disabled={Object.keys(diagAnswers).length < DIAGNOSTIC_QUESTIONS.length}
              >
                {t('Chấm điểm & đánh dấu Unit yếu', 'Grade & flag weak units')}
              </button>
            ) : (
              <button type="button" onClick={() => setDiagOpen(false)} className="btn-primary text-xs">
                {t('Đóng lại', 'Close')}
              </button>
            )}
          </div>
        </section>
      )}

      {/* Priority Groups Picker */}
      <section className="space-y-3">
        {groupedUnits.map(([groupName, groupUnits]) => (
          <div key={groupName} className="space-y-1.5">
            <h2 className="text-xs font-display font-bold text-muted px-0.5">{groupName}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {groupUnits.map((unit) => {
                const selected = activeUnit?.id === unit.id;
                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => selectUnit(unit.id)}
                    className={`text-left rounded-2xl p-3.5 border transition-colors ${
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
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-coral-soft text-coral border border-coral-border">
                            <AlertTriangle className="w-3 h-3" />
                            {t('Ưu tiên', 'Priority')}
                          </span>
                        )}
                        {unit.mastered && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-sage-soft text-sage">
                            <CheckCircle2 className="w-3 h-3" />
                            Mastered
                          </span>
                        )}
                        {unit.bestScore !== undefined && !unit.mastered && (
                          <span className="text-[11px] font-mono text-muted">{unit.bestScore}%</span>
                        )}
                      </div>
                    </div>
                    <div className="text-sm font-bold mt-1 truncate">{unit.title}</div>
                    <div className="text-xs text-muted truncate">{unit.titleVi}</div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      {/* Active Unit Studio — Dot-Grid Notebook Sheet */}
      {activeUnit && (
        <section className="card paper-dot-sheet p-5 space-y-5">
          <FourStepCycleBar
            stepDo={hasAnsweredAny || checked}
            stepReview={checked && (redrillIds.length === 0 || redrillPassed)}
            stepLearn={learnedThisUnit}
            stepRepeat={learnedThisUnit}
            onConfirmNoNewErrors={
              canConfirmFinish
                ? () => {
                    finalizeGrammarCycle(activeUnit, true);
                    showToast(t('Đã hoàn thành Unit & vòng Re-drill!', 'Unit & Re-drill completed!'), 'sage');
                  }
                : undefined
            }
            onOpenWarmup={() => setWarmupOpen(true)}
            learnHint={
              !canConfirmFinish
                ? t('Hoàn tất 100% vòng Re-drill lỗi sai trước khi chốt Unit nhé!', 'Clear Error Re-drill at 100% first.')
                : t('Viết đoạn ngắn 50–80 chữ bên dưới hoặc bấm xác nhận không có lỗi mới để chốt Unit.', 'Write your 50–80w paragraph below or confirm completion.')
            }
          />

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs px-3 py-1 rounded-full bg-sage-soft text-sage border border-sage-border font-semibold">
                {activeUnit.unitRange}
              </span>
              <button
                type="button"
                onClick={() => setShowViExplain((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-subtle border border-line text-xs font-medium text-muted hover:text-ink"
              >
                {showViExplain ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {t(`Giải thích tiếng Việt: ${showViExplain ? 'Bật' : 'Tắt'}`, `Vietnamese notes: ${showViExplain ? 'On' : 'Off'}`)}
              </button>
            </div>

            <h2 className="text-lg sm:text-xl font-extrabold text-ink">{activeUnit.title}</h2>
            {showViExplain && <p className="text-sm text-muted leading-relaxed">{activeUnit.summaryVi}</p>}

            <div className="sticky-note p-3.5 space-y-1.5">
              <div className="text-[10px] font-display font-extrabold uppercase tracking-wider text-butter-deep dark:text-butter">
                {t('Ghi chú công thức · Sticky Note', 'Formula Sticky Note')}
              </div>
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
                <div className="rounded-2xl bg-coral-soft border border-coral-border border-l-4 border-l-coral px-3.5 py-2.5 text-xs text-coral">
                  <strong>{t('Lỗi hay gặp:', 'Common mistake:')}</strong> {activeUnit.commonMistakeVi}
                </div>
              </div>
            )}
          </div>

          {/* 100% Exercises (default) */}
          <div className="space-y-3 pt-4 border-t border-line">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-ink">
                {t(`Bài tập thực hành (${displayedExercises.length} câu)`, `Exercises (${displayedExercises.length} Qs)`)}
              </h3>
              <div className="inline-flex rounded-full bg-subtle p-1 border border-line">
                <button
                  type="button"
                  onClick={() => {
                    setPracticeMode('full100');
                    setChecked(false);
                    setRedrillIds([]);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-display font-bold ${
                    practiceMode === 'full100' ? 'bg-sage text-white' : 'text-muted'
                  }`}
                >
                  100% ({activeUnit.exercises.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPracticeMode('odd50');
                    setChecked(false);
                    setRedrillIds([]);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-display font-bold ${
                    practiceMode === 'odd50' ? 'bg-sage text-white' : 'text-muted'
                  }`}
                >
                  {t('Nhanh 50%', 'Quick 50%')}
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
                    className={`rounded-2xl border p-3.5 space-y-2.5 ${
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
                              className={`px-3 py-1.5 rounded-xl text-xs border transition-colors ${cls}`}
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
                        placeholder={t('Gõ đáp án...', 'Type answer...')}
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
                            {right ? t('Chính xác!', 'Correct!') : `${t('Đáp án đúng:', 'Correct answer:')} ${ex.answer}`}
                          </p>
                          {showViExplain && <p className="text-ink/80">{ex.explanationVi}</p>}
                        </div>
                        {!right && (
                          <button
                            type="button"
                            onClick={() => handleSaveExerciseToErrorLog(ex)}
                            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface border border-coral-border text-coral font-bold"
                          >
                            <BookmarkPlus className="w-3.5 h-3.5" />
                            {t('Lưu lỗi', 'Save')}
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
                    setRedrillIds([]);
                    setRedrillPassed(false);
                  }}
                  className="btn-secondary text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {t('Làm lại', 'Retry')}
                </button>
              )}
              <button type="button" onClick={handleCheckExercises} className="btn-primary text-xs">
                {t('Chấm điểm ngay', 'Check answers')}
              </button>
            </div>
          </div>

          {/* MANDATORY ERROR RE-DRILL LOOP */}
          {redrillExercises.length > 0 && !redrillPassed && (
            <div className="rounded-3xl bg-coral-soft/65 border-2 border-coral-border p-4 sm:p-5 space-y-3.5">
              <div>
                <span className="inline-block text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full bg-coral text-white mb-1">
                  {t('Error Re-drill · Bắt buộc đúng 100%', 'Error Re-drill · 100% accuracy required')}
                </span>
                <h3 className="text-sm font-extrabold text-ink">
                  {t(
                    `Sửa lại ${redrillExercises.length} câu vừa làm sai để mở khóa hoàn thành Unit`,
                    `Fix all ${redrillExercises.length} missed exercises (100% required to master unit)`
                  )}
                </h3>
              </div>

              <div className="space-y-2.5">
                {redrillExercises.map((ex, i) => (
                  <div key={ex.id} className="rounded-2xl bg-surface border border-coral-border p-3.5 space-y-2">
                    <p className="text-sm font-medium text-ink">
                      {i + 1}. {ex.prompt}
                    </p>
                    {ex.type === 'choice' && ex.options ? (
                      <div className="flex flex-wrap gap-1.5">
                        {ex.options.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setRedrillAnswers((prev) => ({ ...prev, [ex.id]: opt }))}
                            className={`px-3 py-1.5 rounded-xl text-xs border ${
                              redrillAnswers[ex.id] === opt
                                ? 'bg-coral text-white border-coral font-bold'
                                : 'bg-subtle border-line text-ink'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <input
                        type="text"
                        className="input-field max-w-sm py-2 text-sm"
                        placeholder={t('Gõ lại đáp án đúng...', 'Retype the exact answer...')}
                        value={redrillAnswers[ex.id] ?? ''}
                        onChange={(e) => setRedrillAnswers((prev) => ({ ...prev, [ex.id]: e.target.value }))}
                      />
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <button type="button" onClick={handleCheckRedrill} className="btn-primary bg-coral border-coral-deep text-xs">
                  {t('Kiểm tra vòng Re-drill (100%)', 'Verify Re-drill (100%)')}
                </button>
              </div>
            </div>
          )}

          {/* MANDATORY 50–80 WORD PARAGRAPH OUTPUT WITH STRUCTURE HIGHLIGHTING */}
          <form onSubmit={handleSaveParagraphOutput} className="space-y-3 pt-4 border-t border-line">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-ink flex items-center gap-1.5">
                  <PenLine className="w-4 h-4 text-blush" />
                  {t(
                    `Output bắt buộc: Viết đoạn 50–80 chữ dùng ≥3 cấu trúc của ${activeUnit.unitRange}`,
                    `Mandatory Output: Write a 50–80w paragraph using ≥3 patterns from ${activeUnit.unitRange}`
                  )}
                </h3>
              </div>
              <div className="flex items-center gap-2 text-xs font-display font-bold">
                <span
                  className={`px-2.5 py-0.5 rounded-full border ${
                    paragraphStats.wordCount >= 50 && paragraphStats.wordCount <= 90
                      ? 'bg-sage-soft border-sage-border text-sage'
                      : 'bg-butter-soft border-butter-border text-butter-deep dark:text-butter'
                  }`}
                >
                  {paragraphStats.wordCount}/50–80 {t('từ', 'words')}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full border ${
                    paragraphStats.matchedPatterns.length >= 3
                      ? 'bg-sage-soft border-sage-border text-sage'
                      : 'bg-blush-soft border-blush-border text-blush'
                  }`}
                >
                  {paragraphStats.matchedPatterns.length}/3 {t('cấu trúc', 'patterns')}
                </span>
              </div>
            </div>

            {/* Target structure chips (auto-lit in sage when detected in user's paragraph!) */}
            <div className="flex flex-wrap gap-1.5">
              {targetKeywords.slice(0, 8).map((kw) => {
                const cleanKw = kw.trim();
                const hit = paragraphStats.matchedPatterns.includes(cleanKw);
                return (
                  <span
                    key={cleanKw}
                    className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full border transition-colors ${
                      hit
                        ? 'bg-sage text-white border-sage font-semibold'
                        : 'bg-subtle text-muted border-line'
                    }`}
                  >
                    {cleanKw}
                  </span>
                );
              })}
            </div>

            <textarea
              rows={4}
              className="input-field leading-relaxed"
              placeholder={t(
                'Viết 1 đoạn ngắn 50–80 chữ về ca làm việc, thói quen hoặc mục tiêu của bạn áp dụng các cấu trúc trên...',
                'Write a 50–80 word paragraph about your shift, habits, or goals applying at least 3 highlighted structures...'
              )}
              value={paragraphText}
              onChange={(e) => setParagraphText(e.target.value)}
            />

            <div className="flex flex-wrap items-center justify-end gap-2">
              {(!isOnline() || !hasGeminiKey(settings.geminiApiKey)) && (
                <button
                  type="button"
                  disabled={!paragraphText.trim()}
                  onClick={() => handleCopyGrammarFallbackPrompt(paragraphText)}
                  className="btn-secondary text-xs min-h-[44px]"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {t('Copy Prompt chấm AI', 'Copy AI Prompt')}
                </button>
              )}
              <button
                type="button"
                disabled={!paragraphText.trim() || aiBusyKey !== null}
                onClick={() => handleGradeGrammarOutput(paragraphText, 'draft')}
                className="btn-primary text-xs min-h-[44px]"
              >
                {aiBusyKey === 'draft' ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                {aiBusyKey === 'draft'
                  ? t('Đang chấm AI...', 'Grading...')
                  : t('✨ Chấm / Sửa bằng AI', '✨ Grade with AI')}
              </button>
              <button
                type="submit"
                className="btn-blush text-xs min-h-[44px]"
                disabled={paragraphStats.wordCount < 20}
              >
                <Send className="w-3.5 h-3.5" />
                {t('Lưu đoạn Output & chốt Unit', 'Save Output Paragraph')}
              </button>
            </div>

            {(aiError || aiNoticeKey === 'draft') && (
              <AiStatusBanner
                error={aiError}
                noKeyOrOffline={aiNoticeKey === 'draft'}
                isOffline={!isOnline()}
              />
            )}

            {aiResult?.key === 'draft' && (
              <AiGradeResultCard
                result={aiResult.data}
                defaultErrorTab="mistake"
                onClose={() => setAiResult(null)}
              />
            )}

            {(activeUnit.paragraphOutputs?.length ?? 0) > 0 && (
              <div className="rounded-2xl bg-blush-soft/55 border border-blush-border p-3.5 space-y-2.5">
                <div className="text-xs font-display font-bold text-blush">
                  {t(`Đoạn Output đã lưu (${activeUnit.paragraphOutputs?.length})`, `Saved Output Paragraphs (${activeUnit.paragraphOutputs?.length})`)}
                </div>
                {activeUnit.paragraphOutputs!.slice(0, 3).map((p, idx) => {
                  const savedKey = `saved-${idx}`;
                  return (
                    <div key={idx} className="text-xs sm:text-sm text-ink bg-surface/80 rounded-xl p-3 border border-blush-border/60 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[11px] text-muted">
                          {p.createdAt.slice(0, 10)} · {p.wordCount} {t('từ', 'words')} · {p.matchedCount} {t('cấu trúc', 'patterns')}
                        </div>
                        <button
                          type="button"
                          disabled={aiBusyKey !== null}
                          onClick={() => handleGradeGrammarOutput(p.text, savedKey)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-xl bg-sage-soft border border-sage-border text-sage text-xs font-display font-bold hover:opacity-90"
                        >
                          {aiBusyKey === savedKey ? (
                            <RefreshCw className="w-3 h-3 animate-spin" />
                          ) : (
                            <Sparkles className="w-3 h-3" />
                          )}
                          {aiBusyKey === savedKey ? t('Đang chấm...', 'Grading...') : t('✨ Chấm AI', '✨ AI Grade')}
                        </button>
                      </div>
                      <p className="leading-relaxed whitespace-pre-wrap">{p.text}</p>
                      {aiNoticeKey === savedKey && (
                        <AiStatusBanner noKeyOrOffline isOffline={!isOnline()} />
                      )}
                      {aiResult?.key === savedKey && (
                        <AiGradeResultCard
                          result={aiResult.data}
                          defaultErrorTab="mistake"
                          onClose={() => setAiResult(null)}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </form>
        </section>
      )}

      <QuickLinksStrip context="grammar" title={t('Tài liệu PDF & NotebookLM Ngữ pháp', 'Grammar PDFs & NotebookLM')} />
    </div>
  );
};
