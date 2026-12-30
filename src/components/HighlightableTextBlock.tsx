import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookmarkPlus, Highlighter, StickyNote, Trash2, X } from 'lucide-react';
import { db } from '../db/database';
import { useApp } from '../context/AppContext';
import type { HighlightColor, ReadingHighlight } from '../types/models';

interface HighlightableTextBlockProps {
  sourceType: 'reading' | 'dictation';
  sourceId: string;
  paragraphs: string[];
  vocabHints?: Record<string, { ipa: string; meaningVi: string }>;
  onSaveToSrs: (selectedText: string, contextSentence: string) => void;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractSentenceAround(paragraph: string, target: string): string {
  const sentences = paragraph.match(/[^.!?]+[.!?]*/g) ?? [paragraph];
  const lower = target.toLowerCase();
  const found = sentences.find((s) => s.toLowerCase().includes(lower));
  return (found ?? paragraph).trim();
}

/**
 * 100% Static 2-Color Highlighter (Butter Yellow = Evidence/Keywords, Dusty Blush = Useful Phrase/Paraphrase)
 * + Inline Quick Note Popover + 1-Tap Save to SRS with original context sentence.
 * Persists to IndexedDB (`readingHighlights`) and syncs automatically via Private GitHub Gist.
 */
export const HighlightableTextBlock: React.FC<HighlightableTextBlockProps> = ({
  sourceType,
  sourceId,
  paragraphs,
  vocabHints,
  onSaveToSrs
}) => {
  const { settings, t, showToast } = useApp();

  const highlights = useLiveQuery(
    () =>
      db.readingHighlights
        .where('sourceId')
        .equals(sourceId)
        .filter((h) => h.sourceType === sourceType)
        .toArray(),
    [sourceId, sourceType],
    [] as ReadingHighlight[]
  );

  const [selectionQuote, setSelectionQuote] = useState<string | null>(null);
  const [selectionContext, setSelectionContext] = useState<string>('');
  const [noteInputOpen, setNoteInputOpen] = useState(false);
  const [noteColor, setNoteColor] = useState<HighlightColor>('butter');
  const [noteDraft, setNoteDraft] = useState('');

  // Active highlight inspected/edited on click
  const [activeHighlightId, setActiveHighlightId] = useState<string | null>(null);
  const [editNoteText, setEditNoteText] = useState('');

  const activeHighlight = useMemo(
    () => highlights.find((h) => h.id === activeHighlightId) ?? null,
    [highlights, activeHighlightId]
  );

  const captureSelection = (paragraphText: string) => {
    const raw = window.getSelection?.()?.toString().trim() ?? '';
    if (raw.length >= 2 && raw.length <= 240) {
      setSelectionQuote(raw);
      setSelectionContext(extractSentenceAround(paragraphText, raw));
      setNoteInputOpen(false);
      setNoteDraft('');
      setActiveHighlightId(null);
    }
  };

  const handleTapSingleWord = (rawWord: string, paragraphText: string) => {
    const selected = window.getSelection?.()?.toString().trim() ?? '';
    if (selected.length >= 2) {
      captureSelection(paragraphText);
      return;
    }
    const clean = rawWord.replace(/^[^a-zA-Z0-9'-]+|[^a-zA-Z0-9'-]+$/g, '');
    if (clean.length < 2) return;
    setSelectionQuote(clean);
    setSelectionContext(extractSentenceAround(paragraphText, clean));
    setNoteInputOpen(false);
    setNoteDraft('');
    setActiveHighlightId(null);
  };

  const saveHighlight = async (color: HighlightColor, note?: string) => {
    if (!selectionQuote) return;
    const now = new Date().toISOString();
    const existing = highlights.find((h) => h.quote.toLowerCase() === selectionQuote.toLowerCase());
    if (existing) {
      await db.readingHighlights.put({
        ...existing,
        color,
        note: note !== undefined ? note.trim() : existing.note,
        updatedAt: now
      });
    } else {
      await db.readingHighlights.put({
        id: `hl-${sourceType}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        trackId: settings.activeTrack,
        sourceType,
        sourceId,
        quote: selectionQuote,
        color,
        note: note?.trim() || undefined,
        createdAt: now,
        updatedAt: now
      });
    }
    showToast(
      color === 'butter'
        ? t('Đã tô Vàng bơ (Dẫn chứng / Từ khóa chính)', 'Highlighted Butter (Evidence / Keyword)')
        : t('Đã tô Hồng blush (Cụm từ hay / Paraphrase)', 'Highlighted Blush (Useful Phrase / Paraphrase)'),
      color === 'butter' ? 'sage' : 'blush'
    );
    window.getSelection?.()?.removeAllRanges();
    setSelectionQuote(null);
    setNoteInputOpen(false);
    setNoteDraft('');
  };

  const handleOpenHighlightPopover = (hl: ReadingHighlight, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveHighlightId(hl.id);
    setEditNoteText(hl.note ?? '');
    setSelectionQuote(null);
  };

  const handleUpdateHighlightNote = async () => {
    if (!activeHighlight) return;
    await db.readingHighlights.put({
      ...activeHighlight,
      note: editNoteText.trim() || undefined,
      updatedAt: new Date().toISOString()
    });
    showToast(t('Đã lưu ghi chú cho đoạn highlight!', 'Saved highlight note!'), 'sage');
    setActiveHighlightId(null);
  };

  const handleDeleteHighlight = async (id: string) => {
    await db.readingHighlights.delete(id);
    setActiveHighlightId(null);
    showToast(t('Đã gỡ highlight', 'Removed highlight'), 'blush');
  };

  const renderParagraph = (para: string, pIdx: number) => {
    const sorted = [...highlights].sort((a, b) => b.quote.length - a.quote.length);
    if (sorted.length === 0) {
      return para.split(/\s+/).map((word, wIdx) => {
        const clean = word.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '').toLowerCase();
        const hasHint = Boolean(vocabHints?.[clean]);
        return (
          <React.Fragment key={`${pIdx}-${wIdx}`}>
            <span
              onClick={() => handleTapSingleWord(word, para)}
              className={`cursor-pointer rounded px-0.5 hover:bg-blush-soft ${
                hasHint ? 'underline decoration-dotted decoration-sage underline-offset-4' : ''
              }`}
            >
              {word}
            </span>{' '}
          </React.Fragment>
        );
      });
    }

    const pattern = new RegExp(`(${sorted.map((h) => escapeRegExp(h.quote)).join('|')})`, 'gi');
    const segments = para.split(pattern);

    return segments.map((seg, sIdx) => {
      if (!seg) return null;
      const matchedHl = sorted.find((h) => h.quote.toLowerCase() === seg.toLowerCase());
      if (matchedHl) {
        const markCls =
          matchedHl.color === 'butter'
            ? 'bg-butter-soft border-b-2 border-butter text-ink'
            : 'bg-blush-soft border-b-2 border-blush text-ink';
        const dotCls = matchedHl.color === 'butter' ? 'bg-butter' : 'bg-blush';
        return (
          <mark
            key={`${pIdx}-hl-${sIdx}`}
            onClick={(e) => handleOpenHighlightPopover(matchedHl, e)}
            className={`cursor-pointer rounded px-1 py-0.5 inline-flex items-baseline gap-0.5 ${markCls}`}
            title={matchedHl.note || t('Chạm để xem hoặc thêm ghi chú', 'Tap to view or add a note')}
          >
            <span>{seg}</span>
            {matchedHl.note && (
              <span
                className={`inline-block w-1.5 h-1.5 rounded-full self-start mt-1 shrink-0 ${dotCls}`}
                aria-label="Has note"
              />
            )}
          </mark>
        );
      }

      return seg.split(/(\s+)/).map((tok, tIdx) => {
        if (/^\s+$/.test(tok)) return <React.Fragment key={`${pIdx}-${sIdx}-${tIdx}`}>{tok}</React.Fragment>;
        const clean = tok.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '').toLowerCase();
        const hasHint = Boolean(vocabHints?.[clean]);
        return (
          <span
            key={`${pIdx}-${sIdx}-${tIdx}`}
            onClick={() => handleTapSingleWord(tok, para)}
            className={`cursor-pointer rounded hover:bg-blush-soft ${
              hasHint ? 'underline decoration-dotted decoration-sage underline-offset-4' : ''
            }`}
          >
            {tok}
          </span>
        );
      });
    });
  };

  return (
    <div className="space-y-3">
      {/* Compact Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Highlighter className="w-3.5 h-3.5 text-butter-deep dark:text-butter" />
          {t('Bôi đen cụm từ hoặc chạm từ bất kỳ để Highlight / Ghi chú / Lưu SRS', 'Highlight any phrase or tap a word to Mark / Note / Save to SRS')}
        </span>
        {highlights.length > 0 && (
          <span className="font-mono text-sage">
            {highlights.length} {t('đoạn đã đánh dấu', 'highlights')}
          </span>
        )}
      </div>

      {/* Compact Static Floating Action Toolbar when Text is Selected */}
      {selectionQuote && (
        <div className="rounded-2xl bg-surface border border-sage-border shadow-cozy p-3 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="text-xs text-ink">
              <span className="text-muted">{t('Đang chọn:', 'Selected:')}</span>{' '}
              <strong className="text-sage">“{selectionQuote}”</strong>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectionQuote(null);
                setNoteInputOpen(false);
              }}
              className="text-muted hover:text-ink"
              aria-label="Close highlight bar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => saveHighlight('butter')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-display font-bold bg-butter-soft border border-butter-border text-butter-deep dark:text-butter active:scale-95"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-butter" />
              {t('Vàng bơ (Dẫn chứng)', 'Butter (Evidence)')}
            </button>

            <button
              type="button"
              onClick={() => saveHighlight('blush')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-display font-bold bg-blush-soft border border-blush-border text-blush active:scale-95"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-blush" />
              {t('Hồng blush (Cụm hay)', 'Blush (Paraphrase)')}
            </button>

            <button
              type="button"
              onClick={() => setNoteInputOpen((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-display font-bold bg-subtle border border-line text-ink hover:border-sage active:scale-95"
            >
              <StickyNote className="w-3.5 h-3.5 text-sage" />
              {t('Thêm ghi chú', 'Add Note')}
            </button>

            <button
              type="button"
              onClick={() => {
                onSaveToSrs(selectionQuote, selectionContext);
                setSelectionQuote(null);
                setNoteInputOpen(false);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-display font-bold bg-sage text-white border border-sage-deep active:scale-95"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              {t('Lưu vào SRS', 'Save to SRS')}
            </button>
          </div>

          {noteInputOpen && (
            <div className="flex flex-col sm:flex-row gap-2 pt-1.5 border-t border-line">
              <div className="inline-flex rounded-xl bg-subtle p-0.5 border border-line shrink-0 self-start">
                <button
                  type="button"
                  onClick={() => setNoteColor('butter')}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold ${
                    noteColor === 'butter' ? 'bg-butter text-white' : 'text-muted'
                  }`}
                >
                  {t('Vàng', 'Butter')}
                </button>
                <button
                  type="button"
                  onClick={() => setNoteColor('blush')}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold ${
                    noteColor === 'blush' ? 'bg-blush text-white' : 'text-muted'
                  }`}
                >
                  {t('Hồng', 'Blush')}
                </button>
              </div>
              <input
                type="text"
                className="input-field py-1.5 text-xs flex-1"
                placeholder={t('Nhập ghi chú ngắn (VD: paraphrase của "reduce waste")...', 'Short note (e.g., paraphrase of "reduce waste")...')}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                autoFocus
              />
              <button
                type="button"
                onClick={() => saveHighlight(noteColor, noteDraft)}
                className="btn-primary py-1.5 text-xs shrink-0"
              >
                {t('Lưu màu & Note', 'Save')}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main Highlightable Paragraphs */}
      <div className="space-y-3.5 text-[15px] leading-7 text-ink max-w-[68ch]">
        {paragraphs.map((para, pIdx) => (
          <p
            key={pIdx}
            onMouseUp={() => captureSelection(para)}
            onTouchEnd={() => captureSelection(para)}
          >
            {renderParagraph(para, pIdx)}
          </p>
        ))}
      </div>

      {/* Inline Popover when Clicking an Existing Highlight */}
      {activeHighlight && (
        <div
          className={`rounded-2xl p-3.5 border shadow-cozy space-y-2 ${
            activeHighlight.color === 'butter'
              ? 'bg-butter-soft border-butter-border'
              : 'bg-blush-soft border-blush-border'
          }`}
        >
          <div className="flex items-start justify-between gap-2 text-xs">
            <div>
              <span className="font-display font-extrabold text-ink">“{activeHighlight.quote}”</span>
              <span className="ml-2 text-[10px] font-bold uppercase text-muted">
                {activeHighlight.color === 'butter' ? t('Dẫn chứng / Từ khóa', 'Evidence') : t('Cụm từ hay / Paraphrase', 'Useful Phrase')}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleDeleteHighlight(activeHighlight.id)}
                className="p-1 rounded-lg text-coral hover:bg-surface"
                title={t('Xóa highlight', 'Delete highlight')}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveHighlightId(null)}
                className="p-1 rounded-lg text-muted hover:text-ink"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              className="input-field py-1.5 text-xs flex-1 bg-surface"
              placeholder={t('Thêm hoặc sửa ghi chú cho đoạn này...', 'Add or edit note for this highlight...')}
              value={editNoteText}
              onChange={(e) => setEditNoteText(e.target.value)}
            />
            <button type="button" onClick={handleUpdateHighlightNote} className="btn-primary py-1.5 text-xs shrink-0">
              {t('Lưu Note', 'Save Note')}
            </button>
          </div>
        </div>
      )}

      {/* Compact List of Saved Highlights & Notes for Easy 1-Thumb Review */}
      {highlights.length > 0 && (
        <div className="pt-2 border-t border-line space-y-1.5">
          <div className="text-[11px] font-display font-bold text-muted">
            {t('Ghi chú & Highlight đã lưu trong bài này (tự đồng bộ Gist):', 'Saved Highlights & Notes (auto-synced to Gist):')}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {highlights.map((hl) => (
              <button
                key={hl.id}
                type="button"
                onClick={(e) => handleOpenHighlightPopover(hl, e)}
                className={`text-left px-2.5 py-1 rounded-xl text-xs border inline-flex items-center gap-1.5 ${
                  hl.color === 'butter'
                    ? 'bg-butter-soft border-butter-border text-ink'
                    : 'bg-blush-soft border-blush-border text-ink'
                }`}
              >
                <span className={`w-2 h-2 rounded-full shrink-0 ${hl.color === 'butter' ? 'bg-butter' : 'bg-blush'}`} />
                <span className="font-semibold">{hl.quote}</span>
                {hl.note && <span className="text-[11px] text-muted">— {hl.note}</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
