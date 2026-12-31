import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  BarChart3,
  BookMarked,
  Clock,
  EyeOff,
  Flame,
  Keyboard,
  Lock,
  MoonStar,
  Paperclip,
  RotateCw,
  Undo2,
  Unlock,
  Upload,
  Volume2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { db } from '../db/database';
import { useApp } from '../context/AppContext';
import { QuickLinksStrip } from '../components/QuickLinksStrip';
import { CozyDoneSticker, RibbonLockSticker } from '../components/CozyArt';
import type { ReviewHistoryDay, VocabCard } from '../types/models';
import {
  compute7DayForecast,
  computeDeckMaturity,
  previewFsrsLabel,
  scheduleFsrsReview,
  type FsrsRatingKey
} from '../utils/fsrsEngine';
import { addDays } from '../utils/shiftEngine';
import { speakText } from '../utils/tts';

interface UndoSnapshot {
  card: VocabCard;
}

export const VocabPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    settings,
    uiLang,
    t,
    todayStr,
    todayRecord,
    shiftContext,
    levelGate,
    recordVocabActivity,
    markStepCompleted,
    adjustActiveLevel,
    completeQuestNode,
    updateSettings,
    showToast
  } = useApp();

  const allCards = useLiveQuery(
    () => db.vocabCards.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as VocabCard[]
  );
  const reviewHistory = useLiveQuery(() => db.reviewHistory.toArray(), [], [] as ReviewHistoryDay[]);

  const [selectedBook, setSelectedBook] = useState<number>(1);
  const [selectedUnit, setSelectedUnit] = useState<number | 'all'>('all');
  const [viewMode, setViewMode] = useState<'study' | 'list' | 'stats'>('study');
  const [hardcoreMode, setHardcoreMode] = useState<boolean>(settings.hardcoreRecall ?? true);
  const [revealed, setRevealed] = useState(false);
  const [typedInput, setTypedInput] = useState('');
  const [typeFeedback, setTypeFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [undoStack, setUndoStack] = useState<UndoSnapshot[]>([]);

  const isK3 = shiftContext.effectiveShift === 'K3';
  const k3BonusNew = isK3 && shiftContext.intensityMode === 'fast-track' && todayRecord?.k3FeelingGood ? 5 : 0;
  const effectiveDailyNewLimit = isK3 ? k3BonusNew : settings.dailyNewLimit;
  const newUsedToday = todayRecord?.newVocabToday ?? 0;
  const remainingNewQuota = Math.max(0, effectiveDailyNewLimit - newUsedToday);

  const book1Cards = useMemo(() => allCards.filter((c) => c.book === 1), [allCards]);
  const book1Completed = useMemo(() => {
    const activeB1 = book1Cards.filter((c) => !c.suspended);
    if (activeB1.length === 0) return false;
    return activeB1.every((c) => !c.isNew);
  }, [book1Cards]);

  const book2Locked = !book1Completed && !settings.book2UnlockedManually;

  const queue = useMemo(() => {
    const nowIso = new Date().toISOString();
    const filtered = allCards.filter((c) => {
      if (c.suspended) return false;
      if (c.buriedUntil && c.buriedUntil > todayStr) return false;
      if (c.requiredStage && c.requiredStage > levelGate.highestUnlockedStage) return false;
      if (c.book !== selectedBook) return false;
      if (selectedUnit !== 'all' && c.unit !== selectedUnit) return false;
      return true;
    });

    // Intraday FSRS learning cards (1m / 10m steps) come first
    const intradayLearning = filtered
      .filter((c) => !c.isNew && c.fsrs && (c.fsrs.state === 1 || c.fsrs.state === 3))
      .sort((a, b) => (a.fsrs?.due ?? nowIso).localeCompare(b.fsrs?.due ?? nowIso));

    const dueReviews = filtered
      .filter((c) => !c.isNew && !(c.fsrs && (c.fsrs.state === 1 || c.fsrs.state === 3)) && c.dueDate <= todayStr)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

    const newCards =
      selectedBook === 2 && book2Locked
        ? []
        : filtered
            .filter((c) => c.isNew)
            .sort((a, b) => a.unit - b.unit || a.createdAt.localeCompare(b.createdAt))
            .slice(0, remainingNewQuota);

    return [...intradayLearning, ...dueReviews, ...newCards];
  }, [allCards, selectedBook, selectedUnit, todayStr, book2Locked, remainingNewQuota, levelGate.highestUnlockedStage]);

  const currentCard = queue[0];

  const stats = useMemo(() => {
    const bookCards = allCards.filter((c) => c.book === selectedBook);
    const due = bookCards.filter((c) => !c.suspended && !c.isNew && c.dueDate <= todayStr).length;
    const learned = bookCards.filter((c) => !c.suspended && !c.isNew).length;
    const fresh = bookCards.filter((c) => !c.suspended && c.isNew).length;
    const suspended = bookCards.filter((c) => c.suspended).length;
    return { total: bookCards.length, due, learned, fresh, suspended };
  }, [allCards, selectedBook, todayStr]);

  const maturity = useMemo(() => computeDeckMaturity(allCards), [allCards]);
  const forecast7d = useMemo(() => compute7DayForecast(allCards, todayStr), [allCards, todayStr]);

  // 16-week (112-day) pastel review heatmap
  const heatmapDays = useMemo(() => {
    const map = new Map(reviewHistory.map((h) => [h.date, h.count]));
    return Array.from({ length: 112 }, (_, idx) => {
      const dateStr = addDays(todayStr, -(111 - idx));
      return { dateStr, count: map.get(dateStr) ?? 0 };
    });
  }, [reviewHistory, todayStr]);

  const availableUnits = useMemo(() => {
    const set = new Set(allCards.filter((c) => c.book === selectedBook).map((c) => c.unit));
    return Array.from(set).sort((a, b) => a - b);
  }, [allCards, selectedBook]);

  const resetCardUI = useCallback(() => {
    setRevealed(false);
    setTypedInput('');
    setTypeFeedback('idle');
  }, []);

  const handleRate = useCallback(
    async (rating: FsrsRatingKey) => {
      if (!currentCard) return;
      const snapshot: VocabCard = structuredClone(currentCard);
      setUndoStack((prev) => [...prev.slice(-14), { card: snapshot }]);

      const wasNew = currentCard.isNew;
      const outcome = scheduleFsrsReview(currentCard, rating, settings.desiredRetention ?? 0.92);

      await db.vocabCards.update(currentCard.id, {
        fsrs: outcome.fsrs,
        dueDate: outcome.dueDate,
        interval: outcome.interval,
        repetitions: outcome.repetitions,
        lapses: outcome.lapses,
        isNew: false,
        leech: outcome.leech,
        lastReviewedAt: outcome.lastReviewedAt,
        tags: outcome.leech && !currentCard.tags.includes('Leech')
          ? [...currentCard.tags, 'Leech']
          : currentCard.tags
      });

      await recordVocabActivity(wasNew, rating === 'again');

      // Auto-push Leech (lapses > 6) to Active Error Log + Dynamic Level decay (-0.2 Lv)
      if (outcome.becameLeechNow) {
        await db.errorLogs.put({
          id: `leech-${currentCard.id}-${Date.now()}`,
          trackId: settings.activeTrack,
          tab: 'mistake',
          wrongText: `[Leech >6 lần quên] ${currentCard.word} (${currentCard.pronunciation})`,
          rightText: `${currentCard.word} — ${currentCard.meaningVi}`,
          tag: 'Word Choice',
          noteVi: currentCard.contextSentence || currentCard.example,
          createdAt: new Date().toISOString(),
          reviewCount: 0
        });
        await adjustActiveLevel(-0.2, `Thẻ Leech "${currentCard.word}"`, { allowRecoveryBoost: false });
        showToast(
          t(
            `Thẻ "${currentCard.word}" quên >6 lần → gắn nhãn Leech, đẩy sang Sổ lỗi & -0.2 Lv!`,
            `"${currentCard.word}" lapsed >6× → Leech pushed to Error Log & -0.2 Lv!`
          ),
          'coral'
        );
      } else if ((currentCard.interval || 0) < 21 && outcome.interval >= 21) {
        // Card graduated to Mature (≥21d interval) -> stability reward!
        await adjustActiveLevel(0.3, `Thẻ "${currentCard.word}" lên Mature`);
      }

      if (queue.length <= 1 || (todayRecord?.reviewedVocabToday ?? 0) + 1 >= 10) {
        const srsStep = shiftContext.steps.find((s) => s.id.includes('srs'));
        if (srsStep) await markStepCompleted(srsStep.id, srsStep.minutes);
        if (queue.length <= 1 && rating !== 'again') {
          await completeQuestNode('q-ch1-01', 90, false);
        }
      }

      resetCardUI();
    },
    [
      currentCard,
      settings.desiredRetention,
      settings.activeTrack,
      recordVocabActivity,
      queue.length,
      todayRecord?.reviewedVocabToday,
      shiftContext.steps,
      markStepCompleted,
      adjustActiveLevel,
      completeQuestNode,
      resetCardUI,
      showToast,
      t
    ]
  );

  const handleUndo = useCallback(async () => {
    const last = undoStack[undoStack.length - 1];
    if (!last) return;
    await db.vocabCards.put(last.card);
    setUndoStack((prev) => prev.slice(0, -1));
    resetCardUI();
    showToast(t(`Đã hoàn tác thẻ "${last.card.word}" (Ctrl+Z)`, `Undid "${last.card.word}" (Ctrl+Z)`), 'blush');
  }, [undoStack, resetCardUI, showToast, t]);

  const handleBury = useCallback(async () => {
    if (!currentCard) return;
    setUndoStack((prev) => [...prev.slice(-14), { card: structuredClone(currentCard) }]);
    const tomorrow = addDays(todayStr, 1);
    await db.vocabCards.update(currentCard.id, { buriedUntil: tomorrow });
    showToast(t(`Đã tạm hoãn (Bury) "${currentCard.word}" sang ngày mai`, `Buried "${currentCard.word}" until tomorrow`), 'blush');
    resetCardUI();
  }, [currentCard, todayStr, showToast, resetCardUI, t]);

  const handleSuspend = useCallback(async () => {
    if (!currentCard) return;
    setUndoStack((prev) => [...prev.slice(-14), { card: structuredClone(currentCard) }]);
    await db.vocabCards.update(currentCard.id, { suspended: true });
    showToast(t(`Đã ẩn (Suspend) từ "${currentCard.word}"`, `Suspended "${currentCard.word}"`), 'blush');
    resetCardUI();
  }, [currentCard, showToast, resetCardUI, t]);

  const handleUnsuspend = async (card: VocabCard) => {
    await db.vocabCards.update(card.id, { suspended: false });
    showToast(t(`Đã khôi phục từ "${card.word}"`, `Restored "${card.word}"`), 'sage');
  };

  // Keyboard shortcuts: Ctrl+Z Undo, @ Suspend, Space flip (when not hardcore), 1-4 rate
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (undoStack.length > 0) {
          e.preventDefault();
          handleUndo();
        }
        return;
      }

      const target = e.target as HTMLElement | null;
      const isInput = target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);

      if (e.key === '@' && !isInput && currentCard) {
        e.preventDefault();
        handleSuspend();
        return;
      }

      if (isInput || !currentCard) return;

      if (e.code === 'Space' && !revealed && !hardcoreMode) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed) {
        if (e.key === '1') handleRate('again');
        if (e.key === '2') handleRate('hard');
        if (e.key === '3') handleRate('good');
        if (e.key === '4') handleRate('easy');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentCard, revealed, hardcoreMode, undoStack.length, handleUndo, handleSuspend, handleRate]);

  const checkTypedAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCard || !typedInput.trim()) return;
    const expected = (currentCard.clozeAnswer || currentCard.word).trim().toLowerCase();
    const actual = typedInput.trim().toLowerCase();
    setTypeFeedback(actual === expected ? 'correct' : 'wrong');
    setRevealed(true);
    speakText(currentCard.word, { lang: settings.activeTrack === 'zh-hsk' ? 'zh-CN' : 'en-US' });
  };

  const ttsLang = settings.activeTrack === 'zh-hsk' ? 'zh-CN' : 'en-US';
  const retentionPct = Math.round((settings.desiredRetention ?? 0.92) * 100);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted">
            ts-fsrs ({t(`Mục tiêu nhớ ${retentionPct}%`, `Retention ${retentionPct}%`)} · 1m/10m Steps)
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink mt-0.5">{t('Từ vựng FSRS', 'FSRS Vocabulary')}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {undoStack.length > 0 && (
            <button type="button" onClick={handleUndo} className="btn-secondary text-xs py-2" title={t('Hoàn tác (Ctrl+Z)', 'Undo (Ctrl+Z)')}>
              <Undo2 className="w-3.5 h-3.5" />
              {t('Hoàn tác', 'Undo')}
            </button>
          )}
          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'stats' ? 'study' : 'stats')}
            className={`btn-secondary text-xs py-2 ${viewMode === 'stats' ? 'bg-butter-soft border-butter-border text-butter-deep dark:text-butter' : ''}`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            {t('Thống kê Anki', 'Anki Stats')}
          </button>
          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'list' ? 'study' : 'list')}
            className="btn-secondary text-xs py-2"
          >
            <BookMarked className="w-3.5 h-3.5" />
            {viewMode === 'list' ? t('Học thẻ', 'Study') : `${stats.total}`}
          </button>
          <button type="button" onClick={() => navigate('/library')} className="btn-secondary text-xs py-2">
            <Upload className="w-3.5 h-3.5" />
            CSV
          </button>
        </div>
      </div>

      {/* K3 Night Shift Guard */}
      {isK3 && (
        <div className="rounded-3xl bg-coral-soft border border-coral-border px-4 py-3 text-xs sm:text-sm text-coral flex items-start gap-2.5 shadow-cozy">
          <MoonStar className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />
          <span>
            {k3BonusNew > 0
              ? t(
                  'Ca đêm K3 (Hôm nay khỏe): cho phép tối đa 5 từ mới, vẫn ưu tiên dọn sạch thẻ review FSRS trước nhé.',
                  'Night K3 (Feeling good): up to 5 new words enabled; clear due FSRS reviews first.'
                )
              : t(
                  'Ca đêm nhẹ nhàng thôi — từ mới hôm nay khóa về 0. Dọn sạch review FSRS rồi nghỉ nhé.',
                  'Night Shift K3 — new words locked to 0. Clear due FSRS reviews, then rest.'
                )}
          </span>
        </div>
      )}

      {/* Book, Hardcore Recall & Unit Controls */}
      <section className="card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-full bg-subtle p-1 border border-line">
            {[1, 2].map((b) => {
              const active = selectedBook === b;
              const locked = b === 2 && book2Locked;
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => {
                    setSelectedBook(b);
                    setSelectedUnit('all');
                    resetCardUI();
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-display font-bold transition-colors ${
                    active ? 'bg-sage text-white' : 'text-muted hover:text-ink'
                  }`}
                >
                  {locked && <Lock className="w-3 h-3" />}
                  Book {b}
                </button>
              );
            })}
          </div>

          <div className="inline-flex rounded-full bg-subtle p-1 border border-line">
            <button
              type="button"
              onClick={() => {
                setHardcoreMode(true);
                updateSettings({ hardcoreRecall: true });
                resetCardUI();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-display font-bold ${
                hardcoreMode ? 'bg-coral-soft text-coral border border-coral-border' : 'text-muted'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              Hardcore Recall
            </button>
            <button
              type="button"
              onClick={() => {
                setHardcoreMode(false);
                updateSettings({ hardcoreRecall: false });
                resetCardUI();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-display font-bold ${
                !hardcoreMode ? 'bg-surface text-sage border border-sage-border' : 'text-muted'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              {t('Lật thẻ 3D', '3D Flip')}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedUnit('all');
                resetCardUI();
              }}
              className={`px-3 py-1 rounded-full text-xs font-display font-bold border ${
                selectedUnit === 'all' ? 'bg-sage-soft border-sage-border text-sage' : 'bg-subtle border-line text-muted'
              }`}
            >
              {t('Tất cả', 'All')} ({stats.total})
            </button>
            {availableUnits.map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => {
                  setSelectedUnit(u);
                  resetCardUI();
                }}
                className={`px-3 py-1 rounded-full text-xs font-display font-bold border ${
                  selectedUnit === u ? 'bg-sage-soft border-sage-border text-sage' : 'bg-subtle border-line text-muted'
                }`}
              >
                Unit {u}
              </button>
            ))}
          </div>

          <div className="text-xs text-muted">
            {t('Đến hạn', 'Due')}: <strong className="text-coral">{stats.due}</strong> · {t('Mới', 'New')}:{' '}
            <strong className="text-sage">
              {newUsedToday}/{effectiveDailyNewLimit}
            </strong>{' '}
            · {t('Mature', 'Mature')}: <strong className="text-ink">{maturity.matureCount}</strong>
          </div>
        </div>
      </section>

      {/* ANKI-STYLE STATS PANEL (New/Learning/Young/Mature + Pastel Heatmap + 7-Day Forecast) */}
      {viewMode === 'stats' && (
        <section className="card p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-ink">{t('Thống kê FSRS kiểu Anki', 'Anki-Style FSRS Analytics')}</h2>
            <span className="text-xs font-mono text-sage">desiredRetention = {(settings.desiredRetention ?? 0.92).toFixed(2)}</span>
          </div>

          {/* Card Maturity Breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {[
              { label: 'New', val: maturity.newCount, cls: 'bg-subtle text-ink border-line' },
              { label: 'Learning', val: maturity.learningCount, cls: 'bg-butter-soft text-butter-deep dark:text-butter border-butter-border' },
              { label: 'Young (<21d)', val: maturity.youngCount, cls: 'bg-blush-soft text-blush border-blush-border' },
              { label: 'Mature (≥21d)', val: maturity.matureCount, cls: 'bg-sage-soft text-sage border-sage-border' },
              { label: 'Leech (>6)', val: maturity.leechCount, cls: 'bg-coral-soft text-coral border-coral-border' }
            ].map((item) => (
              <div key={item.label} className={`rounded-2xl border p-3 text-center ${item.cls}`}>
                <div className="text-[11px] font-medium opacity-85">{item.label}</div>
                <div className="text-xl font-display font-extrabold mt-0.5">{item.val}</div>
              </div>
            ))}
          </div>

          {/* Pastel Review Heatmap (16 weeks) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-display font-bold text-ink flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-butter" />
                {t('Review Heatmap (16 tuần gần nhất)', 'Review Heatmap (Last 16 weeks)')}
              </span>
              <span className="text-muted">
                {reviewHistory.reduce((s, d) => s + d.count, 0)} {t('lượt ôn', 'reviews')}
              </span>
            </div>
            <div className="overflow-x-auto pb-1">
              <div className="grid grid-rows-7 grid-flow-col gap-1 w-max">
                {heatmapDays.map((d) => {
                  const bg =
                    d.count === 0
                      ? 'bg-subtle border-line'
                      : d.count < 10
                        ? 'bg-sage-soft border-sage-border'
                        : d.count < 25
                          ? 'bg-sage/60 border-sage/70'
                          : 'bg-sage border-sage-deep';
                  return (
                    <div
                      key={d.dateStr}
                      className={`w-3.5 h-3.5 rounded-[4px] border ${bg}`}
                      title={t(`${d.dateStr}: ${d.count} lượt ôn`, `${d.dateStr}: ${d.count} reviews`)}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* 7-Day Review Forecast */}
          <div className="space-y-2">
            <div className="text-xs font-display font-bold text-ink">
              {t('Dự báo tải ôn 7 ngày tới', '7-Day Upcoming Review Load')}
            </div>
            <div className="grid grid-cols-7 gap-2 items-end h-28 pt-3">
              {forecast7d.map((day) => {
                const maxVal = Math.max(5, ...forecast7d.map((f) => f.count));
                const heightPct = day.count > 0 ? Math.max(14, Math.round((day.count / maxVal) * 100)) : 6;
                return (
                  <div key={day.dateStr} className="flex flex-col items-center gap-1 h-full justify-end">
                    <span className="text-[10px] font-mono text-muted">{day.count}</span>
                    <div className="w-full max-w-[34px] flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t-xl transition-all ${day.count > 0 ? 'bg-sage/85' : 'bg-subtle'}`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-muted truncate">{day.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Book 2 Locked State */}
      {viewMode === 'study' && selectedBook === 2 && book2Locked && (
        <section className="card p-6 text-center space-y-3 border-blush-border bg-blush-soft/35">
          <RibbonLockSticker className="w-16 h-16 mx-auto" />
          <h2 className="text-base font-extrabold text-ink">
            {t('Book 2 đang buộc nơ chờ bạn xong Book 1', 'Book 2 is locked until Book 1 finishes')}
          </h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            {t(
              `Đã học ${book1Cards.filter((c) => !c.isNew && !c.suspended).length}/${book1Cards.filter((c) => !c.suspended).length} từ Book 1.`,
              `Learned ${book1Cards.filter((c) => !c.isNew && !c.suspended).length}/${book1Cards.filter((c) => !c.suspended).length} Book 1 cards.`
            )}
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <button type="button" onClick={() => setSelectedBook(1)} className="btn-primary text-xs">
              {t('Quay lại Book 1', 'Back to Book 1')}
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ book2UnlockedManually: true })}
              className="btn-secondary text-xs"
            >
              <Unlock className="w-3.5 h-3.5" />
              {t('Mở khóa Book 2 thủ công', 'Unlock Book 2 manually')}
            </button>
          </div>
        </section>
      )}

      {/* Word List */}
      {viewMode === 'list' && (
        <section className="card overflow-hidden">
          <div className="px-4 py-3 border-b border-line flex items-center justify-between bg-subtle/60">
            <span className="text-xs font-display font-bold text-ink">
              Book {selectedBook} ({allCards.filter((c) => c.book === selectedBook).length} {t('từ', 'words')})
            </span>
            <span className="text-xs text-muted">
              Suspended: {stats.suspended} · Leech: {maturity.leechCount}
            </span>
          </div>
          <div className="divide-y divide-line max-h-[520px] overflow-y-auto">
            {allCards
              .filter((c) => c.book === selectedBook && (selectedUnit === 'all' || c.unit === selectedUnit))
              .sort((a, b) => a.unit - b.unit || a.word.localeCompare(b.word))
              .map((card) => (
                <div key={card.id} className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`font-semibold text-sm ${card.suspended ? 'line-through text-muted' : 'text-ink'}`}>
                        {card.word}
                      </span>
                      <span className="font-mono text-xs text-muted">{card.pronunciation}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-subtle text-muted">
                        U{card.unit} · {card.pos}
                      </span>
                      {card.leech && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-coral-soft text-coral font-bold">
                          Leech ({card.lapses})
                        </span>
                      )}
                      {!card.isNew && !card.suspended && (
                        <span className="text-[11px] text-sage font-medium">Next: {card.dueDate}</span>
                      )}
                    </div>
                    <p className="text-xs text-muted mt-0.5 truncate">{card.meaningVi}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakText(card.word, { lang: ttsLang })}
                      className="p-2 rounded-full bg-sage-soft text-sage"
                      aria-label={`Listen ${card.word}`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                    {card.suspended ? (
                      <button
                        type="button"
                        onClick={() => handleUnsuspend(card)}
                        className="text-xs px-3 py-1 rounded-full bg-sage-soft text-sage font-display font-bold"
                      >
                        {t('Khôi phục', 'Restore')}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => db.vocabCards.update(card.id, { suspended: true })}
                        className="text-xs px-3 py-1 rounded-full bg-subtle text-muted hover:text-coral font-display font-bold"
                      >
                        {t('Ẩn', 'Suspend')}
                      </button>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Study View: Done or Active Card */}
      {viewMode === 'study' && !(selectedBook === 2 && book2Locked) && !currentCard && (
        <section className="card p-7 text-center space-y-3">
          <CozyDoneSticker className="w-16 h-16 mx-auto" />
          <h2 className="text-lg font-extrabold text-ink">
            {stats.total === 0
              ? t(`Chưa có thẻ trong Book ${selectedBook}`, `No cards in Book ${selectedBook}`)
              : t('Xong hết thẻ FSRS hôm nay rồi!', 'All FSRS cards for today are cleared!')}
          </h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            {t(
              `Bạn đã hoàn thành toàn bộ thẻ đến hạn và hạn mức ${effectiveDailyNewLimit} từ mới hôm nay.`,
              `You cleared all due reviews and your ${effectiveDailyNewLimit}-word daily limit.`
            )}
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {!isK3 && stats.fresh > 0 && remainingNewQuota === 0 && (
              <button
                type="button"
                onClick={() => updateSettings({ dailyNewLimit: settings.dailyNewLimit + 5 })}
                className="btn-secondary text-xs"
              >
                {t('Mở thêm +5 từ mới nhé', 'Add +5 new words')}
              </button>
            )}
            <button type="button" onClick={() => navigate('/library')} className="btn-primary text-xs">
              {t('Nạp thêm Unit từ Anki / CSV', 'Import more units (Anki / CSV)')}
            </button>
          </div>
        </section>
      )}

      {viewMode === 'study' && !(selectedBook === 2 && book2Locked) && currentCard && (() => {
        const cardStage = currentCard.isNew
          ? { label: t('Thẻ Mới', 'New'), borderCls: 'border-blush-border border-t-4 border-t-blush', pillCls: 'bg-blush-soft text-blush border-blush-border' }
          : (currentCard.interval ?? 0) >= 21
            ? { label: t('Thuộc Chắc · Mature', 'Mature'), borderCls: 'border-sage border-t-4 border-t-sage', pillCls: 'bg-sage-soft text-sage border-sage-border' }
            : (currentCard.interval ?? 0) >= 1
              ? { label: t('Đang Nhớ · Young', 'Young'), borderCls: 'border-sage-border border-t-4 border-t-sage', pillCls: 'bg-sage-soft text-sage border-sage-border' }
              : { label: t('Đang Học · Learning', 'Learning'), borderCls: 'border-butter-border border-t-4 border-t-butter', pillCls: 'bg-butter-soft text-butter-deep dark:text-butter border-butter-border' };

        return (
        <div className="space-y-4">
          {hardcoreMode ? (
            /* HARDCORE RECALL MODE — Ruled Index Card with Paperclip & Maturity Ribbon */
            <section className={`card paper-index-card relative p-5 sm:p-6 space-y-5 ${cardStage.borderCls}`}>
              <span
                className="absolute -top-3 right-6 w-7 h-7 rounded-full bg-surface border border-line text-muted flex items-center justify-center shadow-cozy pointer-events-none"
                aria-hidden="true"
              >
                <Paperclip className="w-3.5 h-3.5 -rotate-45" />
              </span>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-0.5 rounded-full font-display font-bold border ${cardStage.pillCls}`}>
                    {cardStage.label}
                  </span>
                  <span className="text-muted">
                    Book {currentCard.book} · Unit {currentCard.unit} · {queue.length} {t('còn', 'left')}
                  </span>
                  {currentCard.leech && (
                    <span className="px-2 py-0.5 rounded-full bg-coral-soft text-coral font-bold">Leech</span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleBury}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-subtle border border-line text-muted hover:text-ink"
                    title={t('Hoãn thẻ sang ngày mai (Bury)', 'Bury card until tomorrow')}
                  >
                    <Clock className="w-3 h-3" />
                    Bury
                  </button>
                  <button
                    type="button"
                    onClick={handleSuspend}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-subtle border border-line text-muted hover:text-coral"
                    title={t('Ẩn từ đã biết (phím @)', 'Suspend known word (shortcut @)')}
                  >
                    <EyeOff className="w-3 h-3" />
                    @
                  </button>
                </div>
              </div>

              <div className="py-2 text-center space-y-3">
                <span className="inline-block text-[11px] font-display font-bold px-3 py-0.5 rounded-full bg-coral-soft text-coral">
                  {t('Hardcore Recall · Gõ đúng từ trước khi chấm điểm', 'Hardcore Recall · Type exact word to unlock rating')}
                </span>
                <p className="text-base sm:text-lg font-medium text-ink leading-relaxed max-w-xl mx-auto">
                  {currentCard.clozeSentence}
                </p>
                <p className="text-sm text-sage font-semibold">
                  {currentCard.meaningVi} ({currentCard.pos})
                </p>
                <button
                  type="button"
                  onClick={() => speakText(currentCard.word, { lang: ttsLang })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sage-soft border border-sage-border text-sage text-xs font-display font-bold"
                >
                  <Volume2 className="w-4 h-4" />
                  {t('Nghe gợi ý âm thanh', 'Play audio hint')}
                </button>
              </div>

              <form onSubmit={checkTypedAnswer} className="flex gap-2 max-w-md mx-auto">
                <input
                  type="text"
                  className="input-field font-mono"
                  placeholder={t('Gõ chính xác từ cần điền...', 'Type exact missing word...')}
                  value={typedInput}
                  onChange={(e) => setTypedInput(e.target.value)}
                  disabled={revealed}
                  autoComplete="off"
                  spellCheck={false}
                />
                {!revealed && (
                  <button type="submit" disabled={!typedInput.trim()} className="btn-primary shrink-0">
                    {t('Kiểm tra', 'Check')}
                  </button>
                )}
              </form>

              {revealed && (
                <div className="space-y-4 pt-3 border-t border-line">
                  <div
                    className={`rounded-2xl px-4 py-2.5 text-xs font-semibold border text-center ${
                      typeFeedback === 'correct'
                        ? 'bg-sage-soft border-sage-border text-sage'
                        : 'bg-coral-soft border-coral-border text-coral'
                    }`}
                  >
                    {typeFeedback === 'correct'
                      ? t(
                          `Chuẩn xác: "${currentCard.word}" (${currentCard.pronunciation})`,
                          `Exact match: "${currentCard.word}" (${currentCard.pronunciation})`
                        )
                      : t(
                          `Bạn gõ "${typedInput}" → Đáp án đúng: "${currentCard.word}" (${currentCard.pronunciation})`,
                          `You typed "${typedInput}" → Correct: "${currentCard.word}" (${currentCard.pronunciation})`
                        )}
                  </div>

                  <div className="rounded-2xl bg-sage-soft/55 border border-sage-border p-4 flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-ink">
                        {currentCard.word} <span className="font-mono font-normal text-muted">{currentCard.pronunciation}</span> — {currentCard.meaningVi}
                      </div>
                      <p className="text-sm text-ink/85 leading-relaxed">
                        {(currentCard.contextSentence || currentCard.example).replace(/\*\*/g, '')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        speakText((currentCard.contextSentence || currentCard.example).replace(/\*\*/g, ''), { lang: ttsLang })
                      }
                      className="p-2 rounded-full bg-surface border border-sage-border text-sage shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <FsrsRatingBar
                    card={currentCard}
                    retention={settings.desiredRetention ?? 0.92}
                    uiLang={uiLang}
                    onRate={handleRate}
                  />
                </div>
              )}
            </section>
          ) : (
            /* INSTANT ZERO-GPU FLIP INDEX CARD MODE */
            <div className="flip-scene">
              <div className={`flip-card-inner ${revealed ? 'is-flipped' : ''}`}>
                <section
                  onClick={() => {
                    if (!revealed) {
                      setRevealed(true);
                      speakText(currentCard.word, { lang: ttsLang });
                    }
                  }}
                  className={`card paper-index-card relative flip-face flip-face-front p-5 sm:p-7 space-y-5 cursor-pointer select-none ${cardStage.borderCls} ${revealed ? 'pointer-events-none' : ''}`}
                >
                  <span
                    className="absolute -top-3 right-6 w-7 h-7 rounded-full bg-surface border border-line text-muted flex items-center justify-center shadow-cozy pointer-events-none"
                    aria-hidden="true"
                  >
                    <Paperclip className="w-3.5 h-3.5 -rotate-45" />
                  </span>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`px-2.5 py-0.5 rounded-full border font-display font-bold ${cardStage.pillCls}`}>
                        {cardStage.label}
                      </span>
                      <span className="text-muted">
                        Book {currentCard.book} · Unit {currentCard.unit} · {queue.length} {t('còn', 'left')}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBury();
                        }}
                        className="px-2.5 py-1 rounded-full bg-subtle border border-line text-muted hover:text-ink"
                      >
                        Bury
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSuspend();
                        }}
                        className="px-2.5 py-1 rounded-full bg-subtle border border-line text-muted hover:text-coral"
                      >
                        Suspend (@)
                      </button>
                    </div>
                  </div>

                  <div className="py-5 text-center space-y-3">
                    <div className="flex items-center justify-center gap-3">
                      <h2 className="text-3xl sm:text-4xl font-extrabold text-ink">{currentCard.word}</h2>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakText(currentCard.word, { lang: ttsLang });
                        }}
                        className="p-2.5 rounded-full bg-sage-soft border border-sage-border text-sage"
                      >
                        <Volume2 className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="text-sm text-muted font-mono">
                      {currentCard.pronunciation} · <span className="italic font-sans">{currentCard.pos}</span>
                    </div>
                    <p className="text-sm text-muted max-w-lg mx-auto bg-subtle rounded-2xl px-4 py-3 border border-line">
                      {currentCard.clozeSentence}
                    </p>
                  </div>

                  <div className="btn-primary w-full py-3.5 text-sm">
                    {t('Chạm lật thẻ xem nghĩa nhé', 'Tap card to flip')}
                  </div>
                </section>

                <section
                  className={`card paper-index-card flip-face flip-face-back absolute inset-0 p-5 sm:p-6 flex flex-col justify-between gap-4 border-sage-border border-t-4 border-t-sage overflow-y-auto ${!revealed ? 'pointer-events-none' : ''}`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-extrabold text-ink">
                        {currentCard.word} <span className="text-xs font-mono font-normal text-muted">{currentCard.pronunciation}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          speakText((currentCard.contextSentence || currentCard.example).replace(/\*\*/g, ''), { lang: ttsLang })
                        }
                        className="p-2 rounded-full bg-sage-soft border border-sage-border text-sage"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="rounded-2xl bg-sage-soft/65 border border-sage-border p-4 space-y-2">
                      <div className="text-base font-bold text-ink">{currentCard.meaningVi}</div>
                      <p className="text-sm text-ink/85 leading-relaxed">
                        {(currentCard.contextSentence || currentCard.example).replace(/\*\*/g, '')}
                      </p>
                    </div>
                  </div>

                  <FsrsRatingBar
                    card={currentCard}
                    retention={settings.desiredRetention ?? 0.92}
                    uiLang={uiLang}
                    onRate={handleRate}
                  />
                </section>
              </div>
            </div>
          )}
        </div>
        );
      })()}

      <QuickLinksStrip
        context="vocab"
        title={t('AnkiWeb, sách 4000 Words & NotebookLM', 'AnkiWeb, 4000 Words PDFs & NotebookLM')}
      />
    </div>
  );
};

const FsrsRatingBar: React.FC<{
  card: VocabCard;
  retention: number;
  uiLang: 'en' | 'vi';
  onRate: (rating: FsrsRatingKey) => void;
}> = ({ card, retention, uiLang, onRate }) => (
  <div className="grid grid-cols-4 gap-2">
    {(
      [
        { key: 'again', label: 'Again', cls: 'bg-coral-soft border-coral-border border-b-coral text-coral', shortcut: '1' },
        { key: 'hard', label: 'Hard', cls: 'bg-butter-soft border-butter-border border-b-butter text-butter-deep dark:text-butter', shortcut: '2' },
        { key: 'good', label: 'Good', cls: 'bg-sage-soft border-sage-border border-b-sage text-sage', shortcut: '3' },
        { key: 'easy', label: 'Easy', cls: 'bg-blush-soft border-blush-border border-b-blush text-blush', shortcut: '4' }
      ] as const
    ).map((btn) => (
      <button
        key={btn.key}
        type="button"
        onClick={() => onRate(btn.key)}
        className={`rounded-2xl border border-b-2 py-2.5 px-1.5 text-center transition-all hover:opacity-95 active:translate-y-[1px] active:scale-[0.97] ${btn.cls}`}
      >
        <div className="text-xs sm:text-sm font-display font-extrabold">
          {btn.label} <span className="hidden sm:inline font-mono text-[10px] opacity-65">({btn.shortcut})</span>
        </div>
        <div className="text-[10px] sm:text-[11px] opacity-90 mt-0.5 truncate">
          {previewFsrsLabel(card, btn.key, retention, uiLang)}
        </div>
      </button>
    ))}
  </div>
);
