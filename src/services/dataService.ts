import { db } from '../db/database';
import { buildSeedVocabCards } from '../data/seedVocab';
import { SEED_GRAMMAR_UNITS } from '../data/seedGrammar';
import {
  SEED_DICTATION_LESSONS,
  SEED_READING_PASSAGES,
  SEED_SPEAKING_PROMPTS
} from '../data/seedPractice';
import {
  SEED_ERROR_LOGS,
  SEED_EXTERNAL_LINKS,
  SEED_MOCK_SCORES
} from '../data/seedErrorsAndLinks';
import type {
  AppSettings,
  BackupPayload,
  ShiftDayRecord
} from '../types/models';
import { getLocalDateString } from '../utils/shiftEngine';

const SETTINGS_KEY = 'ielts_path_settings_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  activeTrack: 'en-ielts',
  zhUnlocked: false,
  dailyNewLimit: 15,
  book2UnlockedManually: false,
  activeStage: 1,
  diagnosticCompleted: false,
  todayShift: 'K1',
  tomorrowShift: 'K1',
  todayDayType: 'A',
  lastRolloverDate: getLocalDateString()
};

/**
 * Clean Data Service Layer over IndexedDB (Dexie) + localStorage.
 * Designed so a cloud sync adapter (e.g., Supabase) can plug in without touching UI components.
 */
