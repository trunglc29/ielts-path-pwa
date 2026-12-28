import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  BookOpen,
  Check,
  CheckCircle2,
  FileAudio,
  Headphones,
  Mic,
  PenLine,
  Plus,
  Square,
  Trash2,
  Upload,
  Volume2
} from 'lucide-react';
import { db } from '../db/database';
import { useApp } from '../context/AppContext';
import { QuickLinksStrip } from '../components/QuickLinksStrip';
import { WRITING_PROMPTS } from '../data/seedPractice';
import type {
  DictationLesson,
  ReadingPassage,
  SpeakingPrompt,
  VocabCard,
  WritingChecklist,
  WritingEntry
} from '../types/models';
import { diffDictation } from '../utils/diff';
import { speakText, stopSpeaking } from '../utils/tts';
import { getLocalDateString } from '../utils/shiftEngine';

type SkillTab = 'dictation' | 'speaking' | 'reading' | 'writing';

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

export const PracticePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as SkillTab) || 'dictation';
  const [activeTab, setActiveTab] = useState<SkillTab>(
    ['dictation', 'speaking', 'reading', 'writing'].includes(initialTab) ? initialTab : 'dictation'
  );

  useEffect(() => {
    const param = searchParams.get('tab') as SkillTab | null;
    if (param && ['dictation', 'speaking', 'reading', 'writing'].includes(param)) {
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
      <div>
        <p className="text-xs text-muted">Luyện tập tập trung gọn nhẹ ngay trên app</p>
        <h1 className="text-2xl font-bold tracking-tight text-ink mt-0.5">Luyện 4 kỹ năng</h1>
      </div>

      {/* 4 Skill Sub-tabs */}
      <div className="grid grid-cols-4 gap-1.5 bg-subtle p-1 rounded-2xl border border-line">
        {(
          [
            { id: 'dictation', label: 'Dictation', icon: Headphones },
            { id: 'speaking', label: 'Speaking', icon: Mic },
            { id: 'reading', label: 'Reading', icon: BookOpen },
            { id: 'writing', label: 'Writing', icon: PenLine }
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => switchTab(t.id)}
              className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-colors ${
                active ? 'bg-surface text-sage border border-sage-border' : 'text-muted hover:text-ink border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'dictation' && <DictationStudio />}
      {activeTab === 'speaking' && <SpeakingStudio />}
      {activeTab === 'reading' && <ReadingStudio />}
      {activeTab === 'writing' && <WritingStudio />}
    </div>
  );
};

/* ---------------- 1. DICTATION STUDIO ---------------- */

const DictationStudio: React.FC = () => {
  const { settings, markStepCompleted, shiftContext, showToast } = useApp();
  const lessons = useLiveQuery(
    () => db.dictationLessons.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as DictationLesson[]
  );

  const [selectedId, setSelectedId] = useState<string>('');
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [speed, setSpeed] = useState<number>(1.0);
  const [input, setInput] = useState('');
  const [checked, setChecked] = useState(false);
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);

  // Upload custom MP3 + transcript drawer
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

  const currentSentence = activeLesson?.sentences[sentenceIdx] ?? '';
  const diffResult = useMemo(
    () => (checked && currentSentence ? diffDictation(currentSentence, input) : null),
    [checked, currentSentence, input]
  );

  const handleSelectLesson = (id: string) => {
    stopSpeaking();
    setSelectedId(id);
    setSentenceIdx(0);
    setInput('');
    setChecked(false);
  };

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentSentence) return;
    setChecked(true);
    if (activeLesson && sentenceIdx === activeLesson.sentences.length - 1) {
      const step = shiftContext.steps.find((s) => s.id.includes('dictation') || s.id.includes('listen'));
      if (step) await markStepCompleted(step.id, step.minutes);
    }
  };

  const pushMissedToErrorLog = async () => {
    if (!diffResult || diffResult.missedWords.length === 0) return;
    const now = new Date().toISOString();
    for (const miss of diffResult.missedWords) {
      await db.errorLogs.put({
        id: `dict-err-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        trackId: settings.activeTrack,
        tab: 'dictation',
        wrongText: miss.wrong,
        rightText: miss.right,
        tag: 'Spelling',
        noteVi: `Từ bài Dictation "${activeLesson?.title ?? ''}" — câu: ${currentSentence}`,
        createdAt: now,
        reviewCount: 0
      });
    }
    showToast(`Đã đẩy ${diffResult.missedWords.length} từ sai sang Sổ lỗi sai`, 'coral');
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
    setCustomTitle('');
    setCustomTranscript('');
    setCustomFile(null);
    setUploadOpen(false);
    showToast('Đã lưu bài Dictation cá nhân vào IndexedDB', 'sage');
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
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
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
          Tải MP3 + Transcript
        </button>
      </div>

      {uploadOpen && (
        <form onSubmit={handleSaveCustomAudioLesson} className="card p-4 space-y-3 border-sage-border">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <FileAudio className="w-4 h-4 text-sage" />
            Thêm bài Dictation cá nhân (lưu offline trong IndexedDB)
          </div>
          <input
            type="text"
            className="input-field"
            placeholder="Tiêu đề bài nghe (VD: IELTS Listening Section 1 - Cam 17)"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            required
          />
          <div>
            <label className="block text-xs text-muted mb-1">File audio .mp3 / .m4a (tùy chọn — bỏ trống sẽ đọc bằng TTS)</label>
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => setCustomFile(e.target.files?.[0] ?? null)}
              className="text-xs text-muted file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-line file:bg-subtle file:text-xs file:font-medium file:text-ink"
            />
          </div>
          <textarea
            rows={4}
            className="input-field"
            placeholder="Dán transcript (mỗi dòng là 1 câu để chép từng câu)..."
            value={customTranscript}
            onChange={(e) => setCustomTranscript(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setUploadOpen(false)} className="btn-secondary text-xs">
              Hủy
            </button>
            <button type="submit" className="btn-primary text-xs">
              Lưu bài nghe
            </button>
          </div>
        </form>
      )}

      {activeLesson && (
        <section className="card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-ink">{activeLesson.title}</h2>
              <p className="text-xs text-muted">{activeLesson.topic}</p>
            </div>
            <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-subtle text-muted">
              Câu {sentenceIdx + 1} / {activeLesson.sentences.length}
            </span>
          </div>

          {customAudioUrl ? (
            <div className="rounded-xl bg-subtle p-3 border border-line space-y-1.5">
              <div className="text-xs text-muted">Audio cá nhân đã tải lên</div>
              <audio controls src={customAudioUrl} className="w-full h-9" />
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-subtle p-3 border border-line">
              <button
                type="button"
                onClick={() => speakText(currentSentence, { rate: speed })}
                className="btn-primary text-xs py-2"
              >
                <Volume2 className="w-4 h-4" />
                Nghe câu {sentenceIdx + 1}
              </button>

              <div className="inline-flex items-center gap-1">
                <span className="text-xs text-muted mr-1">Tốc độ:</span>
                {[0.75, 1.0, 1.15].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setSpeed(r);
                      speakText(currentSentence, { rate: r });
                    }}
                    className={`px-2.5 py-1 rounded-lg font-mono text-xs border ${
                      speed === r ? 'bg-sage text-white border-sage' : 'bg-surface border-line text-muted'
                    }`}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleCheck} className="space-y-3">
            <textarea
              rows={3}
              className="input-field font-sans text-sm leading-relaxed"
              placeholder="Gõ lại chính xác câu bạn nghe được..."
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (checked) setChecked(false);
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
                  }}
                  className="btn-secondary text-xs py-2"
                >
                  Câu trước
                </button>
                <button
                  type="button"
                  disabled={sentenceIdx >= activeLesson.sentences.length - 1}
                  onClick={() => {
                    setSentenceIdx((i) => Math.min(activeLesson.sentences.length - 1, i + 1));
                    setInput('');
                    setChecked(false);
                  }}
                  className="btn-secondary text-xs py-2"
                >
                  Câu tiếp
                </button>
              </div>

              <button type="submit" className="btn-primary text-xs py-2">
                Đối chiếu chính tả
              </button>
            </div>
          </form>

          {diffResult && (
            <div className="rounded-2xl bg-subtle border border-line p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink">
                  Độ chính xác:{' '}
                  <span className={diffResult.accuracy >= 80 ? 'text-sage' : 'text-coral'}>
                    {diffResult.accuracy}%
                  </span>
                </span>
                {diffResult.missedWords.length > 0 && (
                  <button
                    type="button"
                    onClick={pushMissedToErrorLog}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-coral-soft border border-coral-border text-coral text-xs font-semibold hover:opacity-90"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Đẩy {diffResult.missedWords.length} từ sai sang Sổ lỗi sai
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5 text-sm leading-relaxed">
                {diffResult.tokens.map((tok, i) => (
                  <span
                    key={`${tok.expected}-${i}`}
                    className={`px-1.5 py-0.5 rounded-md ${
                      tok.status === 'correct'
                        ? 'bg-sage-soft text-sage font-medium'
                        : 'bg-coral-soft text-coral font-semibold underline decoration-coral/60'
                    }`}
                    title={tok.status === 'wrong' ? `Bạn gõ: ${tok.actual}` : tok.status === 'missing' ? 'Bỏ sót' : 'Đúng'}
                  >
                    {tok.expected}
                  </span>
                ))}
              </div>
              <p className="text-xs text-muted">Câu gốc: {currentSentence}</p>
            </div>
          )}
        </section>
      )}

      <QuickLinksStrip context="dictation" title="Luyện thêm trên DOL English & DailyDictation" />
    </div>
  );
};

/* ---------------- 2. SHADOWING & SPEAKING STUDIO ---------------- */

const SpeakingStudio: React.FC = () => {
  const { settings, markStepCompleted, shiftContext, showToast } = useApp();
  const prompts = useLiveQuery(
    () => db.speakingPrompts.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as SpeakingPrompt[]
  );

  const [selectedId, setSelectedId] = useState<string>('');
  const [speed, setSpeed] = useState(1.0);
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [recError, setRecError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const speechRecRef = useRef<SpeechRecLike | null>(null);

  const activePrompt = useMemo(
    () => prompts.find((p) => p.id === selectedId) ?? prompts[0],
    [prompts, selectedId]
  );

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      mediaRecorderRef.current?.stop();
      speechRecRef.current?.stop();
    };
  }, [audioUrl]);

  const startRecording = async () => {
    setRecError(null);
    setTranscript('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setRecError('Trình duyệt không hỗ trợ ghi âm (MediaRecorder API) hoặc chưa cấp quyền micro.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());

        const spkStep = shiftContext.steps.find((s) => s.id.includes('speaking'));
        if (spkStep) await markStepCompleted(spkStep.id, spkStep.minutes);
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setRecording(true);

      // Optional Web Speech Recognition if browser supports it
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
      setRecError('Không truy cập được micro. Hãy cấp quyền Micro cho trình duyệt rồi thử lại.');
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    speechRecRef.current?.stop();
    setRecording(false);
    showToast('Đã lưu bản ghi âm — bấm phát để tự nghe lại', 'blush');
  };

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
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border ${
              activePrompt?.id === p.id
                ? 'bg-blush-soft border-blush text-blush'
                : 'bg-surface border-line text-muted hover:text-ink'
            }`}
          >
            {idx + 1}. {p.category} ({p.level})
          </button>
        ))}
      </div>

      {activePrompt && (
        <section className="card p-5 space-y-4">
          <div className="space-y-1">
            <span className="inline-block text-xs px-2.5 py-0.5 rounded-full bg-blush-soft text-blush border border-blush-border font-medium">
              {activePrompt.level} · {activePrompt.category}
            </span>
            <h2 className="text-lg font-bold text-ink pt-1">{activePrompt.prompt}</h2>
          </div>

          {/* Model Answer & TTS */}
          <div className="rounded-2xl bg-subtle border border-line p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-muted">Câu trả lời mẫu để Shadowing</span>
              <div className="flex items-center gap-1.5">
                {[0.75, 1.0, 1.15].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setSpeed(r);
                      speakText(activePrompt.modelAnswer, { rate: r });
                    }}
                    className={`px-2 py-1 rounded-md font-mono text-[11px] border ${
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
                  Nghe mẫu
                </button>
              </div>
            </div>

            <p className="text-sm text-ink leading-relaxed">{activePrompt.modelAnswer}</p>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {activePrompt.keyChunks.map((chunk) => (
                <span
                  key={chunk}
                  className="text-xs px-2.5 py-1 rounded-lg bg-sage-soft border border-sage-border text-sage font-medium"
                >
                  {chunk}
                </span>
              ))}
            </div>
            <p className="text-xs text-muted">Gợi ý: {activePrompt.tipsVi}</p>
          </div>

          {/* Voice Recorder */}
          <div className="rounded-2xl border border-line p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-semibold text-ink">Tự ghi âm nói 3–4 câu ngắn</div>
                <p className="text-xs text-muted">
                  Nghe lại ngay trên app; tự chuyển giọng thành chữ nếu trình duyệt hỗ trợ Web Speech Recognition.
                </p>
              </div>

              {!recording ? (
                <button type="button" onClick={startRecording} className="btn-primary bg-blush text-white text-xs">
                  <Mic className="w-4 h-4" />
                  Bắt đầu ghi âm
                </button>
              ) : (
                <button type="button" onClick={stopRecording} className="btn-primary bg-coral text-white text-xs">
                  <Square className="w-3.5 h-3.5" />
                  Dừng ghi âm
                </button>
              )}
            </div>

            {recError && (
              <div className="rounded-xl bg-coral-soft border border-coral-border px-3 py-2 text-xs text-coral">
                {recError}
              </div>
            )}

            {audioUrl && (
              <div className="space-y-1.5 pt-1">
                <div className="text-xs font-medium text-sage">Bản ghi âm của bạn:</div>
                <audio controls src={audioUrl} className="w-full h-9" />
              </div>
            )}

            {transcript && (
              <div className="rounded-xl bg-subtle border border-line p-3 space-y-1">
                <div className="text-xs font-semibold text-muted">Nhận diện giọng nói (Speech-to-Text):</div>
                <p className="text-sm text-ink">{transcript}</p>
              </div>
            )}
          </div>
        </section>
      )}

      <QuickLinksStrip context="speaking" title="Shadowing thêm trên DOL English" />
    </div>
  );
};

/* ---------------- 3. READING STUDIO ---------------- */

const ReadingStudio: React.FC = () => {
  const { settings, markStepCompleted, shiftContext, showToast } = useApp();
  const passages = useLiveQuery(
    () => db.readingPassages.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as ReadingPassage[]
  );

  const [selectedId, setSelectedId] = useState<string>('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  // Quick tap-word to SRS drawer
  const [pickedWord, setPickedWord] = useState<string | null>(null);
  const [pickedIpa, setPickedIpa] = useState('');
  const [pickedMeaning, setPickedMeaning] = useState('');

  const activePassage = useMemo(
    () => passages.find((p) => p.id === selectedId) ?? passages[0],
    [passages, selectedId]
  );

  const handleTapWord = (rawWord: string) => {
    const clean = rawWord.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '');
    if (!clean || clean.length < 2) return;
    const hint = activePassage?.vocabHints?.[clean.toLowerCase()];
    setPickedWord(clean);
    setPickedIpa(hint?.ipa ?? '');
    setPickedMeaning(hint?.meaningVi ?? '');
  };

  const handleAddWordToSrs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickedWord || !pickedMeaning.trim()) return;
    const card: VocabCard = {
      id: `read-srs-${pickedWord.toLowerCase()}-${Date.now()}`,
      trackId: settings.activeTrack,
      book: 1,
      unit: 1,
      word: pickedWord.toLowerCase(),
      pronunciation: pickedIpa.trim() || '/.../',
      pos: 'word',
      meaningVi: pickedMeaning.trim(),
      example: `From reading: "${activePassage?.title ?? ''}"`,
      clozeSentence: `Review the word "${pickedWord.toLowerCase()}" from your reading passage.`,
      clozeAnswer: pickedWord.toLowerCase(),
      tags: ['Reading-Capture'],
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
    showToast(`Đã thêm "${card.word}" thẳng vào Từ vựng SRS`, 'sage');
    setPickedWord(null);
    setPickedIpa('');
    setPickedMeaning('');
  };

  const handleGradeReading = async () => {
    if (!activePassage) return;
    setChecked(true);
    const correct = activePassage.questions.filter((q) => answers[q.id] === q.answer).length;
    const readStep = shiftContext.steps.find((s) => s.id.includes('reading'));
    if (readStep) await markStepCompleted(readStep.id, readStep.minutes);
    showToast(`Đọc hiểu: ${correct}/${activePassage.questions.length} câu đúng`, 'sage');
  };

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
              setPickedWord(null);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border ${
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
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-sage-soft text-sage border border-sage-border font-medium">
                {activePassage.level} · {activePassage.topic}
              </span>
              <span className="text-[11px] text-muted">Chạm vào bất kỳ từ nào để lưu vào SRS</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-ink pt-1">{activePassage.title}</h2>
          </div>

          {/* Interactive word-tappable paragraphs */}
          <div className="space-y-3.5 text-[15px] leading-7 text-ink max-w-[68ch]">
            {activePassage.paragraphs.map((para, pIdx) => (
              <p key={pIdx}>
                {para.split(/\s+/).map((word, wIdx) => {
                  const clean = word.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '').toLowerCase();
                  const hasHint = Boolean(activePassage.vocabHints?.[clean]);
                  return (
                    <React.Fragment key={`${pIdx}-${wIdx}`}>
                      <span
                        onClick={() => handleTapWord(word)}
                        className={`cursor-pointer rounded px-0.5 transition-colors hover:bg-blush-soft ${
                          hasHint ? 'underline decoration-dotted decoration-sage underline-offset-4' : ''
                        }`}
                      >
                        {word}
                      </span>{' '}
                    </React.Fragment>
                  );
                })}
              </p>
            ))}
          </div>

          {/* Quick Add to SRS bar when user taps a word */}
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
                    className="p-1.5 rounded-lg bg-surface border border-blush-border text-blush"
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
                  Đóng
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  className="input-field text-xs py-2 font-mono"
                  placeholder="IPA (tùy chọn)"
                  value={pickedIpa}
                  onChange={(e) => setPickedIpa(e.target.value)}
                />
                <input
                  type="text"
                  className="input-field text-xs py-2 sm:col-span-2"
                  placeholder="Nghĩa tiếng Việt để lưu vào SRS..."
                  value={pickedMeaning}
                  onChange={(e) => setPickedMeaning(e.target.value)}
                  required
                />
              </div>
              <div className="flex justify-end">
                <button type="submit" className="btn-primary text-xs py-1.5">
                  <Plus className="w-3.5 h-3.5" />
                  Thêm thẳng vào Từ vựng SRS
                </button>
              </div>
            </form>
          )}

          {/* Reading Comprehension Questions */}
          <div className="space-y-3 pt-4 border-t border-line">
            <h3 className="text-sm font-bold text-ink">Câu hỏi đọc hiểu</h3>
            {activePassage.questions.map((q, idx) => {
              const picked = answers[q.id];
              const right = picked === q.answer;
              return (
                <div key={q.id} className="rounded-xl bg-subtle/70 border border-line p-3.5 space-y-2">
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
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs border transition-colors ${cls}`}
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
                Kiểm tra đáp án
              </button>
            </div>
          </div>
        </section>
      )}

      <QuickLinksStrip context="reading" title="Đọc tin ngắn ngoài app & NotebookLM Reading" />
    </div>
  );
};

