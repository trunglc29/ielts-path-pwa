import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AudioLines,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileAudio,
  Flame,
  Gauge,
  Globe,
  Headphones,
  ImagePlus,
  Lightbulb,
  Lock,
  Maximize2,
  Mic,
  Pause,
  PenLine,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Volume2
} from 'lucide-react';
import { db } from '../db/database';
import { useApp } from '../context/AppContext';
import { QuickLinksStrip } from '../components/QuickLinksStrip';
import { FourStepCycleBar } from '../components/FourStepCycleBar';
import { PronunciationLab } from '../components/PronunciationLab';
import { ImmersionPanel } from '../components/ImmersionPanel';
import { IdeaBankPanel } from '../components/IdeaBankPanel';
import { CassetteWaveformArt } from '../components/BotanicalIllustrations';
import {
  commitQuestionBreakdownsToDb,
  QuestionTypeBreakdownPicker
} from '../components/QuestionTypeDiagnostics';
import { HighlightableTextBlock } from '../components/HighlightableTextBlock';
import { AiGradeResultCard, AiStatusBanner } from '../components/AiGradeResultCard';
import {
  explainDictationMisses,
  gradeSpeakingOrIpa,
  gradeWritingOrGrammar,
  hasGeminiKey,
  isOnline,
  pickLightweightAudioMimeType,
  type AiGradeResult
} from '../services/geminiGrader';
import { WRITING_PROMPTS } from '../data/seedPractice';
import { BAND_DESCRIPTORS_FULL } from '../data/seedLevelGate';
import { TASK1_TREND_REFERENCE } from '../data/seedIntensive';
import type {
  DictationLesson,
  ExternalLinkItem,
  IdeaCard,
  PracticeExamScope,
  QuestionTypeEntry,
  ReadingPassage,
  SpeakingPrompt,
  VisualAsset,
  VocabCard,
  WritingChecklist,
  WritingEntry
} from '../types/models';
import { diffDictation } from '../utils/diff';
import { speakText, stopSpeaking } from '../utils/tts';
import { getLocalDateString } from '../utils/shiftEngine';
import { buildBoldContextSentence, extractContextSentence } from '../utils/levelGate';
import { buildAiFeedbackPrompt } from '../utils/aiPrompts';

type SkillTab = 'dictation' | 'ipa' | 'speaking' | 'reading' | 'writing' | 'immersion' | 'ideas';
const VALID_TABS: SkillTab[] = ['dictation', 'ipa', 'speaking', 'reading', 'writing', 'immersion', 'ideas'];

interface SpeechRecLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'is', 'am', 'are', 'was', 'were', 'be', 'been', 'it', 'i', 'you', 'he', 'she', 'we',
  'they', 'that', 'this', 'my', 'your', 'our', 'their', 'have', 'has', 'had', 'do', 'does',
  'so', 'as', 'if', 'not', 'very', 'just', 'can', 'will', 'would', 'about', 'from', 'by'
]);

