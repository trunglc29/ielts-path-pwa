export type TrackId = 'en-ielts' | 'zh-hsk';

export type ShiftCode = 'K1' | 'K2' | 'K3' | 'OFF';

export type DayType = 'A' | 'B';

export type ThemeMode = 'light' | 'dark';

export type StageId = 1 | 2 | 3;

export type ErrorTag =
  | 'a/an/the'
  | 'Tense/Verb'
  | 'Spelling'
  | 'Word Choice'
  | 'Preposition'
  | 'Sentence Structure';

export type ErrorTab = 'mistake' | 'dictation' | 'chunk' | 'sentence';

export interface ScriptExtra {
  hanzi?: string;
  radical?: string;
  tone?: string;
  strokeHint?: string;
}

export interface VocabCard {
  id: string;
  trackId: TrackId;
  book: number; // 1 or 2 for 4000 Essential English Words
  unit: number; // 1..30
  word: string;
  pronunciation: string; // IPA for English, Pinyin for Chinese
  pos: string; // n., v., adj., adv., phrase
  meaningVi: string;
  example: string;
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
  wordCount: number;
  checklist: WritingChecklist;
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

export interface AppSettings {
  theme: ThemeMode;
  activeTrack: TrackId;
  zhUnlocked: boolean;
  dailyNewLimit: number; // default 15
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
  app: 'ielts-path-pwa';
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
}
