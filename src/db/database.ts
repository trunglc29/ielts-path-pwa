import Dexie, { type Table } from 'dexie';
import type {
  AcademicPhrase,
  AudioAsset,
  DictationLesson,
  ErrorLogItem,
  ExternalLinkItem,
  GrammarUnit,
  IdeaCard,
  ImmersionItem,
  LevelGateState,
  LevelHistoryPoint,
  MaterialSource,
  MockScore,
  QuestNodeProgress,
  QuestionTypeStatRecord,
  ReadingHighlight,
  ReadingPassage,
  ReviewCycleLog,
  ReviewHistoryDay,
  RpgProfileState,
  ShiftDayRecord,
  SpeakingPrompt,
  SyncMetaState,
  VisualAsset,
  VocabCard,
  WritingEntry
} from '../types/models';

export class IeltsPathDB extends Dexie {
  vocabCards!: Table<VocabCard, string>;
  grammarUnits!: Table<GrammarUnit, string>;
  dictationLessons!: Table<DictationLesson, string>;
  speakingPrompts!: Table<SpeakingPrompt, string>;
  readingPassages!: Table<ReadingPassage, string>;
  writingEntries!: Table<WritingEntry, string>;
  errorLogs!: Table<ErrorLogItem, string>;
  shiftDays!: Table<ShiftDayRecord, string>;
  mockScores!: Table<MockScore, string>;
  externalLinks!: Table<ExternalLinkItem, string>;
  audioAssets!: Table<AudioAsset, string>;
  // v2 Level-Gated tables
  levelGateState!: Table<LevelGateState, string>;
  reviewCycleLogs!: Table<ReviewCycleLog, string>;
  materialSources!: Table<MaterialSource, string>;
  academicPhrases!: Table<AcademicPhrase, string>;
  // v3 Intensive Fast-Track tables
  visualAssets!: Table<VisualAsset, string>;
  immersionItems!: Table<ImmersionItem, string>;
  ideaCards!: Table<IdeaCard, string>;
  reviewHistory!: Table<ReviewHistoryDay, string>;
  // v4 Cozy RPG Dynamic Mastery tables
  rpgState!: Table<RpgProfileState, string>;
  levelHistory!: Table<LevelHistoryPoint, string>;
  questNodes!: Table<QuestNodeProgress, string>;
  // v5 Study4 / YouPass Toolkit tables (Question-Type Diagnostics + 2-Color Highlights)
  questionTypeStats!: Table<QuestionTypeStatRecord, string>;
  readingHighlights!: Table<ReadingHighlight, string>;
  // v6 Sync Metadata & Error Log Deletion Tombstones
  syncMeta!: Table<SyncMetaState, string>;

