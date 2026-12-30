import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ExternalLink, FileAudio, Headphones, Plus, Trash2 } from 'lucide-react';
import { db } from '../db/database';
import { useApp } from '../context/AppContext';
import { SproutProgressArt } from './CozyArt';
import type { ImmersionItem } from '../types/models';
import { getLocalDateString } from '../utils/shiftEngine';

export const ImmersionPanel: React.FC = () => {
  const { settings, t, todayRecord, cumulativeHours, logImmersionMinutes, showToast } = useApp();

  const items = useLiveQuery(
    () => db.immersionItems.where('trackId').equals(settings.activeTrack).reverse().sortBy('createdAt'),
    [settings.activeTrack],
    [] as ImmersionItem[]
  );

  const [title, setTitle] = useState('');
  const [source, setSource] = useState<ImmersionItem['source']>('YouTube');
  const [url, setUrl] = useState('');
  const [minutes, setMinutes] = useState('20');
  const [transcript, setTranscript] = useState('');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);

  useEffect(() => {
    let objUrl: string | null = null;
    if (!playingAudioId) {
      setPlayingUrl(null);
      return;
    }
    db.audioAssets.get(playingAudioId).then((a) => {
      if (a) {
        objUrl = URL.createObjectURL(a.blob);
        setPlayingUrl(objUrl);
      }
    });
    return () => {
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [playingAudioId]);

  const todayImmersion = todayRecord?.immersionMinutes ?? 0;
  const dailyGoalPct = Math.min(100, Math.round((todayImmersion / 20) * 100));

  const handleQuickLog = async (mins: number) => {
    await logImmersionMinutes(mins);
    showToast(t(`Đã ghi nhận +${mins} phút Native Immersion hôm nay!`, `Logged +${mins}m Native Immersion today!`), 'sage');
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    let audioAssetId: string | undefined;
    if (audioFile) {
      audioAssetId = `imm-audio-${Date.now()}`;
      await db.audioAssets.put({
        id: audioAssetId,
        name: audioFile.name,
        mimeType: audioFile.type || 'audio/mpeg',
        blob: audioFile,
        createdAt: new Date().toISOString()
      });
    }
    const mins = Math.max(1, Number(minutes) || 15);
    await db.immersionItems.put({
      id: `imm-${Date.now()}`,
      trackId: settings.activeTrack,
      title: title.trim(),
      source: audioFile ? 'Local MP3' : source,
      url: url.trim() ? (/^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`) : undefined,
      audioAssetId,
      transcript: transcript.trim() || undefined,
      minutes: mins,
      date: getLocalDateString(),
      createdAt: new Date().toISOString()
    });
    await logImmersionMinutes(mins);
    setTitle('');
    setUrl('');
    setTranscript('');
    setAudioFile(null);
    showToast(t(`Đã lưu bài nghe thật & cộng +${mins} phút Immersion!`, `Saved native audio & logged +${mins}m!`), 'sage');
  };

  return (
    <div className="space-y-5">
      {/* Immersion Sprout Tracker (>= 20m/day goal) */}
      <section className="card p-5 space-y-4 border-sage-border">
        <div className="flex items-center gap-4">
          <SproutProgressArt percent={dailyGoalPct} className="w-16 h-16 shrink-0" />
          <div className="min-w-0 flex-1 space-y-1">
            <span className="inline-block text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full bg-sage-soft text-sage">
              Native Audio & Immersion Tracker
            </span>
            <h2 className="text-base font-extrabold text-ink">
              {t(`Hôm nay: ${todayImmersion}/20 phút tiếng Anh người thật`, `Today: ${todayImmersion}/20 min real native input`)}
            </h2>
            <p className="text-xs text-muted">
              {t(
                `Tổng Immersion tích lũy: ${(cumulativeHours.immersionMinutes / 60).toFixed(1)} giờ · Ưu tiên giọng thật thay vì chỉ TTS.`,
                `Total Immersion logged: ${(cumulativeHours.immersionMinutes / 60).toFixed(1)}h · Real human voices beat TTS.`
              )}
            </p>
          </div>
        </div>

        <div className="progress-track">
          <div className="progress-fill-sage" style={{ width: `${Math.max(dailyGoalPct > 0 ? 8 : 0, dailyGoalPct)}%` }} />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted">{t('Ghi nhanh phút nghe/đọc ngoài giờ:', 'Quick log outside listening/reading:')}</span>
          {[10, 20, 30].map((m) => (
            <button key={m} type="button" onClick={() => handleQuickLog(m)} className="btn-secondary text-xs py-1.5 px-3">
              +{m}{t('p', 'm')}
            </button>
          ))}
        </div>
      </section>

      {/* Add Native Audio / Local MP3 Item */}
      <form onSubmit={handleAddItem} className="card p-5 space-y-3">
        <div className="text-sm font-extrabold text-ink flex items-center gap-2">
          <Headphones className="w-4 h-4 text-sage" />
          {t('Lưu nguồn nghe thật (YouTube / Podcast / DOL / Study4 / MP3 cục bộ)', 'Add Native Audio (YouTube / Podcast / DOL / Study4 / Local MP3)')}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="text"
            className="input-field sm:col-span-2"
            placeholder={t('Tên bài nghe / video (VD: BBC 6 Minute English - Sleep)', 'Title (e.g. BBC 6 Minute English - Sleep)')}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <select
            className="input-field"
            value={source}
            onChange={(e) => setSource(e.target.value as ImmersionItem['source'])}
          >
            {(['YouTube', 'Podcast', 'DOL', 'Study4', 'Local MP3'] as const).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="text"
            className="input-field sm:col-span-2"
            placeholder={t('URL YouTube / Podcast / DOL / Study4 (tùy chọn)', 'YouTube / Podcast / DOL / Study4 URL (optional)')}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <input
            type="number"
            min={1}
            max={180}
            className="input-field font-mono"
            placeholder={t('Phút', 'Min')}
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs text-muted inline-flex items-center gap-2">
            <FileAudio className="w-4 h-4 text-sage" />
            <span>{t('MP3 cục bộ (tùy chọn):', 'Local MP3 (optional):')}</span>
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => setAudioFile(e.target.files?.[0] ?? null)}
              className="text-xs"
            />
          </label>
        </div>

        <textarea
          rows={2}
          className="input-field text-xs"
          placeholder={t('Ghi chú / transcript ngắn đi kèm (tùy chọn)...', 'Optional notes or short transcript...')}
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
        />

        <div className="flex justify-end">
          <button type="submit" className="btn-primary text-xs">
            <Plus className="w-3.5 h-3.5" />
            {t('Lưu & cộng phút Immersion', 'Save & log minutes')}
          </button>
        </div>
      </form>

      {/* Saved Native Audio List */}
      <div className="space-y-2.5">
        {items.map((item) => (
          <article key={item.id} className="card p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full bg-sage-soft text-sage">
                    {item.source}
                  </span>
                  <span className="text-[11px] font-mono text-muted">
                    {item.minutes}p · {item.date}
                  </span>
                </div>
                <div className="text-sm font-bold text-ink mt-1">{item.title}</div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-subtle text-sage hover:bg-sage-soft"
                    aria-label="Open link"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                {item.audioAssetId && (
                  <button
                    type="button"
                    onClick={() => setPlayingAudioId(playingAudioId === item.audioAssetId ? null : item.audioAssetId!)}
                    className="px-2.5 py-1.5 rounded-xl bg-sage-soft text-sage text-xs font-bold"
                  >
                    {playingAudioId === item.audioAssetId ? t('Ẩn MP3', 'Hide MP3') : t('Phát MP3', 'Play MP3')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => db.immersionItems.delete(item.id)}
                  className="p-2 rounded-xl text-muted hover:text-coral"
                  aria-label="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            {playingAudioId === item.audioAssetId && playingUrl && (
              <audio controls src={playingUrl} className="w-full h-9" />
            )}
            {item.transcript && <p className="text-xs text-muted leading-relaxed whitespace-pre-wrap">{item.transcript}</p>}
          </article>
        ))}
      </div>
    </div>
  );
};
