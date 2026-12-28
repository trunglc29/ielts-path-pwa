import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, Sparkles, Trash2, Volume2 } from 'lucide-react';
import { db } from '../db/database';
import { useApp } from '../context/AppContext';
import type { ErrorLogItem, ErrorTab, ErrorTag } from '../types/models';
import { speakText } from '../utils/tts';

const TABS: Array<{ id: ErrorTab; label: string; wrongPlaceholder: string; rightPlaceholder: string }> = [
  {
    id: 'mistake',
    label: 'Mistakes',
    wrongPlaceholder: 'Câu/cụm bạn hay viết sai (VD: It waste time)',
    rightPlaceholder: 'Cách sửa đúng (VD: It wastes time)'
  },
  {
    id: 'dictation',
    label: 'Dictation Misses',
    wrongPlaceholder: 'Từ gõ sai chính tả (VD: enviroment)',
    rightPlaceholder: 'Chính tả đúng (VD: environment)'
  },
  {
    id: 'chunk',
    label: 'Useful Chunks',
    wrongPlaceholder: 'Ý tiếng Việt / cách diễn đạt cũ (VD: vượt xe)',
    rightPlaceholder: 'Cụm 2–4 từ tự nhiên (VD: overtake a car)'
  },
  {
    id: 'sentence',
    label: 'Personal Sentences',
    wrongPlaceholder: 'Ngữ cảnh / Unit áp dụng (VD: Unit 1–2)',
    rightPlaceholder: 'Câu hoàn chỉnh của bạn'
  }
];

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
  const { settings, setWarmupOpen, showToast } = useApp();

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

  // Auto-open Flash Warmup if routed with ?warmup=1
  useEffect(() => {
    if (searchParams.get('warmup') === '1') {
      setWarmupOpen(true);
      searchParams.delete('warmup');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams, setWarmupOpen]);

  const currentTabMeta = TABS.find((t) => t.id === activeTab) ?? TABS[0];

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
    showToast('Đã lưu vào Sổ lỗi sai (sẵn sàng cho Warmup 2p)', 'blush');
  };

  const handleDelete = async (id: string) => {
    await db.errorLogs.delete(id);
    showToast('Đã xóa mục khỏi Sổ lỗi sai', 'sage');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted">Active Error Log · Ghi lỗi dưới 10 giây, ôn nhanh 2 phút mỗi ngày</p>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-0.5">Sổ lỗi sai</h1>
        </div>

        <button
          type="button"
          onClick={() => setWarmupOpen(true)}
          className="btn-primary bg-blush text-white text-xs py-2.5"
        >
          <Sparkles className="w-4 h-4" />
          Ôn nhanh 2 phút ({items.length} thẻ)
        </button>
      </div>

      {/* 4 Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {TABS.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`rounded-xl px-3 py-2.5 text-xs font-semibold border transition-colors text-left ${
                active
                  ? 'bg-blush-soft border-blush text-blush'
                  : 'bg-surface border-line text-muted hover:text-ink'
              }`}
            >
              <div className="truncate">{t.label}</div>
              <div className="text-[11px] opacity-80 mt-0.5">{tabCounts[t.id]} mục</div>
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
            aria-label="Chọn nhãn lỗi"
          >
            {ERROR_TAGS.map((tg) => (
              <option key={tg} value={tg}>
                Nhãn: {tg}
              </option>
            ))}
          </select>
          <input
            type="text"
            className="input-field sm:col-span-2"
            placeholder="Ghi chú ngắn tiếng Việt (không bắt buộc)"
            value={noteVi}
            onChange={(e) => setNoteVi(e.target.value)}
          />
        </div>

        <div className="flex justify-end">
          <button type="submit" className="btn-primary text-xs py-2">
            <Plus className="w-4 h-4" />
            Thêm vào {currentTabMeta.label}
          </button>
        </div>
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
          Tất cả nhãn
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

      {/* Entries List */}
      <div className="space-y-2.5">
        {filteredItems.map((item) => (
          <article key={item.id} className="card p-4 flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2 py-0.5 rounded-full bg-coral-soft text-coral border border-coral-border font-medium">
                  {item.tag}
                </span>
                <span className="text-muted">Đã ôn {item.reviewCount} lần</span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-sm">
                {item.wrongText && (
                  <>
                    <span className={item.tab === 'mistake' || item.tab === 'dictation' ? 'line-through text-coral' : 'text-muted'}>
                      {item.wrongText}
                    </span>
                    <span className="text-muted">→</span>
                  </>
                )}
                <span className="font-semibold text-sage">{item.rightText}</span>
              </div>

              {item.noteVi && <p className="text-xs text-muted leading-relaxed">{item.noteVi}</p>}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => speakText(item.rightText)}
                className="p-2 rounded-lg text-muted hover:text-sage hover:bg-subtle"
                aria-label="Nghe phát âm"
              >
                <Volume2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="p-2 rounded-lg text-muted hover:text-coral hover:bg-subtle"
                aria-label="Xóa mục"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </article>
        ))}

        {filteredItems.length === 0 && (
          <div className="card p-6 text-center text-sm text-muted">
            Chưa có mục nào trong thẻ <strong>{currentTabMeta.label}</strong> với bộ lọc hiện tại.
          </div>
        )}
      </div>
    </div>
  );
};
