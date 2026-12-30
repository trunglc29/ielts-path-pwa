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
import {
  DEFAULT_LEVEL_GATE_STATE,
  SEED_ACADEMIC_PHRASES,
  SEED_MATERIAL_SOURCES
} from '../data/seedLevelGate';
import {
  IELTS_PART2_PROMPTS,
  SEED_IDEA_CARDS,
  SEED_IMMERSION_ITEMS
} from '../data/seedIntensive';
import type {
  AppSettings,
  BackupPayload,
  ShiftDayRecord
} from '../types/models';
import { getLocalDateString } from '../utils/shiftEngine';

const SETTINGS_KEY = 'ielts_path_settings_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  uiLang: 'vi',
  activeTrack: 'en-ielts',
  zhUnlocked: false,
  intensityMode: 'fast-track',
  desiredRetention: 0.92,
  hardcoreRecall: true,
  dailyNewLimit: 25,
  book2UnlockedManually: false,
  activeStage: 1,
  diagnosticCompleted: false,
  todayShift: 'K1',
  tomorrowShift: 'K1',
  todayDayType: 'A',
  lastRolloverDate: getLocalDateString()
};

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

  async ensureSeeded(): Promise<void> {
    const [
      vocabCount,
      grammarCount,
      dictationCount,
      speakingCount,
      readingCount,
      errorCount,
      linkCount,
      scoreCount,
      gateRow,
      materialCount,
      phraseCount,
      ideaCount,
      immersionCount
    ] = await Promise.all([
      db.vocabCards.count(),
      db.grammarUnits.count(),
      db.dictationLessons.count(),
      db.speakingPrompts.count(),
      db.readingPassages.count(),
      db.errorLogs.count(),
      db.externalLinks.count(),
      db.mockScores.count(),
      db.levelGateState.get('singleton'),
      db.materialSources.count(),
      db.academicPhrases.count(),
      db.ideaCards.count(),
      db.immersionItems.count()
    ]);

    const ops: Promise<unknown>[] = [];
    if (vocabCount === 0) ops.push(db.vocabCards.bulkPut(buildSeedVocabCards()));
    if (grammarCount === 0) ops.push(db.grammarUnits.bulkPut(SEED_GRAMMAR_UNITS));
    if (dictationCount === 0) ops.push(db.dictationLessons.bulkPut(SEED_DICTATION_LESSONS));
    if (speakingCount === 0) {
      ops.push(db.speakingPrompts.bulkPut([...SEED_SPEAKING_PROMPTS, ...IELTS_PART2_PROMPTS]));
    } else {
      // Ensure Part 2 prompts exist for upgraded users
      const p2 = await db.speakingPrompts.get('spk-p2-1');
      if (!p2) ops.push(db.speakingPrompts.bulkPut(IELTS_PART2_PROMPTS));
    }
    if (readingCount === 0) ops.push(db.readingPassages.bulkPut(SEED_READING_PASSAGES));
    if (errorCount === 0) ops.push(db.errorLogs.bulkPut(SEED_ERROR_LOGS));
    if (linkCount === 0) ops.push(db.externalLinks.bulkPut(SEED_EXTERNAL_LINKS));
    if (scoreCount === 0) ops.push(db.mockScores.bulkPut(SEED_MOCK_SCORES));
    if (!gateRow) ops.push(db.levelGateState.put({ ...DEFAULT_LEVEL_GATE_STATE }));
    if (materialCount === 0) ops.push(db.materialSources.bulkPut(SEED_MATERIAL_SOURCES));
    if (phraseCount === 0) ops.push(db.academicPhrases.bulkPut(SEED_ACADEMIC_PHRASES));
    if (ideaCount === 0) ops.push(db.ideaCards.bulkPut(SEED_IDEA_CARDS));
    if (immersionCount === 0) ops.push(db.immersionItems.bulkPut(SEED_IMMERSION_ITEMS));

    if (ops.length > 0) {
      await Promise.all(ops);
    }
  },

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
      intensityMode: settings.intensityMode,
      k3FeelingGood: false,
      deepMode: false,
      completedStepIds: [],
      studyMinutes: 0,
      immersionMinutes: 0,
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
      externalLinks,
      levelGateState,
      reviewCycleLogs,
      materialSources,
      academicPhrases,
      immersionItems,
      ideaCards,
      reviewHistory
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
      db.externalLinks.toArray(),
      db.levelGateState.get('singleton'),
      db.reviewCycleLogs.toArray(),
      db.materialSources.toArray(),
      db.academicPhrases.toArray(),
      db.immersionItems.toArray(),
      db.ideaCards.toArray(),
      db.reviewHistory.toArray()
    ]);

    const exportedAt = new Date().toISOString();
    // Strip Supabase Anon Key out of portable JSON export? Keep URL, keep user safe:
    const safeSettings: AppSettings = { ...settings, lastBackupAt: exportedAt };
    this.saveSettings(safeSettings);

    return {
      version: 3,
      exportedAt,
      app: 'fluentpath-pwa',
      settings: safeSettings,
      vocabCards,
      grammarUnits,
      dictationLessons,
      speakingPrompts,
      readingPassages,
      writingEntries,
      errorLogs,
      shiftDays,
      mockScores,
      externalLinks,
      levelGateState: levelGateState ?? { ...DEFAULT_LEVEL_GATE_STATE },
      reviewCycleLogs,
      materialSources,
      academicPhrases,
      immersionItems,
      ideaCards,
      reviewHistory
    };
  },

  async importBackup(payload: BackupPayload, mode: 'merge' | 'replace'): Promise<{ importedCount: number }> {
    if (!payload || (payload.app !== 'ielts-path-pwa' && payload.app !== 'fluentpath-pwa')) {
      throw new Error('Tệp sao lưu không đúng định dạng của FluentPath / Invalid FluentPath backup file.');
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
          db.externalLinks,
          db.levelGateState,
          db.reviewCycleLogs,
          db.materialSources,
          db.academicPhrases,
          db.immersionItems,
          db.ideaCards,
          db.reviewHistory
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
            db.externalLinks.clear(),
            db.reviewCycleLogs.clear(),
            db.immersionItems.clear(),
            db.ideaCards.clear(),
            db.reviewHistory.clear()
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
          if (payload.levelGateState) await db.levelGateState.put(payload.levelGateState);
          if (payload.reviewCycleLogs?.length) await db.reviewCycleLogs.bulkPut(payload.reviewCycleLogs);
          if (payload.materialSources?.length) await db.materialSources.bulkPut(payload.materialSources);
          if (payload.academicPhrases?.length) await db.academicPhrases.bulkPut(payload.academicPhrases);
          if (payload.immersionItems?.length) await db.immersionItems.bulkPut(payload.immersionItems);
          if (payload.ideaCards?.length) await db.ideaCards.bulkPut(payload.ideaCards);
          if (payload.reviewHistory?.length) await db.reviewHistory.bulkPut(payload.reviewHistory);
        }
      );
      if (payload.settings) {
        this.saveSettings({ ...DEFAULT_SETTINGS, ...payload.settings });
      }
      importedCount =
        (payload.vocabCards?.length ?? 0) +
        (payload.grammarUnits?.length ?? 0) +
        (payload.errorLogs?.length ?? 0) +
        (payload.shiftDays?.length ?? 0) +
        (payload.ideaCards?.length ?? 0);
      return { importedCount };
    }

    // Smart merge by timestamp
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
        return { ...cur, ...inc, bestScore, mastered: Boolean(cur.mastered || inc.mastered), personalSentences: sentences };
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
          immersionMinutes: Math.max(cur.immersionMinutes ?? 0, inc.immersionMinutes ?? 0),
          newVocabToday: Math.max(cur.newVocabToday, inc.newVocabToday),
          reviewedVocabToday: Math.max(cur.reviewedVocabToday, inc.reviewedVocabToday),
          completedSession: cur.completedSession || inc.completedSession
        };
      });
      await db.shiftDays.bulkPut(merged);
      importedCount += merged.length;
    }

    if (payload.reviewHistory?.length) {
      const existingMap = new Map((await db.reviewHistory.toArray()).map((h) => [h.date, h]));
      const merged = payload.reviewHistory.map((inc) => {
        const cur = existingMap.get(inc.date);
        if (!cur) return inc;
        return {
          date: inc.date,
          count: Math.max(cur.count, inc.count),
          againCount: Math.max(cur.againCount, inc.againCount),
          goodCount: Math.max(cur.goodCount, inc.goodCount),
          updatedAt: Date.parse(inc.updatedAt) >= Date.parse(cur.updatedAt) ? inc.updatedAt : cur.updatedAt
        };
      });
      await db.reviewHistory.bulkPut(merged);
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
    if (payload.reviewCycleLogs?.length) {
      await db.reviewCycleLogs.bulkPut(payload.reviewCycleLogs);
      importedCount += payload.reviewCycleLogs.length;
    }
    if (payload.materialSources?.length) await db.materialSources.bulkPut(payload.materialSources);
    if (payload.academicPhrases?.length) {
      const existingMap = new Map((await db.academicPhrases.toArray()).map((p) => [p.id, p]));
      const merged = payload.academicPhrases.map((inc) => {
        const cur = existingMap.get(inc.id);
        return cur ? { ...cur, ...inc, usageCount: Math.max(cur.usageCount, inc.usageCount) } : inc;
      });
      await db.academicPhrases.bulkPut(merged);
    }
    if (payload.immersionItems?.length) await db.immersionItems.bulkPut(payload.immersionItems);
    if (payload.ideaCards?.length) {
      await db.ideaCards.bulkPut(payload.ideaCards);
      importedCount += payload.ideaCards.length;
    }
    if (payload.levelGateState) {
      const cur = (await db.levelGateState.get('singleton')) ?? { ...DEFAULT_LEVEL_GATE_STATE };
      await db.levelGateState.put({
        ...cur,
        stage2Override: cur.stage2Override || payload.levelGateState.stage2Override,
        stage3Override: cur.stage3Override || payload.levelGateState.stage3Override,
        stretch8Override: cur.stretch8Override || payload.levelGateState.stretch8Override,
        b1ChecklistIds: Array.from(
          new Set([...(cur.b1ChecklistIds ?? []), ...(payload.levelGateState.b1ChecklistIds ?? [])])
        ),
        methodVideoIds: Array.from(
          new Set([...(cur.methodVideoIds ?? []), ...(payload.levelGateState.methodVideoIds ?? [])])
        ),
        updatedAt: new Date().toISOString()
      });
    }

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
