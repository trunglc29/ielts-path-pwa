import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { dataService, isSyncImportInProgress } from '../services/dataService';
import { syncWithPrivateGist, type GistSyncResult } from '../services/gistSync';
import { DEFAULT_LEVEL_GATE_STATE } from '../data/seedLevelGate';
import type {
  AppSettings,
  DayType,
  GrammarUnit,
  IntensityMode,
  LevelGateState,
  MockScore,
  ReviewCycleLog,
  ShiftCode,
  ShiftDayRecord,
  SyncStatus,
  TrackId,
  UiLang,
  VocabCard
} from '../types/models';
import {
  calculateCumulativeHours,
  calculateStreak,
  getLocalDateString,
  getYesterdayDateString,
  resolveShiftContext
} from '../utils/shiftEngine';
import { evaluateLevelGate, type StageGateStatus } from '../utils/levelGate';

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
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(() => dataService.loadSettings());
  const [todayStr, setTodayStr] = useState(() => getLocalDateString());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [warmupOpen, setWarmupOpen] = useState(false);
  const [zenMode, setZenMode] = useState(false);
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
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', settings.theme === 'dark' ? '#161B18' : '#4E7E63');
    }
  }, [settings.theme]);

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

    const interval = window.setInterval(async () => {
      const current = getLocalDateString();
      setTodayStr((prev) => {
        if (prev !== current) {
          const loaded = dataService.loadSettings();
          dataService.runDailyRollover(loaded).then((rolled) => setSettings(rolled));
          return current;
        }
        return prev;
      });
    }, 60_000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const allShiftDays = useLiveQuery(() => db.shiftDays.toArray(), [], [] as ShiftDayRecord[]);
  const allVocab = useLiveQuery(() => db.vocabCards.toArray(), [], [] as VocabCard[]);
  const allGrammar = useLiveQuery(() => db.grammarUnits.toArray(), [], [] as GrammarUnit[]);
  const allMockScores = useLiveQuery(() => db.mockScores.toArray(), [], [] as MockScore[]);
  const allReviewLogs = useLiveQuery(() => db.reviewCycleLogs.toArray(), [], [] as ReviewCycleLog[]);
  const liveGateState = useLiveQuery(() => db.levelGateState.get('singleton'), []);

  const gateState: LevelGateState = liveGateState ?? DEFAULT_LEVEL_GATE_STATE;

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
          showToast('Đang ngoại tuyến (Offline) — dữ liệu lưu an toàn trên máy và sẽ tự đồng bộ khi có mạng.', 'blush');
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
              ? `Đã tạo Secret Gist mới & đồng bộ xong (${res.payloadSizeKb} KB)!`
              : `Đã đồng bộ xong với Private Gist (${res.payloadSizeKb} KB)!`,
            'sage'
          );
        }
        return res;
      } catch (err) {
        const msg = (err as Error).message || 'Lỗi đồng bộ Gist';
        setSyncStatus(typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'error');
        setSyncError(msg);
        if (!opts?.silent) {
          showToast(`Đồng bộ thất bại: ${msg}`, 'coral');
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
      if (!cleanToken) throw new Error('Vui lòng nhập GitHub Personal Access Token (quyền gist).');
      const res = await syncGistNow({ silent: true, tokenOverride: cleanToken, gistIdOverride: cleanGistId });
      if (!res) {
        throw new Error(
          typeof navigator !== 'undefined' && navigator.onLine === false
            ? 'Thiết bị đang ngoại tuyến — cần có mạng để ghép nối lần đầu.'
            : 'Không thể kết nối GitHub Gist. Hãy kiểm tra lại Token (cần tick quyền gist).'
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
    showToast('Đã ngắt kết nối GitHub Gist (dữ liệu học trên máy vẫn giữ nguyên).', 'blush');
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
      db.externalLinks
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

  const toggleTheme = useCallback(() => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  }, [settings.theme, updateSettings]);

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

      if (!has && completedSession) {
        showToast(
          t('Hôm nay giữ chuỗi an toàn! Cây mầm đã nở hoa rồi.', 'Today’s session done! Your sprout bloomed.'),
          'sage'
        );
      }
    },
    [settings, todayStr, shiftContext.steps, showToast, t]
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
        disconnectGistSync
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
