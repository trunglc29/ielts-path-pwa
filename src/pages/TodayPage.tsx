import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertCircle,
  ArrowRight,
  BatteryCharging,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  Download,
  Flame,
  Layers,
  Leaf,
  Maximize2,
  MoonStar,
  Shield,
  ShieldAlert,
  Sparkles,
  Sun,
  Sunset,
  TrendingDown,
  TrendingUp,
  Wrench,
  Zap
} from 'lucide-react';
import { db } from '../db/database';
import { useApp } from '../context/AppContext';
import { QuickLinksStrip } from '../components/QuickLinksStrip';
import { CircularFocusTimer } from '../components/CircularFocusTimer';
import {
  CampfireNightArt,
  CelebrationSparks,
  ScholarAvatarArt,
  ShiftBadgeIcon,
  SproutProgressArt
} from '../components/CozyArt';
import { formatStudyDate } from '../i18n/translations';
import type { AtmosphereMode, ShiftCode } from '../types/models';
import { SHIFT_META } from '../utils/shiftEngine';
import { getScholarAvatarTier } from '../utils/rpgEngine';
import { ATMOSPHERE_META } from '../utils/atmosphere';

const SHIFT_OPTIONS: ShiftCode[] = ['K1', 'K2', 'K3', 'OFF'];