function formatSec(sec: number): string {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.max(0, sec) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function analyzeSpokenMetrics(text: string, durationSec: number): { words: number; wpm: number; repeated: Array<{ word: string; count: number }> } {
  const cleaned = text
    .toLowerCase()
    .replace(/[^a-z'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const words = cleaned.length;
  const mins = Math.max(durationSec, 5) / 60;
  const wpm = words > 0 ? Math.round(words / mins) : 0;

  const freq = new Map<string, number>();
  for (const w of cleaned) {
    if (w.length < 3 || STOP_WORDS.has(w)) continue;
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  const repeated = [...freq.entries()]
    .filter(([, c]) => c >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word, count]) => ({ word, count }));

  return { words, wpm, repeated };
}

export const PracticePage: React.FC = () => {
  const { t, toggleZenMode, zenMode } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as SkillTab) || 'dictation';
  const [activeTab, setActiveTab] = useState<SkillTab>(
    VALID_TABS.includes(initialTab) ? initialTab : 'dictation'
  );

  useEffect(() => {
    const param = searchParams.get('tab') as SkillTab | null;
    if (param && VALID_TABS.includes(param)) {
      setActiveTab(param);
    }
  }, [searchParams]);

  const switchTab = (tab: SkillTab) => {
    stopSpeaking();
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs text-muted">
            {t(
              'Luyện sâu 4 kỹ năng + IPA + Nghe giọng thật + Kho ý tưởng (Làm → Chữa → Học → Lặp lại)',
              'Intensive 4-Skill Studio + IPA Lab + Native Immersion + Idea Bank'
            )}
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink mt-0.5">
            {t('Phòng luyện Intensive', 'Intensive Practice Studio')}
          </h1>
        </div>

        <button
          type="button"
          onClick={toggleZenMode}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-display font-bold border transition-all active:scale-95 ${
            zenMode
              ? 'bg-sage text-white border-sage'
              : 'bg-surface border-line text-muted hover:text-sage hover:border-sage-border'
          }`}
        >
          <Maximize2 className="w-3.5 h-3.5" />
          {zenMode ? t('Đang bật Zen', 'Zen Active') : t('Zen Focus Mode', 'Zen Focus Mode')}
        </button>
      </div>

      {/* 7 Cozy Sub-tabs (scrollable horizontally on narrow phones, clean flex-wrap on larger screens) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 sm:flex-wrap sm:overflow-visible">
        {(
          [
            { id: 'dictation', label: 'Dictation', icon: Headphones, tone: 'sage' },
            { id: 'ipa', label: 'IPA Lab', icon: AudioLines, tone: 'blush' },
            { id: 'speaking', label: 'Speaking', icon: Mic, tone: 'blush' },
            { id: 'reading', label: 'Reading', icon: BookOpen, tone: 'sage' },
            { id: 'writing', label: 'Writing', icon: PenLine, tone: 'butter' },
            { id: 'immersion', label: 'Immersion', icon: Globe, tone: 'sage' },
            { id: 'ideas', label: 'Idea Bank', icon: Lightbulb, tone: 'butter' }
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          const activeCls =
            tab.tone === 'blush'
              ? 'bg-blush-soft text-blush border-blush'
              : tab.tone === 'butter'
                ? 'bg-butter-soft text-butter-deep dark:text-butter border-butter'
                : 'bg-sage-soft text-sage border-sage';
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTab(tab.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 py-2 px-3.5 rounded-2xl text-xs font-display font-bold border transition-all active:scale-95 ${
                active ? `${activeCls} border-b-2` : 'bg-surface text-muted hover:text-ink border-line'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'dictation' && <DictationStudio />}
      {activeTab === 'ipa' && <PronunciationLab />}
      {activeTab === 'speaking' && <SpeakingStudio />}
      {activeTab === 'reading' && <ReadingStudio />}
      {activeTab === 'writing' && <WritingStudio />}
      {activeTab === 'immersion' && <ImmersionPanel />}
      {activeTab === 'ideas' && <IdeaBankPanel />}
    </div>
  );
};

/* ---------------- Helper: AI Feedback Action Bar (Direct Gemini Grader + Offline Prompt Fallback) ---------------- */

const AiPromptActionBar: React.FC<{
  skill: 'writing' | 'speaking';
  promptTopic: string;
  userText: string;
  stretchText?: string;
  taskType?: 'stage1' | 'task1' | 'task2';
  audioBlob?: Blob | null;
  imageBlob?: Blob | null;
}> = ({ skill, promptTopic, userText, stretchText, taskType, audioBlob, imageBlob }) => {
  const { settings, t, levelGate, showToast } = useApp();
  const notebookLink = useLiveQuery(
    () => db.externalLinks.get('link-nlm-grammar'),
    [],
    undefined as ExternalLinkItem | undefined
  );

  const activeStage = levelGate.highestUnlockedStage;
  const [strictExaminer, setStrictExaminer] = useState(activeStage >= 2);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AiGradeResult | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiNoticeOpen, setAiNoticeOpen] = useState(false);

  useEffect(() => {
    setStrictExaminer(activeStage >= 2);
  }, [activeStage]);

  useEffect(() => {
    setAiResult(null);
    setAiError(null);
    setAiNoticeOpen(false);
  }, [promptTopic, taskType]);

  const onlineNow = isOnline();
  const keyReady = hasGeminiKey(settings.geminiApiKey);
  const canGradeDirectly =
    skill === 'speaking' ? Boolean(audioBlob || userText.trim()) : Boolean(userText.trim());

  const stageBadge = strictExaminer
    ? t(
        'Strict AI Examiner: Chấm đúng chuẩn Band Descriptors (TR/TA · CC · LR · GRA), không nương tay + tự đính kèm lỗi hay lặp từ Sổ lỗi sai',
        'Strict AI Examiner: Official Band Descriptors (TR/TA · CC · LR · GRA), zero sugarcoating + Error Log weaknesses'
      )
    : t(
        'Stage 1 (A2 → B1): Sửa lỗi nền tảng (thì, a/an/the, giới từ, trật tự từ) + tự nhắc lỗi cũ từ Sổ lỗi sai',
        'Stage 1 (A2 → B1): Core accuracy fixes + recurring Error Log checks (no forced C1–C2)'
      );

  const handleDirectGeminiGrade = async () => {
    if (!canGradeDirectly) return;
    setAiError(null);
    setAiNoticeOpen(false);
    if (!isOnline() || !hasGeminiKey(settings.geminiApiKey)) {
      setAiNoticeOpen(true);
      return;
    }

    const effectiveStage = activeStage >= 2 && !strictExaminer ? 1 : activeStage;
    setAiLoading(true);
    try {
      const res =
        skill === 'speaking'
          ? await gradeSpeakingOrIpa({
              apiKey: settings.geminiApiKey!,
              model: settings.geminiModel,
              stage: effectiveStage,
              trackId: settings.activeTrack,
              mode: 'speaking',
              promptTopic,
              transcript: userText,
              stretchText,
              audioBlob
            })
          : await gradeWritingOrGrammar({
              apiKey: settings.geminiApiKey!,
              model: settings.geminiModel,
              stage: effectiveStage,
              trackId: settings.activeTrack,
              mode: taskType || (effectiveStage >= 2 ? 'task2' : 'stage1'),
              promptTopic,
              userText,
              stretchText,
              imageBlob
            });
      setAiResult(res);
    } catch (err) {
      setAiError((err as Error).message || t('Không thể chấm bài bằng Gemini AI.', 'Could not grade with Gemini AI.'));
    } finally {
      setAiLoading(false);
    }
  };

  const handleCopyPrompt = async () => {
    const promptText = buildAiFeedbackPrompt({
      skill,
      stage: activeStage,
      promptTopic,
      userText,
      stretchText,
      strictExaminer,
      taskType
    });
    try {
      await navigator.clipboard.writeText(promptText);
      showToast(
        strictExaminer
          ? t('Đã copy Strict Examiner Prompt! Dán sang Gemini / NotebookLM để chấm gắt.', 'Strict Examiner prompt copied!')
          : t('Đã copy Prompt sửa bài! Dán sang NotebookLM hoặc Gemini ngay.', 'AI feedback prompt copied!'),
        'blush'
      );
    } catch {
      showToast(t('Trình duyệt chặn copy tự động — hãy copy thủ công.', 'Clipboard blocked — please copy manually.'), 'coral');
    }
  };

  const directBtnLabel = aiLoading
    ? skill === 'speaking' && audioBlob
      ? t('Đang gửi Audio cho Gemini...', 'Analyzing audio...')
      : imageBlob
        ? t('Đang chấm kèm ảnh biểu đồ...', 'Grading with chart...')
        : t('Đang chấm bằng Gemini...', 'Grading with Gemini...')
    : skill === 'speaking' && audioBlob
      ? t('✨ Chấm / Sửa bằng AI (Audio thật)', '✨ Grade with AI (Real Audio)')
      : imageBlob
        ? t('✨ Chấm / Sửa bằng AI (kèm ảnh biểu đồ)', '✨ Grade with AI (with Chart)')
        : t('✨ Chấm / Sửa bằng AI', '✨ Grade with AI');

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-blush-soft/55 border border-blush-border p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="text-xs font-display font-bold text-blush flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              {strictExaminer
                ? t('Gemini AI Grader · Strict IELTS Examiner', 'Gemini AI Grader · Strict IELTS Examiner')
                : t('Gemini AI Grader · Chấm & Sửa bài trực tiếp', 'Gemini AI Grader · Direct Feedback')}
            </div>
            <p className="text-[11px] text-muted mt-0.5 leading-relaxed">{stageBadge}</p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {activeStage >= 2 && (
              <button
                type="button"
                onClick={() => setStrictExaminer((v) => !v)}
                className={`px-2.5 py-2 min-h-[40px] rounded-full text-[11px] font-display font-bold border ${
                  strictExaminer
                    ? 'bg-coral-soft border-coral-border text-coral'
                    : 'bg-surface border-line text-muted'
                }`}
              >
                {strictExaminer ? t('Giám khảo gắt: BẬT', 'Strict Examiner: ON') : t('Chế độ cơ bản', 'Basic Mode')}
              </button>
            )}

            <button
              type="button"
              onClick={handleDirectGeminiGrade}
              disabled={!canGradeDirectly || aiLoading}
              className="btn-primary text-xs min-h-[44px] px-3.5"
            >
              {aiLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {directBtnLabel}
            </button>

            <button
              type="button"
              onClick={handleCopyPrompt}
              disabled={!userText.trim()}
              className={
                onlineNow && keyReady
                  ? 'btn-secondary text-xs min-h-[44px] px-3'
                  : 'btn-primary bg-blush border-b-blush-deep text-white text-xs min-h-[44px] px-3'
              }
            >
              <Copy className="w-3.5 h-3.5" />
              {t('Copy Prompt chấm AI', 'Copy AI Prompt')}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-blush-border/60 text-xs">
          <a
            href={notebookLink?.url || 'https://notebooklm.google.com/'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface border border-line text-ink hover:border-sage"
          >
            <span>{t('Mở NotebookLM', 'Open NotebookLM')}</span>
            <ExternalLink className="w-3 h-3 text-muted" />
          </a>
          <a
            href="https://gemini.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface border border-line text-ink hover:border-sage"
          >
            <span>{t('Mở Gemini', 'Open Gemini')}</span>
            <ExternalLink className="w-3 h-3 text-muted" />
          </a>
        </div>
      </div>

      {(aiError || aiNoticeOpen || !onlineNow || !keyReady) && (
        <AiStatusBanner
          error={aiError}
          noKeyOrOffline={aiNoticeOpen || !onlineNow || !keyReady}
          isOffline={!onlineNow}
        />
      )}

      {aiResult && (
        <AiGradeResultCard
          result={aiResult}
          defaultErrorTab="mistake"
          onClose={() => setAiResult(null)}
        />
      )}
    </div>
  );
};

/* ---------------- 1. STRICT DICTATION & EXAM LISTENING STUDIO ---------------- */

const DictationStudio: React.FC = () => {
  const { settings, t, zenMode, levelGate, markStepCompleted, saveReviewCycle, completeQuestNode, adjustActiveLevel, shiftContext, setWarmupOpen, showToast } = useApp();
  const allLessons = useLiveQuery(
    () => db.dictationLessons.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as DictationLesson[]
  );

  const lessons = useMemo(
    () => allLessons.filter((l) => (l.requiredStage ?? l.stage ?? 1) <= levelGate.highestUnlockedStage),
    [allLessons, levelGate.highestUnlockedStage]
  );

  const [selectedId, setSelectedId] = useState<string>('');
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [speed, setSpeed] = useState<number>(1.0);
  const [strictMode, setStrictMode] = useState<boolean>(settings.intensityMode === 'fast-track');
  const [examNoRewind, setExamNoRewind] = useState<boolean>(false);
  const [listenScope, setListenScope] = useState<'single-section' | 'full-listening'>('single-section');
  const [listenExamSec, setListenExamSec] = useState<number>(10 * 60);
  const [listenTimerRunning, setListenTimerRunning] = useState<boolean>(false);
  const [listenDiagOpen, setListenDiagOpen] = useState<boolean>(false);
  const [listenBreakdowns, setListenBreakdowns] = useState<QuestionTypeEntry[]>([]);
  const [listenErrorNote, setListenErrorNote] = useState<string>('');
  const [playedSentenceKeys, setPlayedSentenceKeys] = useState<Record<string, number>>({});
  const [input, setInput] = useState('');
  const [checked, setChecked] = useState(false);
  const [learnedLesson, setLearnedLesson] = useState(false);
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);

  const [pickedWord, setPickedWord] = useState<string | null>(null);
  const [pickedMeaning, setPickedMeaning] = useState('');

  // Gemini AI explanation for dictation listening misses
  const [dictAiLoading, setDictAiLoading] = useState(false);
  const [dictAiResult, setDictAiResult] = useState<AiGradeResult | null>(null);
  const [dictAiError, setDictAiError] = useState<string | null>(null);
  const [dictAiNoticeOpen, setDictAiNoticeOpen] = useState(false);

  const resetDictAi = () => {
    setDictAiResult(null);
    setDictAiError(null);
    setDictAiNoticeOpen(false);
  };

  const [uploadOpen, setUploadOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customTranscript, setCustomTranscript] = useState('');
  const [customFile, setCustomFile] = useState<File | null>(null);

  const activeLesson = useMemo(
    () => lessons.find((l) => l.id === selectedId) ?? lessons[0],
    [lessons, selectedId]
  );

  useEffect(() => {
    let url: string | null = null;
    if (!activeLesson?.customAudioId) {
      setCustomAudioUrl(null);
      return;
    }
    db.audioAssets.get(activeLesson.customAudioId).then((asset) => {
      if (asset) {
        url = URL.createObjectURL(asset.blob);
        setCustomAudioUrl(url);
      }
    });
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [activeLesson?.customAudioId]);

  useEffect(() => {
    if (!listenTimerRunning) return;
    const id = window.setInterval(() => {
      setListenExamSec((prev) => {
        if (prev <= 1) {
          setListenTimerRunning(false);
          showToast(t('Hết giờ Listening Exam! Hãy gắn lỗi dạng câu hỏi để bắt bệnh nhé.', 'Listening Exam timer finished! Tag missed question types below.'), 'coral');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [listenTimerRunning, showToast, t]);

  const handleSaveListeningDiag = async () => {
    if (listenBreakdowns.length === 0 && !listenErrorNote.trim()) return;
    const now = new Date().toISOString();
    if (listenBreakdowns.length > 0) {
      await commitQuestionBreakdownsToDb(listenBreakdowns);
    }
    if (listenErrorNote.trim()) {
      await db.errorLogs.put({
        id: `listen-mini-${Date.now()}`,
        trackId: settings.activeTrack,
        tab: 'dictation',
        wrongText: `[${listenScope === 'single-section' ? '1 Section 10m' : 'Full 4 Sections 30m'}] ${activeLesson?.title ?? 'Listening'}`,
        rightText: listenErrorNote.trim(),
        tag: 'Spelling',
        noteVi: 'Rút ra từ phiên Listening bấm giờ (Exam Mode)',
        createdAt: now,
        reviewCount: 0
      });
    }
    setListenBreakdowns([]);
    setListenErrorNote('');
    setListenDiagOpen(false);
    showToast(t('Đã ghi kết quả Listening vào Bảng Bắt bệnh & Sổ lỗi!', 'Saved Listening results to Diagnostics & Error Log!'), 'sage');
  };

  const currentSentence = activeLesson?.sentences[sentenceIdx] ?? '';
  const sentenceKey = `${activeLesson?.id ?? 'none'}-${sentenceIdx}`;
  const playCount = playedSentenceKeys[sentenceKey] ?? 0;
  const playLockedByExam = examNoRewind && playCount >= 1;

  const diffResult = useMemo(
    () => (checked && currentSentence ? diffDictation(currentSentence, input, strictMode) : null),
    [checked, currentSentence, input, strictMode]
  );

  const handlePlaySentence = (rateOverride?: number) => {
    if (playLockedByExam) {
      showToast(t('Exam Mode: Chỉ được nghe đúng 1 lượt như thi IELTS thật!', 'Exam Mode: Only 1 play allowed per sentence!'), 'coral');
      return;
    }
    const r = rateOverride ?? speed;
    setSpeed(r);
    speakText(currentSentence, { rate: r });
    setPlayedSentenceKeys((prev) => ({ ...prev, [sentenceKey]: (prev[sentenceKey] ?? 0) + 1 }));
  };

  const finalizeDictationCycle = async (noNewErrorConfirmed = false) => {
    if (!activeLesson) return;
    setLearnedLesson(true);
    const now = new Date().toISOString();
    await saveReviewCycle({
      id: `cycle-dict-${activeLesson.id}-${now.slice(0, 10)}`,
      trackId: settings.activeTrack,
      stage: activeLesson.stage ?? 1,
      sourceType: 'dictation',
      sourceId: activeLesson.id,
      title: activeLesson.title,
      stepsDone: { do: true, review: true, learn: true, repeat: true },
      noNewErrorConfirmed,
      completed: true,
      createdAt: now,
      updatedAt: now
    });
    const step = shiftContext.steps.find((s) => s.id.includes('dictation') || s.id.includes('listen'));
    if (step) await markStepCompleted(step.id, step.minutes);
    const acc = diffResult?.accuracy ?? 85;
    await completeQuestNode(speed >= 1.15 ? 'q-ch1-boss-2' : 'q-ch1-04', acc, !strictMode);
  };

  const handleSelectLesson = (id: string) => {
    stopSpeaking();
    setSelectedId(id);
    setSentenceIdx(0);
    setInput('');
    setChecked(false);
    setLearnedLesson(false);
    setPickedWord(null);
    resetDictAi();
  };

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentSentence) return;
    if (!input.trim()) {
      showToast(t('Hãy nghe và gõ thử ít nhất 1 lần trước khi mở đáp án nhé!', 'Type at least one attempt before unlocking the answer!'), 'coral');
      return;
    }
    const res = diffDictation(currentSentence, input, strictMode);
    if (res.accuracy < 70) {
      adjustActiveLevel(-0.2, `Strict Dictation (${res.accuracy}%)`, { allowRecoveryBoost: false });
    }
    setChecked(true);
  };

  const pushMissedToErrorLog = async () => {
    if (!diffResult || diffResult.missedWords.length === 0) return;
    const now = new Date().toISOString();
    for (const miss of diffResult.missedWords) {
      const tag =
        miss.reason?.includes('a/an/the')
          ? 'a/an/the'
          : miss.reason?.includes('-ed') || miss.reason?.includes('-s/-es')
            ? 'Tense/Verb'
            : 'Spelling';
      await db.errorLogs.put({
        id: `dict-err-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        trackId: settings.activeTrack,
        tab: 'dictation',
        wrongText: miss.wrong,
        rightText: miss.right,
        tag,
        noteVi: `${miss.reason ? `[${miss.reason}] ` : ''}Dictation "${activeLesson?.title ?? ''}" — ${currentSentence}`,
        createdAt: now,
        reviewCount: 0
      });
    }
    await finalizeDictationCycle(false);
    showToast(
      t(
        `Đã đẩy ${diffResult.missedWords.length} lỗi sang Sổ lỗi sai & chốt hoàn thành bài!`,
        `Pushed ${diffResult.missedWords.length} misses to Error Log & completed lesson!`
      ),
      'coral'
    );
  };

  const handleSaveDictationWordToSrs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickedWord || !pickedMeaning.trim()) return;
    const clean = pickedWord.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '').toLowerCase();
    const ctxSentence = buildBoldContextSentence(currentSentence, clean);
    const card: VocabCard = {
      id: `dict-srs-${clean}-${Date.now()}`,
      trackId: settings.activeTrack,
      requiredStage: 1,
      book: 1,
      unit: 1,
      word: clean,
      pronunciation: '/.../',
      pos: 'word',
      meaningVi: pickedMeaning.trim(),
      example: currentSentence,
      contextSentence: ctxSentence,
      clozeSentence: currentSentence.replace(new RegExp(`\\b${clean}\\b`, 'i'), '_____'),
      clozeAnswer: clean,
      tags: ['Dictation-Context'],
      easeFactor: 2.5,
      interval: 0,
      repetitions: 0,
      dueDate: getLocalDateString(),
      lapses: 0,
      suspended: false,
      isNew: true,
      createdAt: new Date().toISOString()
    };
    await db.vocabCards.put(card);
    await finalizeDictationCycle(false);
    setPickedWord(null);
    setPickedMeaning('');
    showToast(
      t(`Đã lưu "${clean}" kèm câu ngữ cảnh gốc vào SRS!`, `Saved "${clean}" with original context to SRS!`),
      'sage'
    );
  };

  const handleSaveCustomAudioLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    const lines = customTranscript
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (!customTitle.trim() || lines.length === 0) return;

    let audioId: string | undefined;
    if (customFile) {
      audioId = `audio-${Date.now()}`;
      await db.audioAssets.put({
        id: audioId,
        name: customFile.name,
        mimeType: customFile.type || 'audio/mpeg',
        blob: customFile,
        createdAt: new Date().toISOString()
      });
    }

    const newLesson: DictationLesson = {
      id: `dict-custom-${Date.now()}`,
      trackId: settings.activeTrack,
      stage: 1,
      requiredStage: 1,
      level: 'Cá nhân',
      title: customTitle.trim(),
      topic: customFile ? `Audio cục bộ: ${customFile.name}` : 'Transcript tự nạp (TTS)',
      sentences: lines,
      customAudioId: audioId,
      createdAt: new Date().toISOString()
    };

    await db.dictationLessons.put(newLesson);
    setSelectedId(newLesson.id);
    setSentenceIdx(0);
    setInput('');
    setChecked(false);
    setLearnedLesson(false);
    setCustomTitle('');
    setCustomTranscript('');
    setCustomFile(null);
    setUploadOpen(false);
    showToast(t('Đã lưu bài Dictation cá nhân vào IndexedDB', 'Saved custom Dictation lesson offline'), 'sage');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {lessons.map((lesson) => (
            <button
              key={lesson.id}
              type="button"
              onClick={() => handleSelectLesson(lesson.id)}
              className={`px-3 py-1.5 rounded-2xl text-xs font-display font-bold border transition-colors ${
                activeLesson?.id === lesson.id
                  ? 'bg-sage-soft border-sage text-sage'
                  : 'bg-surface border-line text-muted hover:text-ink'
              }`}
            >
              [{lesson.level}] {lesson.title}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setUploadOpen((v) => !v)}
          className="btn-secondary text-xs py-1.5"
        >
          <Upload className="w-3.5 h-3.5" />
          {t('Tải MP3 + Transcript', 'Upload MP3 + Transcript')}
        </button>
      </div>

      {uploadOpen && (
        <form onSubmit={handleSaveCustomAudioLesson} className="card p-4 space-y-3 border-sage-border">
          <div className="flex items-center gap-2 text-sm font-bold text-ink">
            <FileAudio className="w-4 h-4 text-sage" />
            {t('Thêm bài Dictation cá nhân (audio người thật .mp3 lưu offline trong IndexedDB)', 'Add Custom Dictation Lesson (local .mp3 saved offline in IndexedDB)')}
          </div>
          <input
            type="text"
            className="input-field"
            placeholder={t('Tiêu đề bài nghe (VD: IELTS Listening Section 1 - Cam 18)', 'Lesson title (e.g. IELTS Listening Section 1 - Cam 18)')}
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            required
          />
          <div>
            <label className="block text-xs text-muted mb-1">
              {t('File audio .mp3 / .m4a (tùy chọn — bỏ trống sẽ đọc bằng TTS)', 'Audio file .mp3 / .m4a (optional — leave empty to use TTS)')}
            </label>
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => setCustomFile(e.target.files?.[0] ?? null)}
              className="text-xs text-muted file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border file:border-line file:bg-subtle file:text-xs file:font-semibold file:text-ink"
            />
          </div>
          <textarea
            rows={4}
            className="input-field"
            placeholder={t('Dán transcript (mỗi dòng là 1 câu để chép từng câu)...', 'Paste transcript (1 sentence per line)...')}
            value={customTranscript}
            onChange={(e) => setCustomTranscript(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setUploadOpen(false)} className="btn-secondary text-xs">
              {t('Hủy', 'Cancel')}
            </button>
            <button type="submit" className="btn-primary text-xs">
              {t('Lưu bài nghe', 'Save Lesson')}
            </button>
          </div>
        </form>
      )}

      {activeLesson && (
        <section className="card p-5 space-y-4">
          {/* Mandatory 4-step study loop bar */}
          <FourStepCycleBar
            stepDo={input.trim().length > 0 || checked}
            stepReview={checked}
            stepLearn={learnedLesson}
            stepRepeat={learnedLesson}
            onConfirmNoNewErrors={() => {
              finalizeDictationCycle(true);
              showToast(
                t('Đã xác nhận không có lỗi mới & chốt hoàn thành bài Dictation!', 'Confirmed no new errors & completed Dictation lesson!'),
                'sage'
              );
            }}
            onOpenWarmup={() => setWarmupOpen(true)}
            learnHint={t(
              'Đẩy lỗi sang Sổ lỗi sai, chạm 1 từ lưu kèm câu ngữ cảnh vào SRS, hoặc xác nhận không có lỗi mới.',
              'Push misses to Error Log, tap any word to save with context to SRS, or confirm no new errors.'
            )}
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-ink">{activeLesson.title}</h2>
              <p className="text-xs text-muted">{activeLesson.topic}</p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Strict Check toggle */}
              <button
                type="button"
                onClick={() => setStrictMode((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-display font-bold border ${
                  strictMode
                    ? 'bg-coral-soft border-coral-border text-coral'
                    : 'bg-subtle border-line text-muted'
                }`}
                title={t(
                  'Chấm chặt -s/-es, -ed, a/an/the và dấu câu; ẩn gợi ý độ dài từ',
                  'Strictly check -s/-es, -ed, a/an/the & punctuation; hide word-length hints'
                )}
              >
                <ShieldAlert className="w-3 h-3" />
                {strictMode ? t('Chấm chặt: BẬT', 'Strict Check: ON') : t('Chấm chặt: TẮT', 'Strict Check: OFF')}
              </button>

              {/* Stage 2-3 Exam Mode (1-play lock, no rewind) */}
              {levelGate.stage2Unlocked ? (
                <button
                  type="button"
                  onClick={() => {
                    setExamNoRewind((v) => !v);
                    setPlayedSentenceKeys({});
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-display font-bold border ${
                    examNoRewind
                      ? 'bg-butter-soft border-butter-border text-butter-deep dark:text-butter'
                      : 'bg-subtle border-line text-muted'
                  }`}
                >
                  <Lock className="w-3 h-3" />
                  {examNoRewind ? t('Exam 1 lượt: BẬT', 'Exam 1-Play: ON') : t('Exam Mode (1 lượt)', 'Exam Mode (1-Play)')}
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] bg-subtle border border-line text-muted">
                  <Lock className="w-3 h-3" />
                  Exam 1-Play (Stage 2+)
                </span>
              )}

              <span className="font-display font-bold text-xs px-2.5 py-1 rounded-full bg-subtle text-muted">
                {t('Câu', 'Sentence')} {sentenceIdx + 1}/{activeLesson.sentences.length}
              </span>
            </div>
          </div>

          {/* Stage 2-3 Listening Single-Section (10m) vs Full 4 Sections (30m) Exam Bar */}
          {levelGate.stage2Unlocked && examNoRewind && (
            <div className="rounded-2xl bg-butter-soft border border-butter-border p-3.5 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setListenScope('single-section');
                      setListenExamSec(10 * 60);
                      setListenTimerRunning(false);
                    }}
                    className={`px-2.5 py-1 rounded-full font-display font-bold border ${
                      listenScope === 'single-section'
                        ? 'bg-sage text-white border-sage'
                        : 'bg-surface border-line text-muted'
                    }`}
                  >
                    {t('1 Section lẻ (10p)', '1 Section (10m)')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setListenScope('full-listening');
                      setListenExamSec(30 * 60);
                      setListenTimerRunning(false);
                    }}
                    className={`px-2.5 py-1 rounded-full font-display font-bold border ${
                      listenScope === 'full-listening'
                        ? 'bg-blush text-white border-blush'
                        : 'bg-surface border-line text-muted'
                    }`}
                  >
                    {t('Full 4 Sections (30p)', 'Full 4 Sections (30m)')}
                  </button>
                  <span className={`font-display font-extrabold text-sm ml-1 ${listenExamSec < 90 ? 'text-coral' : 'text-ink'}`}>
                    <Clock className="w-3.5 h-3.5 inline mr-1 -mt-0.5 text-sage" />
                    {formatSec(listenExamSec)}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setListenTimerRunning((v) => !v)}
                    className="btn-primary py-1 px-3 text-xs"
                  >
                    {listenTimerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    {listenTimerRunning ? t('Tạm dừng', 'Pause') : t('Bấm giờ', 'Start')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setListenDiagOpen((v) => !v)}
                    className="btn-secondary py-1 px-2.5 text-xs border-blush-border text-blush"
                  >
                    {t('Gắn lỗi dạng bài', 'Log Q-Types')}
                  </button>
                </div>
              </div>

              {listenDiagOpen && (
                <div className="space-y-2 pt-2 border-t border-butter-border">
                  <QuestionTypeBreakdownPicker
                    defaultSkill="listening"
                    entries={listenBreakdowns}
                    onChange={setListenBreakdowns}
                  />
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      className="input-field py-1.5 text-xs flex-1"
                      placeholder={t('Ghi nhanh lỗi nghe sót / từ dễ bẫy để đẩy sang Sổ lỗi (tùy chọn)...', 'Optional slip/trap to push to Error Log...')}
                      value={listenErrorNote}
                      onChange={(e) => setListenErrorNote(e.target.value)}
                    />
                    <button type="button" onClick={handleSaveListeningDiag} className="btn-primary py-1.5 text-xs shrink-0">
                      {t('Lưu Bắt bệnh', 'Save Log')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {strictMode && (
            <div className="rounded-2xl bg-coral-soft/50 border border-coral-border px-3.5 py-2 text-[11px] text-coral flex items-center gap-2">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>
                <strong>{t('Chép chặt (Strict Dictation):', 'Strict Dictation:')}</strong>{' '}
                {t(
                  'Ẩn gợi ý độ dài từ · Chấm gắt -s/-es, -ed, a/an/the & dấu câu · Khóa đáp án đến khi bạn gõ thử ít nhất 1 lần.',
                  'Word-count hints hidden · Strictly checks -s/-es, -ed, a/an/the & punctuation · Answer locked until you attempt typing.'
                )}
              </span>
            </div>
          )}

          {customAudioUrl ? (
            <div className="paper-cassette rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-display font-bold text-ink">
                <span>{t('Băng Cassette · Audio người thật', 'Cassette Deck · Uploaded Native Audio')}</span>
                <span className="font-mono text-[10px] text-muted">{t('ÂM THANH RÕ · TĨNH', 'HI-FI · STATIC')}</span>
              </div>
              {!zenMode && <CassetteWaveformArt className="w-full h-6 opacity-85" />}
              <audio controls src={customAudioUrl} className="w-full h-9" />
            </div>
          ) : (
            <div className="paper-cassette rounded-2xl p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handlePlaySentence()}
                  disabled={playLockedByExam}
                  className="btn-primary text-xs py-2"
                >
                  <Volume2 className="w-4 h-4" />
                  {playLockedByExam
                    ? t('Đã phát 1/1 lượt (Exam Mode)', 'Played 1/1 (Exam Mode)')
                    : t(`Nghe câu ${sentenceIdx + 1}`, `Play sentence ${sentenceIdx + 1}`)}
                </button>

                <div className="inline-flex items-center gap-1 flex-wrap">
                  <span className="text-xs text-muted mr-1">{t('Tốc độ:', 'Speed:')}</span>
                  {[0.75, 1.0, 1.15, 1.25].map((r) => (
                    <button
                      key={r}
                      type="button"
                      disabled={playLockedByExam}
                      onClick={() => handlePlaySentence(r)}
                      className={`px-2.5 py-1 rounded-full font-display font-bold text-xs border transition-colors ${
                        speed === r ? 'bg-sage text-white border-sage' : 'bg-surface border-line text-muted'
                      }`}
                    >
                      {r}x
                    </button>
                  ))}
                </div>
              </div>
              {!zenMode && <CassetteWaveformArt className="w-full h-6 opacity-85" />}
            </div>
          )}

          <form onSubmit={handleCheck} className="space-y-3">
            {!strictMode && currentSentence && (
              <div className="text-[11px] text-muted px-1">
                {t('Gợi ý độ dài (tắt Strict):', 'Word count hint (Strict off):')} {currentSentence.split(/\s+/).length} {t('từ', 'words')}
              </div>
            )}
            <textarea
              rows={3}
              className="input-field font-sans text-sm leading-relaxed"
              placeholder={
                strictMode
                  ? t('Nghe thật kỹ âm cuối -s/-ed, mạo từ a/an/the và dấu câu rồi gõ lại...', 'Type carefully including -s/-ed, a/an/the, and punctuation...')
                  : t('Gõ lại chính xác câu bạn nghe được...', 'Type exactly what you hear...')
              }
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (checked) {
                  setChecked(false);
                  resetDictAi();
                }
              }}
              spellCheck={false}
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5">
                <button
                  type="button"
                  disabled={sentenceIdx === 0}
                  onClick={() => {
                    setSentenceIdx((i) => Math.max(0, i - 1));
                    setInput('');
                    setChecked(false);
                    setPickedWord(null);
                    resetDictAi();
                  }}
                  className="btn-secondary text-xs py-2"
                >
                  {t('Câu trước', 'Prev')}
                </button>
                <button
                  type="button"
                  disabled={sentenceIdx >= activeLesson.sentences.length - 1}
                  onClick={() => {
                    setSentenceIdx((i) => Math.min(activeLesson.sentences.length - 1, i + 1));
                    setInput('');
                    setChecked(false);
                    setPickedWord(null);
                    resetDictAi();
                  }}
                  className="btn-secondary text-xs py-2"
                >
                  {t('Câu tiếp', 'Next')}
                </button>
              </div>

              <button type="submit" disabled={!input.trim()} className="btn-primary text-xs py-2">
                {!input.trim() ? <Lock className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
                {!input.trim()
                  ? t('Gõ thử trước để mở đáp án', 'Type first to unlock answer')
                  : t('Đối chiếu chính tả (Bước 2: Chữa)', 'Check spelling (Step 2: Review)')}
              </button>
            </div>
          </form>

          {diffResult && (
            <div className="rounded-2xl bg-subtle border border-line p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-ink">
                  <span>
                    {t('Độ chính xác:', 'Accuracy:')}{' '}
                    <span className={diffResult.accuracy >= 85 ? 'grade-correct-text' : 'grade-wrong-text'}>
                      {diffResult.accuracy}%
                    </span>
                  </span>
                  {strictMode && diffResult.strictIssueCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full grade-wrong-box text-[11px]">
                      {diffResult.strictIssueCount}{' '}
                      {t('lỗi Strict (-s/-ed/mạo từ/dấu câu)', 'Strict misses (-s/-ed/articles/punct)')}
                    </span>
                  )}
                </div>
                {diffResult.missedWords.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={dictAiLoading}
                      onClick={async () => {
                        setDictAiError(null);
                        setDictAiNoticeOpen(false);
                        if (!isOnline() || !hasGeminiKey(settings.geminiApiKey)) {
                          setDictAiNoticeOpen(true);
                          return;
                        }
                        setDictAiLoading(true);
                        try {
                          const res = await explainDictationMisses({
                            apiKey: settings.geminiApiKey!,
                            model: settings.geminiModel,
                            stage: levelGate.highestUnlockedStage,
                            expectedSentence: currentSentence,
                            userTyped: input,
                            missedWords: diffResult.missedWords.map((m) =>
                              `${m.wrong || '(missed)'} -> ${m.right}${m.reason ? ` [${m.reason}]` : ''}`
                            )
                          });
                          setDictAiResult(res);
                        } catch (err) {
                          setDictAiError((err as Error).message || t('Không thể giải thích lỗi nghe bằng Gemini AI.', 'Could not explain listening errors with Gemini AI.'));
                        } finally {
                          setDictAiLoading(false);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-full bg-sage-soft border border-sage-border text-sage text-xs font-display font-bold hover:opacity-90"
                    >
                      {dictAiLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                      {dictAiLoading
                        ? t('Đang phân tích lỗi nghe...', 'Analyzing misses...')
                        : t('✨ Giải thích lỗi nghe', '✨ Explain Missed Words')}
                    </button>

                    <button
                      type="button"
                      onClick={pushMissedToErrorLog}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-full bg-coral-soft border border-coral-border text-coral text-xs font-display font-bold hover:opacity-90"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {t(
                        `Đẩy ${diffResult.missedWords.length} lỗi sang Sổ lỗi sai`,
                        `Push ${diffResult.missedWords.length} misses to Error Log`
                      )}
                    </button>
                  </div>
                )}
              </div>

              {(dictAiError || dictAiNoticeOpen) && (
                <AiStatusBanner
                  error={dictAiError}
                  noKeyOrOffline={dictAiNoticeOpen}
                  isOffline={!isOnline()}
                />
              )}

              {dictAiResult && (
                <AiGradeResultCard
                  result={dictAiResult}
                  defaultErrorTab="dictation"
                  onClose={() => setDictAiResult(null)}
                />
              )}

              <div className="flex flex-wrap gap-1.5 text-sm leading-relaxed">
                {diffResult.tokens.map((tok, i) => (
                  <button
                    type="button"
                    key={`${tok.expected}-${i}`}
                    onClick={() => {
                      const clean = tok.expected.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '');
                      if (clean.length >= 2) {
                        setPickedWord(clean);
                        setPickedMeaning('');
                      }
                    }}
                    className={`px-2 py-0.5 rounded-xl cursor-pointer transition-opacity hover:opacity-80 inline-flex items-center gap-1 font-semibold ${
                      tok.status === 'correct' ? 'grade-correct-chip' : 'grade-wrong-chip'
                    }`}
                    title={tok.strictReason || t('Chạm từ này để lưu kèm cả câu ngữ cảnh vào SRS', 'Tap word to save with full context to SRS')}
                  >
                    <span>{tok.expected}</span>
                    {tok.strictReason && (
                      <span className="text-[10px] no-underline px-1.5 py-0.2 rounded-full bg-surface/90 grade-wrong-text">
                        {tok.strictReason}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              {/* 2-Color Highlightable & Annotatable Dictation Transcript (Open Stage 1) */}
              {activeLesson && currentSentence && (
                <div className="pt-2.5 border-t border-line">
                  <HighlightableTextBlock
                    sourceType="dictation"
                    sourceId={`${activeLesson.id}-s${sentenceIdx}`}
                    paragraphs={[currentSentence]}
                    onSaveToSrs={(selectedText) => {
                      setPickedWord(selectedText);
                      setPickedMeaning('');
                    }}
                  />
                </div>
              )}

              {pickedWord && (
                <form
                  onSubmit={handleSaveDictationWordToSrs}
                  className="rounded-2xl bg-blush-soft/65 border border-blush-border p-3 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-ink">
                      {t('Lưu từ ngữ cảnh:', 'Save context word:')} <span className="text-sage">{pickedWord}</span>
                    </span>
                    <button type="button" onClick={() => setPickedWord(null)} className="text-muted">
                      {t('Đóng', 'Close')}
                    </button>
                  </div>
                  <p className="text-xs text-muted italic">{t('Câu ngữ cảnh:', 'Context:')} “{currentSentence}”</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="input-field py-1.5 text-xs flex-1"
                      placeholder={t('Nhập nghĩa tiếng Việt ngắn gọn...', 'Short Vietnamese meaning...')}
                      value={pickedMeaning}
                      onChange={(e) => setPickedMeaning(e.target.value)}
                      required
                    />
                    <button type="submit" className="btn-primary text-xs py-1.5 shrink-0">
                      {t('Lưu SRS', 'Save SRS')}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </section>
      )}

      <QuickLinksStrip context="dictation" title={t('Luyện thêm trên DOL English & DailyDictation', 'Extra practice on DOL English & DailyDictation')} />
    </div>
  );
};

/* ---------------- 2. SPEAKING PRESSURE MODE — NO-SCRIPT TIMER + WPM ---------------- */

const SpeakingStudio: React.FC = () => {
  const { settings, t, levelGate, markStepCompleted, shiftContext, showToast } = useApp();
  const allPrompts = useLiveQuery(
    () => db.speakingPrompts.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as SpeakingPrompt[]
  );

  const prompts = useMemo(
    () => allPrompts.filter((p) => (p.requiredStage ?? p.stage ?? 1) <= levelGate.highestUnlockedStage),
    [allPrompts, levelGate.highestUnlockedStage]
  );

  const [selectedId, setSelectedId] = useState<string>('');
  const [speed, setSpeed] = useState(1.0);
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [stretchTranscript, setStretchTranscript] = useState('');
  const [recError, setRecError] = useState<string | null>(null);
  const [recSeconds, setRecSeconds] = useState(0);

  // Pressure Mode (No-Script Timer)
  const [pressureMode, setPressureMode] = useState(true);
  const [stage1Duration, setStage1Duration] = useState<30 | 45>(45);
  const [phase, setPhase] = useState<'idle' | 'prep' | 'speaking' | 'done'>('idle');
  const [phaseRemaining, setPhaseRemaining] = useState(0);
  const [cueNotes, setCueNotes] = useState('');
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const speechRecRef = useRef<SpeechRecLike | null>(null);
  const recStartRef = useRef<number>(0);

  const activePrompt = useMemo(
    () => prompts.find((p) => p.id === selectedId) ?? prompts[0],
    [prompts, selectedId]
  );

  const isPart2 = activePrompt?.part === 2;
  const cueWordCount = useMemo(() => cueNotes.trim().split(/\s+/).filter(Boolean).length, [cueNotes]);
  const spokenMetrics = useMemo(() => analyzeSpokenMetrics(transcript, recSeconds), [transcript, recSeconds]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      mediaRecorderRef.current?.stop();
      speechRecRef.current?.stop();
    };
  }, [audioUrl]);

  const startRecording = async () => {
    setRecError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setRecError(
        t(
          'Trình duyệt không hỗ trợ ghi âm (MediaRecorder API) hoặc chưa cấp quyền micro.',
          'Your browser does not support audio recording (MediaRecorder API) or microphone permission was denied.'
        )
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = pickLightweightAudioMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mimeType || 'audio/webm' });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioUrl(URL.createObjectURL(blob));
        setAudioBlob(blob);
        stream.getTracks().forEach((tr) => tr.stop());

        const elapsed = Math.max(1, Math.round((Date.now() - recStartRef.current) / 1000));
        setRecSeconds(elapsed);

        const spkStep = shiftContext.steps.find((s) => s.id.includes('speaking') || s.id.includes('output'));
        if (spkStep) await markStepCompleted(spkStep.id, spkStep.minutes);
      };
      recStartRef.current = Date.now();
      recorder.start();
      mediaRecorderRef.current = recorder;
      setRecording(true);

      const win = window as unknown as {
        SpeechRecognition?: new () => SpeechRecLike;
        webkitSpeechRecognition?: new () => SpeechRecLike;
      };
      const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (SpeechCtor) {
        const sr = new SpeechCtor();
        sr.lang = 'en-US';
        sr.continuous = true;
        sr.interimResults = true;
        sr.onresult = (event) => {
          let text = '';
          for (let i = 0; i < event.results.length; i++) {
            text += event.results[i][0].transcript + ' ';
          }
          setTranscript(text.trim());
        };
        sr.onerror = () => {};
        sr.start();
        speechRecRef.current = sr;
      }
    } catch {
      setRecError(
        t(
          'Không truy cập được micro. Hãy cấp quyền Micro cho trình duyệt rồi thử lại.',
          'Could not access microphone. Please grant mic permission and try again.'
        )
      );
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    speechRecRef.current?.stop();
    setRecording(false);
    setPhase('done');
    showToast(
      t(
        'Đã lưu bản ghi âm & tính WPM — tự nghe lại hoặc bấm chấm bằng AI!',
        'Saved recording & calculated WPM — play back or grade with AI!'
      ),
      'blush'
    );
  };

  // Pressure Timer effect (Part 2: 60s Prep -> Auto-blur & 120s Speak | Stage 1: 30s/45s No-Script Speak)
  useEffect(() => {
    if (phase !== 'prep' && phase !== 'speaking') return;
    const id = window.setInterval(() => {
      setPhaseRemaining((prev) => {
        if (prev <= 1) {
          if (phase === 'prep') {
            setPhase('speaking');
            startRecording();
            showToast(
              t(
                'Hết 1 phút chuẩn bị! Ghi chú đã làm mờ — bắt đầu nói liên tục 2 phút!',
                '1-minute prep ended! Notes hidden — begin speaking for 2 minutes!'
              ),
              'coral'
            );
            return 120;
          }
          if (recording) {
            mediaRecorderRef.current?.stop();
            speechRecRef.current?.stop();
            setRecording(false);
          }
          setPhase('done');
          showToast(
            t('Hết giờ nói! Kiểm tra WPM & nghe lại bản ghi âm nhé.', 'Speaking time up! Check your WPM and play back your audio.'),
            'sage'
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, recording]);

  const startPressureSession = () => {
    stopSpeaking();
    setTranscript('');
    setRecSeconds(0);
    if (isPart2) {
      setCueNotes('');
      setPhase('prep');
      setPhaseRemaining(60);
      showToast(
        t('Bắt đầu 1 phút chuẩn bị Part 2 (tối đa 15 từ khóa)!', 'Started 1-minute Part 2 prep (max 15 keywords)!'),
        'blush'
      );
    } else {
      setPhase('speaking');
      setPhaseRemaining(stage1Duration);
      startRecording();
    }
  };

  const handleCueNoteChange = (val: string) => {
    const words = val.trim().split(/\s+/).filter(Boolean);
    if (words.length <= 15) {
      setCueNotes(val);
    } else {
      setCueNotes(words.slice(0, 15).join(' '));
      showToast(
        t('Part 2 Prep chỉ cho phép tối đa 15 từ khóa (không viết cả câu)!', 'Part 2 prep allows up to 15 keywords only (no full sentences)!'),
        'coral'
      );
    }
  };

  const hideModelForPressure = pressureMode && (phase === 'prep' || phase === 'speaking');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {prompts.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              stopSpeaking();
              setSelectedId(p.id);
              setTranscript('');
              setStretchTranscript('');
              setAudioBlob(null);
              if (audioUrl) {
                URL.revokeObjectURL(audioUrl);
                setAudioUrl(null);
              }
              setPhase('idle');
              setCueNotes('');
            }}
            className={`px-3 py-1.5 rounded-2xl text-xs font-display font-bold border transition-colors ${
              activePrompt?.id === p.id
                ? 'bg-blush-soft border-blush text-blush'
                : 'bg-surface border-line text-muted hover:text-ink'
            }`}
          >
            {p.part === 2 ? '🎯 Part 2 · ' : `${idx + 1}. `}
            {p.category} ({p.level})
          </button>
        ))}
        {!levelGate.stage2Unlocked && (
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-2xl text-xs bg-subtle border border-line text-muted">
            <Lock className="w-3 h-3 text-coral" />
            IELTS Part 2 (1m Prep → 2m Speak · Stage 2+)
          </span>
        )}
      </div>

      {activePrompt && (
        <section className="card p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-1">
              <span className="inline-block text-xs px-2.5 py-0.5 rounded-full bg-blush-soft text-blush border border-blush-border font-display font-bold">
                {activePrompt.level} · {activePrompt.category}
              </span>
              <h2 className="text-lg font-extrabold text-ink pt-1">{activePrompt.prompt}</h2>
            </div>

            <button
              type="button"
              onClick={() => {
                setPressureMode((v) => !v);
                setPhase('idle');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-display font-bold border ${
                pressureMode
                  ? 'bg-coral-soft border-coral-border text-coral'
                  : 'bg-subtle border-line text-muted'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              {pressureMode ? 'Pressure Mode: ON' : 'Pressure Mode: OFF'}
            </button>
          </div>

          {/* Part 2 Cue Card Bullets */}
          {activePrompt.cueBullets && activePrompt.cueBullets.length > 0 && (
            <div className="rounded-2xl bg-butter-soft/60 border border-butter-border p-3.5 space-y-1.5">
              <div className="text-xs font-display font-bold text-butter-deep dark:text-butter">
                You should say:
              </div>
              <ul className="list-disc pl-5 text-xs text-ink space-y-1">
                {activePrompt.cueBullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Pressure No-Script Timer Box */}
          {pressureMode && (
            <div className="rounded-2xl bg-blush-soft/45 border border-blush-border p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-display font-bold text-blush flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {isPart2
                      ? t('IELTS Part 2 Pressure Timer (1m Prep · max 15 từ khóa → tự mờ → 2m nói)', 'IELTS Part 2 Pressure Timer (1m Prep · max 15 keywords → auto-blur → 2m speak)')
                      : t('No-Script Pressure Timer (ẩn mẫu, nói ngay không nhìn kịch bản)', 'No-Script Pressure Timer (model hidden while speaking)')}
                  </div>
                  {phase !== 'idle' && (
                    <div className="text-lg font-display font-extrabold text-coral mt-1">
                      {phase === 'prep'
                        ? `${t('Chuẩn bị:', 'Prep:')} ${formatSec(phaseRemaining)}`
                        : phase === 'speaking'
                          ? `${t('Đang nói:', 'Speaking:')} ${formatSec(phaseRemaining)}`
                          : t('Hoàn tất lượt nói!', 'Session complete!')}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {!isPart2 && phase === 'idle' && (
                    <div className="inline-flex rounded-full bg-surface border border-line p-0.5 text-xs">
                      {([30, 45] as const).map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => setStage1Duration(sec)}
                          className={`px-2.5 py-1 rounded-full font-display font-bold ${
                            stage1Duration === sec ? 'bg-blush text-white' : 'text-muted'
                          }`}
                        >
                          {sec}s
                        </button>
                      ))}
                    </div>
                  )}
                  {phase === 'idle' || phase === 'done' ? (
                    <button type="button" onClick={startPressureSession} className="btn-primary bg-blush border-b-blush-deep text-xs py-2">
                      <Play className="w-3.5 h-3.5" />
                      {isPart2
                        ? t('Bắt đầu 1m Prep → 2m Speak', 'Start 1m Prep → 2m Speak')
                        : t(`Bấm giờ ${stage1Duration}s No-Script`, `Start ${stage1Duration}s No-Script`)}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (recording) stopRecording();
                        setPhase('idle');
                      }}
                      className="btn-secondary text-xs py-1.5 border-coral-border text-coral"
                    >
                      <Square className="w-3 h-3" />
                      {t('Dừng sớm', 'Stop early')}
                    </button>
                  )}
                </div>
              </div>

              {isPart2 && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-muted">
                    <span>{t('Ghi chú từ khóa Part 2 (tự làm mờ khi hết 1 phút chuẩn bị)', 'Part 2 keyword notes (auto-blurs after 1m prep)')}</span>
                    <span className={cueWordCount >= 15 ? 'text-coral font-bold' : 'text-sage font-bold'}>
                      {cueWordCount}/15 {t('từ', 'words')}
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    disabled={phase === 'speaking'}
                    value={cueNotes}
                    onChange={(e) => handleCueNoteChange(e.target.value)}
                    placeholder={t('Chỉ ghi tối đa 15 từ khóa rời...', 'Max 15 bullet keywords only (e.g. rotating shifts · FSRS · connected speech)...')}
                    className={`input-field text-xs transition-all ${
                      phase === 'speaking' ? 'blur-sm select-none opacity-60' : ''
                    }`}
                  />
                </div>
              )}
            </div>
          )}

          {/* Model Answer (hidden while Pressure Timer is running!) */}
          <div className="rounded-2xl bg-subtle border border-line p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-muted">
                {hideModelForPressure
                  ? t('Đã ẩn bài mẫu để ép nói không nhìn kịch bản (No-Script)', 'Model answer hidden during No-Script Pressure Mode')
                  : t('Câu trả lời mẫu để Shadowing', 'Model Answer for Shadowing')}
              </span>
              {!hideModelForPressure && (
                <div className="flex items-center gap-1.5">
                  {[0.75, 1.0, 1.15].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setSpeed(r);
                        speakText(activePrompt.modelAnswer, { rate: r });
                      }}
                      className={`px-2 py-1 rounded-full font-display font-bold text-[11px] border ${
                        speed === r ? 'bg-sage text-white border-sage' : 'bg-surface border-line text-muted'
                      }`}
                    >
                      {r}x
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => speakText(activePrompt.modelAnswer, { rate: speed })}
                    className="btn-primary text-xs py-1.5 px-3"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    {t('Nghe mẫu', 'Listen')}
                  </button>
                </div>
              )}
            </div>

            {!hideModelForPressure && (
              <>
                <p className="text-sm text-ink leading-relaxed">{activePrompt.modelAnswer}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activePrompt.keyChunks.map((chunk) => (
                    <span
                      key={chunk}
                      className="text-xs px-2.5 py-1 rounded-full bg-sage-soft border border-sage-border text-sage font-medium"
                    >
                      {chunk}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-muted">{t('Gợi ý:', 'Tip:')} {activePrompt.tipsVi}</p>
              </>
            )}
          </div>

          {/* Voice Recorder + WPM & Repetition Stats + Transcript */}
          <div className="rounded-2xl border border-line p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-bold text-ink">
                  {t('Ghi âm & Đo tốc độ nói (WPM)', 'Voice Recorder & Speaking Speed (WPM)')}
                </div>
                <p className="text-xs text-muted">
                  {t(
                    'Nghe lại ngay + tự đo WPM và phát hiện từ lặp (Chrome PC/Android hỗ trợ tự nhận transcript).',
                    'Instant playback + live WPM & repeated-word detection via Web Speech Recognition.'
                  )}
                </p>
              </div>

              {!recording ? (
                <button type="button" onClick={startRecording} className="btn-primary bg-blush border-b-blush-deep text-white text-xs">
                  <Mic className="w-4 h-4" />
                  {t('Ghi âm tự do', 'Free Record')}
                </button>
              ) : (
                <button type="button" onClick={stopRecording} className="btn-primary bg-coral border-b-coral-deep text-white text-xs">
                  <Square className="w-3.5 h-3.5" />
                  {t('Dừng ghi âm', 'Stop recording')}
                </button>
              )}
            </div>

            {recError && (
              <div className="rounded-2xl bg-coral-soft border border-coral-border px-3 py-2 text-xs text-coral">
                {recError}
              </div>
            )}

            {audioUrl && (
              <div className="space-y-1.5 pt-1">
                <div className="text-xs font-bold text-sage">{t('Bản ghi âm của bạn', 'Your recording')} ({recSeconds}s):</div>
                <audio controls src={audioUrl} className="w-full h-9" />
              </div>
            )}

            {/* Live WPM + Repetition Analytics */}
            {transcript.trim().length > 0 && (
              <div className="rounded-2xl bg-subtle border border-line p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1 font-display font-bold text-sage">
                    <Gauge className="w-3.5 h-3.5" />
                    {t('Tốc độ:', 'Pace:')} {spokenMetrics.wpm > 0 ? `${spokenMetrics.wpm} WPM` : '—'}
                    <span className="font-normal text-muted">({t('chuẩn', 'target')} 120–150)</span>
                  </span>
                  <span className="text-muted">
                    {t('Số từ:', 'Words:')} <strong className="text-ink">{spokenMetrics.words}</strong>
                  </span>
                </div>
                {spokenMetrics.repeated.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-coral font-semibold">{t('Từ lặp nhiều:', 'Repeated words:')}</span>
                    {spokenMetrics.repeated.map((r) => (
                      <span key={r.word} className="px-2 py-0.5 rounded-full bg-coral-soft text-coral font-bold text-[11px]">
                        {r.word} ×{r.count}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {levelGate.stage3Unlocked ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-ink">{t('Ô 1 · Safe Draft (nói đúng ý tự nhiên)', 'Box 1 · Safe Draft (clear & accurate)')}</label>
                  <textarea
                    rows={3}
                    className="input-field text-xs leading-relaxed"
                    placeholder={t('Transcript bản nói tự nhiên ban đầu...', 'Initial natural spoken transcript...')}
                    value={transcript}
                    onChange={(e) => setTranscript(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-blush">{t('Ô 2 · Stretch Upgrade (nâng 1–2 cụm/cấu trúc)', 'Box 2 · Stretch Upgrade (push past safe zone)')}</label>
                  <textarea
                    rows={3}
                    className="input-field text-xs leading-relaxed border-blush-border"
                    placeholder={t('Thử nói lại với 1–2 collocation tự nhiên hoặc cấu trúc phức hơn...', 'Retry using 1–2 natural collocations or stronger structures...')}
                    value={stretchTranscript}
                    onChange={(e) => setStretchTranscript(e.target.value)}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-1 pt-1">
                <label className="text-xs font-bold text-muted">
                  {t(
                    'Transcript câu nói của bạn (tự nhận diện hoặc tự gõ ngắn để gửi AI sửa):',
                    'Your spoken transcript (auto-transcribed or typed for AI feedback):'
                  )}
                </label>
                <textarea
                  rows={3}
                  className="input-field text-sm leading-relaxed"
                  placeholder={t(
                    'Transcript sẽ tự hiện khi bạn nói, hoặc bạn có thể tự gõ lại 3–4 câu vừa nói...',
                    'Transcript appears as you speak, or type your 3–4 spoken sentences here...'
                  )}
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                />
              </div>
            )}

            <AiPromptActionBar
              skill="speaking"
              promptTopic={activePrompt.prompt}
              userText={transcript}
              stretchText={levelGate.stage3Unlocked ? stretchTranscript : undefined}
              audioBlob={audioBlob}
            />
          </div>
        </section>
      )}

      <QuickLinksStrip context="speaking" title={t('Shadowing thêm trên DOL English', 'Extra shadowing on DOL English')} />
    </div>
  );
};

/* ---------------- 3. READING STUDIO + SPEED READING WPM (STAGE 2-3) ---------------- */

const ReadingStudio: React.FC = () => {
  const { settings, t, levelGate, markStepCompleted, saveReviewCycle, shiftContext, setWarmupOpen, showToast } = useApp();
  const allPassages = useLiveQuery(
    () => db.readingPassages.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as ReadingPassage[]
  );

  const passages = useMemo(
    () => allPassages.filter((p) => (p.requiredStage ?? p.stage ?? 1) <= levelGate.highestUnlockedStage),
    [allPassages, levelGate.highestUnlockedStage]
  );

  const [selectedId, setSelectedId] = useState<string>('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [learnedPassage, setLearnedPassage] = useState(false);

  // Speed Reading WPM & Mini-Passage (20m) vs Full 3 Passages (60m) Exam Timer (Stage 2-3)
  const [readScope, setReadScope] = useState<'single-passage' | 'full-reading'>('single-passage');
  const [readCountdownSec, setReadCountdownSec] = useState<number>(20 * 60);
  const [speedTimerRunning, setSpeedTimerRunning] = useState(false);
  const [speedElapsedSec, setSpeedElapsedSec] = useState(0);
  const [readDiagOpen, setReadDiagOpen] = useState(false);
  const [readBreakdowns, setReadBreakdowns] = useState<QuestionTypeEntry[]>([]);
  const [readErrorNote, setReadErrorNote] = useState('');

  const [pickedWord, setPickedWord] = useState<string | null>(null);
  const [pickedContext, setPickedContext] = useState('');
  const [pickedIpa, setPickedIpa] = useState('');
  const [pickedMeaning, setPickedMeaning] = useState('');

  const activePassage = useMemo(
    () => passages.find((p) => p.id === selectedId) ?? passages[0],
    [passages, selectedId]
  );

  const passageWordCount = useMemo(() => {
    if (!activePassage) return 0;
    return activePassage.paragraphs.join(' ').trim().split(/\s+/).filter(Boolean).length;
  }, [activePassage]);

  useEffect(() => {
    if (!speedTimerRunning) return;
    const id = window.setInterval(() => {
      setSpeedElapsedSec((s) => s + 1);
      setReadCountdownSec((rem) => {
        if (rem <= 1) {
          setSpeedTimerRunning(false);
          showToast(t('Hết giờ Reading Exam! Hãy gắn lỗi dạng câu hỏi để bắt bệnh nhé.', 'Reading Exam time is up! Log missed question types below.'), 'coral');
          return 0;
        }
        return rem - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [speedTimerRunning, showToast, t]);

  const handleSaveReadingDiag = async () => {
    if (readBreakdowns.length === 0 && !readErrorNote.trim()) return;
    const now = new Date().toISOString();
    if (readBreakdowns.length > 0) {
      await commitQuestionBreakdownsToDb(readBreakdowns);
    }
    if (readErrorNote.trim()) {
      await db.errorLogs.put({
        id: `read-mini-${Date.now()}`,
        trackId: settings.activeTrack,
        tab: 'mistake',
        wrongText: `[${readScope === 'single-passage' ? '1 Passage 20m' : 'Full 3 Passages 60m'}] ${activePassage?.title ?? 'Reading'}`,
        rightText: readErrorNote.trim(),
        tag: 'Word Choice',
        noteVi: `Rút từ Reading Exam Mode (${readingWpm > 0 ? `${readingWpm} WPM` : 'đã bấm giờ'})`,
        createdAt: now,
        reviewCount: 0
      });
    }
    if (activePassage) {
      await saveReviewCycle({
        id: `read-scope-${activePassage.id}-${Date.now()}`,
        trackId: settings.activeTrack,
        stage: levelGate.highestUnlockedStage,
        sourceType: 'stage2-test',
        sourceId: activePassage.id,
        title: `${activePassage.title} (${readScope === 'single-passage' ? '1 Passage 20m' : 'Full 3 Passages 60m'})`,
        stepsDone: { do: true, review: true, learn: true, repeat: true },
        questionBreakdowns: readBreakdowns.length > 0 ? readBreakdowns : undefined,
        practiceScope: readScope as PracticeExamScope,
        scoreSummary: readingWpm > 0 ? `${readingWpm} WPM` : undefined,
        notesVi: readErrorNote.trim() || undefined,
        completed: true,
        createdAt: now,
        updatedAt: now
      });
    }
    setReadBreakdowns([]);
    setReadErrorNote('');
    setReadDiagOpen(false);
    showToast(t('Đã lưu vào Bảng Bắt bệnh dạng câu hỏi & Sổ lỗi!', 'Saved to Question-Type Diagnostics & Error Log!'), 'sage');
  };

  const readingWpm = speedElapsedSec >= 5 ? Math.round((passageWordCount / speedElapsedSec) * 60) : 0;

  const finalizeReadingCycle = async (noNewErrorConfirmed = false) => {
    if (!activePassage) return;
    setLearnedPassage(true);
    const now = new Date().toISOString();
    await saveReviewCycle({
      id: `cycle-read-${activePassage.id}-${now.slice(0, 10)}`,
      trackId: settings.activeTrack,
      stage: activePassage.stage ?? 1,
      sourceType: 'reading',
      sourceId: activePassage.id,
      title: activePassage.title,
      stepsDone: { do: true, review: true, learn: true, repeat: true },
      noNewErrorConfirmed,
      completed: true,
      createdAt: now,
      updatedAt: now
    });
    const readStep = shiftContext.steps.find((s) => s.id.includes('reading'));
    if (readStep) await markStepCompleted(readStep.id, readStep.minutes);
  };

  const handleAddWordToSrs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickedWord || !pickedMeaning.trim()) return;
    const lower = pickedWord.toLowerCase();
    const plainSentence = pickedContext.replace(/\*\*/g, '');
    const cloze = plainSentence.replace(new RegExp(`\\b${lower}\\b`, 'i'), '_____');

    const card: VocabCard = {
      id: `read-srs-${lower}-${Date.now()}`,
      trackId: settings.activeTrack,
      requiredStage: 1,
      book: 1,
      unit: 1,
      word: lower,
      pronunciation: pickedIpa.trim() || '/.../',
      pos: 'word',
      meaningVi: pickedMeaning.trim(),
      example: plainSentence,
      contextSentence: pickedContext,
      clozeSentence: cloze,
      clozeAnswer: lower,
      tags: ['Reading-Context'],
      easeFactor: 2.5,
      interval: 0,
      repetitions: 0,
      dueDate: getLocalDateString(),
      lapses: 0,
      suspended: false,
      isNew: true,
      createdAt: new Date().toISOString()
    };
    await db.vocabCards.put(card);
    if (checked) {
      await finalizeReadingCycle(false);
    }
    showToast(
      t(`Đã lưu "${card.word}" kèm câu ngữ cảnh gốc vào Từ vựng SRS!`, `Saved "${card.word}" with full context to SRS Vocabulary!`),
      'sage'
    );
    setPickedWord(null);
    setPickedContext('');
    setPickedIpa('');
    setPickedMeaning('');
  };

  const handleGradeReading = () => {
    if (!activePassage) return;
    setSpeedTimerRunning(false);
    setChecked(true);
    const correct = activePassage.questions.filter((q) => answers[q.id] === q.answer).length;
    showToast(
      t(
        `Đọc hiểu: ${correct}/${activePassage.questions.length} đúng${readingWpm > 0 ? ` · Tốc độ ${readingWpm} WPM` : ''}. Hãy lưu 1 từ ngữ cảnh hoặc xác nhận bước 3!`,
        `Reading: ${correct}/${activePassage.questions.length} correct${readingWpm > 0 ? ` · Speed ${readingWpm} WPM` : ''}. Save 1 context word or confirm Step 3!`
      ),
      'sage'
    );
  };

  const hasPickedAnyAnswer = Object.keys(answers).length > 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {passages.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setSelectedId(p.id);
              setAnswers({});
              setChecked(false);
              setLearnedPassage(false);
              setPickedWord(null);
              setSpeedTimerRunning(false);
              setSpeedElapsedSec(0);
            }}
            className={`px-3 py-1.5 rounded-2xl text-xs font-display font-bold border ${
              activePassage?.id === p.id
                ? 'bg-sage-soft border-sage text-sage'
                : 'bg-surface border-line text-muted hover:text-ink'
            }`}
          >
            [{p.level}] {p.title}
          </button>
        ))}
      </div>

      {activePassage && (
        <section className="card p-5 space-y-5">
          <FourStepCycleBar
            stepDo={hasPickedAnyAnswer || checked}
            stepReview={checked}
            stepLearn={learnedPassage}
            stepRepeat={learnedPassage}
            onConfirmNoNewErrors={() => {
              finalizeReadingCycle(true);
              showToast(t('Đã xác nhận hoàn thành bài Đọc hiểu!', 'Confirmed Reading passage complete!'), 'sage');
            }}
            onOpenWarmup={() => setWarmupOpen(true)}
            learnHint={t(
              'Chạm lưu ít nhất 1 từ kèm câu ngữ cảnh gốc vào SRS, hoặc xác nhận không có lỗi mới để chốt bài.',
              'Tap any word to save with full context to SRS, or confirm no new errors to finish.'
            )}
          />

          {/* Stage 2-3 Mini-Passage (20m) vs Full 3 Passages (60m) + WPM Exam Tracker */}
          {levelGate.stage2Unlocked ? (
            <div className="rounded-2xl bg-butter-soft border border-butter-border px-3.5 py-3 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setReadScope('single-passage');
                      setReadCountdownSec(20 * 60);
                      setSpeedElapsedSec(0);
                      setSpeedTimerRunning(false);
                    }}
                    className={`px-2.5 py-1 rounded-full font-display font-bold border ${
                      readScope === 'single-passage'
                        ? 'bg-sage text-white border-sage'
                        : 'bg-surface border-line text-muted'
                    }`}
                  >
                    {t('1 Passage lẻ (20p)', '1 Passage (20m)')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReadScope('full-reading');
                      setReadCountdownSec(60 * 60);
                      setSpeedElapsedSec(0);
                      setSpeedTimerRunning(false);
                    }}
                    className={`px-2.5 py-1 rounded-full font-display font-bold border ${
                      readScope === 'full-reading'
                        ? 'bg-blush text-white border-blush'
                        : 'bg-surface border-line text-muted'
                    }`}
                  >
                    {t('Full 3 Passages (60p)', 'Full 3 Passages (60m)')}
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSpeedTimerRunning((v) => !v)}
                    className="btn-primary py-1 px-3 text-xs"
                  >
                    {speedTimerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    {speedTimerRunning ? t('Dừng', 'Pause') : t('Bấm giờ & WPM', 'Start & WPM')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSpeedTimerRunning(false);
                      setSpeedElapsedSec(0);
                      setReadCountdownSec(readScope === 'single-passage' ? 20 * 60 : 60 * 60);
                    }}
                    className="btn-secondary py-1 px-2 text-xs"
                    aria-label="Reset WPM"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setReadDiagOpen((v) => !v)}
                    className="btn-secondary py-1 px-2.5 text-xs border-blush-border text-blush"
                  >
                    {t('Gắn lỗi dạng bài', 'Log Q-Types')}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className={`font-display font-extrabold text-sm ${readCountdownSec < 180 ? 'text-coral' : 'text-ink'}`}>
                  <Clock className="w-3.5 h-3.5 inline mr-1 -mt-0.5 text-sage" />
                  {formatSec(readCountdownSec)}
                </span>
                <span className="font-display font-bold text-butter-deep dark:text-butter inline-flex items-center gap-1">
                  <Gauge className="w-3.5 h-3.5" />
                  {passageWordCount} {t('từ', 'words')} · {formatSec(speedElapsedSec)}
                </span>
                {readingWpm > 0 && (
                  <span className={`font-display font-bold ${readingWpm >= 180 ? 'text-sage' : 'text-coral'}`}>
                    {readingWpm} WPM
                    <span className="font-normal text-muted ml-1">
                      ({t('mục tiêu ~200 WPM', 'target ~200 WPM')})
                    </span>
                  </span>
                )}
              </div>

              {readDiagOpen && (
                <div className="space-y-2 pt-2 border-t border-butter-border">
                  <QuestionTypeBreakdownPicker
                    defaultSkill="reading"
                    entries={readBreakdowns}
                    onChange={setReadBreakdowns}
                  />
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      className="input-field py-1.5 text-xs flex-1"
                      placeholder={t('Ghi bẫy paraphrase / lỗi đọc hiểu đẩy sang Sổ lỗi (tùy chọn)...', 'Optional paraphrase trap to push to Error Log...')}
                      value={readErrorNote}
                      onChange={(e) => setReadErrorNote(e.target.value)}
                    />
                    <button type="button" onClick={handleSaveReadingDiag} className="btn-primary py-1.5 text-xs shrink-0">
                      {t('Lưu Bắt bệnh', 'Save Log')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-[11px] text-muted flex items-center gap-1.5 px-1">
              <Lock className="w-3 h-3 text-coral" />
              <span>
                {t(
                  'Luyện bài lẻ 20p / Full 60p & đo WPM tự mở khi lên Stage 2 (B1 → 6.0).',
                  'Mini-Passage 20m / Full 60m Exam Timer & WPM unlock automatically at Stage 2 (B1 → 6.0).'
                )}
              </span>
            </div>
          )}

          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-sage-soft text-sage border border-sage-border font-display font-bold">
                {activePassage.level} · {activePassage.topic}
              </span>
              <span className="text-[11px] text-muted">
                {t('Chạm từ bất kỳ để lưu kèm cả câu ngữ cảnh gốc vào SRS', 'Tap any word to save with full context sentence to SRS')}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-ink pt-1">{activePassage.title}</h2>
          </div>

          {/* 2-Color Highlightable Reading Passage + Quick Notes + 1-Tap Context SRS */}
          <HighlightableTextBlock
            sourceType="reading"
            sourceId={activePassage.id}
            paragraphs={activePassage.paragraphs}
            vocabHints={activePassage.vocabHints}
            onSaveToSrs={(selectedText, contextSentence) => {
              const hint = activePassage.vocabHints?.[selectedText.toLowerCase()];
              setPickedWord(selectedText);
              setPickedContext(contextSentence);
              setPickedIpa(hint?.ipa ?? '');
              setPickedMeaning(hint?.meaningVi ?? '');
            }}
          />

          {pickedWord && (
            <form
              onSubmit={handleAddWordToSrs}
              className="rounded-2xl bg-blush-soft/65 border border-blush-border p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-base text-ink">{pickedWord}</span>
                  <button
                    type="button"
                    onClick={() => speakText(pickedWord)}
                    className="p-1.5 rounded-xl bg-surface border border-blush-border text-blush"
                    aria-label="Nghe từ đã chọn"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setPickedWord(null)}
                  className="text-xs text-muted hover:text-ink"
                >
                  {t('Đóng', 'Close')}
                </button>
              </div>

              <div className="rounded-xl bg-surface/85 border border-blush-border/70 px-3 py-2 text-xs text-ink leading-relaxed">
                <span className="font-bold text-sage block mb-0.5">
                  {t('Câu ngữ cảnh gốc sẽ lưu vào mặt sau SRS:', 'Original context sentence saved to SRS back:')}
                </span>
                {pickedContext.split(/(\*\*[^*]+\*\*)/g).map((part, idx) =>
                  part.startsWith('**') && part.endsWith('**') ? (
                    <strong key={idx} className="text-sage font-bold">
                      {part.slice(2, -2)}
                    </strong>
                  ) : (
                    <React.Fragment key={idx}>{part}</React.Fragment>
                  )
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  className="input-field text-xs py-2 font-mono"
                  placeholder={t('IPA (tùy chọn)', 'IPA (optional)')}
                  value={pickedIpa}
                  onChange={(e) => setPickedIpa(e.target.value)}
                />
                <input
                  type="text"
                  className="input-field text-xs py-2 sm:col-span-2"
                  placeholder={t('Nghĩa tiếng Việt theo ngữ cảnh câu trên...', 'Vietnamese meaning in this context...')}
                  value={pickedMeaning}
                  onChange={(e) => setPickedMeaning(e.target.value)}
                  required
                />
              </div>
              <div className="flex justify-end">
                <button type="submit" className="btn-primary text-xs py-1.5">
                  <Plus className="w-3.5 h-3.5" />
                  {t('Lưu thẻ SRS theo ngữ cảnh', 'Save Context SRS Card')}
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3 pt-4 border-t border-line">
            <h3 className="text-sm font-bold text-ink">{t('Câu hỏi đọc hiểu', 'Comprehension Questions')}</h3>
            {activePassage.questions.map((q, idx) => {
              const picked = answers[q.id];
              const right = picked === q.answer;
              return (
                <div key={q.id} className="rounded-2xl bg-subtle/70 border border-line p-3.5 space-y-2">
                  <p className="text-sm font-medium text-ink">
                    {idx + 1}. {q.question}
                  </p>
                  <div className="space-y-1.5">
                    {q.options.map((opt) => {
                      const active = picked === opt;
                      let cls = 'bg-surface border-line text-ink hover:border-sage';
                      if (checked) {
                        if (opt === q.answer) cls = 'bg-sage-soft border-sage text-sage font-semibold';
                        else if (active && !right) cls = 'bg-coral-soft border-coral text-coral';
                      } else if (active) {
                        cls = 'bg-sage text-white border-sage';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setAnswers((prev) => ({ ...prev, [q.id]: opt }));
                            if (checked) setChecked(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs border transition-colors ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {checked && (
                    <p className={`text-xs ${right ? 'text-sage' : 'text-coral'}`}>{q.explanationVi}</p>
                  )}
                </div>
              );
            })}
            <div className="flex justify-end">
              <button type="button" onClick={handleGradeReading} className="btn-primary text-xs">
                <Check className="w-3.5 h-3.5" />
                {t('Kiểm tra đáp án (Bước 2: Chữa)', 'Check answers (Step 2: Review)')}
              </button>
            </div>
          </div>
        </section>
      )}

      <QuickLinksStrip context="reading" title={t('Đọc tin ngắn ngoài app & NotebookLM Reading', 'Short News Reading & NotebookLM Reading')} />
    </div>
  );
};

/* ---------------- 4. WRITING STUDIO + TASK 1 VISUAL LAB (STAGE 2-3) ---------------- */

const WritingStudio: React.FC = () => {
  const { settings, t, levelGate, showToast } = useApp();
  const entries = useLiveQuery(
    () => db.writingEntries.where('trackId').equals(settings.activeTrack).reverse().sortBy('createdAt'),
    [settings.activeTrack],
    [] as WritingEntry[]
  );
  const visualAssets = useLiveQuery(
    () => db.visualAssets.orderBy('createdAt').reverse().toArray(),
    [],
    [] as VisualAsset[]
  );
  const ideaCards = useLiveQuery(
    () => db.ideaCards.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as IdeaCard[]
  );

  const [taskMode, setTaskMode] = useState<'stage1' | 'task1' | 'task2'>('stage1');
  const [scaffoldMode, setScaffoldMode] = useState<'free' | 'guided'>('free');
  const [guidedStep, setGuidedStep] = useState<1 | 2 | 3 | 4>(1);
  const [promptKeywords, setPromptKeywords] = useState('');
  const [essayType, setEssayType] = useState<string>('Opinion');
  const [ideaTopicFilter, setIdeaTopicFilter] = useState<string>('All');
  const [pickedIdeaIds, setPickedIdeaIds] = useState<string[]>([]);
  const [outline, setOutline] = useState({
    introOrTopic: '',
    body1OrSupport: '',
    body2OrExample: '',
    conclusion: ''
  });
  const [showOutlinePin, setShowOutlinePin] = useState(true);

  const pickedIdeas = useMemo(
    () => ideaCards.filter((c) => pickedIdeaIds.includes(c.id)),
    [ideaCards, pickedIdeaIds]
  );

  const filteredIdeas = useMemo(
    () => (ideaTopicFilter === 'All' ? ideaCards : ideaCards.filter((c) => c.topic === ideaTopicFilter)),
    [ideaCards, ideaTopicFilter]
  );

  const togglePickIdea = (card: IdeaCard) => {
    setPickedIdeaIds((prev) => {
      if (prev.includes(card.id)) return prev.filter((id) => id !== card.id);
      if (prev.length >= 2) {
        showToast(t('Nên chọn tối đa 2 thẻ Ý tưởng để bài viết sâu và mạch lạc nhé!', 'Pick up to 2 Idea Bank cards for a focused essay!'), 'blush');
        return [prev[1], card.id];
      }
      return [...prev, card.id];
    });
  };
  const [examMode, setExamMode] = useState(false);
  const [examRemaining, setExamRemaining] = useState(20 * 60);
  const [examRunning, setExamRunning] = useState(false);
  const [showTrendRef, setShowTrendRef] = useState(true);
  const [mobileVisualExpanded, setMobileVisualExpanded] = useState(true);
  const [activeVisualId, setActiveVisualId] = useState<string>('');
  const [visualUrl, setVisualUrl] = useState<string | null>(null);
  const [customTaskPrompt, setCustomTaskPrompt] = useState('');

  const [promptIdx, setPromptIdx] = useState(0);
  const [content, setContent] = useState('');
  const [stretchContent, setStretchContent] = useState('');
  const [checklist, setChecklist] = useState<WritingChecklist>({
    articles: false,
    verbTense: false,
    capitalI: false,
    punctuation: false
  });
  const [bandSelf, setBandSelf] = useState({ tr: 6.5, cc: 6.5, lr: 6.5, gra: 6.5 });

  const currentPrompt = WRITING_PROMPTS[promptIdx] ?? WRITING_PROMPTS[0];
  const activeVisual = useMemo(
    () => visualAssets.find((v) => v.id === activeVisualId) ?? visualAssets[0],
    [visualAssets, activeVisualId]
  );

  useEffect(() => {
    if (!activeVisual?.blob) {
      setVisualUrl(null);
      return;
    }
    const url = URL.createObjectURL(activeVisual.blob);
    setVisualUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [activeVisual]);

  useEffect(() => {
    if (!examRunning) return;
    const id = window.setInterval(() => {
      setExamRemaining((prev) => {
        if (prev <= 1) {
          setExamRunning(false);
          showToast(
            t(
              'Hết giờ làm bài thi Writing! Hãy dừng bút và bấm chấm AI hoặc copy Prompt để chữa.',
              'Writing exam time is up! Stop writing and grade with AI or copy the Examiner Prompt.'
            ),
            'coral'
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [examRunning, showToast]);

  const wordCount = useMemo(
    () => content.trim().split(/\s+/).filter(Boolean).length,
    [content]
  );

  const minWordsTarget = taskMode === 'task1' ? 150 : taskMode === 'task2' ? 250 : 60;
  const effectivePromptText =
    taskMode === 'stage1'
      ? `${currentPrompt.title}: ${currentPrompt.prompt}`
      : customTaskPrompt.trim() ||
        (taskMode === 'task1'
          ? 'Summarize the information in the chart/map/process by selecting and reporting the main features, and make comparisons where relevant (≥150 words, 20 minutes).'
          : 'Write an IELTS Writing Task 2 essay addressing all parts of the question with clear arguments and real examples (≥250 words, 40 minutes).');

  const switchTaskMode = (mode: 'stage1' | 'task1' | 'task2') => {
    if (mode !== 'stage1' && !levelGate.stage2Unlocked) {
      showToast(
        t(
          'Writing Task 1 Visual Lab & Task 2 Exam Timer mở khóa từ Stage 2 (B1 → 6.0).',
          'Writing Task 1 Visual Lab & Task 2 Exam Timer unlock at Stage 2 (B1 → 6.0).'
        ),
        'coral'
      );
      return;
    }
    setTaskMode(mode);
    setExamRunning(false);
    setExamRemaining(mode === 'task1' ? 20 * 60 : 40 * 60);
  };

  const saveImageBlob = async (file: Blob, title: string) => {
    const id = `vis-${Date.now()}`;
    await db.visualAssets.put({
      id,
      title,
      chartType: 'line',
      mimeType: file.type || 'image/png',
      blob: file,
      createdAt: new Date().toISOString()
    });
    setActiveVisualId(id);
    setMobileVisualExpanded(true);
    showToast(
      t(`Đã lưu hình biểu đồ "${title}" vào IndexedDB offline!`, `Saved chart image "${title}" offline!`),
      'sage'
    );
  };

  const handlePasteVisual = async (e: React.ClipboardEvent) => {
    if (taskMode !== 'task1') return;
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith('image/')) {
        const blob = item.getAsFile();
        if (blob) {
          e.preventDefault();
          await saveImageBlob(blob, `Chart-${new Date().toISOString().slice(11, 19).replace(/:/g, '')}.png`);
          return;
        }
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    await db.writingEntries.put({
      id: `wr-${Date.now()}`,
      trackId: settings.activeTrack,
      taskType: taskMode,
      visualAssetId: taskMode === 'task1' ? activeVisual?.id : undefined,
      durationSeconds: taskMode !== 'stage1' ? (taskMode === 'task1' ? 1200 : 2400) - examRemaining : undefined,
      prompt: effectivePromptText,
      content: content.trim(),
      stretchContent: levelGate.stage3Unlocked && stretchContent.trim() ? stretchContent.trim() : undefined,
      wordCount,
      checklist,
      bandSelfCheck: levelGate.stage3Unlocked ? bandSelf : undefined,
      createdAt: new Date().toISOString()
    });
    setContent('');
    setStretchContent('');
    setExamRunning(false);
    setChecklist({ articles: false, verbTense: false, capitalI: false, punctuation: false });
    showToast(t('Đã lưu bài viết vào lịch sử', 'Saved writing entry to history'), 'sage');
  };

  return (
    <div className="space-y-4" onPaste={handlePasteVisual}>
      {/* Task Mode Switcher (Stage 1 Paragraph | Stage 2+ Task 1 Visual Lab | Stage 2+ Task 2 Essay) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => switchTaskMode('stage1')}
            className={`px-3 py-1.5 rounded-2xl text-xs font-display font-bold border ${
              taskMode === 'stage1' ? 'bg-sage-soft border-sage text-sage' : 'bg-surface border-line text-muted'
            }`}
          >
            {t('Stage 1 · Đoạn ngắn', 'Stage 1 · Short Paragraph')}
          </button>
          <button
            type="button"
            onClick={() => switchTaskMode('task1')}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-2xl text-xs font-display font-bold border ${
              taskMode === 'task1'
                ? 'bg-blush-soft border-blush text-blush'
                : 'bg-surface border-line text-muted'
            }`}
          >
            {!levelGate.stage2Unlocked && <Lock className="w-3 h-3 text-coral" />}
            Task 1 Visual (20m · ≥150w)
          </button>
          <button
            type="button"
            onClick={() => switchTaskMode('task2')}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-2xl text-xs font-display font-bold border ${
              taskMode === 'task2'
                ? 'bg-butter-soft border-butter text-butter-deep dark:text-butter'
                : 'bg-surface border-line text-muted'
            }`}
          >
            {!levelGate.stage2Unlocked && <Lock className="w-3 h-3 text-coral" />}
            Task 2 Essay (40m · ≥250w)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Guided 4-Step Scaffold vs Free Exam Switch */}
          <div className="inline-flex rounded-full bg-subtle p-0.5 border border-line text-xs">
            <button
              type="button"
              onClick={() => setScaffoldMode('free')}
              className={`px-3 py-1 rounded-full font-display font-bold ${
                scaffoldMode === 'free' ? 'bg-sage text-white' : 'text-muted hover:text-ink'
              }`}
            >
              {t('Viết tự do (Exam)', 'Free Write (Exam)')}
            </button>
            <button
              type="button"
              onClick={() => {
                setScaffoldMode('guided');
                setGuidedStep(1);
              }}
              className={`px-3 py-1 rounded-full font-display font-bold ${
                scaffoldMode === 'guided' ? 'bg-blush text-white' : 'text-muted hover:text-ink'
              }`}
            >
              {t('Viết từng bước (4 bước)', 'Guided 4 Steps')}
            </button>
          </div>

          {taskMode !== 'stage1' && (
            <button
              type="button"
              onClick={() => setExamMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-display font-bold border ${
                examMode ? 'bg-coral-soft border-coral-border text-coral' : 'bg-subtle border-line text-muted'
              }`}
            >
              {examMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {examMode ? t('Chế độ thi: Ẩn bảng tra từ', 'Exam Mode: Reference Hidden') : t('Chế độ thi: Tắt', 'Exam Mode: Off')}
            </button>
          )}
        </div>
      </div>

      {taskMode === 'stage1' && (
        <div className="flex flex-wrap gap-1.5">
          {WRITING_PROMPTS.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPromptIdx(i)}
              className={`px-3 py-1.5 rounded-2xl text-xs font-display font-bold border ${
                promptIdx === i
                  ? 'bg-sage-soft border-sage text-sage'
                  : 'bg-surface border-line text-muted hover:text-ink'
              }`}
            >
              [{p.level}] {p.title}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSave} className="card paper-letter-sheet p-5 space-y-4">
        {/* Exam Countdown Bar for Task 1 / Task 2 */}
        {taskMode !== 'stage1' && (
          <div className="rounded-2xl bg-subtle border border-line p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className={`font-display font-extrabold text-base ${examRemaining < 180 ? 'text-coral' : 'text-ink'}`}>
                <Clock className="w-4 h-4 inline mr-1 -mt-0.5 text-sage" />
                {formatSec(examRemaining)}
              </span>
              <span
                className={`text-xs font-display font-bold px-2.5 py-0.5 rounded-full ${
                  wordCount >= minWordsTarget
                    ? 'bg-sage-soft text-sage'
                    : 'bg-coral-soft text-coral'
                }`}
              >
                {wordCount} / ≥{minWordsTarget} {t('từ', 'words')}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setExamRunning((v) => !v)}
                className="btn-primary text-xs py-1.5 px-3"
              >
                {examRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {examRunning ? t('Tạm dừng', 'Pause') : t('Bấm giờ thi', 'Start Timer')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setExamRunning(false);
                  setExamRemaining(taskMode === 'task1' ? 20 * 60 : 40 * 60);
                }}
                className="btn-secondary text-xs py-1.5 px-2.5"
                aria-label="Reset exam timer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Prompt Header */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-sage">
              {taskMode === 'stage1'
                ? `${t('Đề bài', 'Prompt')} (${currentPrompt.targetWords})`
                : taskMode === 'task1'
                  ? t(
                      'IELTS Writing Task 1 — Visual Lab (dán Ctrl+V hoặc tải ảnh biểu đồ/Map/Process)',
                      'IELTS Writing Task 1 — Visual Lab (paste Ctrl+V or upload chart/Map/Process image)'
                    )
                  : t(
                      'IELTS Writing Task 2 — Essay Timer (40 phút · ≥250 từ)',
                      'IELTS Writing Task 2 — Essay Timer (40 min · ≥250 words)'
                    )}
            </span>
            <span className={`font-display font-extrabold ${wordCount >= minWordsTarget ? 'text-sage' : 'text-ink'}`}>
              {wordCount} {t('từ', 'words')}
            </span>
          </div>

          {taskMode === 'stage1' ? (
            <p className="text-sm text-ink">{currentPrompt.prompt}</p>
          ) : (
            <input
              type="text"
              className="input-field py-2 text-xs"
              placeholder={t(
                'Nhập hoặc dán đề bài Task 1 / Task 2 cụ thể của bạn (tùy chọn)...',
                'Enter or paste your specific Task 1 / Task 2 prompt (optional)...'
              )}
              value={customTaskPrompt}
              onChange={(e) => setCustomTaskPrompt(e.target.value)}
            />
          )}
        </div>

        {/* STEP-BY-STEP WRITING SCAFFOLD (Guided 4 Steps — Stage 1 Compact / Stage 2-3 Full) */}
        {scaffoldMode === 'guided' && (
          <div className="rounded-2xl bg-subtle border border-blush-border p-4 space-y-3.5">
            {/* Compact Static 4-Step Progress Bar */}
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { step: 1 as const, label: t('1. Phân tích đề', '1. Analyze') },
                  { step: 2 as const, label: t('2. Chọn ý', '2. Ideas') },
                  { step: 3 as const, label: t('3. Dàn ý', '3. Outline') },
                  { step: 4 as const, label: t('4. Viết bài', '4. Draft') }
                ] as const
              ).map((s) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setGuidedStep(s.step)}
                  className={`py-1.5 px-2 rounded-xl text-[11px] font-display font-bold border text-center transition-colors ${
                    guidedStep === s.step
                      ? 'bg-blush text-white border-blush'
                      : guidedStep > s.step
                        ? 'bg-sage-soft border-sage-border text-sage'
                        : 'bg-surface border-line text-muted'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Step 1: Analyze Prompt Keywords & Essay/Task Type */}
            {guidedStep === 1 && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-ink">
                    {t('Gạch chân từ khóa chính của đề bài:', 'Extract key prompt keywords:')}
                  </label>
                  <input
                    type="text"
                    className="input-field py-2 text-xs"
                    placeholder={t('VD: self-study online, advantages, challenge...', 'e.g., remote work, work-life balance, commuting...')}
                    value={promptKeywords}
                    onChange={(e) => setPromptKeywords(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-ink">{t('Xác định dạng bài:', 'Select task / essay type:')}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(taskMode === 'stage1'
                      ? ['Daily Routine / Experience', 'Opinion', 'Advantages & Challenges']
                      : ['Opinion', 'Discussion', 'Problem-Solution', 'Chart Overview']
                    ).map((tp) => (
                      <button
                        key={tp}
                        type="button"
                        onClick={() => setEssayType(tp)}
                        className={`px-3 py-1 rounded-full text-xs font-display font-bold border ${
                          essayType === tp
                            ? 'bg-sage-soft border-sage text-sage'
                            : 'bg-surface border-line text-muted hover:text-ink'
                        }`}
                      >
                        {tp}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex justify-end">
                  <button type="button" onClick={() => setGuidedStep(2)} className="btn-blush text-xs py-1.5">
                    {t('Sang Bước 2: Chọn ý Idea Bank →', 'Next: Step 2 Idea Bank →')}
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Pull 1-2 Cards Directly from Idea Bank */}
            {guidedStep === 2 && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-ink">
                    {t(`Kéo 1–2 thẻ từ Idea Bank vào nháp (đã chọn ${pickedIdeaIds.length}/2):`, `Pull 1–2 Idea Bank cards into draft (${pickedIdeaIds.length}/2 picked):`)}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {['All', ...Array.from(new Set(ideaCards.map((c) => c.topic)))].map((tp) => (
                      <button
                        key={tp}
                        type="button"
                        onClick={() => setIdeaTopicFilter(tp)}
                        className={`px-2 py-0.5 rounded-full text-[11px] font-display font-bold border ${
                          ideaTopicFilter === tp ? 'bg-sage text-white border-sage' : 'bg-surface border-line text-muted'
                        }`}
                      >
                        {tp}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-0.5">
                  {filteredIdeas.map((card) => {
                    const picked = pickedIdeaIds.includes(card.id);
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => togglePickIdea(card)}
                        className={`rounded-2xl p-3 text-left border space-y-1 transition-colors ${
                          picked ? 'bg-sage-soft border-sage' : 'bg-surface border-line hover:border-blush-border'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 text-[11px]">
                          <span className="font-display font-bold text-blush">{card.topic}</span>
                          <span className={`font-display font-bold ${picked ? 'text-sage' : 'text-muted'}`}>
                            {picked ? t('✓ Đã kéo vào nháp', '✓ In Draft') : t('+ Kéo vào nháp', '+ Pull')}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-ink leading-snug">{card.mainPoint}</p>
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {card.collocations.filter(Boolean).map((c) => (
                            <span key={c} className="text-[10px] px-2 py-0.5 rounded-full bg-subtle text-sage font-medium">
                              {c}
                            </span>
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button type="button" onClick={() => setGuidedStep(1)} className="btn-ghost text-xs">
                    ← {t('Bước 1', 'Step 1')}
                  </button>
                  <button type="button" onClick={() => setGuidedStep(3)} className="btn-blush text-xs py-1.5">
                    {t('Sang Bước 3: Lập dàn ý →', 'Next: Step 3 Outline →')}
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Compact 3-Part (Stage 1) or 4-Part (Stage 2-3) Outline */}
            {guidedStep === 3 && (
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-ink">
                  {taskMode === 'stage1'
                    ? t('Dàn ý gọn 1 đoạn (Stage 1): Câu chủ đề · 2 ý hỗ trợ · Ví dụ', 'Compact Paragraph Outline (Stage 1): Topic · 2 Supports · Example')
                    : t('Dàn ý 4 phần IELTS: Mở bài · Thân bài 1 · Thân bài 2 · Kết bài', '4-Part IELTS Outline: Intro · Body 1 · Body 2 · Conclusion')}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    className="input-field py-2 text-xs"
                    placeholder={taskMode === 'stage1' ? t('1. Câu chủ đề (Topic sentence)...', '1. Topic sentence...') : t('1. Mở bài (Paraphrase + Thesis / Overview)...', '1. Intro (Paraphrase + Thesis/Overview)...')}
                    value={outline.introOrTopic}
                    onChange={(e) => setOutline((o) => ({ ...o, introOrTopic: e.target.value }))}
                  />
                  <input
                    type="text"
                    className="input-field py-2 text-xs"
                    placeholder={taskMode === 'stage1' ? t('2. 2 ý hỗ trợ ngắn...', '2. Two supporting points...') : t('2. Thân bài 1 (Luận điểm + giải thích + ví dụ)...', '2. Body 1 (Main point + reason + example)...')}
                    value={outline.body1OrSupport}
                    onChange={(e) => setOutline((o) => ({ ...o, body1OrSupport: e.target.value }))}
                  />
                  <input
                    type="text"
                    className="input-field py-2 text-xs"
                    placeholder={taskMode === 'stage1' ? t('3. Ví dụ thực tế về bản thân...', '3. Concrete personal example...') : t('3. Thân bài 2 (Luận điểm 2 / So sánh số liệu)...', '3. Body 2 (Point 2 / Key comparison)...')}
                    value={outline.body2OrExample}
                    onChange={(e) => setOutline((o) => ({ ...o, body2OrExample: e.target.value }))}
                  />
                  {taskMode !== 'stage1' && (
                    <input
                      type="text"
                      className="input-field py-2 text-xs"
                      placeholder={t('4. Kết bài (Tóm ý, không thêm ý mới)...', '4. Conclusion (Summarize, no new ideas)...')}
                      value={outline.conclusion}
                      onChange={(e) => setOutline((o) => ({ ...o, conclusion: e.target.value }))}
                    />
                  )}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button type="button" onClick={() => setGuidedStep(2)} className="btn-ghost text-xs">
                    ← {t('Bước 2', 'Step 2')}
                  </button>
                  <button type="button" onClick={() => setGuidedStep(4)} className="btn-primary text-xs py-1.5">
                    {t('Sang Bước 4: Viết hoàn chỉnh ↓', 'Next: Step 4 Full Draft ↓')}
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Compact Pinned Outline & Pulled Collocations right above the editor */}
            {guidedStep === 4 && (
              <div className="sticky-note p-3 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-extrabold text-butter-deep dark:text-butter">
                    📌 {t(`Dàn ý ghim (${essayType})`, `Pinned Outline (${essayType})`)}
                    {promptKeywords && <span className="font-normal text-ink ml-1.5">· {promptKeywords}</span>}
                  </span>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setGuidedStep(3)} className="text-[11px] font-bold text-blush hover:underline">
                      {t('Sửa dàn ý', 'Edit')}
                    </button>
                    <button type="button" onClick={() => setShowOutlinePin((v) => !v)} className="text-[11px] font-bold text-sage">
                      {showOutlinePin ? t('Thu gọn', 'Hide') : t('Mở ra', 'Show')}
                    </button>
                  </div>
                </div>

                {showOutlinePin && (
                  <div className="space-y-1.5 text-ink">
                    {outline.introOrTopic && <div><strong>1.</strong> {outline.introOrTopic}</div>}
                    {outline.body1OrSupport && <div><strong>2.</strong> {outline.body1OrSupport}</div>}
                    {outline.body2OrExample && <div><strong>3.</strong> {outline.body2OrExample}</div>}
                    {taskMode !== 'stage1' && outline.conclusion && <div><strong>4.</strong> {outline.conclusion}</div>}
                    {pickedIdeas.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1 border-t border-butter-border">
                        <span className="text-[11px] font-bold text-sage mr-1">Collocations:</span>
                        {pickedIdeas.flatMap((c) => c.collocations).filter(Boolean).map((col, idx) => (
                          <span key={idx} className="text-[11px] px-2 py-0.5 rounded-full bg-surface border border-sage-border text-sage font-medium">
                            {col}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Task 1 Trend Reference Drawer (Auto-hidden when Exam Mode is ON!) */}
        {taskMode === 'task1' && !examMode && (
          <div className="rounded-2xl bg-sage-soft/45 border border-sage-border p-3 space-y-2">
            <button
              type="button"
              onClick={() => setShowTrendRef((v) => !v)}
              className="w-full flex items-center justify-between text-xs font-display font-bold text-sage"
            >
              <span>{t('Bảng tra nhanh từ vựng Xu hướng & So sánh (tự ẩn khi bật Exam Mode)', 'Trend & Comparison Quick Reference (auto-hidden in Exam Mode)')}</span>
              <span>{showTrendRef ? t('Thu gọn', 'Collapse') : t('Mở ra', 'Expand')}</span>
            </button>
            {showTrendRef && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {TASK1_TREND_REFERENCE.map((grp) => (
                  <div key={grp.group} className="rounded-xl bg-surface/90 border border-line p-2.5 space-y-1">
                    <div className="text-[11px] font-bold text-ink">{grp.group}</div>
                    <div className="flex flex-wrap gap-1">
                      {grp.items.map((phrase) => (
                        <span key={phrase} className="text-[11px] px-2 py-0.5 rounded-full bg-subtle text-muted">
                          {phrase}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Split-Pane Visual Lab (PC: left chart / right editor | Android: collapsible pinned chart) */}
        <div className={taskMode === 'task1' ? 'grid grid-cols-1 lg:grid-cols-2 gap-4 items-start' : 'space-y-3'}>
          {taskMode === 'task1' && (
            <div className="rounded-2xl bg-subtle border border-line p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="btn-secondary text-xs py-1.5 cursor-pointer">
                  <ImagePlus className="w-3.5 h-3.5 text-blush" />
                  {t('Tải ảnh biểu đồ / Map / Process', 'Upload Chart / Map / Process Image')}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) saveImageBlob(f, f.name);
                    }}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setMobileVisualExpanded((v) => !v)}
                  className="lg:hidden text-xs font-display font-bold text-sage"
                >
                  {mobileVisualExpanded ? t('Thu gọn ảnh', 'Hide Image') : t('Mở ảnh ghim', 'Show Pinned Image')}
                </button>
              </div>

              <div className={mobileVisualExpanded ? 'block' : 'hidden lg:block'}>
                {visualUrl ? (
                  <div className="space-y-2">
                    <img
                      src={visualUrl}
                      alt={activeVisual?.title || 'Task 1 Visual'}
                      className="w-full max-h-80 object-contain rounded-xl bg-white border border-line"
                    />
                    <div className="flex items-center justify-between text-[11px] text-muted">
                      <span className="truncate">{activeVisual?.title}</span>
                      {activeVisual && (
                        <button
                          type="button"
                          onClick={() => db.visualAssets.delete(activeVisual.id)}
                          className="text-coral hover:underline shrink-0"
                        >
                          {t('Xóa ảnh', 'Remove image')}
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border-2 border-dashed border-line bg-surface/60 p-6 text-center space-y-1">
                    <ImagePlus className="w-6 h-6 text-muted mx-auto" />
                    <p className="text-xs font-semibold text-ink">
                      {t('Dán trực tiếp bằng Ctrl+V hoặc bấm tải ảnh biểu đồ', 'Paste directly with Ctrl+V or upload a chart image')}
                    </p>
                    <p className="text-[11px] text-muted">
                      {t('Hỗ trợ Line, Bar, Pie, Table, Map, Process (lưu cục bộ offline)', 'Supports Line, Bar, Pie, Table, Map, Process (stored locally offline)')}
                    </p>
                  </div>
                )}

                {visualAssets.length > 1 && (
                  <div className="flex flex-wrap gap-1 pt-2">
                    {visualAssets.slice(0, 5).map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setActiveVisualId(v.id)}
                        className={`px-2 py-0.5 rounded-full text-[10px] border truncate max-w-[120px] ${
                          activeVisual?.id === v.id
                            ? 'bg-blush-soft border-blush text-blush font-bold'
                            : 'bg-surface border-line text-muted'
                        }`}
                      >
                        {v.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Editor Pane (Stage 3 Push Past Safe Zone OR Standard Editor) */}
          <div className="space-y-3">
            {levelGate.stage3Unlocked && taskMode !== 'task1' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-ink">
                    {t('Ô 1 · Bản nháp an toàn (viết rõ ý đúng ngữ pháp)', 'Box 1 · Safe Draft (clear, accurate grammar)')}
                  </label>
                  <textarea
                    rows={8}
                    className="input-field leading-relaxed"
                    placeholder={t('Viết bài đúng ngữ pháp rõ ràng trong vùng an toàn...', 'Write a clear, grammatically accurate draft...')}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-blush">
                    {t('Ô 2 · Nâng cấp Stretch (nâng 1–2 cấu trúc/cụm)', 'Box 2 · Stretch Upgrade (upgrade 1–2 structures/phrases)')}
                  </label>
                  <textarea
                    rows={8}
                    className="input-field leading-relaxed border-blush-border"
                    placeholder={t(
                      'Nâng cấp 1–2 cụm học thuật tự nhiên hoặc cấu trúc câu phức để thoát vùng an toàn...',
                      'Upgrade 1–2 natural academic phrases or complex structures to stretch past your safe zone...'
                    )}
                    value={stretchContent}
                    onChange={(e) => setStretchContent(e.target.value)}
                  />
                </div>
              </div>
            ) : (
              <textarea
                rows={taskMode === 'task1' ? 11 : 7}
                className="input-field leading-relaxed"
                placeholder={
                  taskMode === 'task1'
                    ? t('Viết báo cáo Task 1 (Intro → Overview → Body 1 & 2 có số liệu so sánh)...', 'Write Task 1 report (Intro → Overview → Body 1 & 2 with key comparisons)...')
                    : taskMode === 'task2'
                      ? t('Viết bài luận Task 2 (≥250 từ: Intro → Body 1 → Body 2 → Conclusion)...', 'Write Task 2 essay (≥250 words: Intro → Body 1 → Body 2 → Conclusion)...')
                      : t('Viết đoạn văn ngắn của bạn tại đây...', 'Write your short paragraph here...')
                }
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            )}
          </div>
        </div>

        {/* Self-edit checklist */}
        <div className="rounded-2xl bg-subtle border border-line p-3.5 space-y-2">
          <div className="text-xs font-bold text-ink">
            {t('Checklist tự soi lỗi trước khi lưu', 'Self-edit checklist before saving')}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(
              [
                { key: 'articles', label: t('Đã soi mạo từ a / an / the', 'Checked articles (a / an / the)') },
                { key: 'verbTense', label: t('Đã kiểm tra chia động từ & -s/-ed', 'Checked verb tenses & -s/-ed') },
                { key: 'capitalI', label: t('Đã viết hoa đại từ "I" và đầu câu', 'Capitalized "I" and sentence starts') },
                { key: 'punctuation', label: t('Đã kiểm tra dấu chấm, dấu phẩy', 'Checked periods & commas') }
              ] as const
            ).map((item) => (
              <label key={item.key} className="flex items-center gap-2 text-xs text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist[item.key]}
                  onChange={(e) => setChecklist((prev) => ({ ...prev, [item.key]: e.target.checked }))}
                  className="rounded border-line accent-[#4E7E63] w-4 h-4"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Stage 3 Official Band Descriptors Self-Check */}
        {levelGate.stage3Unlocked && (
          <div className="rounded-2xl bg-sage-soft/45 border border-sage-border p-3.5 space-y-2.5">
            <div className="text-xs font-bold text-sage">
              {t('Tự chấm theo Official Band Descriptors (Stage 3: 6.0 → 7.0 → 7.5 → 8.0)', 'Self-Assess via Official Band Descriptors (Stage 3: 6.0 → 7.0 → 7.5 → 8.0)')}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {BAND_DESCRIPTORS_FULL.map((crit) => {
                const key = crit.code.toLowerCase() as 'tr' | 'cc' | 'lr' | 'gra';
                return (
                  <label key={crit.code} className="space-y-1">
                    <span className="text-[11px] font-bold text-ink">{crit.code}</span>
                    <select
                      className="input-field py-1.5 text-xs font-mono"
                      value={bandSelf[key]}
                      onChange={(e) => setBandSelf((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
                    >
                      {[6.0, 6.5, 7.0, 7.5, 8.0].map((v) => (
                        <option key={v} value={v}>
                          Band {v.toFixed(1)}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        <AiPromptActionBar
          skill="writing"
          promptTopic={effectivePromptText}
          userText={content}
          stretchText={levelGate.stage3Unlocked ? stretchContent : undefined}
          taskType={taskMode}
          imageBlob={taskMode === 'task1' ? activeVisual?.blob ?? null : null}
        />

        <div className="flex justify-end">
          <button type="submit" className="btn-primary text-xs" disabled={!content.trim()}>
            <CheckCircle2 className="w-4 h-4" />
            {t('Lưu bài viết', 'Save entry')}
          </button>
        </div>
      </form>

      {/* Writing history */}
      {entries.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-xs font-bold text-muted">{t('Lịch sử bài viết', 'Writing History')} ({entries.length})</h3>
          {entries.map((entry) => (
            <article key={entry.id} className="card p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-sage">
                    {entry.taskType && entry.taskType !== 'stage1' ? `[${entry.taskType.toUpperCase()}] ` : ''}
                    {entry.prompt}
                  </div>
                  <div className="text-[11px] text-muted mt-0.5">
                    {entry.createdAt.slice(0, 10)} · {entry.wordCount} {t('từ', 'words')}
                    {entry.bandSelfCheck &&
                      ` · ${t('Tự chấm', 'Self-check')} TR ${entry.bandSelfCheck.tr} / CC ${entry.bandSelfCheck.cc} / LR ${entry.bandSelfCheck.lr} / GRA ${entry.bandSelfCheck.gra}`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => db.writingEntries.delete(entry.id)}
                  className="p-1.5 rounded-lg text-muted hover:text-coral"
                  aria-label={t('Xóa bài viết', 'Delete entry')}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-sm text-ink leading-relaxed whitespace-pre-wrap">{entry.content}</p>
              {entry.stretchContent && (
                <div className="rounded-xl bg-blush-soft/50 border border-blush-border p-3 space-y-1">
                  <div className="text-[11px] font-bold text-blush">{t('Bản nâng cấp Stretch:', 'Stretch Upgrade:')}</div>
                  <p className="text-sm text-ink leading-relaxed whitespace-pre-wrap">{entry.stretchContent}</p>
                </div>
              )}
            </article>
          ))}
        </section>
      )}
    </div>
  );
};
