import React, { useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  Check,
  Copy,
  Settings,
  Sparkles,
  Volume2,
  WifiOff,
  X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  DEFAULT_GEMINI_MODEL,
  GEMINI_API_KEY_URL,
  saveAiMistakeToErrorLog,
  type AiGradeResult,
  type AiMistakeItem
} from '../services/geminiGrader';
import type { ErrorTab } from '../types/models';
import { speakText } from '../utils/tts';

interface AiGradeResultCardProps {
  result: AiGradeResult;
  defaultErrorTab?: ErrorTab;
  onClose?: () => void;
  onApplyImproved?: (improvedText: string) => void;
  applyLabel?: string;
}

/**
 * Clean, high-contrast structured AI grading result card:
 * - Works on Botanical & Eastern Warrior skins (Light & Dark), 100% static
 * - Anti-collision colors: line-through burnt-orange wrong -> emerald #4F9A74 right
 * - 1-tap "+ Lưu vào Sổ lỗi sai" per mistake (deduplicated & tombstone-safe)
 */
export const AiGradeResultCard: React.FC<AiGradeResultCardProps> = ({
  result,
  defaultErrorTab = 'mistake',
  onClose,
  onApplyImproved,
  applyLabel
}) => {
  const { settings, t, isWarrior, showToast } = useApp();
  const [savedKeys, setSavedKeys] = useState<Record<string, boolean>>({});
  const [copiedImproved, setCopiedImproved] = useState(false);

  const handleSaveMistake = async (m: AiMistakeItem, idx: number) => {
    const key = `${idx}-${m.wrong}-${m.right}`;
    const res = await saveAiMistakeToErrorLog({
      trackId: settings.activeTrack,
      mistake: m,
      tab: defaultErrorTab
    });
    setSavedKeys((prev) => ({ ...prev, [key]: true }));
    if (res.duplicate) {
      showToast(t('Lỗi này đã có sẵn trong Sổ lỗi sai rồi.', 'Already exists in Error Log.'), 'blush');
    } else if (res.saved) {
      showToast(t('Đã lưu vào Sổ lỗi sai (sẵn sàng cho Warmup 2p)!', 'Saved to Active Error Log!'), 'sage');
    }
  };

  const handleCopyImproved = async () => {
    if (!result.improvedVersion) return;
    try {
      await navigator.clipboard.writeText(result.improvedVersion);
      setCopiedImproved(true);
      window.setTimeout(() => setCopiedImproved(false), 1800);
    } catch {
      showToast(t('Trình duyệt chặn copy tự động.', 'Clipboard blocked.'), 'coral');
    }
  };

  return (
    <div
      className={`${isWarrior ? 'rounded-xl' : 'rounded-2xl'} bg-surface border-2 border-sage-border p-4 space-y-3.5 shadow-cozy`}
    >
      {/* Top Score / Band Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full bg-sage-soft border border-sage-border text-sage">
            <Sparkles className="w-3 h-3 shrink-0" />
            {t('Kết quả chấm Gemini AI', 'Gemini AI Feedback')}
          </span>
          <div className="text-base sm:text-lg font-display font-tactical-num font-extrabold text-ink leading-snug">
            {result.scoreOrBand}
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-muted hover:text-ink hover:bg-subtle min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0"
            aria-label="Close AI result"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Criteria Breakdown (IELTS TR/CC/LR/GRA or 3 Speaking/IPA dimensions) */}
      {result.criteriaBreakdown && result.criteriaBreakdown.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {result.criteriaBreakdown.map((crit, idx) => (
            <div key={idx} className="rounded-xl bg-subtle border border-line p-2.5 space-y-0.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-display font-bold text-ink">{crit.label}</span>
                {crit.score && (
                  <span className="font-mono font-bold text-sage px-1.5 py-0.5 rounded-md bg-sage-soft border border-sage-border text-[11px]">
                    {crit.score}
                  </span>
                )}
              </div>
              {crit.noteVi && <p className="text-[11px] text-muted leading-relaxed">{crit.noteVi}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Vietnamese Summary */}
      <div className="rounded-xl bg-subtle/85 border border-line p-3 text-xs sm:text-sm text-ink leading-relaxed">
        {result.summaryVi}
      </div>

      {/* Concrete Mistakes List with Anti-Collision Styling + 1-Tap Save to Error Log */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-display font-bold text-ink">
            {result.mistakes.length > 0
              ? t(`Chi tiết lỗi cần sửa (${result.mistakes.length})`, `Key Fixes (${result.mistakes.length})`)
              : t('Không phát hiện lỗi nghiêm trọng!', 'No major errors found!')}
          </span>
          {result.mistakes.length > 0 && (
            <span className="text-[11px] text-muted">
              {t('Chạm để đẩy vào Sổ lỗi sai', 'Tap to save to Error Log')}
            </span>
          )}
        </div>

        {result.mistakes.length > 0 && (
          <div className="space-y-2">
            {result.mistakes.map((m, idx) => {
              const key = `${idx}-${m.wrong}-${m.right}`;
              const isSaved = Boolean(savedKeys[key]);
              return (
                <div
                  key={key}
                  className="rounded-xl bg-subtle border border-line p-3 space-y-2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1 flex-1 min-w-[180px]">
                      <span className="inline-block text-[10px] font-display font-bold px-2 py-0.5 rounded-full bg-butter-soft border border-butter-border text-butter-deep dark:text-butter">
                        {m.category}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm leading-relaxed pt-0.5">
                        {m.wrong && (
                          <>
                            <span className="grade-wrong-strike font-medium">{m.wrong}</span>
                            <span className="text-muted font-bold">→</span>
                          </>
                        )}
                        <span className="grade-correct-text font-bold">{m.right}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isSaved}
                      onClick={() => handleSaveMistake(m, idx)}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-display font-bold border transition-colors ${
                        isSaved
                          ? 'grade-correct-box'
                          : 'bg-surface border-sage-border text-sage hover:bg-sage-soft'
                      }`}
                    >
                      {isSaved ? <Check className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
                      {isSaved ? t('Đã lưu', 'Saved') : t('+ Lưu vào Sổ lỗi sai', '+ Save to Error Log')}
                    </button>
                  </div>

                  {m.explanationVi && (
                    <p className="text-xs text-muted leading-relaxed">{m.explanationVi}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Improved Natural Version */}
      {result.improvedVersion && (
        <div className="rounded-xl grade-correct-box p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-display font-extrabold grade-correct-text">
              {t('Bản viết / nói lại tự nhiên hơn', 'Improved Natural Version')}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => speakText(result.improvedVersion)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface border border-line text-xs font-bold text-ink hover:border-sage"
                title={t('Nghe đọc mẫu', 'Listen')}
              >
                <Volume2 className="w-3.5 h-3.5 text-sage" />
                {t('Nghe', 'Play')}
              </button>
              <button
                type="button"
                onClick={handleCopyImproved}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface border border-line text-xs font-bold text-ink hover:border-sage"
              >
                {copiedImproved ? <Check className="w-3.5 h-3.5 text-sage" /> : <Copy className="w-3.5 h-3.5 text-muted" />}
                {copiedImproved ? t('Đã copy', 'Copied') : 'Copy'}
              </button>
              {onApplyImproved && (
                <button
                  type="button"
                  onClick={() => onApplyImproved(result.improvedVersion)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sage text-white text-xs font-bold"
                >
                  {applyLabel || t('Dùng câu này', 'Use this')}
                </button>
              )}
            </div>
          </div>
          <p className="text-xs sm:text-sm text-ink leading-relaxed whitespace-pre-wrap">
            {result.improvedVersion}
          </p>
        </div>
      )}
    </div>
  );
};

/** Compact error or missing-key / offline notice with inline quick-paste key & 1-tap link to Settings */
export const AiStatusBanner: React.FC<{
  error?: string | null;
  noKeyOrOffline?: boolean;
  isOffline?: boolean;
  onKeySaved?: () => void;
}> = ({ error, noKeyOrOffline, isOffline, onKeySaved }) => {
  const navigate = useNavigate();
  const { settings, updateSettings, showToast, t } = useApp();
  const [quickKey, setQuickKey] = useState('');

  if (error) {
    return (
      <div className="rounded-xl grade-wrong-box px-3.5 py-2.5 text-xs flex items-start gap-2 leading-relaxed">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
        <span>{error}</span>
      </div>
    );
  }

  if (noKeyOrOffline) {
    const handleQuickSaveKey = (e: React.FormEvent) => {
      e.preventDefault();
      const clean = quickKey.trim();
      if (clean.length < 10) {
        showToast(
          t('Khóa API quá ngắn — hãy dán trọn khóa AQ... hoặc AIza... từ Google AI Studio.', 'API key looks too short — paste the full AQ... or AIza... key from Google AI Studio.'),
          'coral'
        );
        return;
      }
      updateSettings({
        geminiApiKey: clean,
        geminiModel: settings.geminiModel || DEFAULT_GEMINI_MODEL
      });
      setQuickKey('');
      showToast(
        t('Đã lưu Gemini API Key trên trình duyệt này! Bấm nút Chấm AI ngay nhé.', 'Saved Gemini API Key in this browser! Tap Grade with AI now.'),
        'sage'
      );
      onKeySaved?.();
    };

    return (
      <div className="rounded-xl bg-subtle border border-line px-3.5 py-3 text-xs text-muted space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            {isOffline ? <WifiOff className="w-3.5 h-3.5 text-coral shrink-0" /> : <Sparkles className="w-3.5 h-3.5 text-blush shrink-0" />}
            {isOffline
              ? t('Đang ngoại tuyến — bạn vẫn có thể dùng "Copy Prompt" hoặc đợi có mạng để chấm AI trực tiếp.', 'Offline — use "Copy Prompt" or reconnect to grade with Gemini AI.')
              : t(
                  'Trình duyệt này chưa lưu Gemini API Key (khóa chỉ lưu cục bộ theo từng trình duyệt, không đẩy lên GitHub). Dán 1 lần ngay bên dưới để chấm luôn không mất bài:',
                  'This browser has no Gemini API Key saved yet (keys stay local per browser for security). Paste it once below to grade immediately without losing your draft/audio:'
                )}
          </span>
          {!isOffline && (
            <div className="flex items-center gap-1.5 shrink-0">
              <a
                href={GEMINI_API_KEY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface border border-line text-muted hover:text-ink font-display font-bold"
              >
                {t('Mở AI Studio ↗', 'AI Studio ↗')}
              </a>
              <button
                type="button"
                onClick={() => navigate('/library?section=gemini')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface border border-sage-border text-sage font-display font-bold"
              >
                <Settings className="w-3 h-3" />
                {t('Cài đặt AI', 'AI Settings')}
              </button>
            </div>
          )}
        </div>

        {!isOffline && (
          <form onSubmit={handleQuickSaveKey} className="flex flex-col sm:flex-row gap-2">
            <input
              type="password"
              value={quickKey}
              onChange={(e) => setQuickKey(e.target.value)}
              placeholder={t('Dán nhanh khóa AQ... hoặc AIza... tại đây rồi bấm Lưu', 'Quick-paste AQ... or AIza... key here & click Save')}
              className="input-field py-2 text-xs font-mono flex-1"
              autoComplete="off"
              spellCheck={false}
            />
            <button type="submit" disabled={!quickKey.trim()} className="btn-primary text-xs py-2 px-3.5 shrink-0 min-h-[38px]">
              <Check className="w-3.5 h-3.5" />
              {t('Lưu & Dùng ngay', 'Save & Use Now')}
            </button>
          </form>
        )}
      </div>
    );
  }

  return null;
};
