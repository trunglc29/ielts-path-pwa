import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { dataService } from '../services/dataService';
import type { AppSettings, DayType, ShiftCode, ShiftDayRecord, TrackId } from '../types/models';
import {
  calculateStreak,
  getLocalDateString,
  getYesterdayDateString,
  resolveShiftContext
} from '../utils/shiftEngine';

export interface FocusTimerState {
  label: string;
  totalSeconds: number;
  remainingSeconds: number;
  running: boolean;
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
  needsBackupReminder: boolean;
  updateSettings: (patch: Partial<AppSettings>) => void;
  toggleTheme: () => void;
  setTodayShift: (shift: ShiftCode) => Promise<void>;
  setTomorrowShift: (shift: ShiftCode) => void;
  setTodayDayType: (dayType: DayType) => Promise<void>;
  toggleDeepMode: () => Promise<void>;
  toggleStepCompleted: (stepId: string, minutes: number) => Promise<void>;
  markStepCompleted: (stepId: string, minutes: number) => Promise<void>;
  recordVocabActivity: (isNewCard: boolean) => Promise<void>;
  setActiveTrack: (track: TrackId) => void;
  // Focus timer
  timer: FocusTimerState;
  startTimer: (minutes: number, label: string) => void;
  toggleTimer: () => void;
  resetTimer: () => void;
  adjustTimerMinutes: (minutes: number) => void;
  // Toast
  showToast: (text: string, tone?: 'sage' | 'blush' | 'coral') => void;
  toasts: ToastMessage[];
  // Warmup modal trigger
  warmupOpen: boolean;
  setWarmupOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(() => dataService.loadSettings());
  const [todayStr, setTodayStr] = useState(() => getLocalDateString());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [warmupOpen, setWarmupOpen] = useState(false);

  const [timer, setTimer] = useState<FocusTimerState>({
    label: 'Phiên tập trung',
    totalSeconds: 15 * 60,
    remainingSeconds: 15 * 60,
    running: false
  });

  const toastIdRef = useRef(1);

  const showToast = useCallback((text: string, tone: 'sage' | 'blush' | 'coral' = 'sage') => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  // Apply light/dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', settings.theme === 'dark' ? '#151A17' : '#4E7E63');
    }
  }, [settings.theme]);

  // Bootstrap DB & Daily Rollover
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

    // Check midnight rollover every 60 seconds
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

  // Focus timer ticking
  useEffect(() => {
    if (!timer.running) return;
    const id = window.setInterval(() => {
      setTimer((prev) => {
        if (!prev.running) return prev;
        if (prev.remainingSeconds <= 1) {
          showToast(`Hoàn thành chặng: ${prev.label}`, 'sage');
          return { ...prev, remainingSeconds: 0, running: false };
        }
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timer.running, showToast]);

  const allShiftDays = useLiveQuery(() => db.shiftDays.toArray(), [], [] as ShiftDayRecord[]);
  const yesterdayStr = useMemo(() => getYesterdayDateString(), [todayStr]);

  const todayRecord = useMemo(
    () => allShiftDays.find((d) => d.date === todayStr),
    [allShiftDays, todayStr]
  );
  const yesterdayRecord = useMemo(
    () => allShiftDays.find((d) => d.date === yesterdayStr),
    [allShiftDays, yesterdayStr]
  );

  const shiftContext = useMemo(
    () =>
      resolveShiftContext({
        todayShift: todayRecord?.shift ?? settings.todayShift,
        yesterdayShift: yesterdayRecord?.shift,
        tomorrowShift: settings.tomorrowShift,
        dayType: todayRecord?.dayType ?? settings.todayDayType,
        deepMode: todayRecord?.deepMode ?? false
      }),
    [
      todayRecord?.shift,
      todayRecord?.dayType,
      todayRecord?.deepMode,
      yesterdayRecord?.shift,
      settings.todayShift,
      settings.tomorrowShift,
      settings.todayDayType
    ]
  );

  const streak = useMemo(() => calculateStreak(allShiftDays, todayStr), [allShiftDays, todayStr]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      dataService.saveSettings(next);
      return next;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  }, [settings.theme, updateSettings]);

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
        showToast('Đã chuyển sang Ca đêm K3 (khóa từ mới = 0, chế độ 15–20p)', 'coral');
      }
    },
    [settings, todayStr, updateSettings, showToast]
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
        showToast('Đã hoàn thành trọn phiên học hôm nay. Streak được giữ vững!', 'sage');
      }
    },
    [settings, todayStr, shiftContext.steps, showToast]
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
    async (isNewCard: boolean) => {
      const existing = await dataService.ensureTodayShiftRecord(todayStr, settings);
      await db.shiftDays.put({
        ...existing,
        newVocabToday: existing.newVocabToday + (isNewCard ? 1 : 0),
        reviewedVocabToday: existing.reviewedVocabToday + 1,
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

  const startTimer = useCallback((minutes: number, label: string) => {
    const secs = Math.max(60, Math.round(minutes * 60));
    setTimer({
      label,
      totalSeconds: secs,
      remainingSeconds: secs,
      running: true
    });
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
        needsBackupReminder,
        updateSettings,
        toggleTheme,
        setTodayShift,
        setTomorrowShift,
        setTodayDayType,
        toggleDeepMode,
        toggleStepCompleted,
        markStepCompleted,
        recordVocabActivity,
        setActiveTrack,
        timer,
        startTimer,
        toggleTimer,
        resetTimer,
        adjustTimerMinutes,
        showToast,
        toasts,
        warmupOpen,
        setWarmupOpen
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
