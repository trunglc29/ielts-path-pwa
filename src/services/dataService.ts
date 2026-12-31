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
import { buildInitialQuestProgress } from '../data/seedQuestMap';
import { DEFAULT_RPG_STATE } from '../utils/rpgEngine';
import { DEFAULT_ACTIVE_ALLY } from '../data/companionsData';
import type {
  AllyId,
  AppSettings,
  BackupPayload,
  ShiftDayRecord,
  SyncMetaState
} from '../types/models';
import { getLocalDateString } from '../utils/shiftEngine';

const SETTINGS_KEY = 'ielts_path_settings_v1';

let syncImportGuard = false;
export function isSyncImportInProgress(): boolean {
  return syncImportGuard;
}
export function setSyncImportInProgress(active: boolean): void {
  syncImportGuard = active;
}

function parseIsoMs(iso?: string): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? 0 : ms;
}

/** Strips sensitive local credentials & device-specific theme prefs before exporting to JSON or Private GitHub Gist */
export function sanitizeSettingsForExport(settings: AppSettings, exportedAt: string): AppSettings {
  const {
    gistToken: _gt,
    supabaseAnonKey: _sk,
    geminiApiKey: _gk,
    geminiModel: _gm,
    skinMode: _sm,
    botanicalTheme: _bt,
    warriorTheme: _wt,
    cultivationTheme: _ct,
    motionEnabled: _me,
    autoEcoBelow20: _ae,
    atmosphereMode: _am,
    ...safe
  } = settings;
  return {
    ...safe,
    lastBackupAt: exportedAt
  };
}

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
  lastRolloverDate: getLocalDateString(),
  gistAutoSync: true,
  geminiModel: 'gemini-3.5-flash-lite',
  skinMode: 'botanical',
  botanicalTheme: 'auto',
  warriorTheme: 'auto',
  cultivationTheme: 'auto',
  atmosphereMode: 'auto',
  motionEnabled: false,
  autoEcoBelow20: true
};

const AUTO_THEME_MIGRATION_KEY = 'fluentpath_dual_auto_theme_v17';

