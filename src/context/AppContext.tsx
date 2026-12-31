import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { dataService, isSyncImportInProgress } from '../services/dataService';
import { trNow } from '../i18n/translations';
import { syncWithPrivateGist, type GistSyncResult } from '../services/gistSync';
import { DEFAULT_LEVEL_GATE_STATE } from '../data/seedLevelGate';
import { QUEST_NODES } from '../data/seedQuestMap';
import type {
  AllyId,
  AppSettings,
  BotanicalThemeId,
  CultivationThemeId,
  DayType,
  ErrorLogItem,
  GrammarUnit,
  IdeaCard,
  IntensityMode,
  LevelGateState,
  LevelHistoryPoint,
  MockScore,
  QuestNodeDefinition,
  QuestNodeProgress,
  ResolvedBotanicalTheme,
  ResolvedCultivationTheme,
  ResolvedWarriorTheme,
  ReviewCycleLog,
  ReviewHistoryDay,
  RpgProfileState,
  RpgStats,
  ShiftCode,
  ShiftDayRecord,
  SkinMode,
  SyncStatus,
  TrackId,
  UiLang,
  VocabCard,
  WarriorThemeId,
  WritingEntry
} from '../types/models';
import {
  calculateCumulativeHours,
  calculateStreak,
  getLocalDateString,
  getYesterdayDateString,
  resolveShiftContext
} from '../utils/shiftEngine';
import { evaluateLevelGate, type StageGateStatus } from '../utils/levelGate';
import {
  BOTANICAL_THEME_MAP,
  CULTIVATION_THEME_MAP,
  normalizeCultivationThemeId,
  normalizeWarriorThemeId,
  resolveBotanicalTheme,
  resolveCultivationTheme,
  resolveWarriorTheme,
  WARRIOR_THEME_MAP
} from '../utils/botanicalThemes';
import {
  COMPANION_MAP,
  DEFAULT_ACTIVE_ALLY,
  evaluateCompanionProgress,
  type CompanionProgressInfo
} from '../data/companionsData';
import {
  applyDynamicLevelDelta,
  computeFiveRpgStats,
  computeMemoryShieldHp,
  computeStarsFromScore,
  computeWeeklyLevelDelta,
  DEFAULT_RPG_STATE,
  evaluateInactivityDecay
} from '../utils/rpgEngine';

export interface FocusTimerState {
  label: string;
  stepId?: string;
  totalSeconds: number;
  remainingSeconds: number;
  running: boolean;
  autoChain: boolean;
}

interface ToastMessage {
  id: number;
  text: string;
  tone: 'sage' | 'blush' | 'coral';
}

