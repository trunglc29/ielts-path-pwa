export type TrackId = 'en-ielts' | 'zh-hsk';

export type ShiftCode = 'K1' | 'K2' | 'K3' | 'OFF';

export type DayType = 'A' | 'B';

export type IntensityMode = 'fast-track' | 'standard';

export type ThemeMode = 'light' | 'dark';
export type SkinMode = 'botanical' | 'warrior' | 'cultivation';
export type ResolvedBotanicalTheme =
  | 'morning-pine'
  | 'golden-meadow'
  | 'sakura-washi'
  | 'autumn-lake'
  | 'starry-campfire'
  | 'midnight-ink';
export type BotanicalThemeId = 'auto' | ResolvedBotanicalTheme;
export type ResolvedWarriorTheme =
  | 'crimson-dawn'
  | 'sunset-wall'
  | 'white-tiger'
  | 'night-camp'
  | 'obsidian-forge'
  | 'bamboo-pavilion';
export type WarriorThemeId = 'auto' | ResolvedWarriorTheme;
export type ResolvedCultivationTheme =
  | 'azure-jade'
  | 'liuli-peak'
  | 'white-orchid'
  | 'starry-dao'
  | 'sumeru-night'
  | 'xuanming-oled';
export type CultivationThemeId = 'auto' | ResolvedCultivationTheme;
export type AllyId =
  | 'ally-discipline'
  | 'ally-foundation'
  | 'ally-nightwatch'
  | 'ally-listening'
  | 'ally-errors'
  | 'ally-breakthrough';
export type AtmosphereMode = 'auto' | 'morning' | 'golden' | 'night';
export type ResolvedAtmosphere = 'morning' | 'golden' | 'night';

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

export type MistakeReason = 'vocab' | 'paraphrase' | 'misread' | 'final-sound' | 'time';

export type IdeaTopic =
  | 'Work'
  | 'Education'
  | 'Technology'
  | 'Environment'
  | 'Health'
  | 'Society'
  | 'Economy'
  | 'Media'
  | 'Transport'
  | 'Culture';

export interface ScriptExtra {
  hanzi?: string;
  radical?: string;
  tone?: string;
  strokeHint?: string;
}

/** FSRS-compatible card state persisted alongside legacy SM-2 fields for safe migration */
export interface FsrsCardState {
  due: string; // ISO string
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  learning_steps?: number;
  reps: number;
  lapses: number;
  state: number; // 0=New, 1=Learning, 2=Review, 3=Relearning
  last_review?: string;
}

export interface VocabCard {
  id: string;
  trackId: TrackId;
  requiredStage?: StageId;
  book: number;
  unit: number;
  word: string;
  pronunciation: string;
  pos: string;
  meaningVi: string;
  example: string;
  contextSentence?: string;
  clozeSentence: string;
  clozeAnswer: string;
  tags: string[];
  scriptExtra?: ScriptExtra;
  // Legacy SM-2 fields (kept for backward compatibility)
  easeFactor: number;
  interval: number;
  repetitions: number;
  dueDate: string; // YYYY-MM-DD
  lapses: number;
  suspended: boolean;
  isNew: boolean;
  lastReviewedAt?: string;
  createdAt: string;
  // Modern ts-fsrs + Anki workflow fields
  fsrs?: FsrsCardState;
  buriedUntil?: string; // YYYY-MM-DD
  leech?: boolean;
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
  unitRange: string;
  title: string;
  titleVi: string;
  summaryVi: string;
  formulas: string[];
  keyRulesVi: string[];
  commonMistakeVi: string;
  /** Target structure keywords auto-highlighted in mandatory 50-80 word paragraph output */
  targetPatterns?: string[];
  exercises: GrammarExercise[];
  diagnosticCategory?: 'tenses' | 'articles';
  weakFlag: boolean;
  bestScore?: number;
  completedMode?: 'odd50' | 'full100';
  mastered?: boolean; // true only after passing Error Re-drill 100%
  lastPracticedAt?: string;
  personalSentences: string[];
  paragraphOutputs?: Array<{ text: string; wordCount: number; matchedCount: number; createdAt: string }>;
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
  part?: 1 | 2 | 3;
  level: string;
  category: string;
  prompt: string;
  cueBullets?: string[];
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
  taskType?: 'stage1' | 'task1' | 'task2';
  visualAssetId?: string;
  prompt: string;
  content: string;
  stretchContent?: string;
  wordCount: number;
  durationSeconds?: number;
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
  consecutiveCorrect?: number; // 3 consecutive correct fixes eliminates recurring error -> +0.3 Lv Accuracy Bonus
  lastReviewedAt?: string;
}

