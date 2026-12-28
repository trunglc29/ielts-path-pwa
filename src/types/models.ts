export type TrackId = 'en-ielts' | 'zh-hsk';

export type ShiftCode = 'K1' | 'K2' | 'K3' | 'OFF';

export type DayType = 'A' | 'B';

export type ThemeMode = 'light' | 'dark';

export type UiLang = 'en' | 'vi';

export type StageId = 1 | 2 | 3;

export type ErrorTag =
  | 'a/an/the'
  | 'Tense/Verb'
  | 'Spelling'
  | 'Word Choice'
  | 'Preposition'
  | 'Sentence Structure';

export type ErrorTab = 'mistake' | 'dictation' | 'chunk' | 'sentence';

export type MistakeReason = 'vocab' | 'paraphrase' | 'misread' | 'time';

export interface ScriptExtra {
  hanzi?: string;
  radical?: string;
  tone?: string;
  strokeHint?: string;
}

export interface VocabCard {
  id: string;
  trackId: TrackId;
  requiredStage?: StageId;
  book: number; // 1 or 2 for 4000 Essential English Words
  unit: number; // 1..30
  word: string;
  pronunciation: string; // IPA for English, Pinyin for Chinese
  pos: string; // n., v., adj., adv., phrase
  meaningVi: string;
  example: string;
  /** Full original context sentence (e.g., from Reading/Dictation) with target word marked via **word** */
  contextSentence?: string;
  clozeSentence: string;
  clozeAnswer: string;
  tags: string[];
  scriptExtra?: ScriptExtra;
  // SM-2 SRS fields
  easeFactor: number;
  interval: number; // days
  repetitions: number;
  dueDate: string; // YYYY-MM-DD
  lapses: number;
  suspended: boolean;
  isNew: boolean;
  lastReviewedAt?: string;
  createdAt: string;
}

export interface GrammarExercise {
  id: string;
  prompt: string;
  type: 'choice' | 'fill';
  options?: string[];
  answer: string;
  acceptedAnswers?: string[];
  explanationVi: string;
}

export interface GrammarUnit {
  id: string;
  trackId: TrackId;
  stage: StageId;
  requiredStage?: StageId;
  groupId: 'tenses' | 'articles' | 'relatives' | 'modals-passive' | 'advanced';
  groupName: string;
  unitRange: string; // e.g. "Units 1–2"
  title: string;
  titleVi: string;
  summaryVi: string;
  formulas: string[];
  keyRulesVi: string[];
  commonMistakeVi: string;
  exercises: GrammarExercise[];
  diagnosticCategory?: 'tenses' | 'articles';
  weakFlag: boolean;
  bestScore?: number; // 0..100
  completedMode?: 'odd50' | 'full100';
  lastPracticedAt?: string;
  personalSentences: string[];
}

export interface DiagnosticQuestion {
  id: string;
  prompt: string;
  options: string[];
  answer: string;
  explanationVi: string;
  targetUnitIds: string[];
  category: 'tenses' | 'articles';
}

export interface DictationLesson {
  id: string;
  trackId: TrackId;
  stage: StageId;
  requiredStage?: StageId;
  level: string;
  title: string;
  topic: string;
  sentences: string[];
  customAudioId?: string;
  sourceNote?: string;
  createdAt: string;
}

export interface SpeakingPrompt {
  id: string;
  trackId: TrackId;
  stage: StageId;
  requiredStage?: StageId;
  level: string;
  category: string;
  prompt: string;
  modelAnswer: string;
  keyChunks: string[];
  tipsVi: string;
}

export interface ReadingQuestion {
  id: string;
  question: string;
  options: string[];
  answer: string;
  explanationVi: string;
}

export interface ReadingPassage {
  id: string;
  trackId: TrackId;
  stage: StageId;
  requiredStage?: StageId;
  level: string;
  title: string;
  topic: string;
  paragraphs: string[];
  questions: ReadingQuestion[];
  vocabHints: Record<string, { ipa: string; meaningVi: string }>;
  createdAt: string;
}

export interface WritingChecklist {
  articles: boolean;
  verbTense: boolean;
  capitalI: boolean;
  punctuation: boolean;
}

export interface WritingEntry {
  id: string;
  trackId: TrackId;
  prompt: string;
  content: string;
  stretchContent?: string; // Stage 3 Safe -> Stretch Upgrade draft
  wordCount: number;
  checklist: WritingChecklist;
  bandSelfCheck?: { tr: number; cc: number; lr: number; gra: number };
  createdAt: string;
}

