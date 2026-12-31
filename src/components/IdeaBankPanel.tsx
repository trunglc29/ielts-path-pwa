import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Lightbulb, Plus, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { db } from '../db/database';
import { IDEA_TOPICS } from '../data/seedIntensive';
import { useApp } from '../context/AppContext';
import { AiGradeResultCard, AiStatusBanner } from './AiGradeResultCard';
import {
  hasGeminiKey,
  isOnline,
  reviewIdeaCard,
  type AiGradeResult
} from '../services/geminiGrader';
import type { IdeaCard, IdeaTopic } from '../types/models';

const TOPIC_TAB_TONES: Record<IdeaTopic, { active: string; badge: string }> = {
  Work: { active: 'bg-sage-soft border-sage text-sage', badge: 'bg-sage-soft text-sage border-sage-border' },
  Education: { active: 'bg-butter-soft border-butter text-butter-deep dark:text-butter', badge: 'bg-butter-soft text-butter-deep dark:text-butter border-butter-border' },
  Technology: { active: 'bg-blush-soft border-blush text-blush', badge: 'bg-blush-soft text-blush border-blush-border' },
  Environment: { active: 'bg-sage-soft border-sage text-sage', badge: 'bg-sage-soft text-sage border-sage-border' },
  Health: { active: 'bg-coral-soft border-coral text-coral', badge: 'bg-coral-soft text-coral border-coral-border' },
  Society: { active: 'bg-blush-soft border-blush text-blush', badge: 'bg-blush-soft text-blush border-blush-border' },
  Economy: { active: 'bg-butter-soft border-butter text-butter-deep dark:text-butter', badge: 'bg-butter-soft text-butter-deep dark:text-butter border-butter-border' },
  Media: { active: 'bg-coral-soft border-coral text-coral', badge: 'bg-coral-soft text-coral border-coral-border' },
  Transport: { active: 'bg-sage-soft border-sage text-sage', badge: 'bg-sage-soft text-sage border-sage-border' },
  Culture: { active: 'bg-blush-soft border-blush text-blush', badge: 'bg-blush-soft text-blush border-blush-border' }
};