export interface ShiftDayRecord {
  date: string; // YYYY-MM-DD (primary key)
  shift: ShiftCode;
  dayType: DayType;
  intensityMode?: IntensityMode;
  k3FeelingGood?: boolean; // Optional +5 new words on K3 if user feels well
  deepMode: boolean;
  completedStepIds: string[];
  studyMinutes: number;
  immersionMinutes?: number;
  newVocabToday: number;
  reviewedVocabToday: number;
  completedSession: boolean;
  updatedAt: string;
}

export interface MockScore {
  id: string;
  date: string;
  label: string;
  listening: number;
  reading: number;
  writing: number;
  speaking: number;
  overall: number;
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

/** Local Task 1 visual charts/maps/processes stored offline in IndexedDB */
export interface VisualAsset {
  id: string;
  title: string;
  chartType: 'line' | 'bar' | 'pie' | 'table' | 'map' | 'process';
  mimeType: string;
  blob: Blob;
  createdAt: string;
}

/** Native real-human audio/video & immersion log entries */
export interface ImmersionItem {
  id: string;
  trackId: TrackId;
  title: string;
  source: 'YouTube' | 'Podcast' | 'DOL' | 'Study4' | 'Local MP3';
  url?: string;
  audioAssetId?: string;
  transcript?: string;
  minutes: number;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

/** IELTS Idea Bank card (10 core topics) */
export interface IdeaCard {
  id: string;
  trackId: TrackId;
  topic: IdeaTopic;
  mainPoint: string;
  explanation: string;
  example: string;
  collocations: [string, string, string];
  createdAt: string;
}

/** Per-day FSRS review log count for Anki-style Heatmap */
export interface ReviewHistoryDay {
  date: string; // YYYY-MM-DD
  count: number;
  againCount: number;
  goodCount: number;
  updatedAt: string;
}

export interface LevelGateState {
  id: 'singleton';
  stage2Override: boolean;
  stage3Override: boolean;
  stretch8Override: boolean;
  b1ChecklistIds: string[];
  methodVideoIds: string[];
  updatedAt: string;
}

export type ReadingQuestionType =
  | 'tfng'
  | 'ynng'
  | 'matching-headings'
  | 'matching-info'
  | 'reading-mcq'
  | 'summary-completion'
  | 'diagram-flowchart';

export type ListeningQuestionType =
  | 'form-note-table'
  | 'listening-mcq'
  | 'map-plan-labeling'
  | 'listening-matching'
  | 'short-answer';

export type IeltsQuestionType = ReadingQuestionType | ListeningQuestionType;

export interface QuestionTypeEntry {
  skill: 'reading' | 'listening';
  questionType: IeltsQuestionType;
  wrongCount: number;
  totalCount: number;
}

export interface QuestionTypeStatRecord {
  id: string; // `${skill}:${questionType}`
  skill: 'reading' | 'listening';
  questionType: IeltsQuestionType;
  totalQuestions: number;
  wrongQuestions: number;
  sessionsCount: number;
  updatedAt: string;
}

export type HighlightColor = 'butter' | 'blush';

export interface ReadingHighlight {
  id: string;
  trackId: TrackId;
  sourceType: 'reading' | 'dictation';
  sourceId: string;
  quote: string;
  color: HighlightColor;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export type PracticeExamScope = 'single-passage' | 'full-reading' | 'single-section' | 'full-listening';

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
  questionBreakdowns?: QuestionTypeEntry[];
  practiceScope?: PracticeExamScope;
  scoreSummary?: string;
  notesVi?: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MaterialSource {
  id: string;
  title: string;
  subtitle: string;
  requiredStage: StageId;
  status: 'active' | 'shelf';
  category: 'vocab' | 'grammar' | 'skills' | 'errors' | 'tests';
  url?: string;
}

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
  intensityMode: IntensityMode; // default 'fast-track'
  desiredRetention: number; // default 0.92 for ts-fsrs
  hardcoreRecall: boolean; // default true
  dailyNewLimit: number; // 25 for fast-track, 15 for standard
  book2UnlockedManually: boolean;
  activeStage: StageId;
  diagnosticCompleted: boolean;
  diagnosticScore?: number;
  lastBackupAt?: string;
  lastCloudSyncAt?: string;
  lastRolloverDate?: string;
  tomorrowShift: ShiftCode;
  todayShift: ShiftCode;
  tomorrowDayType?: DayType;
  todayDayType: DayType;
  preferredVoiceName?: string;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  // Private GitHub Gist Sync (kept strictly in localStorage; NEVER exported to Gist/backup JSON)
  gistToken?: string;
  gistId?: string;
  gistAutoSync?: boolean;
  lastGistSyncAt?: string;
  settingsUpdatedAt?: string;
  // Gemini AI Grader (kept strictly in localStorage per device; NEVER exported to Gist/backup JSON)
  geminiApiKey?: string;
  geminiModel?: string;
  // Tri-Skin Switcher (Device-local ONLY — never synced to GitHub Gist!)
  skinMode?: SkinMode;
  botanicalTheme?: BotanicalThemeId;
  warriorTheme?: WarriorThemeId;
  cultivationTheme?: CultivationThemeId;
  atmosphereMode?: AtmosphereMode;
  motionEnabled?: boolean;
  autoEcoBelow20?: boolean;
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

export type QuestNodeStatus = 'locked' | 'active' | 'cleared' | 'rusty';
export type QuestNodeKind = 'vocab' | 'grammar' | 'ipa' | 'dictation' | 'reading' | 'speaking' | 'writing' | 'boss';

export interface QuestNodeDefinition {
  id: string;
  chapter: StageId;
  order: number;
  levelNumber: number;
  kind: QuestNodeKind;
  titleVi: string;
  titleEn: string;
  subtitleVi: string;
  subtitleEn: string;
  route: string;
  /** Optional link to grammar unit / vocab unit for direct targeting */
  refId?: string;
  isBoss?: boolean;
}

export interface QuestNodeProgress {
  id: string;
  chapter: StageId;
  order: number;
  status: QuestNodeStatus;
  stars: 0 | 1 | 2 | 3;
  crackedStar?: boolean;
  bestScore?: number;
  lastClearedAt?: string;
  rustySince?: string;
  updatedAt: string;
}

export interface RpgProfileState {
  id: 'singleton';
  activeLevel: number;
  peakLevel: number;
  lastDecayDate?: string; // YYYY-MM-DD
  campfireShieldDate?: string; // YYYY-MM-DD (K3 Campfire anti-decay shield)
  // Shared 6-Companion System (persisted in IndexedDB & synced via Private GitHub Gist)
  unlockedAllyIds?: AllyId[];
  activeAllyId?: AllyId;
  updatedAt: string;
}

export interface LevelHistoryPoint {
  date: string; // YYYY-MM-DD (primary key)
  activeLevel: number;
  peakLevel: number;
  hp: number;
  reason?: string;
  updatedAt: string;
}

export interface RpgStats {
  voc: number; // Young + Mature ts-fsrs cards
  grm: number; // Grammar mastery units
  ear: number; // Strict Dictation + IPA + Immersion
  out: number; // Speaking + Writing + Idea Bank
  acc: number; // Accuracy + Error Log cleanliness
}

export interface SyncMetaState {
  id: 'singleton';
  starterErrorLogSeeded: boolean;
  deletedErrorLogIds: string[];
  updatedAt: string;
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
  levelGateState?: LevelGateState;
  reviewCycleLogs?: ReviewCycleLog[];
  materialSources?: MaterialSource[];
  academicPhrases?: AcademicPhrase[];
  // Version 3 additions
  immersionItems?: ImmersionItem[];
  ideaCards?: IdeaCard[];
  reviewHistory?: ReviewHistoryDay[];
  // Version 4 Cozy RPG Dynamic Mastery additions
  rpgState?: RpgProfileState;
  levelHistory?: LevelHistoryPoint[];
  questNodes?: QuestNodeProgress[];
  // Version 5 Study4/YouPass Toolkit additions (Synced via Private GitHub Gist)
  questionTypeStats?: QuestionTypeStatRecord[];
  readingHighlights?: ReadingHighlight[];
  // Version 6 Error Log one-time seed flag & deletion tombstones (Synced via Private GitHub Gist)
  syncMeta?: SyncMetaState;
  starterErrorLogSeeded?: boolean;
  deletedErrorLogIds?: string[];
  // Version 7 Shared 6-Companion mirror fields (also stored on rpgState for backward safety)
  unlockedAllyIds?: AllyId[];
  activeAllyId?: AllyId;
}