export const TodayPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    settings,
    uiLang,
    t,
    todayStr,
    todayRecord,
    shiftContext,
    streak,
    cumulativeHours,
    levelGate,
    needsBackupReminder,
    rpgState,
    activeQuestDef,
    weeklyLevelDelta,
    memoryShield,
    rpgStats,
    campfireShieldActive,
    inactivityNotice,
    atmosphereMode,
    effectiveMotionEnabled,
    ecoModeActive,
    lowBatteryEco,
    setAtmosphereMode,
    toggleMotionEnabled,
    setTodayShift,
    setTomorrowShift,
    setTodayDayType,
    setIntensityMode,
    toggleK3FeelingGood,
    toggleDeepMode,
    toggleStepCompleted,
    setZenMode,
    toggleZenMode,
    startTimer,
    setWarmupOpen,
    setRecoveryOpen,
    showToast
  } = useApp();

  const dueVocabCount = useLiveQuery(async () => {
    const cards = await db.vocabCards.where('trackId').equals(settings.activeTrack).toArray();
    return cards.filter((c) => !c.suspended && !c.isNew && c.dueDate <= todayStr).length;
  }, [settings.activeTrack, todayStr], 0);

  const errorCount = useLiveQuery(
    () => db.errorLogs.where('trackId').equals(settings.activeTrack).count(),
    [settings.activeTrack],
    0
  );

  const weakGrammarCount = useLiveQuery(
    async () => {
      const units = await db.grammarUnits.where('trackId').equals(settings.activeTrack).toArray();
      return units.filter((u) => u.weakFlag).length;
    },
    [settings.activeTrack],
    0
  );

  const completedIds = todayRecord?.completedStepIds ?? [];
  const completedStepsCount = shiftContext.steps.filter((s) => completedIds.includes(s.id)).length;
  const totalSteps = shiftContext.steps.length;
  const progressPct = totalSteps > 0 ? Math.round((completedStepsCount / totalSteps) * 100) : 0;
  const nextStep = shiftContext.steps.find((s) => !completedIds.includes(s.id)) ?? shiftContext.steps[0];
  const isAllDone = totalSteps > 0 && completedStepsCount === totalSteps;
  const isK3 = shiftContext.effectiveShift === 'K3';
  const currentDayType = todayRecord?.dayType ?? settings.todayDayType;
  const isFastTrack = shiftContext.intensityMode === 'fast-track';

  const avatarTier = getScholarAvatarTier(rpgState.activeLevel);
  const needsRecovery = rpgState.activeLevel < rpgState.peakLevel || memoryShield.rustyCount > 0;
  const avatarMood =
    memoryShield.hp < 50 || needsRecovery
      ? 'droopy'
      : weeklyLevelDelta >= 0 && memoryShield.hp >= 75
        ? 'radiant'
        : 'steady';

  const prevDoneRef = useRef(isAllDone);
  const [celebrating, setCelebrating] = useState(false);
  const [poppedStepId, setPoppedStepId] = useState<string | null>(null);

  useEffect(() => {
    if (isAllDone && !prevDoneRef.current) {
      setCelebrating(true);
      const id = window.setTimeout(() => setCelebrating(false), 620);
      prevDoneRef.current = true;
      return () => window.clearTimeout(id);
    }
    prevDoneRef.current = isAllDone;
  }, [isAllDone]);

  const handleToggleStep = async (stepId: string, minutes: number) => {
    const wasDone = completedIds.includes(stepId);
    if (!wasDone) {
      setPoppedStepId(stepId);
      window.setTimeout(() => setPoppedStepId(null), 320);
      if (completedStepsCount + 1 < totalSteps) {
        showToast(t('Xong 1 chặng rồi! Cứ thong thả bước tiếp nhé.', '1 step done! Keep the gentle rhythm.'), 'sage');
      }
    }
    await toggleStepCompleted(stepId, minutes);
  };

  const launchStep = (step: (typeof shiftContext.steps)[number]) => {
    startTimer(step.minutes, step.title, step.id);
    if (step.route === '/errors?warmup=1') {
      setWarmupOpen(true);
      return;
    }
    setZenMode(true);
    navigate(step.route);
  };

  const launchActiveQuestNode = () => {
    setZenMode(true);
    navigate(activeQuestDef.route);
  };

  return (
    <div className="space-y-5">
      {/* Header row with Streak + Cumulative Hours + Zen Focus */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs text-muted">{formatStudyDate(todayStr, uiLang)}</p>
            <button
              type="button"
              onClick={() => navigate('/map')}
              className="text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full bg-sage-soft text-sage border border-sage-border hover:opacity-90"
            >
              {levelGate.highestUnlockedStage === 1
                ? t('Chương 1 · A2 → B1', 'Ch.1 · A2 → B1')
                : levelGate.highestUnlockedStage === 2
                  ? t('Chương 2 · B1 → 6.0', 'Ch.2 · B1 → 6.0')
                  : t('Chương 3 · 6.0 → 7.5+', 'Ch.3 · 6.0 → 7.5+')}
            </button>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink mt-0.5">
            {isK3 ? t('Lửa trại ca đêm K3', 'K3 Campfire Night') : t('Hôm nay', 'Today')}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => navigate('/progress')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-sage-soft border border-sage-border text-xs font-display font-bold text-sage"
            title={t('Tổng giờ học thực tế tích lũy hướng tới mốc 500–800h', 'Cumulative real study hours toward 500–800h milestone')}
          >
            <Clock className="w-3.5 h-3.5" />
            {cumulativeHours.totalHours}h
          </button>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-butter-soft border border-butter-border text-xs font-display font-bold text-butter-deep dark:text-butter">
            <Flame className="w-3.5 h-3.5" strokeWidth={2.2} />
            {t(`Chuỗi ${streak} ngày`, `${streak}-day streak`)}
          </span>
          <button
            type="button"
            onClick={toggleZenMode}
            className="p-2 rounded-full bg-surface border border-line text-muted hover:text-sage hover:border-sage-border"
            title={t('Bật Zen Focus Mode (ẩn thanh điều hướng)', 'Toggle Zen Focus Mode')}
            aria-label="Toggle Zen Focus Mode"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Compact Living Atmosphere & Battery Eco Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-2xl bg-surface/90 border border-line p-1 shadow-cozy">
          {(
            [
              { id: 'auto' as AtmosphereMode, icon: Sparkles },
              { id: 'morning' as AtmosphereMode, icon: Sun },
              { id: 'golden' as AtmosphereMode, icon: Sunset },
              { id: 'night' as AtmosphereMode, icon: MoonStar }
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = atmosphereMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setAtmosphereMode(item.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-display font-bold transition-colors ${
                  active
                    ? item.id === 'golden'
                      ? 'bg-butter-soft text-butter-deep dark:text-butter border border-butter-border'
                      : item.id === 'night'
                        ? 'bg-blush-soft text-blush border border-blush-border'
                        : 'bg-sage-soft text-sage border border-sage-border'
                    : 'text-muted hover:text-ink border border-transparent'
                }`}
              >
                <Icon className="w-3 h-3 shrink-0" />
                <span>{uiLang === 'en' ? ATMOSPHERE_META[item.id].shortEn : ATMOSPHERE_META[item.id].shortVi}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={toggleMotionEnabled}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-display font-bold border transition-all active:scale-95 ${
            ecoModeActive
              ? 'bg-butter-soft border-butter-border text-butter-deep dark:text-butter'
              : 'bg-sage-soft border-sage-border text-sage'
          }`}
          title={t('Cài đặt riêng cho thiết bị này (không đồng bộ Gist)', 'Device-local setting (not synced to Gist)')}
        >
          {ecoModeActive ? <BatteryCharging className="w-3.5 h-3.5" /> : <Leaf className="w-3.5 h-3.5" />}
          <span>
            {lowBatteryEco
              ? t('Eco tự động (<20% pin)', 'Auto Eco (<20%)')
              : ecoModeActive
                ? t('Tiết kiệm pin (Eco)', 'Battery Eco')
                : t('Sống động', 'Living Motion')}
          </span>
        </button>
      </div>

      {/* Inactivity Warning / Decay Notice Banner */}
      {inactivityNotice && (
        <div
          className={`rounded-3xl px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 border shadow-cozy ${
            inactivityNotice.warningOnly
              ? 'bg-butter-soft border-butter-border text-ink'
              : 'bg-coral-soft border-coral-border text-coral'
          }`}
        >
          <p className="text-xs leading-relaxed flex-1">
            {inactivityNotice.warningOnly
              ? t(
                  'Hôm qua bạn bỏ trống 1 ngày (chưa tụt cấp). Hoàn thành phiên hôm nay để giữ vững phong độ nhé!',
                  'You missed 1 day (no level drop yet). Complete today’s session to keep your mastery intact!'
                )
              : t(
                  `Bạn gián đoạn ${inactivityNotice.missedDays} ngày → giảm -${inactivityNotice.decayApplied.toFixed(1)} Lv và có ải chuyển sang Rỉ sét. Bấm Đánh bóng để hồi Lv nhanh 1.5x!`,
                  `Missed ${inactivityNotice.missedDays} days → -${inactivityNotice.decayApplied.toFixed(1)} Lv & nodes rusted. Tap Polish for 1.5x Recovery Boost!`
                )}
          </p>
          {!inactivityNotice.warningOnly && (
            <button
              type="button"
              onClick={() => setRecoveryOpen(true)}
              className="btn-primary bg-coral border-b-coral-deep text-white text-xs py-1.5 px-3 shrink-0"
            >
              <Wrench className="w-3.5 h-3.5" />
              {t('Đánh bóng ngay', 'Polish Now')}
            </button>
          )}
        </div>
      )}

      {/* COZY RPG DYNAMIC MASTERY HERO CARD (Active Level + Peak Level + HP + 5 Stats + 1-Tap Action) */}
      <section
        className={`card relative overflow-hidden p-5 space-y-4 ${
          needsRecovery
            ? 'border-coral-border'
            : isK3
              ? 'border-coral-border'
              : currentDayType === 'B'
                ? 'border-blush-border'
                : 'border-sage-border'
        }`}
      >
        <CelebrationSparks active={celebrating} />

        {/* Top Avatar + Dynamic Active Level / Peak Level */}
        <div className="flex items-start gap-3.5">
          <button
            type="button"
            onClick={() => navigate('/map')}
            className="shrink-0 transition-transform active:scale-95"
            title={t('Mở Bản đồ Ải', 'Open Quest Map')}
          >
            <ScholarAvatarArt level={rpgState.activeLevel} mood={avatarMood} className="w-[72px] h-[72px]" />
          </button>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-ink leading-none">
                Lv. {rpgState.activeLevel.toFixed(1)}
              </span>

              {/* Weekly ▲/▼ Movement Pill */}
              <span
                className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-display font-bold border ${
                  weeklyLevelDelta > 0
                    ? 'bg-sage-soft border-sage-border text-sage'
                    : weeklyLevelDelta < 0
                      ? 'bg-coral-soft border-coral-border text-coral'
                      : 'bg-subtle border-line text-muted'
                }`}
              >
                {weeklyLevelDelta >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {weeklyLevelDelta > 0 ? `+${weeklyLevelDelta.toFixed(1)}` : weeklyLevelDelta.toFixed(1)} {t('tuần', '7d')}
              </span>

              {/* Peak Level Badge */}
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-display font-bold bg-butter-soft border border-butter-border text-butter-deep dark:text-butter">
                {t('Đỉnh', 'Peak')}: Lv. {rpgState.peakLevel.toFixed(1)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
              <span className="font-display font-bold text-sage">
                {uiLang === 'en' ? avatarTier.titleEn : avatarTier.titleVi}
              </span>
              <span>·</span>
              <span>
                {isK3
                  ? t(`Ca đêm K3 · ${shiftContext.totalMinutes}p`, `Night K3 · ${shiftContext.totalMinutes}m`)
                  : t(`Ngày ${currentDayType} · ${shiftContext.totalMinutes}p`, `Day ${currentDayType} · ${shiftContext.totalMinutes}m`)}
              </span>
              {!isK3 && (
                <div className="ml-auto inline-flex rounded-full bg-subtle p-0.5 border border-line">
                  {(['A', 'B'] as const).map((dt) => (
                    <button
                      key={dt}
                      type="button"
                      onClick={() => setTodayDayType(dt)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-display font-bold transition-colors ${
                        currentDayType === dt
                          ? dt === 'A'
                            ? 'bg-sage text-white'
                            : 'bg-blush text-white'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      {dt}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Memory Shield (HP Kiến thức) Bar */}
            <div className="space-y-1 pt-0.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-display font-bold text-ink inline-flex items-center gap-1">
                  <Shield className={`w-3.5 h-3.5 ${memoryShield.hp < 50 ? 'text-coral' : 'text-sage'}`} />
                  {t('HP Kiến thức (Memory Shield)', 'Memory Shield HP')}
                </span>
                <span className={`font-display font-extrabold ${memoryShield.hp < 50 ? 'text-coral' : 'text-sage'}`}>
                  {memoryShield.hp}%
                  {memoryShield.rustyCount > 0 ? ` · ${memoryShield.rustyCount} ${t('rỉ sét', 'rusty')}` : ''}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-subtle overflow-hidden">
                <div
                  className={memoryShield.hp < 50 ? 'h-full rounded-full bg-coral transition-all' : 'progress-fill-sage'}
                  style={{ width: `${memoryShield.hp}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 5 Real RPG Stats Mini Strip */}
        <div className="grid grid-cols-5 gap-1.5">
          {(
            [
              { code: 'VOC', val: rpgStats.voc, cls: 'bg-sage-soft text-sage border-sage-border' },
              { code: 'GRM', val: rpgStats.grm, cls: 'bg-butter-soft text-butter-deep dark:text-butter border-butter-border' },
              { code: 'EAR', val: rpgStats.ear, cls: 'bg-blush-soft text-blush border-blush-border' },
              { code: 'OUT', val: rpgStats.out, cls: 'bg-sage-soft/75 text-sage border-sage-border' },
              { code: 'ACC', val: rpgStats.acc, cls: 'bg-coral-soft/75 text-coral border-coral-border' }
            ] as const
          ).map((st) => (
            <button
              key={st.code}
              type="button"
              onClick={() => navigate('/progress')}
              className={`rounded-2xl border py-1.5 px-1 text-center transition-transform active:scale-95 ${st.cls}`}
              title={t('Xem biểu đồ Radar 5 chỉ số trong Tiến độ', 'View 5-stat Radar in Progress')}
            >
              <div className="text-[10px] font-display font-bold opacity-85">{st.code}</div>
              <div className="text-xs font-display font-extrabold leading-tight">{st.val}</div>
            </button>
          ))}
        </div>

        {/* Top Priority 1-Tap Action CTA */}
        <div className="flex flex-wrap items-center gap-2">
          {needsRecovery ? (
            <button
              type="button"
              onClick={() => setRecoveryOpen(true)}
              className="btn-primary bg-coral border-b-coral-deep text-white py-3 px-5 text-sm flex-1 sm:flex-none"
            >
              <Wrench className="w-4 h-4" />
              <span>{t('Đánh bóng ải Rỉ sét (Hồi Lv 1.5x)', 'Polish Rusty Nodes (1.5x Recovery)')}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={launchActiveQuestNode}
              className="btn-primary py-3 px-5 text-sm flex-1 sm:flex-none"
            >
              <span>
                {t(
                  `Tiếp tục chinh phục Lv. ${activeQuestDef.levelNumber}`,
                  `Conquer Lv. ${activeQuestDef.levelNumber}`
                )}
              </span>
              <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate('/map')}
            className="btn-secondary py-3 px-3.5 text-xs border-sage-border text-sage bg-sage-soft/55"
          >
            <Compass className="w-4 h-4" />
            {t('Bản đồ Ải', 'Quest Map')}
          </button>

          <button
            type="button"
            onClick={() => {
              startTimer(isFastTrack ? 5 : 2, t('Gõ sửa lỗi cũ (Warmup)', 'Active Error Warmup'), shiftContext.steps[0]?.id);
              setWarmupOpen(true);
            }}
            className="btn-secondary py-3 px-3.5 text-xs border-blush-border text-blush bg-blush-soft/75 hover:bg-blush-soft"
          >
            <Sparkles className="w-4 h-4" strokeWidth={2} />
            {t(`Sổ lỗi (${errorCount})`, `Errors (${errorCount})`)}
          </button>
        </div>

        {/* Today's Sprout Progress + 3 Quick Situational Pills */}
        <div className="pt-2 border-t border-line space-y-3">
          <div className="flex items-center gap-3">
            <SproutProgressArt percent={progressPct} className="w-11 h-11 shrink-0" />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink truncate">
                  {isAllDone
                    ? t('Hôm nay giữ chuỗi an toàn rồi!', 'Today’s quests are complete!')
                    : nextStep?.title}
                </span>
                <span className="font-display font-extrabold text-sage shrink-0 ml-2">
                  {completedStepsCount}/{totalSteps} ({progressPct}%)
                </span>
              </div>
              <div className="progress-track">
                <div
                  className={isK3 ? 'progress-fill-blush' : 'progress-fill-sage'}
                  style={{ width: `${Math.max(progressPct > 0 ? 8 : 0, progressPct)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                setZenMode(true);
                navigate('/vocab');
              }}
              className="rounded-2xl bg-subtle/85 p-2.5 text-left hover:bg-sage-soft/60 transition-colors flex flex-col gap-0.5"
            >
              <span className="w-6 h-6 rounded-full bg-sage-soft text-sage flex items-center justify-center">
                <Layers className="w-3.5 h-3.5" strokeWidth={2} />
              </span>
              <div className="text-[11px] text-muted">{t('Thẻ đến hạn', 'Due FSRS')}</div>
              <div className={`text-xs font-display font-extrabold ${dueVocabCount > 0 ? 'text-coral' : 'text-sage'}`}>
                {dueVocabCount} {t('thẻ', 'due')} · {isK3 ? (todayRecord?.k3FeelingGood && isFastTrack ? 5 : 0) : settings.dailyNewLimit} {t('mới', 'new')}
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setZenMode(true);
                navigate('/grammar');
              }}
              className="rounded-2xl bg-subtle/85 p-2.5 text-left hover:bg-butter-soft/70 transition-colors flex flex-col gap-0.5"
            >
              <span className="w-6 h-6 rounded-full bg-butter-soft text-butter-deep dark:text-butter flex items-center justify-center">
                <BookOpen className="w-3.5 h-3.5" strokeWidth={2} />
              </span>
              <div className="text-[11px] text-muted">{t('Ngữ pháp yếu', 'Weak units')}</div>
              <div className={`text-xs font-display font-extrabold ${weakGrammarCount > 0 ? 'text-coral' : 'text-sage'}`}>
                {weakGrammarCount > 0
                  ? t(`${weakGrammarCount} mục đỏ`, `${weakGrammarCount} flagged`)
                  : settings.diagnosticCompleted
                    ? t('Ổn định', 'Steady')
                    : t('Chưa test', 'Untested')}
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/errors')}
              className="rounded-2xl bg-subtle/85 p-2.5 text-left hover:bg-coral-soft/60 transition-colors flex flex-col gap-0.5"
            >
              <span className="w-6 h-6 rounded-full bg-coral-soft text-coral flex items-center justify-center">
                <AlertCircle className="w-3.5 h-3.5" strokeWidth={2} />
              </span>
              <div className="text-[11px] text-muted">{t('Sổ lỗi sai', 'Error Log')}</div>
              <div className="text-xs font-display font-extrabold text-blush">
                {errorCount} {t('mục', 'items')}
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* K3 Campfire Mode Dedicated Cozy Night Banner */}
      {isK3 && (
        <section className="card relative overflow-hidden p-4 border-coral-border bg-coral-soft/45 flex items-center gap-3.5">
          <div className="relative shrink-0">
            {effectiveMotionEnabled && (
              <span
                className="animate-campfire-halo pointer-events-none absolute -inset-2 rounded-full"
                style={{ background: 'radial-gradient(circle, rgba(242,160,104,0.38) 0%, rgba(242,160,104,0) 70%)' }}
                aria-hidden="true"
              />
            )}
            <CampfireNightArt className="relative w-14 h-14 shrink-0" />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-display font-extrabold text-coral">
                🔥 {t('Campfire Mode · Ca đêm K3 (23:30–07:30)', 'Campfire Mode · Night Shift K3')}
              </span>
              <span
                className={`text-[10px] font-display font-bold px-2 py-0.5 rounded-full border ${
                  campfireShieldActive
                    ? 'bg-sage-soft border-sage-border text-sage'
                    : 'bg-surface border-coral-border text-coral'
                }`}
              >
                {campfireShieldActive
                  ? t('Khiên K3: ĐÃ BẬT ✓', 'K3 Shield: ACTIVE ✓')
                  : t(`Hoàn thành ${Math.min(2, completedStepsCount)}/2 nhiệm vụ nhẹ`, `${Math.min(2, completedStepsCount)}/2 light tasks`)}
              </span>
            </div>
            <p className="text-xs text-ink/85 leading-relaxed">
              {t(
                'Đêm nay chỉ cần dọn thẻ FSRS đến hạn + nghe nhẹ để bật Khiên chống tụt cấp. Nghỉ ngơi đủ sức nhé!',
                'Tonight only requires clearing due FSRS cards + light listening to activate your Anti-Decay Shield.'
              )}
            </p>
          </div>
        </section>
      )}

      {/* 7-day backup nudge */}
      {needsBackupReminder && (
        <div className="rounded-3xl bg-blush-soft border border-blush-border px-4 py-3 flex items-center justify-between gap-3 shadow-cozy">
          <p className="text-xs sm:text-sm text-ink">
            {t(
              'Đã hơn 7 ngày rồi — lưu 1 bản .json hoặc bật Private Gist Sync để giữ an toàn dữ liệu giữa PC & Android nhé.',
              'Over 7 days since your last backup — export .json or pair Private GitHub Gist Sync to keep PC & Android safe.'
            )}
          </p>
          <button
            onClick={() => navigate('/library')}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface border border-blush-border text-xs font-display font-bold text-blush"
          >
            <Download className="w-3.5 h-3.5" />
            {t('Sao lưu', 'Backup')}
          </button>
        </div>
      )}

      {/* Smart 1-tap Intensity & Shift Selector */}
      <section className="card p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-sage-soft text-sage flex items-center justify-center shrink-0">
              <Zap className="w-3.5 h-3.5" strokeWidth={2.2} />
            </span>
            <div>
              <div className="text-xs font-display font-bold text-ink">
                {t('Nhịp học hôm nay', 'Daily Intensity Mode')}
              </div>
              <div className="text-[11px] text-muted">
                {isFastTrack
                  ? t('Fast-Track: 75–90p (K1/K2) · 110–120p (Nghỉ) · 25–30p (K3)', 'Fast-Track: 75–90m (K1/K2) · 110–120m (Off) · 25–30m (K3)')
                  : t('Standard: 40p nhẹ nhàng · K3 15–20p giữ chuỗi khi mệt', 'Standard: 40m gentle pace · K3 15–20m streak protection')}
              </div>
            </div>
          </div>

          <div className="inline-flex rounded-full bg-subtle p-0.5 border border-line">
            <button
              type="button"
              onClick={() => setIntensityMode('fast-track')}
              className={`px-3 py-1.5 rounded-full text-xs font-display font-bold transition-all ${
                isFastTrack ? 'bg-sage text-white shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              ⚡ Fast-Track
            </button>
            <button
              type="button"
              onClick={() => setIntensityMode('standard')}
              className={`px-3 py-1.5 rounded-full text-xs font-display font-bold transition-all ${
                !isFastTrack ? 'bg-blush text-white shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              {t('🌿 Standard 40p', '🌿 Standard 40m')}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Today shift */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-display font-bold text-ink">{t('Ca hôm nay', "Today's shift")}</span>
              <span className="text-[11px] text-muted">
                {uiLang === 'en'
                  ? SHIFT_META[shiftContext.effectiveShift].hoursEn
                  : SHIFT_META[shiftContext.effectiveShift].hours}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {SHIFT_OPTIONS.map((code) => {
                const active = (todayRecord?.shift ?? settings.todayShift) === code;
                const activeCls =
                  code === 'K3'
                    ? 'bg-coral-soft border-coral text-coral border-b-2'
                    : code === 'K1'
                      ? 'bg-butter-soft border-butter text-butter-deep dark:text-butter border-b-2'
                      : code === 'K2'
                        ? 'bg-blush-soft border-blush text-blush border-b-2'
                        : 'bg-sage-soft border-sage text-sage border-b-2';
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setTodayShift(code)}
                    className={`py-2 px-1 rounded-2xl text-xs font-display font-bold border transition-all active:scale-95 min-h-[42px] inline-flex items-center justify-center gap-1 ${
                      active ? activeCls : 'bg-subtle border-line text-muted hover:text-ink'
                    }`}
                  >
                    <ShiftBadgeIcon shift={code} className="w-3.5 h-3.5 shrink-0" />
                    <span>{uiLang === 'en' ? SHIFT_META[code].shortLabelEn : SHIFT_META[code].shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tomorrow shift */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-display font-bold text-ink">
                {t('Ca ngày mai', "Tomorrow's shift")}
              </span>
              <span className="text-[11px] text-muted">
                {uiLang === 'en'
                  ? SHIFT_META[settings.tomorrowShift].hoursEn
                  : SHIFT_META[settings.tomorrowShift].hours}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {SHIFT_OPTIONS.map((code) => {
                const active = settings.tomorrowShift === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setTomorrowShift(code)}
                    className={`py-2 px-1 rounded-2xl text-xs font-display font-bold border transition-all active:scale-95 min-h-[42px] inline-flex items-center justify-center gap-1 ${
                      active
                        ? code === 'K3'
                          ? 'bg-coral-soft border-coral-border text-coral'
                          : 'bg-blush-soft border-blush-border text-blush'
                        : 'bg-subtle border-line text-muted hover:text-ink'
                    }`}
                  >
                    <ShiftBadgeIcon shift={code} className="w-3.5 h-3.5 shrink-0" />
                    <span>{uiLang === 'en' ? SHIFT_META[code].shortLabelEn : SHIFT_META[code].shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tomorrow 1-line preparation banner */}
        <div
          className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed border ${
            shiftContext.tomorrowBanner.tone === 'coral'
              ? 'bg-coral-soft border-coral-border text-coral'
              : shiftContext.tomorrowBanner.tone === 'blush'
                ? 'bg-blush-soft border-blush-border text-ink'
                : 'bg-sage-soft border-sage-border text-ink'
          }`}
        >
          {shiftContext.tomorrowBanner.text}
        </div>

        {/* K3 / Post-K3 recovery note + Optional K3 "Hôm nay khỏe (+5 từ)" switch */}
        {shiftContext.recoveryNote && (
          <div className="rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed bg-coral-soft border border-coral-border text-coral flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-start gap-2 flex-1 min-w-[200px]">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />
              <span>{shiftContext.recoveryNote}</span>
            </div>

            {isK3 && isFastTrack && (
              <button
                type="button"
                onClick={toggleK3FeelingGood}
                className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-display font-bold border transition-all ${
                  todayRecord?.k3FeelingGood
                    ? 'bg-sage text-white border-sage'
                    : 'bg-surface border-coral-border text-coral hover:bg-white'
                }`}
              >
                {todayRecord?.k3FeelingGood
                  ? t('Hôm nay khỏe: +5 từ mới', 'Feeling good: +5 new')
                  : t('Hôm nay khỏe? Mở +5 từ', 'Feeling good? +5 new')}
              </button>
            )}
          </div>
        )}

        {/* Day Off Deep 60m switch in Standard mode */}
        {!isK3 && !isFastTrack && shiftContext.effectiveShift === 'OFF' && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={toggleDeepMode}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-display font-bold border transition-all active:scale-95 ${
                todayRecord?.deepMode
                  ? 'bg-sage-soft border-sage text-sage'
                  : 'bg-subtle border-line text-muted hover:text-ink'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {t(
                `Học sâu 60p: ${todayRecord?.deepMode ? 'Đang bật' : 'Tắt'}`,
                `Deep 60m: ${todayRecord?.deepMode ? 'On' : 'Off'}`
              )}
            </button>
          </div>
        )}
      </section>

      {/* Sequential Daily Quest Steps (auto-enters Zen Focus Mode when launched) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-extrabold text-ink">
            {t(
              `Nhiệm vụ ngày · ${isFastTrack ? 'Fast-Track' : 'Standard'} (${shiftContext.totalMinutes} phút)`,
              `Daily Quests · ${isFastTrack ? 'Fast-Track' : 'Standard'} (${shiftContext.totalMinutes} min)`
            )}
          </h2>
          <span className="text-xs text-muted">{t('Khung gợi ý:', 'Window:')} {shiftContext.recommendedWindow}</span>
        </div>

        <div className="space-y-2.5">
          {shiftContext.steps.map((step) => {
            const done = completedIds.includes(step.id);
            const isNext = !isAllDone && nextStep?.id === step.id;
            const accentPill =
              step.accent === 'blush'
                ? 'bg-blush-soft text-blush'
                : step.accent === 'coral'
                  ? 'bg-coral-soft text-coral'
                  : 'bg-sage-soft text-sage';
            return (
              <div
                key={step.id}
                className={`card p-3.5 sm:p-4 flex items-start gap-3 transition-all ${
                  done ? 'bg-sage-soft/45 border-sage-border' : isNext ? 'border-sage' : 'border-line'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleToggleStep(step.id, step.minutes)}
                  className={`mt-0.5 shrink-0 transition-transform active:scale-90 ${
                    poppedStepId === step.id ? 'animate-cozy-pop' : ''
                  }`}
                  aria-label={done ? `Uncheck ${step.title}` : `Check ${step.title}`}
                >
                  {done ? (
                    <CheckCircle2 className="w-6 h-6 text-sage" strokeWidth={2.2} />
                  ) : (
                    <Circle className="w-6 h-6 text-line hover:text-sage" strokeWidth={2} />
                  )}
                </button>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`font-display font-bold text-[11px] px-2.5 py-0.5 rounded-full ${accentPill}`}>
                      {step.order}. {step.minutes}
                      {t('p', 'm')}
                    </span>
                    <h3 className={`text-sm sm:text-[15px] font-bold ${done ? 'line-through text-muted' : 'text-ink'}`}>
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-muted leading-relaxed">{step.subtitle}</p>
                </div>

                <button
                  type="button"
                  onClick={() => launchStep(step)}
                  className={`shrink-0 px-3.5 py-2 rounded-2xl text-xs font-display font-bold border transition-all active:scale-95 ${
                    isNext
                      ? 'bg-sage text-white border-sage border-b-2 border-b-sage-deep'
                      : 'bg-surface border-line text-ink hover:border-sage'
                  }`}
                >
                  {step.actionLabel}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Circular Progress Ring Focus Timer with Auto-Chain + Cumulative Hours */}
      <CircularFocusTimer />

      {/* Contextual Quick-Launch External Links */}
      <QuickLinksStrip
        context="today"
        title={t('Mở nhanh bài nghe / tin tức ngoài app', 'Quick-launch listening & news sites')}
      />
    </div>
  );
};
