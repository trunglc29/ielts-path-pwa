import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ExternalLink, Pencil, Plus, Check, X } from 'lucide-react';
import { db } from '../db/database';
import type { ExternalLinkItem } from '../types/models';
import { useApp } from '../context/AppContext';

interface QuickLinksStripProps {
  context: 'today' | 'dictation' | 'reading' | 'speaking' | 'vocab' | 'grammar' | 'progress';
  title?: string;
}

export const QuickLinksStrip: React.FC<QuickLinksStripProps> = ({ context, title }) => {
  const { t, showToast } = useApp();
  const links = useLiveQuery(
    async () => {
      const all = await db.externalLinks.toArray();
      return all.filter((l) => l.contexts.includes(context));
    },
    [context],
    [] as ExternalLinkItem[]
  );

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [adding, setAdding] = useState(false);

  const startEdit = (link: ExternalLinkItem) => {
    setAdding(false);
    setEditingId(link.id);
    setEditTitle(link.title);
    setEditUrl(link.url);
  };

  const saveEdit = async (link: ExternalLinkItem) => {
    const cleanUrl = editUrl.trim();
    if (!cleanUrl) return;
    await db.externalLinks.put({
      ...link,
      title: editTitle.trim() || link.title,
      url: /^https?:\/\//i.test(cleanUrl) ? cleanUrl : `https://${cleanUrl}`
    });
    setEditingId(null);
    showToast(t('Đã cập nhật đường dẫn', 'Link updated'), 'sage');
  };

  const addNewLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = editTitle.trim();
    const cleanUrl = editUrl.trim();
    if (!cleanTitle || !cleanUrl) return;

    const item: ExternalLinkItem = {
      id: `link-custom-${Date.now()}`,
      title: cleanTitle,
      subtitle: t('Link cá nhân (Drive / PDF / Web)', 'Personal link (Drive / PDF / Web)'),
      url: /^https?:\/\//i.test(cleanUrl) ? cleanUrl : `https://${cleanUrl}`,
      category: 'custom',
      contexts: [context]
    };
    await db.externalLinks.put(item);
    setEditTitle('');
    setEditUrl('');
    setAdding(false);
    showToast(t('Đã thêm đường dẫn cá nhân', 'Personal link added'), 'sage');
  };

  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-muted">
          {title ?? t('Đường dẫn học ngoài liên quan', 'Related external study links')}
        </h3>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setAdding((v) => !v);
            setEditTitle('');
            setEditUrl('');
          }}
          className="inline-flex items-center gap-1 text-xs text-sage hover:underline"
        >
          <Plus className="w-3.5 h-3.5" />
          {t('Thêm link Drive / PDF', 'Add Drive / PDF link')}
        </button>
      </div>

      {adding && (
        <form onSubmit={addNewLink} className="card p-3 space-y-2">
          <input
            type="text"
            className="input-field"
            placeholder={t('Tên link (VD: PDF English Grammar in Use)', 'Link title (e.g. English Grammar in Use PDF)')}
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            required
          />
          <input
            type="text"
            className="input-field"
            placeholder="URL (https://drive.google.com/...)"
            value={editUrl}
            onChange={(e) => setEditUrl(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAdding(false)} className="btn-secondary text-xs py-1.5">
              {t('Hủy', 'Cancel')}
            </button>
            <button type="submit" className="btn-primary text-xs py-1.5">
              {t('Lưu link', 'Save link')}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {links.map((link) => {
          const isEditing = editingId === link.id;
          if (isEditing) {
            return (
              <div key={link.id} className="card p-3 space-y-2">
                <input
                  type="text"
                  className="input-field text-xs py-1.5"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
                <input
                  type="text"
                  className="input-field text-xs py-1.5"
                  value={editUrl}
                  onChange={(e) => setEditUrl(e.target.value)}
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="p-1.5 rounded-lg border border-line text-muted"
                    aria-label="Cancel edit"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => saveEdit(link)}
                    className="p-1.5 rounded-lg bg-sage text-white"
                    aria-label="Save edit"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div
              key={link.id}
              className="card px-3.5 py-2.5 flex items-center justify-between gap-2 hover:border-sage-border transition-colors"
            >
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-w-0 flex-1 group"
              >
                <div className="flex items-center gap-1.5 text-sm font-medium text-ink group-hover:text-sage truncate">
                  <span className="truncate">{link.title}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0 text-muted group-hover:text-sage" />
                </div>
                <p className="text-xs text-muted truncate mt-0.5">{link.subtitle}</p>
              </a>
              <button
                type="button"
                onClick={() => startEdit(link)}
                className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-subtle shrink-0"
                title={t('Sửa URL', 'Edit URL')}
                aria-label={`Edit ${link.title}`}
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};
