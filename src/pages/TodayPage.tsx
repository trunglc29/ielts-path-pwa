import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Download,
  Flame,
  Layers,
  Maximize2,
  MoonStar,
  ShieldAlert,
  Sparkles,
  Zap
} from 'lucide-react';
import { db } from '../db/database';
import { useApp } from '../context/AppContext';
import { QuickLinksStrip } from '../components/QuickLinksStrip';
import { CircularFocusTimer } from '../components/CircularFocusTimer';
import { CelebrationSparks, ShiftBadgeIcon, SproutProgressArt } from '../components/CozyArt';
import { formatStudyDate } from '../i18n/translations';
import type { ShiftCode } from '../types/models';
import { SHIFT_META } from '../utils/shiftEngine';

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
    setTodayShift,
    setTomorrowShift,
    setTodayDayType,
    setIntensityMode,
    toggleK3FeelingGood,
    toggleDeepMode,
    toggleStepCompleted,
    toggleZenMode,
    startTimer,
    setWarmupOpen,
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
    navigate(step.route);
  };

  const sproutCaption =
    progressPct >= 100
      ? t('Hôm nay giữ chuỗi an toàn', 'Streak safely protected')
      : progressPct >= 50
        ? t('Cây mầm đang vươn lá rồi!', 'Your study sprout is growing!')
        : progressPct > 0
          ? t('Hạt giống vừa nảy mầm nhẹ', 'Just sprouted — keep going!')
          : t('Gieo hạt cho hôm nay nhé', 'Plant today’s study seed');

  return (
    <div className="space-y-5">
      {/* Header row with Streak + Cumulative Hours + Zen Focus */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs text-muted">{formatStudyDate(todayStr, uiLang)}</p>
            <button
              type="button"
              onClick={() => navigate('/progress')}
              className="text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full bg-sage-soft text-sage border border-sage-border hover:opacity-90"
            >
              {levelGate.highestUnlockedStage === 1
                ? 'Stage 1 · A2 → B1'
                : levelGate.highestUnlockedStage === 2
                  ? 'Stage 2 · B1 → 6.0'
                  : 'Stage 3 · 6.0 → 7.5+'}
            </button>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink mt-0.5">
            {isK3 ? t('Ca đêm nhẹ nhàng', 'Calm Night Shift') : t('Hôm nay', 'Today')}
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

      {/* 7-day backup nudge */}
      {needsBackupReminder && (
        <div className="rounded-3xl bg-blush-soft border border-blush-border px-4 py-3 flex items-center justify-between gap-3 shadow-cozy">
          <p className="text-xs sm:text-sm text-ink">
            {t(
              'Đã hơn 7 ngày rồi — lưu 1 bản .json nhỏ hoặc đẩy lên Supabase Cloud để giữ an toàn dữ liệu nhé.',
              'Over 7 days since your last backup — export .json or sync to Cloud to keep PC & Android safe.'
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
        {/* 1-tap Intensity Mode Bar: Fast-Track (Default) vs Standard */}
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
              {isK3 ? <MoonStar className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} /> : <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />}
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
      </section>

      {/* Primary Cozy Hero Card with Growing Sprout + Daily Progress Bar + Celebration Sparks */}
      <section
        className={`card relative overflow-hidden p-5 space-y-4 ${
          isK3 ? 'border-coral-border' : currentDayType === 'B' ? 'border-blush-border' : 'border-sage-border'
        }`}
      >
        <CelebrationSparks active={celebrating} />

        <div className="flex items-start gap-4">
          <SproutProgressArt percent={progressPct} className="w-16 h-16 shrink-0" />

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-display font-bold border ${
                  isK3
                    ? 'bg-coral-soft text-coral border-coral-border'
                    : currentDayType === 'A'
                      ? 'bg-sage-soft text-sage border-sage-border'
                      : 'bg-blush-soft text-blush border-blush-border'
                }`}
              >
                <ShiftBadgeIcon shift={shiftContext.effectiveShift} className="w-3.5 h-3.5" />
                {isK3
                  ? t(`Ca đêm K3 · ${shiftContext.totalMinutes}p`, `Night K3 · ${shiftContext.totalMinutes}m`)
                  : t(
                      `Ngày ${currentDayType} · ${shiftContext.totalMinutes} phút`,
                      `Day ${currentDayType} · ${shiftContext.totalMinutes} min`
                    )}
              </span>

              {!isK3 && (
                <div className="inline-flex rounded-full bg-subtle p-0.5 border border-line">
                  {(['A', 'B'] as const).map((dt) => (
                    <button
                      key={dt}
                      type="button"
                      onClick={() => setTodayDayType(dt)}
                      className={`px-3 py-1 rounded-full text-xs font-display font-bold transition-colors ${
                        currentDayType === dt
                          ? dt === 'A'
                            ? 'bg-sage text-white'
                            : 'bg-blush text-white'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      {t(`Ngày ${dt}`, `Day ${dt}`)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <h2 className="text-lg sm:text-xl font-extrabold text-ink leading-snug">
              {isAllDone
                ? t('Hôm nay giữ chuỗi an toàn rồi!', 'Today’s session is complete!')
                : isK3
                  ? t('Ca đêm nhẹ nhàng thôi, dọn review rồi nghỉ nhé', 'Take it easy on K3 — clear due reviews, then rest')
                  : nextStep
                    ? nextStep.title
                    : t('Sẵn sàng vào phiên học hôm nay', "Ready for today's study session")}
            </h2>
            <p className="text-xs text-muted">
              {t('Khung gợi ý', 'Best window')}: <span className="font-medium text-ink/85">{shiftContext.recommendedWindow}</span>
            </p>
          </div>
        </div>

        {/* Full rounded progress bar for today's sprout */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-muted">{sproutCaption}</span>
            <span className="font-display font-extrabold text-sage">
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

        {/* Day Off Deep 60m switch (in Standard mode only; Fast-Track OFF is already 115m Intensive) */}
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

        {/* Primary CTA + Quick Warmup */}
        <div className="flex flex-wrap items-center gap-2.5">
          {nextStep && (
            <button
              type="button"
              onClick={() => launchStep(nextStep)}
              className="btn-primary py-3 px-5 text-sm flex-1 sm:flex-none"
            >
              <span>
                {isAllDone
                  ? t('Ôn lại chặng đầu', 'Review from step 1')
                  : t('Học tiếp bài hôm nay', "Continue today's lesson")}
              </span>
              <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              startTimer(isFastTrack ? 5 : 2, t('Gõ sửa lỗi cũ (Warmup)', 'Active Error Warmup'), shiftContext.steps[0]?.id);
              setWarmupOpen(true);
            }}
            className="btn-secondary py-3 px-4 text-sm border-blush-border text-blush bg-blush-soft/75 hover:bg-blush-soft"
          >
            <Sparkles className="w-4 h-4" strokeWidth={2} />
            {t(`Gõ sửa lỗi (${errorCount})`, `Error Drill (${errorCount})`)}
          </button>
        </div>

        {/* 3 Pastel Situational Pills */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-line">
          <button
            type="button"
            onClick={() => navigate('/vocab')}
            className="rounded-2xl bg-subtle/85 p-2.5 text-left hover:bg-sage-soft/60 transition-colors flex flex-col gap-1"
          >
            <span className="w-7 h-7 rounded-full bg-sage-soft text-sage flex items-center justify-center">
              <Layers className="w-3.5 h-3.5" strokeWidth={2} />
            </span>
            <div className="text-[11px] text-muted">{t('Thẻ đến hạn', 'Due FSRS')}</div>
            <div className={`text-xs sm:text-sm font-display font-extrabold ${dueVocabCount > 0 ? 'text-coral' : 'text-sage'}`}>
              {dueVocabCount} {t('thẻ', 'due')} · {isK3 ? (todayRecord?.k3FeelingGood && isFastTrack ? 5 : 0) : settings.dailyNewLimit} {t('mới', 'new')}
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/grammar')}
            className="rounded-2xl bg-subtle/85 p-2.5 text-left hover:bg-butter-soft/70 transition-colors flex flex-col gap-1"
          >
            <span className="w-7 h-7 rounded-full bg-butter-soft text-butter-deep dark:text-butter flex items-center justify-center">
              <BookOpen className="w-3.5 h-3.5" strokeWidth={2} />
            </span>
            <div className="text-[11px] text-muted">{t('Ngữ pháp yếu', 'Weak units')}</div>
            <div className={`text-xs sm:text-sm font-display font-extrabold ${weakGrammarCount > 0 ? 'text-coral' : 'text-sage'}`}>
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
            className="rounded-2xl bg-subtle/85 p-2.5 text-left hover:bg-coral-soft/60 transition-colors flex flex-col gap-1"
          >
            <span className="w-7 h-7 rounded-full bg-coral-soft text-coral flex items-center justify-center">
              <AlertCircle className="w-3.5 h-3.5" strokeWidth={2} />
            </span>
            <div className="text-[11px] text-muted">{t('Sổ lỗi sai', 'Error Log')}</div>
            <div className="text-xs sm:text-sm font-display font-extrabold text-blush">
              {errorCount} {t('mục', 'items')}
            </div>
          </button>
        </div>
      </section>

      {/* Sequential Daily Study Steps with tactile checkboxes */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-extrabold text-ink">
            {t(
              `Kế hoạch ${isFastTrack ? 'Fast-Track' : 'Standard'} (${shiftContext.totalMinutes} phút)`,
              `Today's ${isFastTrack ? 'Fast-Track' : 'Standard'} plan (${shiftContext.totalMinutes} min)`
            )}
          </h2>
          <span className="text-xs text-muted">{t('Tick nhanh dưới 10 giây', 'Tap to check off')}</span>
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