  constructor() {
    super('IeltsPathDB_v1');

    this.version(1).stores({
      vocabCards: 'id, trackId, book, unit, dueDate, suspended, isNew, [trackId+book+unit]',
      grammarUnits: 'id, trackId, stage, groupId, weakFlag',
      dictationLessons: 'id, trackId, stage, level',
      speakingPrompts: 'id, trackId, stage, level',
      readingPassages: 'id, trackId, stage, level',
      writingEntries: 'id, trackId, createdAt',
      errorLogs: 'id, trackId, tab, tag, createdAt',
      shiftDays: 'date, shift, completedSession',
      mockScores: 'id, date',
      externalLinks: 'id, category',
      audioAssets: 'id, createdAt'
    });

    this.version(2).stores({
      vocabCards: 'id, trackId, book, unit, dueDate, suspended, isNew, [trackId+book+unit]',
      grammarUnits: 'id, trackId, stage, groupId, weakFlag',
      dictationLessons: 'id, trackId, stage, level',
      speakingPrompts: 'id, trackId, stage, level',
      readingPassages: 'id, trackId, stage, level',
      writingEntries: 'id, trackId, createdAt',
      errorLogs: 'id, trackId, tab, tag, createdAt',
      shiftDays: 'date, shift, completedSession',
      mockScores: 'id, date',
      externalLinks: 'id, category',
      audioAssets: 'id, createdAt',
      levelGateState: 'id',
      reviewCycleLogs: 'id, trackId, stage, sourceType, completed, createdAt',
      materialSources: 'id, requiredStage, status',
      academicPhrases: 'id, trackId, requiredStage, category'
    });

    // v3 non-destructive migration preserving all v1/v2 data
    this.version(3).stores({
      vocabCards: 'id, trackId, book, unit, dueDate, suspended, isNew, [trackId+book+unit]',
      grammarUnits: 'id, trackId, stage, groupId, weakFlag',
      dictationLessons: 'id, trackId, stage, level',
      speakingPrompts: 'id, trackId, stage, level',
      readingPassages: 'id, trackId, stage, level',
      writingEntries: 'id, trackId, createdAt',
      errorLogs: 'id, trackId, tab, tag, createdAt',
      shiftDays: 'date, shift, completedSession',
      mockScores: 'id, date',
      externalLinks: 'id, category',
      audioAssets: 'id, createdAt',
      levelGateState: 'id',
      reviewCycleLogs: 'id, trackId, stage, sourceType, completed, createdAt',
      materialSources: 'id, requiredStage, status',
      academicPhrases: 'id, trackId, requiredStage, category',
      visualAssets: 'id, chartType, createdAt',
      immersionItems: 'id, trackId, date, source',
      ideaCards: 'id, trackId, topic, createdAt',
      reviewHistory: 'date'
    });

    // v4 non-destructive migration for Dynamic Mastery RPG + Quest Map
    this.version(4).stores({
      vocabCards: 'id, trackId, book, unit, dueDate, suspended, isNew, [trackId+book+unit]',
      grammarUnits: 'id, trackId, stage, groupId, weakFlag',
      dictationLessons: 'id, trackId, stage, level',
      speakingPrompts: 'id, trackId, stage, level',
      readingPassages: 'id, trackId, stage, level',
      writingEntries: 'id, trackId, createdAt',
      errorLogs: 'id, trackId, tab, tag, createdAt',
      shiftDays: 'date, shift, completedSession',
      mockScores: 'id, date',
      externalLinks: 'id, category',
      audioAssets: 'id, createdAt',
      levelGateState: 'id',
      reviewCycleLogs: 'id, trackId, stage, sourceType, completed, createdAt',
      materialSources: 'id, requiredStage, status',
      academicPhrases: 'id, trackId, requiredStage, category',
      visualAssets: 'id, chartType, createdAt',
      immersionItems: 'id, trackId, date, source',
      ideaCards: 'id, trackId, topic, createdAt',
      reviewHistory: 'date',
      rpgState: 'id',
      levelHistory: 'date',
      questNodes: 'id, chapter, order, status'
    });

    // v5 non-destructive migration for Question-Type Diagnostics & 2-Color Highlights
    this.version(5).stores({
      vocabCards: 'id, trackId, book, unit, dueDate, suspended, isNew, [trackId+book+unit]',
      grammarUnits: 'id, trackId, stage, groupId, weakFlag',
      dictationLessons: 'id, trackId, stage, level',
      speakingPrompts: 'id, trackId, stage, level',
      readingPassages: 'id, trackId, stage, level',
      writingEntries: 'id, trackId, createdAt',
      errorLogs: 'id, trackId, tab, tag, createdAt',
      shiftDays: 'date, shift, completedSession',
      mockScores: 'id, date',
      externalLinks: 'id, category',
      audioAssets: 'id, createdAt',
      levelGateState: 'id',
      reviewCycleLogs: 'id, trackId, stage, sourceType, completed, createdAt',
      materialSources: 'id, requiredStage, status',
      academicPhrases: 'id, trackId, requiredStage, category',
      visualAssets: 'id, chartType, createdAt',
      immersionItems: 'id, trackId, date, source',
      ideaCards: 'id, trackId, topic, createdAt',
      reviewHistory: 'date',
      rpgState: 'id',
      levelHistory: 'date',
      questNodes: 'id, chapter, order, status',
      questionTypeStats: 'id, skill, questionType, updatedAt',
      readingHighlights: 'id, trackId, sourceType, sourceId, updatedAt'
    });

    // v6 non-destructive migration for starterErrorLogSeeded flag & deletedErrorLogIds tombstones
    this.version(6).stores({
      vocabCards: 'id, trackId, book, unit, dueDate, suspended, isNew, [trackId+book+unit]',
      grammarUnits: 'id, trackId, stage, groupId, weakFlag',
      dictationLessons: 'id, trackId, stage, level',
      speakingPrompts: 'id, trackId, stage, level',
      readingPassages: 'id, trackId, stage, level',
      writingEntries: 'id, trackId, createdAt',
      errorLogs: 'id, trackId, tab, tag, createdAt',
      shiftDays: 'date, shift, completedSession',
      mockScores: 'id, date',
      externalLinks: 'id, category',
      audioAssets: 'id, createdAt',
      levelGateState: 'id',
      reviewCycleLogs: 'id, trackId, stage, sourceType, completed, createdAt',
      materialSources: 'id, requiredStage, status',
      academicPhrases: 'id, trackId, requiredStage, category',
      visualAssets: 'id, chartType, createdAt',
      immersionItems: 'id, trackId, date, source',
      ideaCards: 'id, trackId, topic, createdAt',
      reviewHistory: 'date',
      rpgState: 'id',
      levelHistory: 'date',
      questNodes: 'id, chapter, order, status',
      questionTypeStats: 'id, skill, questionType, updatedAt',
      readingHighlights: 'id, trackId, sourceType, sourceId, updatedAt',
      syncMeta: 'id'
    });
  }
}

export const db = new IeltsPathDB();
