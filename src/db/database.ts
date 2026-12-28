import Dexie, { type Table } from 'dexie';
import type {
  AudioAsset,
  DictationLesson,
  ErrorLogItem,
  ExternalLinkItem,
  GrammarUnit,
  MockScore,
  ReadingPassage,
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
  }
}

export const db = new IeltsPathDB();
