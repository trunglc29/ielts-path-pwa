import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  BookMarked,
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
import { CozyDoneSticker, RibbonLockSticker } from '../components/CozyArt';
import type { VocabCard } from '../types/models';
import { calculateSm2, previewIntervalLabel, type Sm2Rating } from '../utils/sm2';
import { speakText } from '../utils/tts';

type StudyMode = 'flip' | 'type';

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

      if (queue.length <= 1 || (todayRecord?.reviewedVocabToday ?? 0) + 1 >= 10) {
        const srsStep = shiftContext.steps.find((s) => s.id.includes('srs'));
        if (srsStep) {
          await markStepCompleted(srsStep.id, srsStep.minutes);
        }
      }

      resetCardUI();
    },
    [
      currentCard,
      todayStr,
      recordVocabActivity,
      queue.length,
      todayRecord?.reviewedVocabToday,
      shiftContext.steps,
      markStepCompleted,
      resetCardUI
    ]
  );

  const handleSuspend = useCallback(async () => {
    if (!currentCard) return;
    await db.vocabCards.update(currentCard.id, { suspended: true });
    showToast(t(`Đã ẩn (Suspend) từ "${currentCard.word}"`, `Suspended "${currentCard.word}"`), 'blush');
    resetCardUI();
  }, [currentCard, showToast, resetCardUI, t]);

  const handleUnsuspend = async (card: VocabCard) => {
    await db.vocabCards.update(card.id, { suspended: false });
    showToast(t(`Đã khôi phục từ "${card.word}"`, `Restored "${card.word}"`), 'sage');
  };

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
    setTypeFeedback(actual === expected ? 'correct' : 'wrong');
    setRevealed(true);
  };

  const ttsLang = settings.activeTrack === 'zh-hsk' ? 'zh-CN' : 'en-US';

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted">
            {settings.activeTrack === 'en-ielts'
              ? t('4000 Essential English Words · Lặp lại ngắt quãng SM-2', '4000 Essential English Words · SM-2 Spaced Repetition')
              : t('Từ vựng Tiếng Trung HSK · Thuật toán SM-2', 'Chinese HSK Vocabulary · SM-2 Spaced Repetition')}
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink mt-0.5">{t('Từ vựng SRS', 'SRS Vocabulary')}</h1>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setShowList((v) => !v)} className="btn-secondary text-xs py-2">
            <BookMarked className="w-3.5 h-3.5" strokeWidth={2} />
            {showList ? t('Quay lại học thẻ', 'Back to study') : t(`Danh sách (${stats.total})`, `Word list (${stats.total})`)}
          </button>
          <button type="button" onClick={() => navigate('/library')} className="btn-secondary text-xs py-2">
            <Upload className="w-3.5 h-3.5" strokeWidth={2} />
            {t('Nạp Anki/CSV', 'Import Anki/CSV')}
          </button>
        </div>
      </div>

      {/* K3 Night Shift Guard */}
      {isK3 && (
        <div className="rounded-3xl bg-coral-soft border border-coral-border px-4 py-3 text-xs sm:text-sm text-coral flex items-start gap-2.5 shadow-cozy">
          <MoonStar className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />
          <span>
            {t(
              'Ca đêm nhẹ nhàng thôi — từ mới hôm nay khóa về 0 ở mọi giai đoạn. Chỉ ôn thẻ đến hạn rồi nghỉ nhé.',
              'Night Shift K3 active — new words are locked to 0 at every stage. Review due cards only, then rest.'
            )}
          </span>
        </div>
      )}

      {/* Book Switcher & Unit Filter */}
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
                setStudyMode('flip');
                resetCardUI();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-display font-bold ${
                studyMode === 'flip' ? 'bg-surface text-sage border border-sage-border' : 'text-muted'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" strokeWidth={2} />
              {t('Lật thẻ 3D', '3D Flip')}
            </button>
            <button
              type="button"
              onClick={() => {
                setStudyMode('type');
                resetCardUI();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-display font-bold ${
                studyMode === 'type' ? 'bg-surface text-sage border border-sage-border' : 'text-muted'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" strokeWidth={2} />
              {t('Gõ chính tả', 'Spelling')}
            </button>
          </div>
        </div>

        {/* Unit pills + quota */}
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
              {newUsedToday}/{isK3 ? 0 : settings.dailyNewLimit}
            </strong>{' '}
            · {t('Đã học', 'Learned')}: <strong className="text-ink">{stats.learned}</strong>
          </div>
        </div>
      </section>

      {/* Book 2 Locked State with cozy Ribbon sticker */}
      {selectedBook === 2 && book2Locked && !showList && (
        <section className="card p-6 text-center space-y-3 border-blush-border bg-blush-soft/35">
          <RibbonLockSticker className="w-16 h-16 mx-auto" />
          <h2 className="text-base font-extrabold text-ink">
            {t('Book 2 đang buộc nơ chờ bạn xong Book 1', 'Book 2 is ribbon-wrapped until Book 1 finishes')}
          </h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            {t(
              `Bạn đã học ${book1Cards.filter((c) => !c.isNew && !c.suspended).length}/${book1Cards.filter((c) => !c.suspended).length} từ đang nạp trong Book 1. Học gọn Book 1 trước giúp thẻ ôn không bị dồn nhé.`,
              `You have learned ${book1Cards.filter((c) => !c.isNew && !c.suspended).length}/${book1Cards.filter((c) => !c.suspended).length} active Book 1 words. Finishing Book 1 keeps daily reviews light.`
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

      {/* Word List OR 3D Flashcard Study Area */}
      {showList ? (
        <section className="card overflow-hidden">
          <div className="px-4 py-3 border-b border-line flex items-center justify-between bg-subtle/60">
            <span className="text-xs font-display font-bold text-ink">
              Book {selectedBook} ({allCards.filter((c) => c.book === selectedBook).length} {t('từ', 'words')})
            </span>
            <span className="text-xs text-muted">
              {t('Ẩn (Suspended)', 'Suspended')}: {stats.suspended}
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
                      {!card.isNew && !card.suspended && (
                        <span className="text-[11px] text-sage font-medium">
                          {t('Ôn tiếp', 'Next')}: {card.dueDate}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted mt-0.5 truncate">{card.meaningVi}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakText(card.word, { lang: ttsLang })}
                      className="p-2 rounded-full bg-sage-soft text-sage hover:opacity-85"
                      aria-label={`Listen to ${card.word}`}
                    >
                      <Volume2 className="w-3.5 h-3.5" strokeWidth={2} />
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
      ) : !(selectedBook === 2 && book2Locked) && !currentCard ? (
        <section className="card p-7 text-center space-y-3">
          <CozyDoneSticker className="w-16 h-16 mx-auto" />
          <h2 className="text-lg font-extrabold text-ink">
            {stats.total === 0
              ? t(`Chưa có thẻ nào trong Book ${selectedBook}`, `No cards in Book ${selectedBook} yet`)
              : t('Xong hết thẻ hôm nay rồi!', 'All cards for today are done!')}
          </h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            {stats.total === 0
              ? t(
                  'Mở mục Kho nội dung để nạp nhanh hàng trăm từ từ file Anki (.txt/.csv) chỉ trong vài giây.',
                  'Open Library to import cards from Anki (.txt/.csv) in seconds.'
                )
              : isK3
                ? t(
                    'Không còn thẻ đến hạn trong ca đêm K3. Nghe nhẹ thả lỏng hoặc nghỉ ngơi giữ sức nhé.',
                    'No more due cards on K3. Relax with light listening or rest well.'
                  )
                : t(
                    `Bạn đã hoàn thành toàn bộ thẻ đến hạn và hạn mức ${settings.dailyNewLimit} từ mới hôm nay.`,
                    `You finished all due cards and your ${settings.dailyNewLimit}-word daily goal.`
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
      ) : !(selectedBook === 2 && book2Locked) && currentCard ? (
        <div className="space-y-4">
          {studyMode === 'flip' ? (
            /* TRUE 3D FLIP FLASHCARD */
            <div className="flip-scene">
              <div className={`flip-card-inner ${revealed ? 'is-flipped' : ''}`}>
                {/* FRONT FACE */}
                <section
                  onClick={() => {
                    if (!revealed) {
                      setRevealed(true);
                      speakText(currentCard.word, { lang: ttsLang });
                    }
                  }}
                  className={`card flip-face p-5 sm:p-7 space-y-5 cursor-pointer select-none ${
                    revealed ? 'pointer-events-none' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-0.5 rounded-full font-display font-bold border ${
                          currentCard.isNew
                            ? 'bg-blush-soft text-blush border-blush-border'
                            : 'bg-coral-soft text-coral border-coral-border'
                        }`}
                      >
                        {currentCard.isNew ? t('Từ mới', 'New') : t('Đến hạn ôn', 'Due')}
                      </span>
                      <span className="text-muted">
                        Book {currentCard.book} · Unit {currentCard.unit} · {queue.length} {t('còn', 'left')}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSuspend();
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-subtle border border-line text-muted hover:text-coral hover:border-coral-border transition-colors"
                      title={t('Ẩn từ đã biết (phím tắt @ trên PC)', 'Suspend known word (@ shortcut)')}
                    >
                      <EyeOff className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>{t('Ẩn đã biết', 'Suspend')}</span>
                      <span className="hidden sm:inline font-mono text-[10px] opacity-75">(@)</span>
                    </button>
                  </div>

                  <div className="py-5 text-center space-y-3">
                    <div className="flex items-center justify-center gap-3">
                      <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">{currentCard.word}</h2>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakText(currentCard.word, { lang: ttsLang });
                        }}
                        className="p-2.5 rounded-full bg-sage-soft border border-sage-border text-sage hover:opacity-90 active:scale-95"
                        aria-label="Listen to word"
                      >
                        <Volume2 className="w-5 h-5" strokeWidth={2} />
                      </button>
                    </div>
                    <div className="flex items-center justify-center gap-2 text-sm text-muted">
                      <span className="font-mono">{currentCard.pronunciation}</span>
                      <span>·</span>
                      <span className="italic">{currentCard.pos}</span>
                    </div>
                    {currentCard.scriptExtra?.tone && (
                      <div className="text-xs text-blush">
                        {currentCard.scriptExtra.radical} · {currentCard.scriptExtra.tone}
                      </div>
                    )}
                    <p className="text-sm text-muted max-w-lg mx-auto bg-subtle rounded-2xl px-4 py-3 border border-line">
                      {currentCard.clozeSentence}
                    </p>
                  </div>

                  <div className="btn-primary w-full py-3.5 text-sm">
                    {t('Chạm lật thẻ xem nghĩa nhé', 'Tap card to flip')}{' '}
                    <span className="hidden sm:inline opacity-80 font-normal">(Space)</span>
                  </div>
                </section>

                {/* BACK FACE */}
                <section
                  className={`card flip-face flip-face-back absolute inset-0 p-5 sm:p-6 flex flex-col justify-between gap-4 border-sage-border overflow-y-auto ${
                    !revealed ? 'pointer-events-none' : ''
                  }`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl font-extrabold text-ink">{currentCard.word}</span>
                        <span className="font-mono text-xs text-muted">{currentCard.pronunciation}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakText((currentCard.contextSentence || currentCard.example).replace(/\*\*/g, ''), {
                            lang: ttsLang
                          })
                        }
                        className="p-2 rounded-full bg-sage-soft border border-sage-border text-sage active:scale-95"
                        aria-label="Listen to example"
                      >
                        <Volume2 className="w-4 h-4" strokeWidth={2} />
                      </button>
                    </div>

                    <div className="rounded-2xl bg-sage-soft/65 border border-sage-border p-4 space-y-2">
                      <div className="text-base sm:text-lg font-bold text-ink">{currentCard.meaningVi}</div>
                      {currentCard.contextSentence ? (
                        <div className="rounded-xl bg-surface/85 border border-sage-border/70 px-3 py-2 text-sm text-ink leading-relaxed">
                          <span className="text-[11px] font-display font-bold text-sage block mb-0.5">
                            {t('Câu ngữ cảnh gốc:', 'Original context sentence:')}
                          </span>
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
                  </div>

                  {/* 4 Pastel Pill SM-2 Buttons: Again (Coral), Hard (Butter), Good (Sage), Easy (Blush) */}
                  <div className="grid grid-cols-4 gap-2">
                    {(
                      [
                        {
                          key: 'again',
                          label: 'Again',
                          cls: 'bg-coral-soft border-coral-border border-b-coral text-coral',
                          shortcut: '1'
                        },
                        {
                          key: 'hard',
                          label: 'Hard',
                          cls: 'bg-butter-soft border-butter-border border-b-butter text-butter-deep dark:text-butter',
                          shortcut: '2'
                        },
                        {
                          key: 'good',
                          label: 'Good',
                          cls: 'bg-sage-soft border-sage-border border-b-sage text-sage',
                          shortcut: '3'
                        },
                        {
                          key: 'easy',
                          label: 'Easy',
                          cls: 'bg-blush-soft border-blush-border border-b-blush text-blush',
                          shortcut: '4'
                        }
                      ] as const
                    ).map((btn) => (
                      <button
                        key={btn.key}
                        type="button"
                        onClick={() => handleRate(btn.key)}
                        className={`rounded-2xl border border-b-2 py-2.5 px-1.5 text-center transition-all hover:opacity-95 active:translate-y-[1px] active:scale-[0.97] ${btn.cls}`}
                      >
                        <div className="text-xs sm:text-sm font-display font-extrabold">
                          {btn.label} <span className="hidden sm:inline font-mono text-[10px] opacity-65">({btn.shortcut})</span>
                        </div>
                        <div className="text-[10px] sm:text-[11px] opacity-90 mt-0.5 truncate">
                          {previewIntervalLabel(currentCard, btn.key, uiLang)}
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          ) : (
            /* SPELLING TYPE MODE */
            <section className="card p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between text-xs">
                <span className="px-3 py-0.5 rounded-full bg-blush-soft text-blush border border-blush-border font-display font-bold">
                  Book {currentCard.book} · Unit {currentCard.unit} · {queue.length} {t('còn', 'left')}
                </span>
                <button
                  type="button"
                  onClick={handleSuspend}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-subtle border border-line text-muted hover:text-coral"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  {t('Ẩn đã biết', 'Suspend')}
                </button>
              </div>

              <div className="py-2 text-center space-y-2.5">
                <span className="text-xs text-muted">
                  {t('Nghe & gõ đúng từ vào chỗ trống nhé', 'Listen & type the missing word')}
                </span>
                <p className="text-base sm:text-lg font-medium text-ink leading-relaxed">{currentCard.clozeSentence}</p>
                <p className="text-sm text-sage font-semibold">
                  {t('Nghĩa', 'Meaning (VI)')}: {currentCard.meaningVi} ({currentCard.pos})
                </p>
                <button
                  type="button"
                  onClick={() => speakText(currentCard.word, { lang: ttsLang })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sage-soft border border-sage-border text-sage text-xs font-display font-bold"
                >
                  <Volume2 className="w-4 h-4" strokeWidth={2} />
                  {t('Nghe gợi ý phát âm', 'Play audio hint')}
                </button>
              </div>

              <form onSubmit={checkTypedAnswer} className="flex gap-2 max-w-md mx-auto">
                <input
                  type="text"
                  className="input-field font-mono"
                  placeholder={t('Gõ từ tiếng Anh...', 'Type the English word...')}
                  value={typedInput}
                  onChange={(e) => setTypedInput(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                />
                <button type="submit" className="btn-primary shrink-0">
                  {t('Kiểm tra', 'Check')}
                </button>
              </form>

              {typeFeedback !== 'idle' && (
                <div
                  className={`max-w-md mx-auto rounded-2xl px-3.5 py-2.5 text-xs font-semibold border text-center ${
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

              {revealed && (
                <div className="grid grid-cols-4 gap-2 pt-2 border-t border-line">
                  {(
                    [
                      { key: 'again', label: 'Again', cls: 'bg-coral-soft border-coral-border border-b-coral text-coral' },
                      { key: 'hard', label: 'Hard', cls: 'bg-butter-soft border-butter-border border-b-butter text-butter-deep dark:text-butter' },
                      { key: 'good', label: 'Good', cls: 'bg-sage-soft border-sage-border border-b-sage text-sage' },
                      { key: 'easy', label: 'Easy', cls: 'bg-blush-soft border-blush-border border-b-blush text-blush' }
                    ] as const
                  ).map((btn) => (
                    <button
                      key={btn.key}
                      type="button"
                      onClick={() => handleRate(btn.key)}
                      className={`rounded-2xl border border-b-2 py-2.5 px-1.5 text-center transition-all active:scale-95 ${btn.cls}`}
                    >
                      <div className="text-xs sm:text-sm font-display font-extrabold">{btn.label}</div>
                      <div className="text-[10px] opacity-90 mt-0.5 truncate">
                        {previewIntervalLabel(currentCard, btn.key, uiLang)}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      ) : null}

      <QuickLinksStrip
        context="vocab"
        title={t('AnkiWeb, sách 4000 Words & NotebookLM', 'AnkiWeb, 4000 Words PDFs & NotebookLM')}
      />
    </div>
  );
};
