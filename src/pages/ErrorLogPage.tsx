import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, RefreshCw, Sparkles, Trash2, Volume2 } from 'lucide-react';
import { db } from '../db/database';
import { dataService } from '../services/dataService';
import { useApp } from '../context/AppContext';
import { CozyDoneSticker } from '../components/CozyArt';
import { WarriorDoneSticker } from '../components/WarriorIllustrations';
import { CultivationDoneSticker } from '../components/CultivationIllustrations';
import { AiGradeResultCard, AiStatusBanner } from '../components/AiGradeResultCard';
import {
  checkErrorLogSentence,
  hasGeminiKey,
  isOnline,
  type AiGradeResult
} from '../services/geminiGrader';
import type { ErrorLogItem, ErrorTab, ErrorTag } from '../types/models';
import { speakText } from '../utils/tts';

const ERROR_TAGS: ErrorTag[] = [
  'a/an/the',
  'Tense/Verb',
  'Spelling',
  'Word Choice',
  'Preposition',
  'Sentence Structure'
];

export const ErrorLogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { settings, levelGate, t, isWarrior, isCultivation, setWarmupOpen, showToast } = useApp();

  const items = useLiveQuery(
    () => db.errorLogs.where('trackId').equals(settings.activeTrack).reverse().sortBy('createdAt'),
    [settings.activeTrack],
    [] as ErrorLogItem[]
  );

  const [activeTab, setActiveTab] = useState<ErrorTab>('mistake');
  const [tagFilter, setTagFilter] = useState<ErrorTag | 'all'>('all');
  const [wrongText, setWrongText] = useState('');
  const [rightText, setRightText] = useState('');
  const [tag, setTag] = useState<ErrorTag>('a/an/the');
  const [noteVi, setNoteVi] = useState('');

  // Gemini AI sentence verification state
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AiGradeResult | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiNoticeOpen, setAiNoticeOpen] = useState(false);

  const tabs: Array<{ id: ErrorTab; label: string; wrongPlaceholder: string; rightPlaceholder: string }> = [
    {
      id: 'mistake',
      label: 'Mistakes',
      wrongPlaceholder: t('Câu/cụm bạn hay viết sai (VD: It waste time)', 'Wrong sentence/phrase (e.g. It waste time)'),
      rightPlaceholder: t('Cách sửa đúng (VD: It wastes time)', 'Correct form (e.g. It wastes time)')
    },
    {
      id: 'dictation',
      label: 'Dictation Misses',
      wrongPlaceholder: t('Từ gõ sai chính tả (VD: enviroment)', 'Misspelled word (e.g. enviroment)'),
      rightPlaceholder: t('Chính tả đúng (VD: environment)', 'Correct spelling (e.g. environment)')
    },
    {
      id: 'chunk',
      label: 'Useful Chunks',
      wrongPlaceholder: t('Ý tiếng Việt / cách diễn đạt cũ (VD: vượt xe)', 'Original idea / old phrasing (e.g. pass a car)'),
      rightPlaceholder: t('Cụm 2–4 từ tự nhiên (VD: overtake a car)', 'Natural 2–4 word chunk (e.g. overtake a car)')
    },
    {
      id: 'sentence',
      label: 'Personal Sentences',
      wrongPlaceholder: t('Ngữ cảnh / Unit áp dụng (VD: Unit 1–2)', 'Context / Grammar unit (e.g. Unit 1–2)'),
      rightPlaceholder: t('Câu hoàn chỉnh của bạn', 'Your complete sentence')
    }
  ];

  useEffect(() => {
    if (searchParams.get('warmup') === '1') {
      setWarmupOpen(true);
      searchParams.delete('warmup');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams, setWarmupOpen]);

  const currentTabMeta = tabs.find((tb) => tb.id === activeTab) ?? tabs[0];

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (item.tab !== activeTab) return false;
      if (tagFilter !== 'all' && item.tag !== tagFilter) return false;
      return true;
    });
  }, [items, activeTab, tagFilter]);

  const tabCounts = useMemo(() => {
    const counts: Record<ErrorTab, number> = { mistake: 0, dictation: 0, chunk: 0, sentence: 0 };
    items.forEach((i) => {
      counts[i.tab] = (counts[i.tab] || 0) + 1;
    });
    return counts;
  }, [items]);

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rightText.trim()) return;

    const entry: ErrorLogItem = {
      id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      trackId: settings.activeTrack,
      tab: activeTab,
      wrongText: wrongText.trim() || currentTabMeta.label,
      rightText: rightText.trim(),
      tag,
      noteVi: noteVi.trim(),
      createdAt: new Date().toISOString(),
      reviewCount: 0
    };

    await db.errorLogs.put(entry);
    setWrongText('');
    setRightText('');
    setNoteVi('');
    setAiResult(null);
    setAiError(null);
    setAiNoticeOpen(false);
    showToast(t('Đã lưu vào Sổ lỗi sai (sẵn sàng cho Warmup 2p)', 'Saved to Error Log (ready for 2-min Warmup)'), 'blush');
  };

  const handleCheckSentenceWithAi = async () => {
    if (!rightText.trim()) return;
    setAiError(null);
    setAiNoticeOpen(false);
    if (!isOnline() || !hasGeminiKey(settings.geminiApiKey)) {
      setAiNoticeOpen(true);
      return;
    }
    setAiLoading(true);
    try {
      const res = await checkErrorLogSentence({
        apiKey: settings.geminiApiKey!,
        model: settings.geminiModel,
        stage: levelGate.highestUnlockedStage,
        tab: activeTab,
        wrongText,
        rightText,
        noteVi
      });
      setAiResult(res);
    } catch (err) {
      setAiError((err as Error).message || t('Không thể kiểm tra câu sửa bằng Gemini AI.', 'Could not check sentence with Gemini AI.'));
    } finally {
      setAiLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    await dataService.deleteErrorLogWithTombstone(id);
    showToast(t('Đã xóa vĩnh viễn mục khỏi Sổ lỗi sai', 'Permanently removed from Error Log'), 'sage');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted">
            {t(
              'Lưu lỗi để nhớ lâu hơn · Ghi dưới 10 giây, khởi động 2 phút mỗi ngày',
              'Capture mistakes to remember longer · <10s log, 2-min daily warmup'
            )}
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink mt-0.5">
            {isCultivation
              ? t('Sổ lỗi sai · Trừ Tâm Ma', 'Error Log · Clear Heart-Demons')
              : isWarrior
                ? t('Báo cáo thương vong & Khắc phục', 'Casualty & Fix Report')
                : t('Sổ lỗi sai', 'Error Log')}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setWarmupOpen(true)}
          className="btn-blush text-xs py-2.5"
        >
          <Sparkles className="w-4 h-4" strokeWidth={2} />
          {t(`Khởi động 2 phút (${items.length})`, `2-Min Warmup (${items.length})`)}
        </button>
      </div>

      {/* 4 Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {tabs.map((tb) => {
          const active = activeTab === tb.id;
          return (
            <button
              key={tb.id}
              type="button"
              onClick={() => {
                setActiveTab(tb.id);
                setAiResult(null);
                setAiError(null);
                setAiNoticeOpen(false);
              }}
              className={`rounded-xl px-3 py-2.5 text-xs font-semibold border transition-colors text-left ${
                active ? 'bg-blush-soft border-blush text-blush' : 'bg-surface border-line text-muted hover:text-ink'
              }`}
            >
              <div className="truncate">{tb.label}</div>
              <div className="text-[11px] opacity-80 mt-0.5">
                {tabCounts[tb.id]} {t('mục', 'items')}
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick <10s Add Form */}
      <form onSubmit={handleQuickAdd} className="card p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            className="input-field"
            placeholder={currentTabMeta.wrongPlaceholder}
            value={wrongText}
            onChange={(e) => setWrongText(e.target.value)}
          />
          <input
            type="text"
            className="input-field border-sage-border focus:border-sage"
            placeholder={currentTabMeta.rightPlaceholder}
            value={rightText}
            onChange={(e) => setRightText(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <select
            className="input-field"
            value={tag}
            onChange={(e) => setTag(e.target.value as ErrorTag)}
            aria-label="Select error tag"
          >
            {ERROR_TAGS.map((tg) => (
              <option key={tg} value={tg}>
                {t('Nhãn', 'Tag')}: {tg}
              </option>
            ))}
          </select>
          <input
            type="text"
            className="input-field sm:col-span-2"
            placeholder={t('Ghi chú ngắn tiếng Việt (không bắt buộc)', 'Short Vietnamese explanation / note (optional)')}
            value={noteVi}
            onChange={(e) => setNoteVi(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            disabled={!rightText.trim() || aiLoading}
            onClick={handleCheckSentenceWithAi}
            className="btn-secondary text-xs min-h-[44px] border-sage-border text-sage"
          >
            {aiLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {aiLoading
              ? t('Đang kiểm tra AI...', 'Checking...')
              : t('✨ Kiểm tra câu sửa', '✨ Check Sentence with AI')}
          </button>
          <button type="submit" className="btn-primary text-xs min-h-[44px]">
            <Plus className="w-4 h-4" />
            {t(`Thêm vào ${currentTabMeta.label}`, `Add to ${currentTabMeta.label}`)}
          </button>
        </div>

        {(aiError || aiNoticeOpen) && (
          <AiStatusBanner error={aiError} noKeyOrOffline={aiNoticeOpen} isOffline={!isOnline()} />
        )}

        {aiResult && (
          <AiGradeResultCard
            result={aiResult}
            defaultErrorTab={activeTab}
            onClose={() => setAiResult(null)}
            onApplyImproved={(improved) => {
              setRightText(improved);
              showToast(t('Đã áp dụng câu tự nhiên từ Gemini vào ô nhập!', 'Applied Gemini suggestion!'), 'sage');
            }}
            applyLabel={t('Áp dụng vào ô Cách sửa đúng', 'Use in Correct field')}
          />
        )}
      </form>

      {/* Tag Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setTagFilter('all')}
          className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
            tagFilter === 'all' ? 'bg-sage-soft border-sage-border text-sage' : 'bg-surface border-line text-muted'
          }`}
        >
          {t('Tất cả nhãn', 'All tags')}
        </button>
        {ERROR_TAGS.map((tg) => (
          <button
            key={tg}
            type="button"
            onClick={() => setTagFilter(tg)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
              tagFilter === tg ? 'bg-coral-soft border-coral-border text-coral' : 'bg-surface border-line text-muted'
            }`}
          >
            {tg}
          </button>
        ))}
      </div>

      {/* Entries List — B5 Loose-Leaf Binder Sheet */}
      <div className="space-y-2.5">
        {filteredItems.map((item) => (
          <article key={item.id} className="card paper-binder-sheet relative pl-11 pr-4 py-4 flex items-start justify-between gap-3">
            {/* Static B5 binder punch rings */}
            <div className="absolute left-2.5 top-4 bottom-4 flex flex-col justify-between pointer-events-none" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-paper border border-line" />
              <span className="w-2.5 h-2.5 rounded-full bg-paper border border-line" />
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2 py-0.5 rounded-full bg-coral-soft text-coral border border-coral-border font-medium">
                  {item.tag}
                </span>
                <span className="text-muted">
                  {t(`Đã ôn ${item.reviewCount} lần`, `Reviewed ${item.reviewCount}×`)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-sm">
                {item.wrongText && (
                  <>
                    <span
                      className={
                        item.tab === 'mistake' || item.tab === 'dictation'
                          ? isWarrior || isCultivation
                            ? 'grade-wrong-strike font-medium'
                            : 'line-through text-coral'
                          : 'text-muted'
                      }
                    >
                      {item.wrongText}
                    </span>
                    <span className="text-muted">→</span>
                  </>
                )}
                <span className="font-semibold grade-correct-text">{item.rightText}</span>
              </div>

              {/* Keep Vietnamese study note intact */}
              {item.noteVi && <p className="text-xs text-muted leading-relaxed">{item.noteVi}</p>}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => speakText(item.rightText)}
                className="p-2 rounded-lg text-muted hover:text-sage hover:bg-subtle"
                aria-label="Listen"
              >
                <Volume2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="p-2 rounded-lg text-muted hover:text-coral hover:bg-subtle"
                aria-label="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </article>
        ))}

        {filteredItems.length === 0 && (
          <div className="card p-6 text-center space-y-2.5">
            {isCultivation ? (
              <CultivationDoneSticker className="w-14 h-14 mx-auto" />
            ) : isWarrior ? (
              <WarriorDoneSticker className="w-14 h-14 mx-auto" />
            ) : (
              <CozyDoneSticker className="w-14 h-14 mx-auto" />
            )}
            <p className="text-sm text-muted">
              {t(
                `Chưa có mục nào trong thẻ ${currentTabMeta.label} — lưu lỗi để nhớ lâu hơn nhé.`,
                `No items in ${currentTabMeta.label} yet — capture recurring slips to master them.`
              )}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