export const dataService = {
  loadSettings(): AppSettings {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      return { ...DEFAULT_SETTINGS, ...parsed };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  },

  saveSettings(settings: AppSettings): void {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  },

  /**
   * Idempotent first-run initialization of Stage 1 starter data.
   */
  async ensureSeeded(): Promise<void> {
    const [vocabCount, grammarCount, dictationCount, speakingCount, readingCount, errorCount, linkCount, scoreCount] =
      await Promise.all([
        db.vocabCards.count(),
        db.grammarUnits.count(),
        db.dictationLessons.count(),
        db.speakingPrompts.count(),
        db.readingPassages.count(),
        db.errorLogs.count(),
        db.externalLinks.count(),
        db.mockScores.count()
      ]);

    const ops: Promise<unknown>[] = [];
    if (vocabCount === 0) ops.push(db.vocabCards.bulkPut(buildSeedVocabCards()));
    if (grammarCount === 0) ops.push(db.grammarUnits.bulkPut(SEED_GRAMMAR_UNITS));
    if (dictationCount === 0) ops.push(db.dictationLessons.bulkPut(SEED_DICTATION_LESSONS));
    if (speakingCount === 0) ops.push(db.speakingPrompts.bulkPut(SEED_SPEAKING_PROMPTS));
    if (readingCount === 0) ops.push(db.readingPassages.bulkPut(SEED_READING_PASSAGES));
    if (errorCount === 0) ops.push(db.errorLogs.bulkPut(SEED_ERROR_LOGS));
    if (linkCount === 0) ops.push(db.externalLinks.bulkPut(SEED_EXTERNAL_LINKS));
    if (scoreCount === 0) ops.push(db.mockScores.bulkPut(SEED_MOCK_SCORES));

    if (ops.length > 0) {
      await Promise.all(ops);
    }
  },

  /**
   * Performs automatic daily rollover: if calendar date advanced past lastRolloverDate,
   * yesterday's "tomorrowShift" becomes today's shift and alternates Day A <-> Day B.
   */
  async runDailyRollover(currentSettings: AppSettings): Promise<AppSettings> {
    const today = getLocalDateString();
    if (currentSettings.lastRolloverDate === today) {
      await this.ensureTodayShiftRecord(today, currentSettings);
      return currentSettings;
    }

    const nextShift = currentSettings.tomorrowShift || currentSettings.todayShift;
    const nextDayType =
      currentSettings.todayShift === 'K3'
        ? currentSettings.todayDayType
        : currentSettings.todayDayType === 'A'
          ? 'B'
          : 'A';

    const updated: AppSettings = {
      ...currentSettings,
      todayShift: nextShift,
      todayDayType: nextDayType,
      lastRolloverDate: today
    };

    this.saveSettings(updated);
    await this.ensureTodayShiftRecord(today, updated);
    return updated;
  },

  async ensureTodayShiftRecord(dateStr: string, settings: AppSettings): Promise<ShiftDayRecord> {
    const existing = await db.shiftDays.get(dateStr);
    if (existing) return existing;

    const record: ShiftDayRecord = {
      date: dateStr,
      shift: settings.todayShift,
      dayType: settings.todayDayType,
      deepMode: false,
      completedStepIds: [],
      studyMinutes: 0,
      newVocabToday: 0,
      reviewedVocabToday: 0,
      completedSession: false,
      updatedAt: new Date().toISOString()
    };
    await db.shiftDays.put(record);
    return record;
  },

  async exportBackup(): Promise<BackupPayload> {
    const settings = this.loadSettings();
    const [
      vocabCards,
      grammarUnits,
      dictationLessons,
      speakingPrompts,
      readingPassages,
      writingEntries,
      errorLogs,
      shiftDays,
      mockScores,
      externalLinks
    ] = await Promise.all([
      db.vocabCards.toArray(),
      db.grammarUnits.toArray(),
      db.dictationLessons.toArray(),
      db.speakingPrompts.toArray(),
      db.readingPassages.toArray(),
      db.writingEntries.toArray(),
      db.errorLogs.toArray(),
      db.shiftDays.toArray(),
      db.mockScores.toArray(),
      db.externalLinks.toArray()
    ]);

    const exportedAt = new Date().toISOString();
    this.saveSettings({ ...settings, lastBackupAt: exportedAt });

    return {
      version: 1,
      exportedAt,
      app: 'ielts-path-pwa',
      settings: { ...settings, lastBackupAt: exportedAt },
      vocabCards,
      grammarUnits,
      dictationLessons,
      speakingPrompts,
      readingPassages,
      writingEntries,
      errorLogs,
      shiftDays,
      mockScores,
      externalLinks
    };
  },

  async importBackup(payload: BackupPayload, mode: 'merge' | 'replace'): Promise<{ importedCount: number }> {
    if (!payload || payload.app !== 'ielts-path-pwa') {
      throw new Error('Tệp sao lưu không đúng định dạng của Lộ Trình 7.5.');
    }

    let importedCount = 0;

    if (mode === 'replace') {
      await db.transaction(
        'rw',
        [
          db.vocabCards,
          db.grammarUnits,
          db.dictationLessons,
          db.speakingPrompts,
          db.readingPassages,
          db.writingEntries,
          db.errorLogs,
          db.shiftDays,
          db.mockScores,
          db.externalLinks
        ],
        async () => {
          await Promise.all([
            db.vocabCards.clear(),
            db.grammarUnits.clear(),
            db.dictationLessons.clear(),
            db.speakingPrompts.clear(),
            db.readingPassages.clear(),
            db.writingEntries.clear(),
            db.errorLogs.clear(),
            db.shiftDays.clear(),
            db.mockScores.clear(),
            db.externalLinks.clear()
          ]);
          if (payload.vocabCards?.length) await db.vocabCards.bulkPut(payload.vocabCards);
          if (payload.grammarUnits?.length) await db.grammarUnits.bulkPut(payload.grammarUnits);
          if (payload.dictationLessons?.length) await db.dictationLessons.bulkPut(payload.dictationLessons);
          if (payload.speakingPrompts?.length) await db.speakingPrompts.bulkPut(payload.speakingPrompts);
          if (payload.readingPassages?.length) await db.readingPassages.bulkPut(payload.readingPassages);
          if (payload.writingEntries?.length) await db.writingEntries.bulkPut(payload.writingEntries);
          if (payload.errorLogs?.length) await db.errorLogs.bulkPut(payload.errorLogs);
          if (payload.shiftDays?.length) await db.shiftDays.bulkPut(payload.shiftDays);
          if (payload.mockScores?.length) await db.mockScores.bulkPut(payload.mockScores);
          if (payload.externalLinks?.length) await db.externalLinks.bulkPut(payload.externalLinks);
        }
      );
      if (payload.settings) {
        this.saveSettings({ ...DEFAULT_SETTINGS, ...payload.settings });
      }
      importedCount =
        (payload.vocabCards?.length ?? 0) +
        (payload.grammarUnits?.length ?? 0) +
        (payload.errorLogs?.length ?? 0) +
        (payload.shiftDays?.length ?? 0);
      return { importedCount };
    }

    // Smart merge mode: keep newer reviews/progress & union steps and sentences
    if (payload.vocabCards?.length) {
      const existingMap = new Map((await db.vocabCards.toArray()).map((c) => [c.id, c]));
      const merged = payload.vocabCards.map((inc) => {
        const cur = existingMap.get(inc.id);
        if (!cur) return inc;
        const incTime = inc.lastReviewedAt ? Date.parse(inc.lastReviewedAt) : 0;
        const curTime = cur.lastReviewedAt ? Date.parse(cur.lastReviewedAt) : 0;
        return incTime >= curTime ? inc : cur;
      });
      await db.vocabCards.bulkPut(merged);
      importedCount += merged.length;
    }

    if (payload.grammarUnits?.length) {
      const existingMap = new Map((await db.grammarUnits.toArray()).map((u) => [u.id, u]));
      const merged = payload.grammarUnits.map((inc) => {
        const cur = existingMap.get(inc.id);
        if (!cur) return inc;
        const sentences = Array.from(new Set([...(cur.personalSentences ?? []), ...(inc.personalSentences ?? [])]));
        const bestScore = Math.max(cur.bestScore ?? 0, inc.bestScore ?? 0) || undefined;
        return { ...cur, ...inc, bestScore, personalSentences: sentences };
      });
      await db.grammarUnits.bulkPut(merged);
      importedCount += merged.length;
    }

    if (payload.shiftDays?.length) {
      const existingMap = new Map((await db.shiftDays.toArray()).map((d) => [d.date, d]));
      const merged = payload.shiftDays.map((inc) => {
        const cur = existingMap.get(inc.date);
        if (!cur) return inc;
        return {
          ...cur,
          ...inc,
          completedStepIds: Array.from(new Set([...cur.completedStepIds, ...inc.completedStepIds])),
          studyMinutes: Math.max(cur.studyMinutes, inc.studyMinutes),
          newVocabToday: Math.max(cur.newVocabToday, inc.newVocabToday),
          reviewedVocabToday: Math.max(cur.reviewedVocabToday, inc.reviewedVocabToday),
          completedSession: cur.completedSession || inc.completedSession
        };
      });
      await db.shiftDays.bulkPut(merged);
      importedCount += merged.length;
    }

    if (payload.dictationLessons?.length) await db.dictationLessons.bulkPut(payload.dictationLessons);
    if (payload.speakingPrompts?.length) await db.speakingPrompts.bulkPut(payload.speakingPrompts);
    if (payload.readingPassages?.length) await db.readingPassages.bulkPut(payload.readingPassages);
    if (payload.writingEntries?.length) await db.writingEntries.bulkPut(payload.writingEntries);
    if (payload.errorLogs?.length) {
      await db.errorLogs.bulkPut(payload.errorLogs);
      importedCount += payload.errorLogs.length;
    }
    if (payload.mockScores?.length) await db.mockScores.bulkPut(payload.mockScores);
    if (payload.externalLinks?.length) await db.externalLinks.bulkPut(payload.externalLinks);

    if (payload.settings) {
      const cur = this.loadSettings();
      this.saveSettings({
        ...cur,
        diagnosticCompleted: cur.diagnosticCompleted || payload.settings.diagnosticCompleted,
        diagnosticScore: Math.max(cur.diagnosticScore ?? 0, payload.settings.diagnosticScore ?? 0) || undefined,
        lastBackupAt: new Date().toISOString()
      });
    }

    return { importedCount };
  },

  needsBackupReminder(settings: AppSettings): boolean {
    if (!settings.lastBackupAt) return false;
    const elapsedDays = (Date.now() - Date.parse(settings.lastBackupAt)) / (1000 * 60 * 60 * 24);
    return elapsedDays >= 7;
  }
};
