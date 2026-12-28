import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  BookMarked,
  Check,
  EyeOff,
  Keyboard,
  Lock,
  MoonStar,
  RotateCw,
  Unlock,
  Upload,
  Volume2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { db } from '../db/database';
import { useApp } from '../context/AppContext';
import { QuickLinksStrip } from '../components/QuickLinksStrip';
import type { VocabCard } from '../types/models';
import { calculateSm2, previewIntervalLabel, type Sm2Rating } from '../utils/sm2';
import { speakText } from '../utils/tts';

type StudyMode = 'flip' | 'type';

export const VocabPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    settings,
    todayStr,
    todayRecord,
    shiftContext,
    levelGate,
    recordVocabActivity,
    markStepCompleted,
    updateSettings,
    showToast
  } = useApp();

  const allCards = useLiveQuery(
    () => db.vocabCards.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as VocabCard[]
  );

  const [selectedBook, setSelectedBook] = useState<number>(1);
  const [selectedUnit, setSelectedUnit] = useState<number | 'all'>('all');
  const [studyMode, setStudyMode] = useState<StudyMode>('flip');
  const [revealed, setRevealed] = useState(false);
  const [typedInput, setTypedInput] = useState('');
  const [typeFeedback, setTypeFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showList, setShowList] = useState(false);

  const isK3 = shiftContext.effectiveShift === 'K3';
  const newUsedToday = todayRecord?.newVocabToday ?? 0;
  const remainingNewQuota = isK3 ? 0 : Math.max(0, settings.dailyNewLimit - newUsedToday);

  const book1Cards = useMemo(() => allCards.filter((c) => c.book === 1), [allCards]);
  const book1Completed = useMemo(() => {
    const activeB1 = book1Cards.filter((c) => !c.suspended);
    if (activeB1.length === 0) return false;
    return activeB1.every((c) => !c.isNew);
  }, [book1Cards]);

  const book2Locked = !book1Completed && !settings.book2UnlockedManually;

  // Build study queue respecting Book 2 lock, LevelGate requiredStage, and K3 = 0 new cards at EVERY stage
  const queue = useMemo(() => {
    const filtered = allCards.filter((c) => {
      if (c.suspended) return false;
      if (c.requiredStage && c.requiredStage > levelGate.highestUnlockedStage) return false;
      if (c.book !== selectedBook) return false;
      if (selectedUnit !== 'all' && c.unit !== selectedUnit) return false;
      return true;
    });

    const dueReviews = filtered
      .filter((c) => !c.isNew && c.dueDate <= todayStr)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

    const newCards =
      selectedBook === 2 && book2Locked
        ? []
        : filtered
            .filter((c) => c.isNew)
            .sort((a, b) => a.unit - b.unit || a.createdAt.localeCompare(b.createdAt))
            .slice(0, remainingNewQuota);

    return [...dueReviews, ...newCards];
  }, [allCards, selectedBook, selectedUnit, todayStr, book2Locked, remainingNewQuota]);

  const currentCard = queue[0];

  const stats = useMemo(() => {
    const bookCards = allCards.filter((c) => c.book === selectedBook);
    const due = bookCards.filter((c) => !c.suspended && !c.isNew && c.dueDate <= todayStr).length;
    const learned = bookCards.filter((c) => !c.suspended && !c.isNew).length;
    const fresh = bookCards.filter((c) => !c.suspended && c.isNew).length;
    const suspended = bookCards.filter((c) => c.suspended).length;
    return { total: bookCards.length, due, learned, fresh, suspended };
  }, [allCards, selectedBook, todayStr]);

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
    async (rating: Sm2Rating) => {
      if (!currentCard) return;
      const wasNew = currentCard.isNew;
      const result = calculateSm2(currentCard, rating, todayStr);
      await db.vocabCards.update(currentCard.id, { ...result });
      await recordVocabActivity(wasNew);

      // Mark SRS daily step completed once user finishes queue or does >= 10 reviews
      if (queue.length <= 1 || (todayRecord?.reviewedVocabToday ?? 0) + 1 >= 10) {
        const srsStep = shiftContext.steps.find((s) => s.id.includes('srs'));
        if (srsStep) {
          await markStepCompleted(srsStep.id, srsStep.minutes);
        }
      }

      resetCardUI();
    },
    [currentCard, todayStr, recordVocabActivity, queue.length, todayRecord?.reviewedVocabToday, shiftContext.steps, markStepCompleted, resetCardUI]
  );

  const handleSuspend = useCallback(async () => {
    if (!currentCard) return;
    await db.vocabCards.update(currentCard.id, { suspended: true });
    showToast(`Đã ẩn (Suspend) từ "${currentCard.word}"`, 'blush');
    resetCardUI();
  }, [currentCard, showToast, resetCardUI]);

  const handleUnsuspend = async (card: VocabCard) => {
    await db.vocabCards.update(card.id, { suspended: false });
    showToast(`Đã khôi phục từ "${card.word}"`, 'sage');
  };

  // PC keyboard shortcuts: @ = Suspend, Space = Flip, 1-4 = Rate
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput = target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);

      if (e.key === '@' && !isInput && currentCard) {
        e.preventDefault();
        handleSuspend();
        return;
      }

      if (isInput || !currentCard) return;

      if (e.code === 'Space' && !revealed) {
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
  }, [currentCard, revealed, handleSuspend, handleRate]);

  const checkTypedAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCard) return;
    const expected = (currentCard.clozeAnswer || currentCard.word).trim().toLowerCase();
    const actual = typedInput.trim().toLowerCase();
    if (actual === expected) {
      setTypeFeedback('correct');
      setRevealed(true);
    } else {
      setTypeFeedback('wrong');
      setRevealed(true);
    }
  };

  const ttsLang = settings.activeTrack === 'zh-hsk' ? 'zh-CN' : 'en-US';

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted">
            {settings.activeTrack === 'en-ielts' ? '4000 Essential English Words · Thuật toán SM-2' : 'Từ vựng Tiếng Trung HSK · Thuật toán SM-2'}
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-0.5">Từ vựng SRS</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowList((v) => !v)}
            className="btn-secondary text-xs py-2"
          >
            <BookMarked className="w-3.5 h-3.5" />
            {showList ? 'Quay lại học thẻ' : `Danh sách (${stats.total})`}
          </button>
          <button
            type="button"
            onClick={() => navigate('/library')}
            className="btn-secondary text-xs py-2"
          >
            <Upload className="w-3.5 h-3.5" />
            Nạp Anki/CSV
          </button>
        </div>
      </div>

      {/* K3 Night Shift Guard */}
      {isK3 && (
        <div className="rounded-xl bg-coral-soft border border-coral-border px-4 py-3 text-xs sm:text-sm text-coral flex items-start gap-2.5">
          <MoonStar className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Đang ở <strong>Ca đêm K3</strong>: từ mới hôm nay tự động khóa về <strong>0 ở mọi giai đoạn</strong>. Bạn chỉ cần ôn các thẻ đến hạn để giữ trí nhớ và duy trì Streak.
          </span>
        </div>
      )}

      {/* Book Switcher & Unit Filter */}
      <section className="card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl bg-subtle p-1 border border-line">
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
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    active ? 'bg-sage text-white' : 'text-muted hover:text-ink'
                  }`}
                >
                  {locked && <Lock className="w-3 h-3" />}
                  Book {b} (30 Units)
                </button>
              );
            })}
          </div>

          <div className="inline-flex rounded-xl bg-subtle p-1 border border-line">
            <button
              type="button"
              onClick={() => {
                setStudyMode('flip');
                resetCardUI();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${
                studyMode === 'flip' ? 'bg-surface text-ink border border-line' : 'text-muted'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              Lật thẻ
            </button>
            <button
              type="button"
              onClick={() => {
                setStudyMode('type');
                resetCardUI();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${
                studyMode === 'type' ? 'bg-surface text-ink border border-line' : 'text-muted'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              Gõ chính tả
            </button>
          </div>
        </div>

        {/* Unit pills + daily quota */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-line">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedUnit('all');
                resetCardUI();
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                selectedUnit === 'all'
                  ? 'bg-sage-soft border-sage-border text-sage'
                  : 'bg-subtle border-line text-muted'
              }`}
            >
              Tất cả ({stats.total})
            </button>
            {availableUnits.map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => {
                  setSelectedUnit(u);
                  resetCardUI();
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                  selectedUnit === u
                    ? 'bg-sage-soft border-sage-border text-sage'
                    : 'bg-subtle border-line text-muted'
                }`}
              >
                Unit {u}
              </button>
            ))}
          </div>

          <div className="text-xs text-muted">
            Đến hạn: <strong className="text-coral">{stats.due}</strong> · Mới hôm nay:{' '}
            <strong className="text-sage">
              {newUsedToday}/{isK3 ? 0 : settings.dailyNewLimit}
            </strong>{' '}
            · Đã học: <strong className="text-ink">{stats.learned}</strong>
          </div>
        </div>
      </section>

      {/* Book 2 Locked State */}
      {selectedBook === 2 && book2Locked && !showList && (
        <section className="card p-6 text-center space-y-3 border-blush-border bg-blush-soft/35">
          <Lock className="w-7 h-7 text-blush mx-auto" />
          <h2 className="text-base font-semibold text-ink">Book 2 tạm khóa từ mới cho đến khi hoàn thành Book 1</h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            Hiện bạn đã học {book1Cards.filter((c) => !c.isNew && !c.suspended).length}/{book1Cards.filter((c) => !c.suspended).length} từ đang nạp trong Book 1. Hoàn thành gọn Book 1 giúp tránh quá tải thẻ đến hạn.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <button type="button" onClick={() => setSelectedBook(1)} className="btn-primary text-xs">
              Quay lại Book 1
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ book2UnlockedManually: true })}
              className="btn-secondary text-xs"
            >
              <Unlock className="w-3.5 h-3.5" />
              Mở khóa Book 2 thủ công
            </button>
          </div>
        </section>
      )}

      {/* Study Card Area OR Card List */}
      {showList ? (
        <section className="card overflow-hidden">
          <div className="px-4 py-3 border-b border-line flex items-center justify-between bg-subtle/60">
            <span className="text-xs font-semibold text-ink">
              Danh sách từ Book {selectedBook} ({allCards.filter((c) => c.book === selectedBook).length} từ)
            </span>
            <span className="text-xs text-muted">Ẩn (Suspended): {stats.suspended}</span>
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
                      <span className="text-[11px] px-1.5 py-0.5 rounded bg-subtle text-muted">
                        U{card.unit} · {card.pos}
                      </span>
                      {!card.isNew && !card.suspended && (
                        <span className="text-[11px] text-sage">Ôn tiếp: {card.dueDate}</span>
                      )}
                    </div>
                    <p className="text-xs text-muted mt-0.5 truncate">{card.meaningVi}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakText(card.word, { lang: ttsLang })}
                      className="p-1.5 rounded-lg bg-subtle text-muted hover:text-sage"
                      aria-label={`Phát âm ${card.word}`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                    {card.suspended ? (
                      <button
                        type="button"
                        onClick={() => handleUnsuspend(card)}
                        className="text-xs px-2.5 py-1 rounded-lg bg-sage-soft text-sage font-medium"
                      >
                        Khôi phục
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => db.vocabCards.update(card.id, { suspended: true })}
                        className="text-xs px-2.5 py-1 rounded-lg bg-subtle text-muted hover:text-coral"
                      >
                        Ẩn
                      </button>
                    )}
                  </div>
                </div>
              ))}
            {allCards.filter((c) => c.book === selectedBook).length === 0 && (
              <div className="p-6 text-center text-sm text-muted">
                Chưa có từ trong Book {selectedBook}. Vào <strong>Kho nội dung</strong> để nạp file CSV/TSV xuất từ Anki.
              </div>
            )}
          </div>
        </section>
      ) : !(selectedBook === 2 && book2Locked) && !currentCard ? (
        <section className="card p-7 text-center space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-sage-soft border border-sage-border text-sage flex items-center justify-center mx-auto">
            <Check className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-ink">
            {stats.total === 0
              ? `Chưa có thẻ nào trong Book ${selectedBook}`
              : 'Đã xong toàn bộ thẻ cần học hôm nay'}
          </h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            {stats.total === 0
              ? 'Mở mục Kho nội dung để nạp nhanh hàng trăm từ từ file Anki (.txt/.csv) chỉ trong vài giây.'
              : isK3
                ? 'Không còn thẻ đến hạn trong ca đêm K3. Chuyển sang bước nghe nhẹ hoặc nghỉ ngơi giữ sức.'
                : `Bạn đã xử lý xong các thẻ đến hạn và hạn mức ${settings.dailyNewLimit} từ mới hôm nay.`}
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {!isK3 && stats.fresh > 0 && remainingNewQuota === 0 && (
              <button
                type="button"
                onClick={() => updateSettings({ dailyNewLimit: settings.dailyNewLimit + 5 })}
                className="btn-secondary text-xs"
              >
                Mở thêm +5 từ mới hôm nay
              </button>
            )}
            <button type="button" onClick={() => navigate('/library')} className="btn-primary text-xs">
              Nạp thêm Unit từ Anki / CSV
            </button>
          </div>
        </section>
      ) : !(selectedBook === 2 && book2Locked) && currentCard ? (
        <section className="card p-5 sm:p-6 space-y-5">
          {/* Card top meta */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span
                className={`px-2.5 py-0.5 rounded-full font-medium border ${
                  currentCard.isNew
                    ? 'bg-blush-soft text-blush border-blush-border'
                    : 'bg-coral-soft text-coral border-coral-border'
                }`}
              >
                {currentCard.isNew ? 'Từ mới' : 'Đến hạn ôn'}
              </span>
              <span className="text-muted">
                Book {currentCard.book} · Unit {currentCard.unit} · Còn {queue.length} thẻ
              </span>
            </div>

            <button
              type="button"
              onClick={handleSuspend}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-subtle border border-line text-muted hover:text-coral hover:border-coral-border transition-colors"
              title="Ẩn từ đã biết (phím tắt @ trên PC)"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Ẩn đã biết</span>
              <span className="hidden sm:inline font-mono text-[11px] opacity-75">(@)</span>
            </button>
          </div>

          {/* Front of card */}
          {studyMode === 'flip' ? (
            <div className="py-4 text-center space-y-3">
              <div className="flex items-center justify-center gap-2.5">
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">{currentCard.word}</h2>
                <button
                  type="button"
                  onClick={() => speakText(currentCard.word, { lang: ttsLang })}
                  className="p-2.5 rounded-xl bg-sage-soft border border-sage-border text-sage hover:opacity-90"
                  aria-label="Nghe phát âm từ"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>
              <div className="flex items-center justify-center gap-2 text-sm text-muted">
                <span className="font-mono">{currentCard.pronunciation}</span>
                <span>·</span>
                <span className="italic">{currentCard.pos}</span>
              </div>
              {currentCard.scriptExtra?.tone && (
                <div className="text-xs text-blush">
                  Bộ thủ: {currentCard.scriptExtra.radical} · {currentCard.scriptExtra.tone}
                </div>
              )}
              <p className="text-sm text-muted max-w-lg mx-auto bg-subtle rounded-xl px-4 py-2.5 border border-line">
                {currentCard.clozeSentence}
              </p>
            </div>
          ) : (
            <div className="py-2 space-y-4">
              <div className="text-center space-y-2">
                <span className="text-xs text-muted">Nghe & gõ đúng từ vào chỗ trống</span>
                <p className="text-base sm:text-lg font-medium text-ink leading-relaxed">
                  {currentCard.clozeSentence}
                </p>
                <p className="text-sm text-sage font-medium">
                  Nghĩa: {currentCard.meaningVi} ({currentCard.pos})
                </p>
                <button
                  type="button"
                  onClick={() => speakText(currentCard.word, { lang: ttsLang })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sage-soft border border-sage-border text-sage text-xs font-medium"
                >
                  <Volume2 className="w-4 h-4" />
                  Nghe gợi ý phát âm
                </button>
              </div>

              <form onSubmit={checkTypedAnswer} className="flex gap-2 max-w-md mx-auto">
                <input
                  type="text"
                  className="input-field font-mono"
                  placeholder="Gõ từ tiếng Anh..."
                  value={typedInput}
                  onChange={(e) => setTypedInput(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                />
                <button type="submit" className="btn-primary shrink-0">
                  Kiểm tra
                </button>
              </form>

              {typeFeedback !== 'idle' && (
                <div
                  className={`max-w-md mx-auto rounded-xl px-3.5 py-2 text-xs font-medium border text-center ${
                    typeFeedback === 'correct'
                      ? 'bg-sage-soft border-sage-border text-sage'
                      : 'bg-coral-soft border-coral-border text-coral'
                  }`}
                >
                  {typeFeedback === 'correct'
                    ? `Chính xác: "${currentCard.word}"`
                    : `Bạn gõ "${typedInput || '(trống)'}" → Đáp án đúng: "${currentCard.word}"`}
                </div>
              )}
            </div>
          )}

          {/* Reveal button or Answer + SM-2 buttons */}
          {!revealed ? (
            <button
              type="button"
              onClick={() => {
                setRevealed(true);
                speakText(currentCard.word, { lang: ttsLang });
              }}
              className="w-full py-3.5 rounded-xl bg-sage text-white font-semibold text-sm hover:opacity-95"
            >
              Hiện nghĩa & ví dụ <span className="hidden sm:inline opacity-75 font-normal">(Phím Space)</span>
            </button>
          ) : (
            <div className="space-y-4 pt-3 border-t border-line">
              <div className="rounded-2xl bg-sage-soft/55 border border-sage-border p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1.5">
                    <div className="text-base font-bold text-ink">{currentCard.meaningVi}</div>
                    {currentCard.contextSentence ? (
                      <div className="rounded-xl bg-surface/80 border border-sage-border/70 px-3 py-2 text-sm text-ink leading-relaxed">
                        <span className="text-[11px] font-semibold text-sage block mb-0.5">Câu ngữ cảnh gốc:</span>
                        {currentCard.contextSentence.split(/(\*\*[^*]+\*\*)/g).map((part, idx) =>
                          part.startsWith('**') && part.endsWith('**') ? (
                            <strong key={idx} className="text-sage font-bold">
                              {part.slice(2, -2)}
                            </strong>
                          ) : (
                            <React.Fragment key={idx}>{part}</React.Fragment>
                          )
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-ink/85 leading-relaxed">{currentCard.example}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        (currentCard.contextSentence || currentCard.example).replace(/\*\*/g, ''),
                        { lang: ttsLang }
                      )
                    }
                    className="p-2 rounded-lg bg-surface border border-sage-border text-sage shrink-0"
                    title="Nghe câu ví dụ"
                    aria-label="Nghe câu ví dụ"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* SM-2 Rating Buttons */}
              <div className="grid grid-cols-4 gap-2">
                {(
                  [
                    { key: 'again', label: 'Again', sub: 'Quên', cls: 'bg-coral-soft border-coral-border text-coral', shortcut: '1' },
                    { key: 'hard', label: 'Hard', sub: 'Khó', cls: 'bg-blush-soft border-blush-border text-blush', shortcut: '2' },
                    { key: 'good', label: 'Good', sub: 'Nhớ', cls: 'bg-sage-soft border-sage-border text-sage', shortcut: '3' },
                    { key: 'easy', label: 'Easy', sub: 'Dễ', cls: 'bg-surface border-line text-ink hover:border-sage', shortcut: '4' }
                  ] as const
                ).map((btn) => (
                  <button
                    key={btn.key}
                    type="button"
                    onClick={() => handleRate(btn.key)}
                    className={`rounded-xl border py-2.5 px-2 text-center transition-opacity hover:opacity-90 ${btn.cls}`}
                  >
                    <div className="text-xs sm:text-sm font-bold">
                      {btn.label} <span className="hidden sm:inline font-mono text-[10px] opacity-65">({btn.shortcut})</span>
                    </div>
                    <div className="text-[11px] opacity-85 mt-0.5 truncate">
                      {previewIntervalLabel(currentCard, btn.key)}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      ) : null}

      <QuickLinksStrip context="vocab" title="AnkiWeb, sách 4000 Words & NotebookLM" />
    </div>
  );
};