interface AppContextValue {
  ready: boolean;
  settings: AppSettings;
  todayStr: string;
  todayRecord: ShiftDayRecord | undefined;
  yesterdayRecord: ShiftDayRecord | undefined;
  shiftContext: ReturnType<typeof resolveShiftContext>;
  streak: number;
  cumulativeHours: ReturnType<typeof calculateCumulativeHours>;
  needsBackupReminder: boolean;
  // Zen Focus Mode
  zenMode: boolean;
  setZenMode: (val: boolean) => void;
  toggleZenMode: () => void;
  // LevelGate engine
  gateState: LevelGateState;
  levelGate: StageGateStatus;
  updateGateState: (patch: Partial<LevelGateState>) => Promise<void>;
  saveReviewCycle: (log: ReviewCycleLog) => Promise<void>;
  // Settings & Shift actions
  uiLang: UiLang;
  t: (vi: string, en: string) => string;
  toggleUiLang: () => void;
  setUiLang: (lang: UiLang) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  toggleTheme: () => void;
  setTodayShift: (shift: ShiftCode) => Promise<void>;
  setTomorrowShift: (shift: ShiftCode) => void;
  setTodayDayType: (dayType: DayType) => Promise<void>;
  setIntensityMode: (mode: IntensityMode) => Promise<void>;
  toggleK3FeelingGood: () => Promise<void>;
  toggleDeepMode: () => Promise<void>;
  toggleStepCompleted: (stepId: string, minutes: number) => Promise<void>;
  markStepCompleted: (stepId: string, minutes: number) => Promise<void>;
  recordVocabActivity: (isNewCard: boolean, isAgain?: boolean) => Promise<void>;
  logImmersionMinutes: (minutes: number) => Promise<void>;
  setActiveTrack: (track: TrackId) => void;
  // Focus timer (auto-chaining across steps)
  timer: FocusTimerState;
  startTimer: (minutes: number, label: string, stepId?: string) => void;
  toggleTimer: () => void;
  resetTimer: () => void;
  adjustTimerMinutes: (minutes: number) => void;
  toggleAutoChain: () => void;
  // Toast & Warmup
  showToast: (text: string, tone?: 'sage' | 'blush' | 'coral') => void;
  toasts: ToastMessage[];
  warmupOpen: boolean;
  setWarmupOpen: (open: boolean) => void;
  // Private GitHub Gist Sync (Offline-First background auto-sync)
  syncStatus: SyncStatus;
  syncError: string | null;
  lastSyncSizeKb: number | null;
  syncGistNow: (opts?: { silent?: boolean; tokenOverride?: string; gistIdOverride?: string }) => Promise<GistSyncResult | null>;
  connectGistSync: (token: string, gistId?: string) => Promise<GistSyncResult>;
  disconnectGistSync: () => void;
  // Cozy RPG Dynamic Mastery Engine
  rpgState: RpgProfileState;
  levelHistory: LevelHistoryPoint[];
  questNodes: QuestNodeProgress[];
  activeQuestDef: QuestNodeDefinition;
  weeklyLevelDelta: number;
  memoryShield: ReturnType<typeof computeMemoryShieldHp>;
  rpgStats: RpgStats;
  campfireShieldActive: boolean;
  inactivityNotice: { missedDays: number; decayApplied: number; warningOnly: boolean } | null;
  recoveryOpen: boolean;
  setRecoveryOpen: (open: boolean) => void;
  adjustActiveLevel: (rawDelta: number, reason: string, opts?: { allowRecoveryBoost?: boolean; silent?: boolean }) => Promise<number>;
  completeQuestNode: (nodeId: string, scorePct: number, usedHint?: boolean) => Promise<void>;
  markNodeCracked: (nodeId: string) => Promise<void>;
  polishRustyKnowledge: (accuracyPct: number) => Promise<number>;
  // Tri-Skin Switcher: Botanical <-> Eastern Warrior <-> Cultivation RTOC (100% Static, Zero-Blur, Device-Local)
  skinMode: SkinMode;
  isWarrior: boolean;
  isCultivation: boolean;
  setSkinMode: (mode: SkinMode) => void;
  toggleSkinMode: () => void;
  botanicalTheme: BotanicalThemeId;
  resolvedBotanicalTheme: ResolvedBotanicalTheme;
  warriorTheme: WarriorThemeId;
  resolvedWarriorTheme: ResolvedWarriorTheme;
  cultivationTheme: CultivationThemeId;
  resolvedCultivationTheme: ResolvedCultivationTheme;
  isDarkTheme: boolean;
  setBotanicalTheme: (theme: BotanicalThemeId) => void;
  setWarriorTheme: (theme: WarriorThemeId) => void;
  setCultivationTheme: (theme: CultivationThemeId) => void;
  motionEnabled: boolean;
  setMotionEnabled: (enabled: boolean) => void;
  // Shared 6-Companion System (persisted in IndexedDB & synced via Gist)
  unlockedAllyIds: AllyId[];
  activeAllyId: AllyId;
  companionProgress: CompanionProgressInfo[];
  setActiveAlly: (id: AllyId) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(() => dataService.loadSettings());
  const [todayStr, setTodayStr] = useState(() => getLocalDateString());
  const [currentHour, setCurrentHour] = useState(() => new Date().getHours());
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [warmupOpen, setWarmupOpen] = useState(false);
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [inactivityNotice, setInactivityNotice] = useState<{
    missedDays: number;
    decayApplied: number;
    warningOnly: boolean;
  } | null>(null);
  const decayCheckedRef = useRef(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() =>
    typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'idle'
  );
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncSizeKb, setLastSyncSizeKb] = useState<number | null>(null);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const syncInFlightRef = useRef(false);
  const syncPendingRef = useRef(false);
  const debounceTimerRef = useRef<number | null>(null);
  const startupSyncedRef = useRef(false);

  const [timer, setTimer] = useState<FocusTimerState>({
    label: 'Phiên tập trung',
    totalSeconds: 20 * 60,
    remainingSeconds: 20 * 60,
    running: false,
    autoChain: true
  });

  const toastIdRef = useRef(1);

  const showToast = useCallback((text: string, tone: 'sage' | 'blush' | 'coral' = 'sage') => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await dataService.ensureSeeded();
      const loaded = dataService.loadSettings();
      const rolled = await dataService.runDailyRollover(loaded);
      if (active) {
        setSettings(rolled);
        setTodayStr(getLocalDateString());
        setReady(true);
      }
    })();

    const syncClock = () => {
      setCurrentHour(new Date().getHours());
      const current = getLocalDateString();
      setTodayStr((prev) => {
        if (prev !== current) {
          const loaded = dataService.loadSettings();
          dataService.runDailyRollover(loaded).then((rolled) => setSettings(rolled));
          return current;
        }
        return prev;
      });
    };

    const interval = window.setInterval(syncClock, 60_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncClock();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const allShiftDays = useLiveQuery(() => db.shiftDays.toArray(), [], [] as ShiftDayRecord[]);
  const allVocab = useLiveQuery(() => db.vocabCards.toArray(), [], [] as VocabCard[]);
  const allGrammar = useLiveQuery(() => db.grammarUnits.toArray(), [], [] as GrammarUnit[]);
  const allMockScores = useLiveQuery(() => db.mockScores.toArray(), [], [] as MockScore[]);
  const allReviewLogs = useLiveQuery(() => db.reviewCycleLogs.toArray(), [], [] as ReviewCycleLog[]);
  const allErrorLogs = useLiveQuery(() => db.errorLogs.toArray(), [], [] as ErrorLogItem[]);
  const allWritingEntries = useLiveQuery(() => db.writingEntries.toArray(), [], [] as WritingEntry[]);
  const allIdeaCards = useLiveQuery(() => db.ideaCards.toArray(), [], [] as IdeaCard[]);
  const allReviewHistory = useLiveQuery(() => db.reviewHistory.toArray(), [], [] as ReviewHistoryDay[]);
  const liveGateState = useLiveQuery(() => db.levelGateState.get('singleton'), []);
  const liveRpgState = useLiveQuery(() => db.rpgState.get('singleton'), []);
  const levelHistory = useLiveQuery(() => db.levelHistory.orderBy('date').toArray(), [], [] as LevelHistoryPoint[]);
  const rawQuestNodes = useLiveQuery(() => db.questNodes.toArray(), [], [] as QuestNodeProgress[]);

  const gateState: LevelGateState = liveGateState ?? DEFAULT_LEVEL_GATE_STATE;
  const rpgState: RpgProfileState = liveRpgState ?? DEFAULT_RPG_STATE;

  const levelGate = useMemo(
    () =>
      evaluateLevelGate({
        vocabCards: allVocab,
        grammarUnits: allGrammar,
        shiftDays: allShiftDays,
        mockScores: allMockScores,
        reviewLogs: allReviewLogs,
        gateState
      }),
    [allVocab, allGrammar, allShiftDays, allMockScores, allReviewLogs, gateState]
  );

  const yesterdayStr = useMemo(() => getYesterdayDateString(), [todayStr]);
  const todayRecord = useMemo(() => allShiftDays.find((d) => d.date === todayStr), [allShiftDays, todayStr]);
  const yesterdayRecord = useMemo(() => allShiftDays.find((d) => d.date === yesterdayStr), [allShiftDays, yesterdayStr]);

  const uiLang: UiLang = settings.uiLang ?? 'vi';
  const t = useCallback((vi: string, en: string) => (uiLang === 'en' ? en : vi), [uiLang]);

  const shiftContext = useMemo(
    () =>
      resolveShiftContext({
        todayShift: todayRecord?.shift ?? settings.todayShift,
        yesterdayShift: yesterdayRecord?.shift,
        tomorrowShift: settings.tomorrowShift,
        dayType: todayRecord?.dayType ?? settings.todayDayType,
        deepMode: todayRecord?.deepMode ?? false,
        intensityMode: todayRecord?.intensityMode ?? settings.intensityMode ?? 'fast-track',
        k3FeelingGood: todayRecord?.k3FeelingGood ?? false,
        lang: uiLang
      }),
    [
      todayRecord?.shift,
      todayRecord?.dayType,
      todayRecord?.deepMode,
      todayRecord?.intensityMode,
      todayRecord?.k3FeelingGood,
      yesterdayRecord?.shift,
      settings.todayShift,
      settings.tomorrowShift,
      settings.todayDayType,
      settings.intensityMode,
      uiLang
    ]
  );

  // Auto-chaining Focus Timer tick
  useEffect(() => {
    if (!timer.running) return;
    const id = window.setInterval(() => {
      setTimer((prev) => {
        if (!prev.running) return prev;
        if (prev.remainingSeconds <= 1) {
          if (prev.autoChain && prev.stepId) {
            const idx = shiftContext.steps.findIndex((s) => s.id === prev.stepId);
            const next = idx >= 0 ? shiftContext.steps[idx + 1] : undefined;
            if (next) {
              showToast(
                uiLang === 'en'
                  ? `Finished "${prev.label}" → Auto-chaining next step: ${next.title}`
                  : `Xong chặng "${prev.label}" → Tự nối sang: ${next.title}`,
                'sage'
              );
              return {
                ...prev,
                label: next.title,
                stepId: next.id,
                totalSeconds: next.minutes * 60,
                remainingSeconds: next.minutes * 60,
                running: true
              };
            }
          }
          showToast(
            uiLang === 'en' ? `Completed timer: ${prev.label}` : `Hoàn thành chặng: ${prev.label}`,
            'sage'
          );
          return { ...prev, remainingSeconds: 0, running: false };
        }
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timer.running, shiftContext.steps, showToast, uiLang]);

  const streak = useMemo(() => calculateStreak(allShiftDays, todayStr), [allShiftDays, todayStr]);
  const cumulativeHours = useMemo(() => calculateCumulativeHours(allShiftDays), [allShiftDays]);

  const skinMode: SkinMode =
    settings.skinMode === 'warrior'
      ? 'warrior'
      : settings.skinMode === 'cultivation'
        ? 'cultivation'
        : 'botanical';
  const isWarrior = skinMode === 'warrior';
  const isCultivation = skinMode === 'cultivation';
  const botanicalTheme: BotanicalThemeId = settings.botanicalTheme ?? 'auto';
  const warriorTheme: WarriorThemeId = normalizeWarriorThemeId(settings.warriorTheme);
  const cultivationTheme: CultivationThemeId = normalizeCultivationThemeId(settings.cultivationTheme);

  const resolvedBotanicalTheme: ResolvedBotanicalTheme = useMemo(
    () =>
      resolveBotanicalTheme({
        selected: botanicalTheme,
        effectiveShift: shiftContext.effectiveShift,
        currentHour,
        systemDark
      }),
    [botanicalTheme, shiftContext.effectiveShift, currentHour, systemDark]
  );

  const resolvedWarriorTheme: ResolvedWarriorTheme = useMemo(
    () =>
      resolveWarriorTheme({
        selected: warriorTheme,
        effectiveShift: shiftContext.effectiveShift,
        currentHour,
        systemDark
      }),
    [warriorTheme, shiftContext.effectiveShift, currentHour, systemDark]
  );

  const resolvedCultivationTheme: ResolvedCultivationTheme = useMemo(
    () =>
      resolveCultivationTheme({
        selected: cultivationTheme,
        effectiveShift: shiftContext.effectiveShift,
        currentHour,
        systemDark
      }),
    [cultivationTheme, shiftContext.effectiveShift, currentHour, systemDark]
  );

  const motionEnabled = Boolean(settings.motionEnabled);

  const isDarkTheme = isCultivation
    ? CULTIVATION_THEME_MAP[resolvedCultivationTheme].isDark
    : isWarrior
      ? WARRIOR_THEME_MAP[resolvedWarriorTheme].isDark
      : BOTANICAL_THEME_MAP[resolvedBotanicalTheme].isDark;

  // Apply 100% static Tri-Skin attributes, .dark, Zen Mode flag, and PWA theme-color cleanly on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.skin = skinMode;
    root.dataset.botanical = resolvedBotanicalTheme;
    root.dataset.warrior = resolvedWarriorTheme;
    root.dataset.cultivation = resolvedCultivationTheme;
    root.dataset.zen = zenMode ? 'true' : 'false';
    delete root.dataset.atmosphere;
    root.classList.remove('eco-mode');
    if (isDarkTheme) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      if (isCultivation) {
        const cDef = CULTIVATION_THEME_MAP[resolvedCultivationTheme];
        meta.setAttribute('content', cDef.themeColor);
      } else if (isWarrior) {
        const wDef = WARRIOR_THEME_MAP[resolvedWarriorTheme];
        meta.setAttribute('content', wDef.themeColor);
      } else {
        const bDef = BOTANICAL_THEME_MAP[resolvedBotanicalTheme];
        meta.setAttribute('content', bDef.isDark ? bDef.swatches[0] : bDef.swatches[1]);
      }
    }
  }, [skinMode, isWarrior, isCultivation, resolvedBotanicalTheme, resolvedWarriorTheme, resolvedCultivationTheme, isDarkTheme, zenMode]);

  const campfireShieldActive = useMemo(() => {
    if (rpgState.campfireShieldDate === todayStr) return true;
    return shiftContext.effectiveShift === 'K3' && (todayRecord?.completedStepIds?.length ?? 0) >= 2;
  }, [rpgState.campfireShieldDate, todayStr, shiftContext.effectiveShift, todayRecord?.completedStepIds?.length]);

  const questNodes = useMemo(() => {
    const byId = new Map(rawQuestNodes.map((n) => [n.id, n]));
    return QUEST_NODES.map((def, idx) => {
      const saved = byId.get(def.id);
      const chapterOpen = def.chapter <= levelGate.highestUnlockedStage;
      if (saved) {
        // Automatically activate first node of newly unlocked Chapter 2 / 3
        if (saved.status === 'locked' && chapterOpen && def.order === 1) {
          return { ...saved, status: 'active' as const };
        }
        return saved;
      }
      return {
        id: def.id,
        chapter: def.chapter,
        order: def.order,
        status: idx === 0 || (chapterOpen && def.order === 1) ? ('active' as const) : ('locked' as const),
        stars: 0 as const,
        updatedAt: ''
      };
    });
  }, [rawQuestNodes, levelGate.highestUnlockedStage]);

  const activeQuestDef = useMemo(() => {
    const rusty = questNodes.find((q) => q.status === 'rusty');
    const active = questNodes.find((q) => q.status === 'active');
    const targetId = active?.id ?? rusty?.id ?? QUEST_NODES[0].id;
    return QUEST_NODES.find((d) => d.id === targetId) ?? QUEST_NODES[0];
  }, [questNodes]);

  const memoryShield = useMemo(
    () =>
      computeMemoryShieldHp({
        vocabCards: allVocab,
        errorLogs: allErrorLogs,
        questNodes,
        todayStr,
        campfireShieldActive
      }),
    [allVocab, allErrorLogs, questNodes, todayStr, campfireShieldActive]
  );

  const rpgStats = useMemo(
    () =>
      computeFiveRpgStats({
        vocabCards: allVocab,
        grammarUnits: allGrammar,
        reviewLogs: allReviewLogs,
        writingEntries: allWritingEntries,
        ideaCards: allIdeaCards,
        errorLogs: allErrorLogs,
        shiftDays: allShiftDays,
        reviewHistory: allReviewHistory
      }),
    [allVocab, allGrammar, allReviewLogs, allWritingEntries, allIdeaCards, allErrorLogs, allShiftDays, allReviewHistory]
  );

  const weeklyLevelDelta = useMemo(
    () => computeWeeklyLevelDelta(levelHistory, rpgState.activeLevel, todayStr),
    [levelHistory, rpgState.activeLevel, todayStr]
  );

  // Shared 6-Companion System evaluation from real IndexedDB study records
  const companionEval = useMemo(
    () =>
      evaluateCompanionProgress({
        grammarUnits: allGrammar,
        vocabCards: allVocab,
        reviewLogs: allReviewLogs,
        errorLogs: allErrorLogs,
        questNodes,
        stage2Unlocked: levelGate.stage2Unlocked,
        persistedUnlockedIds: rpgState.unlockedAllyIds
      }),
    [allGrammar, allVocab, allReviewLogs, allErrorLogs, questNodes, levelGate.stage2Unlocked, rpgState.unlockedAllyIds]
  );

  const unlockedAllyIds = companionEval.unlockedIds;
  const activeAllyId: AllyId =
    rpgState.activeAllyId && unlockedAllyIds.includes(rpgState.activeAllyId)
      ? rpgState.activeAllyId
      : DEFAULT_ACTIVE_ALLY;

  // Persist newly unlocked companions into IndexedDB rpgState (auto-syncs to GitHub Gist)
  useEffect(() => {
    if (!ready || !liveRpgState) return;
    const savedSet = new Set<AllyId>(liveRpgState.unlockedAllyIds ?? [DEFAULT_ACTIVE_ALLY]);
    const newlyUnlocked = unlockedAllyIds.filter((id) => !savedSet.has(id));
    if (newlyUnlocked.length > 0 || !liveRpgState.unlockedAllyIds?.length || !liveRpgState.activeAllyId) {
      const merged = Array.from(new Set<AllyId>([DEFAULT_ACTIVE_ALLY, ...savedSet, ...unlockedAllyIds]));
      db.rpgState.put({
        ...liveRpgState,
        unlockedAllyIds: merged,
        activeAllyId: liveRpgState.activeAllyId ?? DEFAULT_ACTIVE_ALLY,
        updatedAt: new Date().toISOString()
      });
      if (newlyUnlocked.length > 0 && liveRpgState.unlockedAllyIds && liveRpgState.unlockedAllyIds.length > 0) {
        const newest = COMPANION_MAP[newlyUnlocked[0]];
        if (newest) {
          const idSkin = newest.skins[skinMode] ?? newest.skins.botanical;
          showToast(
            t(
              `✨ Mở khóa Đồng minh mới: ${idSkin.nameVi}!`,
              `✨ New Companion unlocked: ${idSkin.nameEn}!`
            ),
            'sage'
          );
        }
      }
    }
  }, [ready, liveRpgState, unlockedAllyIds, skinMode, showToast, t]);

  const setActiveAlly = useCallback(
    async (id: AllyId) => {
      if (!unlockedAllyIds.includes(id)) return;
      const cur = (await db.rpgState.get('singleton')) ?? { ...DEFAULT_RPG_STATE };
      await db.rpgState.put({
        ...cur,
        unlockedAllyIds: Array.from(new Set<AllyId>([DEFAULT_ACTIVE_ALLY, ...(cur.unlockedAllyIds ?? []), ...unlockedAllyIds])),
        activeAllyId: id,
        updatedAt: new Date().toISOString()
      });
      const def = COMPANION_MAP[id];
      if (def) {
        const idSkin = def.skins[skinMode] ?? def.skins.botanical;
        showToast(
          t(`Đã chọn ${idSkin.nameVi} đồng hành cùng bạn!`, `${idSkin.nameEn} is now your active companion!`),
          'sage'
        );
      }
    },
    [unlockedAllyIds, skinMode, showToast, t]
  );

  const persistRpgSnapshot = useCallback(
    async (nextState: RpgProfileState, reason: string) => {
      await db.rpgState.put(nextState);
      await db.levelHistory.put({
        date: todayStr,
        activeLevel: nextState.activeLevel,
        peakLevel: nextState.peakLevel,
        hp: memoryShield.hp,
        reason,
        updatedAt: nextState.updatedAt
      });
    },
    [todayStr, memoryShield.hp]
  );

  const adjustActiveLevel = useCallback(
    async (rawDelta: number, reason: string, opts?: { allowRecoveryBoost?: boolean; silent?: boolean }): Promise<number> => {
      const cur = (await db.rpgState.get('singleton')) ?? { ...DEFAULT_RPG_STATE };
      const { nextState, appliedDelta, boosted } = applyDynamicLevelDelta(cur, rawDelta, {
        allowRecoveryBoost: opts?.allowRecoveryBoost ?? true
      });
      await persistRpgSnapshot(nextState, reason);
      if (!opts?.silent && appliedDelta !== 0) {
        if (appliedDelta > 0) {
          showToast(
            boosted
              ? t(`⚡ Hồi phục 1.5x: +${appliedDelta.toFixed(1)} Lv → Lv.${nextState.activeLevel.toFixed(1)}`, `⚡ 1.5x Recovery: +${appliedDelta.toFixed(1)} Lv → Lv.${nextState.activeLevel.toFixed(1)}`)
              : t(`▲ +${appliedDelta.toFixed(1)} Lv → Lv.${nextState.activeLevel.toFixed(1)} (${reason})`, `▲ +${appliedDelta.toFixed(1)} Lv → Lv.${nextState.activeLevel.toFixed(1)}`),
            'sage'
          );
        } else {
          showToast(
            t(`▼ ${appliedDelta.toFixed(1)} Lv → Lv.${nextState.activeLevel.toFixed(1)} (${reason})`, `▼ ${appliedDelta.toFixed(1)} Lv → Lv.${nextState.activeLevel.toFixed(1)}`),
            'coral'
          );
        }
      }
      return appliedDelta;
    },
    [persistRpgSnapshot, showToast, t]
  );

  const markNodeCracked = useCallback(async (nodeId: string) => {
    const existing = await db.questNodes.get(nodeId);
    if (!existing || existing.status === 'locked') return;
    await db.questNodes.put({
      ...existing,
      crackedStar: true,
      updatedAt: new Date().toISOString()
    });
  }, []);

  const completeQuestNode = useCallback(
    async (nodeId: string, scorePct: number, usedHint = false) => {
      const def = QUEST_NODES.find((d) => d.id === nodeId);
      if (!def) return;
      const nowIso = new Date().toISOString();
      const existing = await db.questNodes.get(nodeId);

      if (scorePct < 70) {
        if (existing) {
          await db.questNodes.put({ ...existing, crackedStar: true, updatedAt: nowIso });
        }
        await adjustActiveLevel(-0.3, `${def.titleVi} (<70%)`, { allowRecoveryBoost: false });
        return;
      }

      const stars = computeStarsFromScore(scorePct, usedHint);
      const wasCleared = existing?.status === 'cleared';
      await db.questNodes.put({
        id: def.id,
        chapter: def.chapter,
        order: def.order,
        status: 'cleared',
        stars: Math.max(existing?.stars ?? 0, stars) as 0 | 1 | 2 | 3,
        crackedStar: false,
        bestScore: Math.max(existing?.bestScore ?? 0, Math.round(scorePct)),
        lastClearedAt: nowIso,
        rustySince: undefined,
        updatedAt: nowIso
      });

      // Unlock next sequential node in the same chapter
      const nextDef = QUEST_NODES.find((n) => n.chapter === def.chapter && n.order === def.order + 1);
      if (nextDef) {
        const nextRow = await db.questNodes.get(nextDef.id);
        if (!nextRow || nextRow.status === 'locked') {
          await db.questNodes.put({
            id: nextDef.id,
            chapter: nextDef.chapter,
            order: nextDef.order,
            status: 'active',
            stars: nextRow?.stars ?? 0,
            updatedAt: nowIso
          });
        }
      }

      const gain = def.isBoss
        ? 1.5
        : stars === 3
          ? 1.2
          : stars === 2
            ? 1.0
            : 0.5;
      await adjustActiveLevel(wasCleared ? 0.3 : gain, def.titleVi);
    },
    [adjustActiveLevel]
  );

  const polishRustyKnowledge = useCallback(
    async (accuracyPct: number): Promise<number> => {
      if (accuracyPct < 85) {
        showToast(
          t('Cần đạt ≥ 85% để kích hoạt Hồi Lv nhanh 1.5x & đánh bóng ải Rỉ sét nhé!', 'Reach ≥ 85% accuracy to trigger 1.5x Recovery Boost & polish Rusty nodes!'),
          'coral'
        );
        return 0;
      }
      const nowIso = new Date().toISOString();
      const allNodes = await db.questNodes.toArray();
      const rustyOrCracked = allNodes.filter((n) => n.status === 'rusty' || n.crackedStar);
      if (rustyOrCracked.length > 0) {
        await db.questNodes.bulkPut(
          rustyOrCracked.map((n) => ({
            ...n,
            status: n.status === 'rusty' ? 'cleared' : n.status,
            crackedStar: false,
            rustySince: undefined,
            lastClearedAt: nowIso,
            updatedAt: nowIso
          }))
        );
      }
      return await adjustActiveLevel(0.8, 'Đánh bóng kiến thức (1.5x)', { allowRecoveryBoost: true });
    },
    [adjustActiveLevel, showToast, t]
  );

  // Run daily Inactivity Decay evaluation once after DB loads
  useEffect(() => {
    if (!ready || decayCheckedRef.current) return;
    decayCheckedRef.current = true;
    (async () => {
      const [curRpg, days, nodes] = await Promise.all([
        db.rpgState.get('singleton'),
        db.shiftDays.toArray(),
        db.questNodes.toArray()
      ]);
      const baseRpg = curRpg ?? { ...DEFAULT_RPG_STATE };
      const res = evaluateInactivityDecay({
        rpgState: baseRpg,
        shiftDays: days,
        questNodes: nodes,
        todayStr
      });
      if (res.nextRpgState.lastDecayDate !== baseRpg.lastDecayDate || res.decayApplied > 0) {
        await db.rpgState.put(res.nextRpgState);
        if (res.decayApplied > 0) {
          await db.levelHistory.put({
            date: todayStr,
            activeLevel: res.nextRpgState.activeLevel,
            peakLevel: res.nextRpgState.peakLevel,
            hp: Math.max(40, memoryShield.hp - 10),
            reason: `inactivity-${res.missedDays}d`,
            updatedAt: res.nextRpgState.updatedAt
          });
        }
      }
      if (res.newlyRustyIds.length > 0) {
        const nowIso = new Date().toISOString();
        for (const id of res.newlyRustyIds) {
          const n = await db.questNodes.get(id);
          if (n && n.status === 'cleared') {
            await db.questNodes.put({ ...n, status: 'rusty', rustySince: todayStr, updatedAt: nowIso });
          }
        }
      }
      if (res.warningOnly || res.decayApplied > 0) {
        setInactivityNotice({
          missedDays: res.missedDays,
          decayApplied: res.decayApplied,
          warningOnly: res.warningOnly
        });
      }
    })();
  }, [ready, todayStr]);

  const updateGateState = useCallback(async (patch: Partial<LevelGateState>) => {
    const cur = (await db.levelGateState.get('singleton')) ?? { ...DEFAULT_LEVEL_GATE_STATE };
    await db.levelGateState.put({
      ...cur,
      ...patch,
      id: 'singleton',
      updatedAt: new Date().toISOString()
    });
  }, []);

  const saveReviewCycle = useCallback(async (log: ReviewCycleLog) => {
    await db.reviewCycleLogs.put(log);
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const studyFieldChanged =
        'todayShift' in patch ||
        'tomorrowShift' in patch ||
        'todayDayType' in patch ||
        'intensityMode' in patch ||
        'dailyNewLimit' in patch ||
        'desiredRetention' in patch ||
        'hardcoreRecall' in patch;
      const next: AppSettings = {
        ...prev,
        ...patch,
        ...(studyFieldChanged ? { settingsUpdatedAt: new Date().toISOString() } : {})
      };
      dataService.saveSettings(next);
      return next;
    });
  }, []);

  const syncGistNow = useCallback(
    async (opts?: { silent?: boolean; tokenOverride?: string; gistIdOverride?: string }): Promise<GistSyncResult | null> => {
      const cur = settingsRef.current;
      const token = (opts?.tokenOverride ?? cur.gistToken ?? '').trim();
      const gistId = (opts?.gistIdOverride ?? cur.gistId ?? '').trim() || undefined;
      if (!token) return null;

      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setSyncStatus('offline');
        setSyncError(null);
        if (!opts?.silent) {
          showToast(
            trNow(
              'Đang ngoại tuyến (Offline) — dữ liệu lưu an toàn trên máy và sẽ tự đồng bộ khi có mạng.',
              'Offline — your data is saved safely on this device and will sync automatically when back online.'
            ),
            'blush'
          );
        }
        return null;
      }

      if (syncInFlightRef.current) {
        syncPendingRef.current = true;
        return null;
      }

      syncInFlightRef.current = true;
      setSyncStatus('syncing');
      setSyncError(null);

      try {
        const res = await syncWithPrivateGist(token, gistId);
        // Reload settings in case Smart Merge updated study preferences from another device
        const mergedSettings = dataService.loadSettings();
        const finalSettings: AppSettings = {
          ...mergedSettings,
          gistToken: token,
          gistId: res.gistId,
          gistAutoSync: mergedSettings.gistAutoSync ?? true,
          lastGistSyncAt: res.syncedAt,
          lastBackupAt: res.syncedAt
        };
        dataService.saveSettings(finalSettings);
        setSettings(finalSettings);
        setLastSyncSizeKb(res.payloadSizeKb);
        setSyncStatus('synced');

        if (!opts?.silent) {
          showToast(
            res.createdNewGist
              ? trNow(
                  `Đã tạo Secret Gist mới & đồng bộ xong (${res.payloadSizeKb} KB)!`,
                  `Created new Private Gist & synced (${res.payloadSizeKb} KB)!`
                )
              : trNow(
                  `Đã đồng bộ xong với Private Gist (${res.payloadSizeKb} KB)!`,
                  `Synced with Private Gist (${res.payloadSizeKb} KB)!`
                ),
            'sage'
          );
        }
        return res;
      } catch (err) {
        const msg = (err as Error).message || trNow('Lỗi đồng bộ Gist', 'Gist sync error');
        setSyncStatus(typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'error');
        setSyncError(msg);
        if (!opts?.silent) {
          showToast(trNow(`Đồng bộ thất bại: ${msg}`, `Sync failed: ${msg}`), 'coral');
        }
        return null;
      } finally {
        syncInFlightRef.current = false;
        if (syncPendingRef.current) {
          syncPendingRef.current = false;
          if (debounceTimerRef.current) window.clearTimeout(debounceTimerRef.current);
          debounceTimerRef.current = window.setTimeout(() => {
            syncGistNow({ silent: true });
          }, 3500);
        }
      }
    },
    [showToast]
  );

  const scheduleDebouncedSync = useCallback(() => {
    const cur = settingsRef.current;
    if (!cur.gistToken?.trim() || cur.gistAutoSync === false) return;
    if (isSyncImportInProgress()) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setSyncStatus('offline');
      return;
    }
    if (debounceTimerRef.current) window.clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = window.setTimeout(() => {
      syncGistNow({ silent: true });
    }, 4000);
  }, [syncGistNow]);

  const connectGistSync = useCallback(
    async (token: string, gistId?: string): Promise<GistSyncResult> => {
      const cleanToken = token.trim();
      const cleanGistId = gistId?.trim() || undefined;
      if (!cleanToken) {
        throw new Error(
          trNow(
            'Vui lòng nhập GitHub Personal Access Token (quyền gist).',
            'Please enter a GitHub Personal Access Token (with gist scope).'
          )
        );
      }
      const res = await syncGistNow({ silent: true, tokenOverride: cleanToken, gistIdOverride: cleanGistId });
      if (!res) {
        throw new Error(
          typeof navigator !== 'undefined' && navigator.onLine === false
            ? trNow(
                'Thiết bị đang ngoại tuyến — cần có mạng để ghép nối lần đầu.',
                'Device is offline — an internet connection is required for initial pairing.'
              )
            : trNow(
                'Không thể kết nối GitHub Gist. Hãy kiểm tra lại Token (cần tick quyền gist).',
                'Could not connect to GitHub Gist. Please check your token (gist scope required).'
              )
        );
      }
      return res;
    },
    [syncGistNow]
  );

  const disconnectGistSync = useCallback(() => {
    if (debounceTimerRef.current) window.clearTimeout(debounceTimerRef.current);
    updateSettings({ gistToken: '', gistId: '', lastGistSyncAt: undefined });
    setSyncStatus('idle');
    setSyncError(null);
    setLastSyncSizeKb(null);
    showToast(
      trNow(
        'Đã ngắt kết nối GitHub Gist (dữ liệu học trên máy vẫn giữ nguyên).',
        'Disconnected GitHub Gist (all local study data stays safe on this device).'
      ),
      'blush'
    );
  }, [updateSettings, showToast]);

  // Trigger debounced sync when study settings (e.g. tomorrowShift, desiredRetention) change locally
  useEffect(() => {
    if (!ready || !settings.settingsUpdatedAt) return;
    scheduleDebouncedSync();
  }, [ready, settings.settingsUpdatedAt, scheduleDebouncedSync]);

  // Startup pull + Online/Offline network watcher
  useEffect(() => {
    if (!ready) return;
    if (settings.gistToken?.trim() && settings.gistAutoSync !== false && !startupSyncedRef.current) {
      startupSyncedRef.current = true;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setSyncStatus('offline');
      } else {
        syncGistNow({ silent: true });
      }
    }

    const onOnline = () => {
      if (settingsRef.current.gistToken?.trim() && settingsRef.current.gistAutoSync !== false) {
        syncGistNow({ silent: true });
      } else {
        setSyncStatus('idle');
      }
    };
    const onOffline = () => {
      setSyncStatus('offline');
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [ready, settings.gistToken, settings.gistAutoSync, syncGistNow]);

  // Dexie lightweight table hooks -> auto-sync silently 4s after any study edit (excludes audioAssets & visualAssets)
  useEffect(() => {
    if (!ready) return;
    const syncTables = [
      db.vocabCards,
      db.grammarUnits,
      db.errorLogs,
      db.shiftDays,
      db.mockScores,
      db.writingEntries,
      db.levelGateState,
      db.reviewCycleLogs,
      db.materialSources,
      db.academicPhrases,
      db.immersionItems,
      db.ideaCards,
      db.reviewHistory,
      db.externalLinks,
      db.rpgState,
      db.levelHistory,
      db.questNodes,
      db.questionTypeStats,
      db.readingHighlights,
      db.syncMeta
    ];

    const onCreate = () => {
      scheduleDebouncedSync();
    };
    const onUpdate = () => {
      scheduleDebouncedSync();
    };
    const onDelete = () => {
      scheduleDebouncedSync();
    };

    for (const tbl of syncTables) {
      tbl.hook('creating', onCreate);
      tbl.hook('updating', onUpdate);
      tbl.hook('deleting', onDelete);
    }

    return () => {
      for (const tbl of syncTables) {
        tbl.hook('creating').unsubscribe(onCreate);
        tbl.hook('updating').unsubscribe(onUpdate);
        tbl.hook('deleting').unsubscribe(onDelete);
      }
      if (debounceTimerRef.current) window.clearTimeout(debounceTimerRef.current);
    };
  }, [ready, scheduleDebouncedSync]);

  // Strictly independent Light/Dark toggle per skin (never leaks across Botanical / Warrior / Cultivation)
  const toggleTheme = useCallback(() => {
    if (isCultivation) {
      const nextCultivation: CultivationThemeId = isDarkTheme ? 'azure-jade' : 'sumeru-night';
      updateSettings({ cultivationTheme: nextCultivation });
      return;
    }
    if (isWarrior) {
      const nextWarrior: WarriorThemeId = isDarkTheme ? 'crimson-dawn' : 'night-camp';
      updateSettings({ warriorTheme: nextWarrior });
      return;
    }
    const nextBotanical: BotanicalThemeId = isDarkTheme ? 'morning-pine' : 'starry-campfire';
    updateSettings({ botanicalTheme: nextBotanical });
  }, [isCultivation, isWarrior, isDarkTheme, updateSettings]);

  const setSkinMode = useCallback(
    (mode: SkinMode) => {
      updateSettings({ skinMode: mode });
    },
    [updateSettings]
  );

  const toggleSkinMode = useCallback(() => {
    const next: SkinMode =
      skinMode === 'botanical' ? 'warrior' : skinMode === 'warrior' ? 'cultivation' : 'botanical';
    updateSettings({ skinMode: next });
    showToast(
      next === 'cultivation'
        ? t('☯️ Đã chuyển sang Tu Tiên RTOC (17 Cảnh giới)', '☯️ Switched to RTOC Cultivation')
        : next === 'warrior'
          ? t('⚔️ Đã chuyển sang Chiến Binh Phương Đông', '⚔️ Switched to Eastern Warrior')
          : t('🌿 Đã chuyển về Thiên Nhiên Sổ Tay', '🌿 Switched to Botanical Stationery'),
      'sage'
    );
  }, [skinMode, updateSettings, showToast, t]);

  const setBotanicalTheme = useCallback(
    (theme: BotanicalThemeId) => {
      updateSettings({ botanicalTheme: theme });
    },
    [updateSettings]
  );

  const setWarriorTheme = useCallback(
    (theme: WarriorThemeId) => {
      updateSettings({ warriorTheme: theme });
    },
    [updateSettings]
  );

  const setCultivationTheme = useCallback(
    (theme: CultivationThemeId) => {
      updateSettings({ cultivationTheme: theme });
    },
    [updateSettings]
  );

  const setMotionEnabled = useCallback(
    (enabled: boolean) => {
      updateSettings({ motionEnabled: enabled });
    },
    [updateSettings]
  );

  const setUiLang = useCallback(
    (lang: UiLang) => {
      updateSettings({ uiLang: lang });
      document.documentElement.lang = lang;
    },
    [updateSettings]
  );

  const toggleUiLang = useCallback(() => {
    const next: UiLang = uiLang === 'en' ? 'vi' : 'en';
    setUiLang(next);
    showToast(
      next === 'en'
        ? 'UI switched to English (Vietnamese meanings & explanations stay visible)'
        : 'Đã chuyển giao diện sang Tiếng Việt',
      'sage'
    );
  }, [uiLang, setUiLang, showToast]);

  const toggleZenMode = useCallback(() => {
    setZenMode((v) => !v);
  }, []);

  const setTodayShift = useCallback(
    async (shift: ShiftCode) => {
      updateSettings({ todayShift: shift });
      const existing = await dataService.ensureTodayShiftRecord(todayStr, { ...settings, todayShift: shift });
      await db.shiftDays.put({
        ...existing,
        shift,
        deepMode: shift === 'OFF' ? existing.deepMode : false,
        updatedAt: new Date().toISOString()
      });
      if (shift === 'K3') {
        showToast(
          uiLang === 'en'
            ? 'Switched to Night Shift K3 (0 new words by default)'
            : 'Ca đêm K3 nhẹ nhàng thôi — mặc định khóa từ mới = 0',
          'coral'
        );
      }
    },
    [settings, todayStr, updateSettings, showToast, uiLang]
  );

  const setTomorrowShift = useCallback(
    (shift: ShiftCode) => {
      updateSettings({ tomorrowShift: shift });
    },
    [updateSettings]
  );

  const setTodayDayType = useCallback(
    async (dayType: DayType) => {
      updateSettings({ todayDayType: dayType });
      const existing = await dataService.ensureTodayShiftRecord(todayStr, { ...settings, todayDayType: dayType });
      await db.shiftDays.put({
        ...existing,
        dayType,
        updatedAt: new Date().toISOString()
      });
    },
    [settings, todayStr, updateSettings]
  );

  const setIntensityMode = useCallback(
    async (mode: IntensityMode) => {
      const nextLimit = mode === 'fast-track' ? 25 : 15;
      updateSettings({ intensityMode: mode, dailyNewLimit: nextLimit });
      const existing = await dataService.ensureTodayShiftRecord(todayStr, { ...settings, intensityMode: mode });
      await db.shiftDays.put({
        ...existing,
        intensityMode: mode,
        updatedAt: new Date().toISOString()
      });
      showToast(
        mode === 'fast-track'
          ? t('Bật Fast-Track (75–90p/ngày · 25–30 từ mới)', 'Switched to Intensive Fast-Track (75–90m/day)')
          : t('Bật Standard (40p nhẹ nhàng giữ chuỗi)', 'Switched to Standard (40m steady pace)'),
        mode === 'fast-track' ? 'sage' : 'blush'
      );
    },
    [settings, todayStr, updateSettings, showToast, t]
  );

  const toggleK3FeelingGood = useCallback(async () => {
    const existing = await dataService.ensureTodayShiftRecord(todayStr, settings);
    const nextVal = !existing.k3FeelingGood;
    await db.shiftDays.put({
      ...existing,
      k3FeelingGood: nextVal,
      updatedAt: new Date().toISOString()
    });
    showToast(
      nextVal
        ? t('Đã mở tối đa +5 từ mới cho ca đêm K3 hôm nay', 'Unlocked up to +5 new words for tonight’s K3')
        : t('Đã khóa lại 0 từ mới cho ca đêm K3', 'Relocked K3 to 0 new words'),
      nextVal ? 'sage' : 'coral'
    );
  }, [settings, todayStr, showToast, t]);

  const toggleDeepMode = useCallback(async () => {
    const existing = await dataService.ensureTodayShiftRecord(todayStr, settings);
    await db.shiftDays.put({
      ...existing,
      deepMode: !existing.deepMode,
      updatedAt: new Date().toISOString()
    });
  }, [settings, todayStr]);

  const toggleStepCompleted = useCallback(
    async (stepId: string, minutes: number) => {
      const existing = await dataService.ensureTodayShiftRecord(todayStr, settings);
      const has = existing.completedStepIds.includes(stepId);
      const nextIds = has
        ? existing.completedStepIds.filter((id) => id !== stepId)
        : [...existing.completedStepIds, stepId];
      const stepTotal = shiftContext.steps.length;
      const doneCount = shiftContext.steps.filter((s) => nextIds.includes(s.id)).length;
      const completedSession = stepTotal > 0 && doneCount >= stepTotal;
      const studyMinutes = Math.max(0, existing.studyMinutes + (has ? -minutes : minutes));

      await db.shiftDays.put({
        ...existing,
        completedStepIds: nextIds,
        studyMinutes,
        completedSession,
        updatedAt: new Date().toISOString()
      });

      if (!has && shiftContext.effectiveShift === 'K3' && nextIds.length >= 2) {
        const curRpg = (await db.rpgState.get('singleton')) ?? { ...DEFAULT_RPG_STATE };
        await db.rpgState.put({
          ...curRpg,
          campfireShieldDate: todayStr,
          updatedAt: new Date().toISOString()
        });
        showToast(
          isCultivation
            ? t('☯️ Đã ổn định Đạo Tâm ca đêm K3 — miễn tụt cảnh giới đêm nay!', '☯️ K3 Night Dao Shield active — realm protected tonight!')
            : isWarrior
              ? t('🛡️ Đã bật Khiên Doanh Trại K3 — bảo vệ chống tụt cấp đêm nay!', '🛡️ K3 Night Garrison Shield active — decay prevented!')
              : t('🔥 Đã bật Khiên Lửa Trại K3 — bảo vệ chống tụt cấp đêm nay!', '🔥 K3 Campfire Shield activated — decay prevented tonight!'),
          'sage'
        );
      } else if (!has && completedSession) {
        showToast(
          isCultivation
            ? t('☯️ Công khóa hôm nay viên mãn! Linh lực tăng tiến một phân.', '☯️ Today’s cultivation session is complete!')
            : isWarrior
              ? t('⚔️ Chiếm lĩnh thành công! Toàn bộ nhiệm vụ hôm nay đã hoàn tất.', '⚔️ Sector secured! All daily missions completed.')
              : t('Hôm nay giữ chuỗi an toàn! Cây mầm đã nở hoa rồi.', 'Today’s session done! Your sprout bloomed.'),
          'sage'
        );
      }
    },
    [settings, todayStr, shiftContext.steps, showToast, t, isWarrior, isCultivation]
  );

  const markStepCompleted = useCallback(
    async (stepId: string, minutes: number) => {
      const existing = await dataService.ensureTodayShiftRecord(todayStr, settings);
      if (existing.completedStepIds.includes(stepId)) return;
      await toggleStepCompleted(stepId, minutes);
    },
    [settings, todayStr, toggleStepCompleted]
  );

  const recordVocabActivity = useCallback(
    async (isNewCard: boolean, isAgain = false) => {
      const existing = await dataService.ensureTodayShiftRecord(todayStr, settings);
      await db.shiftDays.put({
        ...existing,
        newVocabToday: existing.newVocabToday + (isNewCard ? 1 : 0),
        reviewedVocabToday: existing.reviewedVocabToday + 1,
        updatedAt: new Date().toISOString()
      });

      // Record daily Anki-style Review Heatmap count
      const hist = await db.reviewHistory.get(todayStr);
      await db.reviewHistory.put({
        date: todayStr,
        count: (hist?.count ?? 0) + 1,
        againCount: (hist?.againCount ?? 0) + (isAgain ? 1 : 0),
        goodCount: (hist?.goodCount ?? 0) + (isAgain ? 0 : 1),
        updatedAt: new Date().toISOString()
      });
    },
    [settings, todayStr]
  );

  const logImmersionMinutes = useCallback(
    async (minutes: number) => {
      const existing = await dataService.ensureTodayShiftRecord(todayStr, settings);
      await db.shiftDays.put({
        ...existing,
        immersionMinutes: (existing.immersionMinutes ?? 0) + minutes,
        updatedAt: new Date().toISOString()
      });
    },
    [settings, todayStr]
  );

  const setActiveTrack = useCallback(
    (track: TrackId) => {
      updateSettings({ activeTrack: track });
    },
    [updateSettings]
  );

  const startTimer = useCallback((minutes: number, label: string, stepId?: string) => {
    const secs = Math.max(60, Math.round(minutes * 60));
    setTimer((prev) => ({
      ...prev,
      label,
      stepId,
      totalSeconds: secs,
      remainingSeconds: secs,
      running: true
    }));
  }, []);

  const toggleTimer = useCallback(() => {
    setTimer((prev) => ({
      ...prev,
      running: prev.remainingSeconds > 0 ? !prev.running : false
    }));
  }, []);

  const resetTimer = useCallback(() => {
    setTimer((prev) => ({
      ...prev,
      remainingSeconds: prev.totalSeconds,
      running: false
    }));
  }, []);

  const adjustTimerMinutes = useCallback((minutes: number) => {
    const clamped = Math.min(90, Math.max(1, minutes));
    setTimer((prev) => ({
      ...prev,
      totalSeconds: clamped * 60,
      remainingSeconds: clamped * 60,
      running: false
    }));
  }, []);

  const toggleAutoChain = useCallback(() => {
    setTimer((prev) => ({ ...prev, autoChain: !prev.autoChain }));
  }, []);

  const needsBackupReminder = useMemo(() => {
    if (!settings.lastBackupAt) {
      return allShiftDays.length >= 7;
    }
    return dataService.needsBackupReminder(settings);
  }, [settings, allShiftDays.length]);

  return (
    <AppContext.Provider
      value={{
        ready,
        settings,
        todayStr,
        todayRecord,
        yesterdayRecord,
        shiftContext,
        streak,
        cumulativeHours,
        needsBackupReminder,
        zenMode,
        setZenMode,
        toggleZenMode,
        gateState,
        levelGate,
        updateGateState,
        saveReviewCycle,
        uiLang,
        t,
        toggleUiLang,
        setUiLang,
        updateSettings,
        toggleTheme,
        setTodayShift,
        setTomorrowShift,
        setTodayDayType,
        setIntensityMode,
        toggleK3FeelingGood,
        toggleDeepMode,
        toggleStepCompleted,
        markStepCompleted,
        recordVocabActivity,
        logImmersionMinutes,
        setActiveTrack,
        timer,
        startTimer,
        toggleTimer,
        resetTimer,
        adjustTimerMinutes,
        toggleAutoChain,
        showToast,
        toasts,
        warmupOpen,
        setWarmupOpen,
        syncStatus,
        syncError,
        lastSyncSizeKb,
        syncGistNow,
        connectGistSync,
        disconnectGistSync,
        rpgState,
        levelHistory,
        questNodes,
        activeQuestDef,
        weeklyLevelDelta,
        memoryShield,
        rpgStats,
        campfireShieldActive,
        inactivityNotice,
        recoveryOpen,
        setRecoveryOpen,
        adjustActiveLevel,
        completeQuestNode,
        markNodeCracked,
        polishRustyKnowledge,
        skinMode,
        isWarrior,
        isCultivation,
        setSkinMode,
        toggleSkinMode,
        botanicalTheme,
        resolvedBotanicalTheme,
        warriorTheme,
        resolvedWarriorTheme,
        cultivationTheme,
        resolvedCultivationTheme,
        isDarkTheme,
        setBotanicalTheme,
        setWarriorTheme,
        setCultivationTheme,
        motionEnabled,
        setMotionEnabled,
        unlockedAllyIds,
        activeAllyId,
        companionProgress: companionEval.progressList,
        setActiveAlly
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