export const IdeaBankPanel: React.FC = () => {
  const { settings, t, levelGate, showToast } = useApp();

  const cards = useLiveQuery(
    () => db.ideaCards.where('trackId').equals(settings.activeTrack).reverse().sortBy('createdAt'),
    [settings.activeTrack],
    [] as IdeaCard[]
  );

  const [topicFilter, setTopicFilter] = useState<IdeaTopic | 'All'>('All');
  const [topic, setTopic] = useState<IdeaTopic>('Work');
  const [mainPoint, setMainPoint] = useState('');
  const [explanation, setExplanation] = useState('');
  const [example, setExample] = useState('');
  const [col1, setCol1] = useState('');
  const [col2, setCol2] = useState('');
  const [col3, setCol3] = useState('');

  // Gemini AI review per Idea Card
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [aiResults, setAiResults] = useState<Record<string, AiGradeResult>>({});
  const [aiErrors, setAiErrors] = useState<Record<string, string>>({});
  const [aiNoticeId, setAiNoticeId] = useState<string | null>(null);

  const handleReviewIdeaCard = async (card: IdeaCard) => {
    setAiNoticeId(null);
    setAiErrors((prev) => {
      const next = { ...prev };
      delete next[card.id];
      return next;
    });
    if (!isOnline() || !hasGeminiKey(settings.geminiApiKey)) {
      setAiNoticeId(card.id);
      return;
    }
    setReviewingId(card.id);
    try {
      const res = await reviewIdeaCard({
        apiKey: settings.geminiApiKey!,
        model: settings.geminiModel,
        stage: levelGate.highestUnlockedStage,
        topic: card.topic,
        mainPoint: card.mainPoint,
        explanation: card.explanation,
        example: card.example,
        collocations: card.collocations
      });
      setAiResults((prev) => ({ ...prev, [card.id]: res }));
    } catch (err) {
      setAiErrors((prev) => ({
        ...prev,
        [card.id]: (err as Error).message || t('Không thể soát ý tưởng bằng Gemini AI.', 'Could not review idea with Gemini AI.')
      }));
    } finally {
      setReviewingId(null);
    }
  };

  // Stage 1 shows a lighter subset of 5 starter topics if desired; Stage 2-3 shows all 10 freely (user can still browse all 10!)
  const filtered = useMemo(() => {
    if (topicFilter === 'All') return cards;
    return cards.filter((c) => c.topic === topicFilter);
  }, [cards, topicFilter]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mainPoint.trim()) return;
    await db.ideaCards.put({
      id: `idea-${Date.now()}`,
      trackId: settings.activeTrack,
      topic,
      mainPoint: mainPoint.trim(),
      explanation: explanation.trim(),
      example: example.trim(),
      collocations: [col1.trim() || 'natural phrase 1', col2.trim() || 'natural phrase 2', col3.trim() || 'natural phrase 3'],
      createdAt: new Date().toISOString()
    });
    setMainPoint('');
    setExplanation('');
    setExample('');
    setCol1('');
    setCol2('');
    setCol3('');
    showToast(t(`Đã lưu thẻ Ý tưởng chủ đề ${topic}!`, `Saved Idea Card under ${topic}!`), 'blush');
  };

  return (
    <div className="space-y-5">
      <section className="card p-5 space-y-3 border-blush-border">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full bg-blush-soft text-blush mb-1">
              {levelGate.stage2Unlocked
              ? 'Full IELTS Idea Bank (10 Topics)'
              : t('IELTS Idea Bank (Bản gọn Stage 1)', 'IELTS Idea Bank (Stage 1 Starter)')}
            </span>
            <h2 className="text-base font-extrabold text-ink flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-butter" />
              {t('Sổ Ý Tưởng 4 ô gọn: Luận điểm · Giải thích · Ví dụ · 3 Collocations', '4-Box IELTS Idea Bank')}
            </h2>
          </div>
          <span className="text-xs font-mono text-muted">{cards.length} {t('thẻ', 'cards')}</span>
        </div>

        {/* 10 Core Topics Filter */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setTopicFilter('All')}
            className={`px-3 py-1 rounded-full text-xs font-display font-bold border ${
              topicFilter === 'All' ? 'bg-sage text-white border-sage' : 'bg-subtle border-line text-muted'
            }`}
          >
            All ({cards.length})
          </button>
          {IDEA_TOPICS.map((tp) => {
            const count = cards.filter((c) => c.topic === tp).length;
            const tone = TOPIC_TAB_TONES[tp];
            return (
              <button
                key={tp}
                type="button"
                onClick={() => setTopicFilter(tp)}
                className={`px-3 py-1 rounded-t-xl rounded-b-md text-xs font-display font-bold border ${
                  topicFilter === tp ? tone.active : 'bg-subtle border-line text-muted hover:text-ink'
                }`}
              >
                {tp} {count > 0 ? `(${count})` : ''}
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick 4-Box Idea Capture Form — Research Stationery Sheet */}
      <form onSubmit={handleAdd} className="card paper-letter-sheet p-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <select
            className="input-field"
            value={topic}
            onChange={(e) => setTopic(e.target.value as IdeaTopic)}
          >
            {IDEA_TOPICS.map((tp) => (
              <option key={tp} value={tp}>
                Topic: {tp}
              </option>
            ))}
          </select>
          <input
            type="text"
            className="input-field sm:col-span-2"
            placeholder={t('1. Luận điểm chính (Main Point)...', '1. Main Point...')}
            value={mainPoint}
            onChange={(e) => setMainPoint(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            className="input-field"
            placeholder={t('2. Giải thích ngắn (Why / How)...', '2. Short Explanation (Why / How)...')}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
          />
          <input
            type="text"
            className="input-field"
            placeholder={t('3. Ví dụ thực tế (Concrete Example)...', '3. Concrete Real-World Example...')}
            value={example}
            onChange={(e) => setExample(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="text"
            className="input-field text-xs"
            placeholder={t('Collocation 1 (VD: ease traffic congestion)', 'Collocation 1 (e.g. ease traffic congestion)')}
            value={col1}
            onChange={(e) => setCol1(e.target.value)}
          />
          <input
            type="text"
            className="input-field text-xs"
            placeholder="Collocation 2"
            value={col2}
            onChange={(e) => setCol2(e.target.value)}
          />
          <input
            type="text"
            className="input-field text-xs"
            placeholder="Collocation 3"
            value={col3}
            onChange={(e) => setCol3(e.target.value)}
          />
        </div>

        <div className="flex justify-end">
          <button type="submit" className="btn-blush text-xs">
            <Plus className="w-3.5 h-3.5" />
            {t('Thêm thẻ Ý tưởng', 'Add Idea Card')}
          </button>
        </div>
      </form>

      {/* Idea Cards Grid — Color-coded Library Catalog Index Cards */}
      <div className="space-y-3">
        {filtered.map((card) => {
          const tone = TOPIC_TAB_TONES[card.topic] ?? TOPIC_TAB_TONES.Work;
          return (
          <article key={card.id} className="card paper-letter-sheet p-4 sm:p-5 space-y-2.5 border-l-4">
            <div className="flex items-start justify-between gap-2">
              <span className={`text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full border ${tone.badge}`}>
                {card.topic}
              </span>
              <button
                type="button"
                onClick={() => db.ideaCards.delete(card.id)}
                className="p-1.5 rounded-lg text-muted hover:text-coral"
                aria-label="Delete idea"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <h3 className="text-sm sm:text-[15px] font-bold text-ink">{card.mainPoint}</h3>
            {card.explanation && (
              <p className="text-xs text-muted leading-relaxed">
                <strong className="text-ink">{t('Giải thích:', 'Explanation:')}</strong> {card.explanation}
              </p>
            )}
            {card.example && (
              <p className="text-xs text-muted leading-relaxed">
                <strong className="text-ink">{t('Ví dụ:', 'Example:')}</strong> {card.example}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {card.collocations.filter(Boolean).map((col, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2.5 py-1 rounded-full bg-sage-soft border border-sage-border text-sage font-medium"
                  >
                    {col}
                  </span>
                ))}
              </div>

              <button
                type="button"
                disabled={reviewingId !== null}
                onClick={() => handleReviewIdeaCard(card)}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-sage-soft border border-sage-border text-sage text-xs font-display font-bold hover:opacity-90 shrink-0"
              >
                {reviewingId === card.id ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                {reviewingId === card.id
                  ? t('Đang soát ý...', 'Reviewing...')
                  : t('✨ Soát ý & Collocations', '✨ Review Ideas & Collocations')}
              </button>
            </div>

            {(aiErrors[card.id] || aiNoticeId === card.id) && (
              <AiStatusBanner
                error={aiErrors[card.id]}
                noKeyOrOffline={aiNoticeId === card.id}
                isOffline={!isOnline()}
              />
            )}

            {aiResults[card.id] && (
              <AiGradeResultCard
                result={aiResults[card.id]}
                defaultErrorTab="chunk"
                onClose={() =>
                  setAiResults((prev) => {
                    const next = { ...prev };
                    delete next[card.id];
                    return next;
                  })
                }
              />
            )}
          </article>
          );
        })}
      </div>
    </div>
  );
};