/* ---------------- 4. WRITING STUDIO ---------------- */

const WritingStudio: React.FC = () => {
  const { settings, showToast } = useApp();
  const entries = useLiveQuery(
    () => db.writingEntries.where('trackId').equals(settings.activeTrack).reverse().sortBy('createdAt'),
    [settings.activeTrack],
    [] as WritingEntry[]
  );

  const [promptIdx, setPromptIdx] = useState(0);
  const [content, setContent] = useState('');
  const [checklist, setChecklist] = useState<WritingChecklist>({
    articles: false,
    verbTense: false,
    capitalI: false,
    punctuation: false
  });

  const currentPrompt = WRITING_PROMPTS[promptIdx] ?? WRITING_PROMPTS[0];
  const wordCount = useMemo(
    () => content.trim().split(/\s+/).filter(Boolean).length,
    [content]
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    await db.writingEntries.put({
      id: `wr-${Date.now()}`,
      trackId: settings.activeTrack,
      prompt: `${currentPrompt.title}: ${currentPrompt.prompt}`,
      content: content.trim(),
      wordCount,
      checklist,
      createdAt: new Date().toISOString()
    });
    setContent('');
    setChecklist({ articles: false, verbTense: false, capitalI: false, punctuation: false });
    showToast('Đã lưu bài viết vào lịch sử', 'sage');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {WRITING_PROMPTS.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPromptIdx(i)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border ${
              promptIdx === i
                ? 'bg-sage-soft border-sage text-sage'
                : 'bg-surface border-line text-muted hover:text-ink'
            }`}
          >
            [{p.level}] {p.title}
          </button>
        ))}
      </div>

      <form onSubmit={handleSave} className="card p-5 space-y-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-sage">Đề bài ({currentPrompt.targetWords})</span>
            <span className="font-mono text-ink font-semibold">{wordCount} từ</span>
          </div>
          <p className="text-sm text-ink">{currentPrompt.prompt}</p>
        </div>

        <textarea
          rows={6}
          className="input-field leading-relaxed"
          placeholder="Viết đoạn văn ngắn của bạn tại đây..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />

        {/* Self-edit checklist */}
        <div className="rounded-xl bg-subtle border border-line p-3.5 space-y-2">
          <div className="text-xs font-semibold text-ink">Checklist tự soi lỗi trước khi lưu</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(
              [
                { key: 'articles', label: 'Đã soi mạo từ a / an / the' },
                { key: 'verbTense', label: 'Đã kiểm tra chia động từ & -s/-ed' },
                { key: 'capitalI', label: 'Đã viết hoa đại từ "I" và đầu câu' },
                { key: 'punctuation', label: 'Đã kiểm tra dấu chấm, dấu phẩy' }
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

        <div className="flex justify-end">
          <button type="submit" className="btn-primary text-xs" disabled={!content.trim()}>
            <CheckCircle2 className="w-4 h-4" />
            Lưu bài viết
          </button>
        </div>
      </form>

      {/* Writing history */}
      {entries.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-xs font-semibold text-muted">Lịch sử bài viết ({entries.length})</h3>
          {entries.map((entry) => (
            <article key={entry.id} className="card p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-sage">{entry.prompt}</div>
                  <div className="text-[11px] text-muted mt-0.5">
                    {entry.createdAt.slice(0, 10)} · {entry.wordCount} từ
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => db.writingEntries.delete(entry.id)}
                  className="p-1.5 rounded-lg text-muted hover:text-coral"
                  aria-label="Xóa bài viết"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-sm text-ink leading-relaxed whitespace-pre-wrap">{entry.content}</p>
            </article>
          ))}
        </section>
      )}
    </div>
  );
};