export interface ErrorLogItem {
  id: string;
  trackId: TrackId;
  tab: ErrorTab;
  wrongText: string;
  rightText: string;
  tag: ErrorTag;
  noteVi: string;
  createdAt: string;
  reviewCount: number;
  lastReviewedAt?: string;
}

export interface ShiftDayRecord {
  date: string; // YYYY-MM-DD (primary key)
  shift: ShiftCode;
  dayType: DayType;
  deepMode: boolean; // optional 60m on OFF days
  completedStepIds: string[];
  studyMinutes: number;
  newVocabToday: number;
  reviewedVocabToday: number;
  completedSession: boolean;
  updatedAt: string;
}

export interface MockScore {
  id: string;
  date: string; // YYYY-MM-DD
  label: string;
  listening: number;
  reading: number;
  writing: number;
  speaking: number;
  overall: number;
  /** Optional percentage score on Study4/YouPass Reading/Listening (>=50% unlocks Stage 2) */
  study4Percent?: number;
  note: string;
}

export interface ExternalLinkItem {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  category: 'dictation-news' | 'diagnostic-test' | 'anki-pdf' | 'notebooklm' | 'custom';
  contexts: Array<'today' | 'dictation' | 'reading' | 'speaking' | 'vocab' | 'grammar' | 'progress'>;
}

export interface AudioAsset {
  id: string;
  name: string;
  mimeType: string;
  blob: Blob;
  createdAt: string;
}

/** Persistent Level-Gated Unlocking overrides & checklist state */
export interface LevelGateState {
  id: 'singleton';
  stage2Override: boolean;
  stage3Override: boolean;
  stretch8Override: boolean;
  b1ChecklistIds: string[];
  methodVideoIds: string[];
  updatedAt: string;
}

/** Tracks the mandatory 4-step loop (Do -> Review -> Learn -> Repeat) across exercises & tests */
export interface ReviewCycleLog {
  id: string;
  trackId: TrackId;
  stage: StageId;
  sourceType: 'dictation' | 'grammar' | 'reading' | 'stage2-test' | 'stage3-full-test';
  sourceId: string;
  title: string;
  stepsDone: {
    do: boolean;
    review: boolean;
    learn: boolean;
    repeat: boolean;
  };
  noNewErrorConfirmed?: boolean;
  mistakeReasons?: MistakeReason[];
  scoreSummary?: string;
  notesVi?: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

/** 80/20 Lean Material Guardrail items */
export interface MaterialSource {
  id: string;
  title: string;
  subtitle: string;
  requiredStage: StageId;
  status: 'active' | 'shelf';
  category: 'vocab' | 'grammar' | 'skills' | 'errors' | 'tests';
  url?: string;
}

/** Stage 2 Natural Collocations & Stage 3 C1-C2 Academic Phrases */
export interface AcademicPhrase {
  id: string;
  trackId: TrackId;
  requiredStage: 2 | 3;
  category: 'collocation' | 'academic-c1c2';
  phrase: string;
  meaningVi: string;
  example: string;
  naturalNoteVi: string;
  usageCount: number;
  createdAt: string;
}

export interface AppSettings {
  theme: ThemeMode;
  uiLang: UiLang;
  activeTrack: TrackId;
  zhUnlocked: boolean;
  dailyNewLimit: number; // default 15 (K3 ALWAYS forces 0 at every stage)
  book2UnlockedManually: boolean;
  activeStage: StageId;
  diagnosticCompleted: boolean;
  diagnosticScore?: number;
  lastBackupAt?: string;
  lastRolloverDate?: string;
  tomorrowShift: ShiftCode;
  todayShift: ShiftCode;
  tomorrowDayType?: DayType;
  todayDayType: DayType;
  preferredVoiceName?: string;
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  app: 'ielts-path-pwa' | 'fluentpath-pwa';
  settings: AppSettings;
  vocabCards: VocabCard[];
  grammarUnits: GrammarUnit[];
  dictationLessons: DictationLesson[];
  speakingPrompts: SpeakingPrompt[];
  readingPassages: ReadingPassage[];
  writingEntries: WritingEntry[];
  errorLogs: ErrorLogItem[];
  shiftDays: ShiftDayRecord[];
  mockScores: MockScore[];
  externalLinks: ExternalLinkItem[];
  // Version 2 additions (optional for backward compatibility with v1 backups)
  levelGateState?: LevelGateState;
  reviewCycleLogs?: ReviewCycleLog[];
  materialSources?: MaterialSource[];
  academicPhrases?: AcademicPhrase[];
}
