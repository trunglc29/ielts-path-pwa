import Dexie, { type Table } from 'dexie';
import type {
  AcademicPhrase,
  AudioAsset,
  DictationLesson,
  ErrorLogItem,
  ExternalLinkItem,
  GrammarUnit,
  LevelGateState,
  MaterialSource,
  MockScore,
  ReadingPassage,
  ReviewCycleLog,
  ShiftDayRecord,
  SpeakingPrompt,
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
  // v2 Level-Gated Learning tables
  levelGateState!: Table<LevelGateState, string>;
  reviewCycleLogs!: Table<ReviewCycleLog, string>;
  materialSources!: Table<MaterialSource, string>;
  academicPhrases!: Table<AcademicPhrase, string>;

  constructor() {
    super('IeltsPathDB_v1');

    // v1 schema (preserved verbatim for safe upgrade)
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

    // v2 non-destructive migration adding levelGateState, reviewCycleLogs, materialSources, academicPhrases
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
  }
}

export const db = new IeltsPathDB();