export const dataService = {
  loadSettings(): AppSettings {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      const merged: AppSettings = { ...DEFAULT_SETTINGS, ...parsed };
      // One-time setup: enable independent Auto Light/Dark (06:00-19:00 Light / 19:00-06:00 & K3 Dark) on both skins
      let mutated = false;
      if (!localStorage.getItem(AUTO_THEME_MIGRATION_KEY)) {
        merged.botanicalTheme = 'auto';
        merged.warriorTheme = 'auto';
        localStorage.setItem(AUTO_THEME_MIGRATION_KEY, '1');
        mutated = true;
      }
      // Auto-migrate deprecated Gemini 2.5 models (return 404 on new keys) to gemini-3.5-flash-lite
      if (merged.geminiModel && /^gemini-2\.5-/i.test(merged.geminiModel.trim())) {
        merged.geminiModel = 'gemini-3.5-flash-lite';
        mutated = true;
      }
      if (mutated) {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
      }
      return merged;
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  },

  saveSettings(settings: AppSettings): void {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  },

  async getSyncMeta(): Promise<SyncMetaState> {
    const existing = await db.syncMeta.get('singleton');
    if (existing) {
      return {
        id: 'singleton',
        starterErrorLogSeeded: Boolean(existing.starterErrorLogSeeded),
        deletedErrorLogIds: Array.isArray(existing.deletedErrorLogIds) ? existing.deletedErrorLogIds : [],
        updatedAt: existing.updatedAt || new Date().toISOString()
      };
    }
    return {
      id: 'singleton',
      starterErrorLogSeeded: false,
      deletedErrorLogIds: [],
      updatedAt: new Date().toISOString()
    };
  },

  async deleteErrorLogWithTombstone(id: string): Promise<void> {
    const nowIso = new Date().toISOString();
    await db.transaction('rw', [db.errorLogs, db.syncMeta], async () => {
      await db.errorLogs.delete(id);
      const cur = await db.syncMeta.get('singleton');
      const prevIds = Array.isArray(cur?.deletedErrorLogIds) ? cur.deletedErrorLogIds : [];
      const nextIds = prevIds.includes(id) ? prevIds : [...prevIds, id];
      await db.syncMeta.put({
        id: 'singleton',
        starterErrorLogSeeded: true,
        deletedErrorLogIds: nextIds,
        updatedAt: nowIso
      });
    });
  },

  async ensureSeeded(): Promise<void> {
    const [
      vocabCount,
      grammarCount,
      dictationCount,
      speakingCount,
      readingCount,
      errorCount,
      shiftDaysCount,
      linkCount,
      scoreCount,
      gateRow,
      materialCount,
      phraseCount,
      ideaCount,
      immersionCount,
      rpgRow,
      questCount,
      syncMetaRow
    ] = await Promise.all([
      db.vocabCards.count(),
      db.grammarUnits.count(),
      db.dictationLessons.count(),
      db.speakingPrompts.count(),
      db.readingPassages.count(),
      db.errorLogs.count(),
      db.shiftDays.count(),
      db.externalLinks.count(),
      db.mockScores.count(),
      db.levelGateState.get('singleton'),
      db.materialSources.count(),
      db.academicPhrases.count(),
      db.ideaCards.count(),
      db.immersionItems.count(),
      db.rpgState.get('singleton'),
      db.questNodes.count(),
      db.syncMeta.get('singleton')
    ]);

    const deletedIds = Array.isArray(syncMetaRow?.deletedErrorLogIds) ? syncMetaRow.deletedErrorLogIds : [];
    const deletedSet = new Set(deletedIds);
    const alreadyHadAppData = vocabCount > 0 || shiftDaysCount > 0 || errorCount > 0;
    const starterSeeded = Boolean(syncMetaRow?.starterErrorLogSeeded);

    const ops: Promise<unknown>[] = [];
    if (vocabCount === 0) ops.push(db.vocabCards.bulkPut(buildSeedVocabCards()));
    if (grammarCount === 0) ops.push(db.grammarUnits.bulkPut(SEED_GRAMMAR_UNITS));
    if (dictationCount === 0) ops.push(db.dictationLessons.bulkPut(SEED_DICTATION_LESSONS));
    if (speakingCount === 0) {
      ops.push(db.speakingPrompts.bulkPut([...SEED_SPEAKING_PROMPTS, ...IELTS_PART2_PROMPTS]));
    } else {
      const p2 = await db.speakingPrompts.get('spk-p2-1');
      if (!p2) ops.push(db.speakingPrompts.bulkPut(IELTS_PART2_PROMPTS));
    }
    if (readingCount === 0) ops.push(db.readingPassages.bulkPut(SEED_READING_PASSAGES));

    // Seed starter Error Logs STRICTLY ONCE on a brand-new install (never on empty after user delete or migration!)
    if (!starterSeeded) {
      const nowIso = new Date().toISOString();
      if (!alreadyHadAppData && errorCount === 0) {
        const filteredStarters = SEED_ERROR_LOGS.filter((e) => !deletedSet.has(e.id));
        if (filteredStarters.length > 0) {
          ops.push(db.errorLogs.bulkPut(filteredStarters));
        }
      }
      ops.push(
        db.syncMeta.put({
          id: 'singleton',
          starterErrorLogSeeded: true,
          deletedErrorLogIds: deletedIds,
          updatedAt: nowIso
        })
      );
    } else if (deletedIds.length > 0) {
      // Enforce existing tombstones defensively
      ops.push(db.errorLogs.bulkDelete(deletedIds));
    }
    if (linkCount === 0) ops.push(db.externalLinks.bulkPut(SEED_EXTERNAL_LINKS));
    if (scoreCount === 0) ops.push(db.mockScores.bulkPut(SEED_MOCK_SCORES));
    if (!gateRow) ops.push(db.levelGateState.put({ ...DEFAULT_LEVEL_GATE_STATE }));
    if (materialCount === 0) ops.push(db.materialSources.bulkPut(SEED_MATERIAL_SOURCES));
    if (phraseCount === 0) ops.push(db.academicPhrases.bulkPut(SEED_ACADEMIC_PHRASES));
    if (ideaCount === 0) ops.push(db.ideaCards.bulkPut(SEED_IDEA_CARDS));
    if (immersionCount === 0) ops.push(db.immersionItems.bulkPut(SEED_IMMERSION_ITEMS));
    if (!rpgRow) {
      const today = getLocalDateString();
      const nowIso = new Date().toISOString();
      ops.push(db.rpgState.put({ ...DEFAULT_RPG_STATE, updatedAt: nowIso }));
      ops.push(
        db.levelHistory.put({
          date: today,
          activeLevel: DEFAULT_RPG_STATE.activeLevel,
          peakLevel: DEFAULT_RPG_STATE.peakLevel,
          hp: 100,
          reason: 'init',
          updatedAt: nowIso
        })
      );
    }
    if (questCount === 0) {
      ops.push(db.questNodes.bulkPut(buildInitialQuestProgress()));
    }

    if (ops.length > 0) {
      await Promise.all(ops);
    }

    // One-time non-destructive standardization: refresh default seed text to Everyday & IELTS topics
    // while strictly preserving user SRS scheduling, personal sentences, scores & custom entries!
    const CONTENT_STD_KEY = 'fluentpath_content_clean_v5';
    try {
      if (typeof localStorage !== 'undefined' && !localStorage.getItem(CONTENT_STD_KEY)) {
        const cleanVocab = buildSeedVocabCards();
        const existingVocab = new Map((await db.vocabCards.toArray()).map((c) => [c.id, c]));
        const patchedVocab = cleanVocab
          .filter((sv) => existingVocab.has(sv.id))
          .map((sv) => ({
            ...existingVocab.get(sv.id)!,
            example: sv.example,
            clozeSentence: sv.clozeSentence
          }));
        if (patchedVocab.length > 0) await db.vocabCards.bulkPut(patchedVocab);

        const existingGrammar = new Map((await db.grammarUnits.toArray()).map((u) => [u.id, u]));
        const patchedGrammar = SEED_GRAMMAR_UNITS.filter((su) => existingGrammar.has(su.id)).map((su) => {
          const cur = existingGrammar.get(su.id)!;
          return {
            ...su,
            weakFlag: cur.weakFlag,
            bestScore: cur.bestScore,
            mastered: cur.mastered,
            lastPracticedAt: cur.lastPracticedAt,
            personalSentences: cur.personalSentences,
            paragraphOutputs: cur.paragraphOutputs
          };
        });
        if (patchedGrammar.length > 0) await db.grammarUnits.bulkPut(patchedGrammar);

        const existingDict = new Set((await db.dictationLessons.toArray()).map((d) => d.id));
        const patchedDict = SEED_DICTATION_LESSONS.filter((d) => existingDict.has(d.id));
        if (patchedDict.length > 0) await db.dictationLessons.bulkPut(patchedDict);

        const existingRead = new Set((await db.readingPassages.toArray()).map((r) => r.id));
        const patchedRead = SEED_READING_PASSAGES.filter((r) => existingRead.has(r.id));
        if (patchedRead.length > 0) await db.readingPassages.bulkPut(patchedRead);

        const existingSpk = new Set((await db.speakingPrompts.toArray()).map((s) => s.id));
        const patchedSpk = [...SEED_SPEAKING_PROMPTS, ...IELTS_PART2_PROMPTS].filter((s) => existingSpk.has(s.id));
        if (patchedSpk.length > 0) await db.speakingPrompts.bulkPut(patchedSpk);

        const existingIdea1 = await db.ideaCards.get('idea-work-1');
        if (existingIdea1 && /ca đêm|K1\/K2|shift/i.test(`${existingIdea1.mainPoint} ${existingIdea1.example}`)) {
          await db.ideaCards.put(SEED_IDEA_CARDS[0]);
        }

        const existingErr7 = deletedSet.has('err-7') ? undefined : await db.errorLogs.get('err-7');
        if (existingErr7 && /shift K1/i.test(existingErr7.rightText)) {
          await db.errorLogs.put({ ...SEED_ERROR_LOGS[SEED_ERROR_LOGS.length - 1], reviewCount: existingErr7.reviewCount });
        }

        const existingCol1 = await db.academicPhrases.get('col-1');
        if (existingCol1 && /Shift workers/i.test(existingCol1.example)) {
          await db.academicPhrases.put({ ...SEED_ACADEMIC_PHRASES[0], usageCount: existingCol1.usageCount });
        }

        localStorage.setItem(CONTENT_STD_KEY, '1');
      }
    } catch {
      // Non-fatal in headless / test environments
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
      reviewHistory,
      rpgState,
      levelHistory,
      questNodes,
      questionTypeStats,
      readingHighlights,
      syncMetaRow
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
      db.reviewHistory.toArray(),
      db.rpgState.get('singleton'),
      db.levelHistory.toArray(),
      db.questNodes.toArray(),
      db.questionTypeStats.toArray(),
      db.readingHighlights.toArray(),
      db.syncMeta.get('singleton')
    ]);

    const exportedAt = new Date().toISOString();
    const syncMeta: SyncMetaState = {
      id: 'singleton',
      starterErrorLogSeeded: syncMetaRow?.starterErrorLogSeeded ?? true,
      deletedErrorLogIds: Array.isArray(syncMetaRow?.deletedErrorLogIds) ? syncMetaRow.deletedErrorLogIds : [],
      updatedAt: syncMetaRow?.updatedAt ?? exportedAt
    };
    const deletedSet = new Set(syncMeta.deletedErrorLogIds);
    const cleanErrorLogs = errorLogs.filter((e) => !deletedSet.has(e.id));

    // Never leak GitHub PAT or Supabase keys inside exported JSON or Gist content.
    // Also excludes binary audioAssets & visualAssets (kept locally in IndexedDB).
    const portableSettings = sanitizeSettingsForExport(settings, exportedAt);
    this.saveSettings({ ...settings, lastBackupAt: exportedAt });

    return {
      version: 6,
      exportedAt,
      app: 'fluentpath-pwa',
      settings: portableSettings,
      vocabCards,
      grammarUnits,
      dictationLessons,
      speakingPrompts,
      readingPassages,
      writingEntries,
      errorLogs: cleanErrorLogs,
      shiftDays,
      mockScores,
      externalLinks,
      levelGateState: levelGateState ?? { ...DEFAULT_LEVEL_GATE_STATE },
      reviewCycleLogs,
      materialSources,
      academicPhrases,
      immersionItems,
      ideaCards,
      reviewHistory,
      rpgState: rpgState ?? { ...DEFAULT_RPG_STATE },
      levelHistory,
      questNodes,
      questionTypeStats,
      readingHighlights,
      syncMeta,
      starterErrorLogSeeded: syncMeta.starterErrorLogSeeded,
      deletedErrorLogIds: syncMeta.deletedErrorLogIds,
      unlockedAllyIds: rpgState?.unlockedAllyIds ?? [DEFAULT_ACTIVE_ALLY],
      activeAllyId: rpgState?.activeAllyId ?? DEFAULT_ACTIVE_ALLY
    };
  },

  async importBackup(payload: BackupPayload, mode: 'merge' | 'replace'): Promise<{ importedCount: number }> {
    if (!payload || (payload.app !== 'ielts-path-pwa' && payload.app !== 'fluentpath-pwa')) {
      throw new Error('Tệp sao lưu không đúng định dạng của FluentPath / Invalid FluentPath backup file.');
    }

    let importedCount = 0;

    // Gather incoming Error Log deletion tombstones & one-time seed flag from either syncMeta or top-level fields
    const incomingDeletedIds = Array.from(
      new Set([
        ...(Array.isArray(payload.syncMeta?.deletedErrorLogIds) ? payload.syncMeta.deletedErrorLogIds : []),
        ...(Array.isArray(payload.deletedErrorLogIds) ? payload.deletedErrorLogIds : [])
      ])
    );
    const incomingSeeded = Boolean(payload.syncMeta?.starterErrorLogSeeded || payload.starterErrorLogSeeded);

    if (mode === 'replace') {
      const replaceTombstoneSet = new Set(incomingDeletedIds);
      const replaceSyncMeta: SyncMetaState = {
        id: 'singleton',
        starterErrorLogSeeded: true,
        deletedErrorLogIds: incomingDeletedIds,
        updatedAt: payload.syncMeta?.updatedAt || payload.exportedAt || new Date().toISOString()
      };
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
          db.reviewHistory,
          db.rpgState,
          db.levelHistory,
          db.questNodes,
          db.questionTypeStats,
          db.readingHighlights,
          db.syncMeta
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
            db.reviewHistory.clear(),
            db.levelHistory.clear(),
            db.questNodes.clear(),
            db.questionTypeStats.clear(),
            db.readingHighlights.clear()
          ]);
          if (payload.vocabCards?.length) await db.vocabCards.bulkPut(payload.vocabCards);
          if (payload.grammarUnits?.length) await db.grammarUnits.bulkPut(payload.grammarUnits);
          if (payload.dictationLessons?.length) await db.dictationLessons.bulkPut(payload.dictationLessons);
          if (payload.speakingPrompts?.length) await db.speakingPrompts.bulkPut(payload.speakingPrompts);
          if (payload.readingPassages?.length) await db.readingPassages.bulkPut(payload.readingPassages);
          if (payload.writingEntries?.length) await db.writingEntries.bulkPut(payload.writingEntries);
          if (payload.errorLogs?.length) {
            const clean = payload.errorLogs.filter((e) => !replaceTombstoneSet.has(e.id));
            if (clean.length > 0) await db.errorLogs.bulkPut(clean);
          }
          await db.syncMeta.put(replaceSyncMeta);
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
          if (payload.rpgState) await db.rpgState.put(payload.rpgState);
          if (payload.levelHistory?.length) await db.levelHistory.bulkPut(payload.levelHistory);
          if (payload.questNodes?.length) await db.questNodes.bulkPut(payload.questNodes);
          if (payload.questionTypeStats?.length) await db.questionTypeStats.bulkPut(payload.questionTypeStats);
          if (payload.readingHighlights?.length) await db.readingHighlights.bulkPut(payload.readingHighlights);
        }
      );
      if (payload.settings) {
        const cur = this.loadSettings();
        this.saveSettings({
          ...DEFAULT_SETTINGS,
          ...payload.settings,
          // Preserve local device sync credentials, Gemini key & Dual-Skin settings on replace
          gistToken: cur.gistToken,
          gistId: cur.gistId,
          gistAutoSync: cur.gistAutoSync,
          supabaseUrl: cur.supabaseUrl,
          supabaseAnonKey: cur.supabaseAnonKey,
          geminiApiKey: cur.geminiApiKey,
          geminiModel: cur.geminiModel,
          skinMode: cur.skinMode,
          botanicalTheme: cur.botanicalTheme,
          warriorTheme: cur.warriorTheme,
          cultivationTheme: cur.cultivationTheme,
          motionEnabled: cur.motionEnabled,
          autoEcoBelow20: cur.autoEcoBelow20,
          atmosphereMode: cur.atmosphereMode
        });
      }
      importedCount =
        (payload.vocabCards?.length ?? 0) +
        (payload.grammarUnits?.length ?? 0) +
        (payload.errorLogs?.length ?? 0) +
        (payload.shiftDays?.length ?? 0) +
        (payload.ideaCards?.length ?? 0);
      return { importedCount };
    }

    // Smart merge by updatedAt / lastReviewedAt timestamp (offline-first conflict resolution)
    if (payload.vocabCards?.length) {
      const existingMap = new Map((await db.vocabCards.toArray()).map((c) => [c.id, c]));
      const merged = payload.vocabCards.map((inc) => {
        const cur = existingMap.get(inc.id);
        if (!cur) return inc;
        const incTime = Math.max(parseIsoMs(inc.lastReviewedAt), parseIsoMs(inc.fsrs?.last_review), parseIsoMs(inc.createdAt));
        const curTime = Math.max(parseIsoMs(cur.lastReviewedAt), parseIsoMs(cur.fsrs?.last_review), parseIsoMs(cur.createdAt));
        if (incTime === curTime) {
          return (inc.repetitions || 0) >= (cur.repetitions || 0) ? inc : cur;
        }
        return incTime > curTime ? inc : cur;
      });
      await db.vocabCards.bulkPut(merged);
      importedCount += merged.length;
    }

    if (payload.grammarUnits?.length) {
      const existingMap = new Map((await db.grammarUnits.toArray()).map((u) => [u.id, u]));
      const merged = payload.grammarUnits.map((inc) => {
        const cur = existingMap.get(inc.id);
        if (!cur) return inc;
        const incNewer = parseIsoMs(inc.lastPracticedAt) >= parseIsoMs(cur.lastPracticedAt);
        const sentences = Array.from(new Set([...(cur.personalSentences ?? []), ...(inc.personalSentences ?? [])]));
        const paraMap = new Map<string, NonNullable<typeof cur.paragraphOutputs>[number]>();
        for (const p of cur.paragraphOutputs ?? []) paraMap.set(`${p.createdAt}|${p.text}`, p);
        for (const p of inc.paragraphOutputs ?? []) paraMap.set(`${p.createdAt}|${p.text}`, p);
        const bestScore = Math.max(cur.bestScore ?? 0, inc.bestScore ?? 0) || undefined;
        const base = incNewer ? { ...cur, ...inc } : { ...inc, ...cur };
        return {
          ...base,
          bestScore,
          mastered: Boolean(cur.mastered || inc.mastered),
          personalSentences: sentences,
          paragraphOutputs: Array.from(paraMap.values())
        };
      });
      await db.grammarUnits.bulkPut(merged);
      importedCount += merged.length;
    }

    if (payload.shiftDays?.length) {
      const existingMap = new Map((await db.shiftDays.toArray()).map((d) => [d.date, d]));
      const merged = payload.shiftDays.map((inc) => {
        const cur = existingMap.get(inc.date);
        if (!cur) return inc;
        const incNewer = parseIsoMs(inc.updatedAt) >= parseIsoMs(cur.updatedAt);
        const winner = incNewer ? inc : cur;
        return {
          ...cur,
          ...winner,
          completedStepIds: Array.from(new Set([...cur.completedStepIds, ...inc.completedStepIds])),
          studyMinutes: Math.max(cur.studyMinutes, inc.studyMinutes),
          immersionMinutes: Math.max(cur.immersionMinutes ?? 0, inc.immersionMinutes ?? 0),
          newVocabToday: Math.max(cur.newVocabToday, inc.newVocabToday),
          reviewedVocabToday: Math.max(cur.reviewedVocabToday, inc.reviewedVocabToday),
          completedSession: cur.completedSession || inc.completedSession,
          updatedAt: incNewer ? inc.updatedAt : cur.updatedAt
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
          updatedAt: parseIsoMs(inc.updatedAt) >= parseIsoMs(cur.updatedAt) ? inc.updatedAt : cur.updatedAt
        };
      });
      await db.reviewHistory.bulkPut(merged);
    }

    if (payload.dictationLessons?.length) await db.dictationLessons.bulkPut(payload.dictationLessons);
    if (payload.speakingPrompts?.length) await db.speakingPrompts.bulkPut(payload.speakingPrompts);
    if (payload.readingPassages?.length) await db.readingPassages.bulkPut(payload.readingPassages);
    if (payload.writingEntries?.length) await db.writingEntries.bulkPut(payload.writingEntries);

    // STEP 1 (Tombstone-First Smart Merge): Union deletedErrorLogIds from local + remote BEFORE merging errorLogs!
    const curSyncMeta = await db.syncMeta.get('singleton');
    const localDeletedIds = Array.isArray(curSyncMeta?.deletedErrorLogIds) ? curSyncMeta.deletedErrorLogIds : [];
    const mergedDeletedIds = Array.from(new Set([...localDeletedIds, ...incomingDeletedIds]));
    const tombstoneSet = new Set(mergedDeletedIds);
    const mergedSeeded = Boolean(curSyncMeta?.starterErrorLogSeeded || incomingSeeded || true);
    await db.syncMeta.put({
      id: 'singleton',
      starterErrorLogSeeded: mergedSeeded,
      deletedErrorLogIds: mergedDeletedIds,
      updatedAt: new Date().toISOString()
    });
    if (mergedDeletedIds.length > 0) {
      await db.errorLogs.bulkDelete(mergedDeletedIds);
    }

    if (payload.errorLogs?.length) {
      const existingMap = new Map((await db.errorLogs.toArray()).map((e) => [e.id, e]));
      const merged = payload.errorLogs
        .filter((inc) => !tombstoneSet.has(inc.id))
        .map((inc) => {
          const cur = existingMap.get(inc.id);
          if (!cur) return inc;
          const incTime = Math.max(parseIsoMs(inc.lastReviewedAt), parseIsoMs(inc.createdAt));
          const curTime = Math.max(parseIsoMs(cur.lastReviewedAt), parseIsoMs(cur.createdAt));
          const base = incTime >= curTime ? { ...cur, ...inc } : { ...inc, ...cur };
          return { ...base, reviewCount: Math.max(cur.reviewCount ?? 0, inc.reviewCount ?? 0) };
        });
      if (merged.length > 0) {
        await db.errorLogs.bulkPut(merged);
        importedCount += merged.length;
      }
    }

    if (payload.mockScores?.length) await db.mockScores.bulkPut(payload.mockScores);
    if (payload.externalLinks?.length) await db.externalLinks.bulkPut(payload.externalLinks);

    if (payload.reviewCycleLogs?.length) {
      const existingMap = new Map((await db.reviewCycleLogs.toArray()).map((r) => [r.id, r]));
      const merged = payload.reviewCycleLogs.map((inc) => {
        const cur = existingMap.get(inc.id);
        if (!cur) return inc;
        const incNewer = parseIsoMs(inc.updatedAt || inc.createdAt) >= parseIsoMs(cur.updatedAt || cur.createdAt);
        const base = incNewer ? { ...cur, ...inc } : { ...inc, ...cur };
        return { ...base, completed: Boolean(cur.completed || inc.completed) };
      });
      await db.reviewCycleLogs.bulkPut(merged);
      importedCount += merged.length;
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
      const incNewer = parseIsoMs(payload.levelGateState.updatedAt) >= parseIsoMs(cur.updatedAt);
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
        updatedAt: incNewer ? payload.levelGateState.updatedAt : cur.updatedAt || new Date().toISOString()
      });
    }

    if (payload.rpgState || payload.unlockedAllyIds?.length || payload.activeAllyId) {
      const cur = (await db.rpgState.get('singleton')) ?? { ...DEFAULT_RPG_STATE };
      const incRpg = payload.rpgState;
      const incNewer = incRpg ? parseIsoMs(incRpg.updatedAt) >= parseIsoMs(cur.updatedAt) : false;
      const mergedUnlockedAllies = Array.from(
        new Set<AllyId>([
          DEFAULT_ACTIVE_ALLY,
          ...(cur.unlockedAllyIds ?? []),
          ...(incRpg?.unlockedAllyIds ?? []),
          ...(payload.unlockedAllyIds ?? [])
        ])
      );
      const nextActiveAlly: AllyId =
        (incNewer ? incRpg?.activeAllyId ?? payload.activeAllyId : cur.activeAllyId) ??
        cur.activeAllyId ??
        incRpg?.activeAllyId ??
        payload.activeAllyId ??
        DEFAULT_ACTIVE_ALLY;

      await db.rpgState.put({
        ...cur,
        ...(incRpg && incNewer ? incRpg : cur),
        id: 'singleton',
        peakLevel: Math.max(cur.peakLevel, incRpg?.peakLevel ?? cur.peakLevel),
        unlockedAllyIds: mergedUnlockedAllies,
        activeAllyId: mergedUnlockedAllies.includes(nextActiveAlly) ? nextActiveAlly : DEFAULT_ACTIVE_ALLY,
        updatedAt: incRpg && incNewer ? incRpg.updatedAt : cur.updatedAt
      });
    }

    if (payload.levelHistory?.length) {
      const existingMap = new Map((await db.levelHistory.toArray()).map((h) => [h.date, h]));
      const merged = payload.levelHistory.map((inc) => {
        const cur = existingMap.get(inc.date);
        if (!cur) return inc;
        const incNewer = parseIsoMs(inc.updatedAt) >= parseIsoMs(cur.updatedAt);
        return {
          ...(incNewer ? inc : cur),
          peakLevel: Math.max(cur.peakLevel, inc.peakLevel)
        };
      });
      await db.levelHistory.bulkPut(merged);
    }

    if (payload.questNodes?.length) {
      const existingMap = new Map((await db.questNodes.toArray()).map((q) => [q.id, q]));
      const merged = payload.questNodes.map((inc) => {
        const cur = existingMap.get(inc.id);
        if (!cur) return inc;
        const incNewer = parseIsoMs(inc.updatedAt) >= parseIsoMs(cur.updatedAt);
        const winner = incNewer ? inc : cur;
        return {
          ...cur,
          ...winner,
          stars: Math.max(cur.stars, inc.stars) as 0 | 1 | 2 | 3,
          bestScore: Math.max(cur.bestScore ?? 0, inc.bestScore ?? 0) || undefined
        };
      });
      await db.questNodes.bulkPut(merged);
    }

    if (payload.questionTypeStats?.length) {
      const existingMap = new Map((await db.questionTypeStats.toArray()).map((s) => [s.id, s]));
      const merged = payload.questionTypeStats.map((inc) => {
        const cur = existingMap.get(inc.id);
        if (!cur) return inc;
        const incNewer = parseIsoMs(inc.updatedAt) >= parseIsoMs(cur.updatedAt);
        return {
          ...(incNewer ? inc : cur),
          totalQuestions: Math.max(cur.totalQuestions, inc.totalQuestions),
          wrongQuestions: incNewer ? inc.wrongQuestions : cur.wrongQuestions,
          sessionsCount: Math.max(cur.sessionsCount, inc.sessionsCount)
        };
      });
      await db.questionTypeStats.bulkPut(merged);
      importedCount += merged.length;
    }

    if (payload.readingHighlights?.length) {
      const existingMap = new Map((await db.readingHighlights.toArray()).map((h) => [h.id, h]));
      const merged = payload.readingHighlights.map((inc) => {
        const cur = existingMap.get(inc.id);
        if (!cur) return inc;
        return parseIsoMs(inc.updatedAt || inc.createdAt) >= parseIsoMs(cur.updatedAt || cur.createdAt) ? inc : cur;
      });
      await db.readingHighlights.bulkPut(merged);
      importedCount += merged.length;
    }

    if (payload.settings) {
      const cur = this.loadSettings();
      const incSettingsNewer =
        parseIsoMs(payload.settings.settingsUpdatedAt || payload.exportedAt) >
        parseIsoMs(cur.settingsUpdatedAt);
      this.saveSettings({
        ...cur,
        ...(incSettingsNewer
          ? {
              todayShift: payload.settings.todayShift ?? cur.todayShift,
              tomorrowShift: payload.settings.tomorrowShift ?? cur.tomorrowShift,
              todayDayType: payload.settings.todayDayType ?? cur.todayDayType,
              intensityMode: payload.settings.intensityMode ?? cur.intensityMode,
              dailyNewLimit: payload.settings.dailyNewLimit ?? cur.dailyNewLimit,
              desiredRetention: payload.settings.desiredRetention ?? cur.desiredRetention,
              hardcoreRecall: payload.settings.hardcoreRecall ?? cur.hardcoreRecall,
              book2UnlockedManually: cur.book2UnlockedManually || payload.settings.book2UnlockedManually,
              settingsUpdatedAt: payload.settings.settingsUpdatedAt || payload.exportedAt
            }
          : {}),
        diagnosticCompleted: cur.diagnosticCompleted || payload.settings.diagnosticCompleted,
        diagnosticScore: Math.max(cur.diagnosticScore ?? 0, payload.settings.diagnosticScore ?? 0) || undefined,
        // Never overwrite local device auth tokens, Gemini API Key, or Dual-Skin theme from remote payload
        gistToken: cur.gistToken,
        gistId: cur.gistId,
        gistAutoSync: cur.gistAutoSync,
        supabaseUrl: cur.supabaseUrl,
        supabaseAnonKey: cur.supabaseAnonKey,
        geminiApiKey: cur.geminiApiKey,
        geminiModel: cur.geminiModel,
        skinMode: cur.skinMode,
        botanicalTheme: cur.botanicalTheme,
        warriorTheme: cur.warriorTheme,
        cultivationTheme: cur.cultivationTheme,
        motionEnabled: cur.motionEnabled,
        autoEcoBelow20: cur.autoEcoBelow20,
        atmosphereMode: cur.atmosphereMode,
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
