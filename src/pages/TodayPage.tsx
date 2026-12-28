import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  MoonStar,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Download
} from 'lucide-react';
import { db } from '../db/database';
import { useApp } from '../context/AppContext';
import { QuickLinksStrip } from '../components/QuickLinksStrip';
import { formatStudyDate } from '../i18n/translations';
import type { ShiftCode } from '../types/models';
import { SHIFT_META } from '../utils/shiftEngine';

const SHIFT_OPTIONS: ShiftCode[] = ['K1', 'K2', 'K3', 'OFF'];

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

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
    levelGate,
    needsBackupReminder,
    setTodayShift,
    setTomorrowShift,
    setTodayDayType,
    toggleDeepMode,
    toggleStepCompleted,
    timer,
    startTimer,
    toggleTimer,
    resetTimer,
    adjustTimerMinutes,
    setWarmupOpen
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
  const nextStep = shiftContext.steps.find((s) => !completedIds.includes(s.id)) ?? shiftContext.steps[0];
  const isAllDone = totalSteps > 0 && completedStepsCount === totalSteps;
  const isK3 = shiftContext.effectiveShift === 'K3';
  const currentDayType = todayRecord?.dayType ?? settings.todayDayType;

  const launchStep = (step: (typeof shiftContext.steps)[number]) => {
    startTimer(step.minutes, step.title);
    if (step.route === '/errors?warmup=1') {
      setWarmupOpen(true);
      return;
    }
    navigate(step.route);
  };

  return (
    <div className="space-y-5">
      {/* Header row */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-xs text-muted">{formatStudyDate(todayStr, uiLang)}</p>
            <button
              type="button"
              onClick={() => navigate('/progress')}
              className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sage-soft text-sage border border-sage-border hover:opacity-90"
            >
              {levelGate.highestUnlockedStage === 1
                ? 'Stage 1 · A2 → B1'
                : levelGate.highestUnlockedStage === 2
                  ? 'Stage 2 · B1 → 6.0'
                  : 'Stage 3 · 6.0 → 7.5+'}
            </button>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-0.5">{t('Hôm nay', 'Today')}</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface border border-line text-xs font-medium text-ink">
            <Flame className="w-3.5 h-3.5 text-blush" />
            {t(`Streak ${streak} ngày`, `${streak}-day streak`)}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface border border-line text-xs font-medium text-muted">
            {completedStepsCount}/{totalSteps} {t('chặng', 'steps')}
          </span>
        </div>
      </div>

      {/* 7-day backup nudge */}
      {needsBackupReminder && (
        <div className="rounded-xl bg-blush-soft border border-blush-border px-4 py-3 flex items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-ink">
            {t(
              'Đã hơn 7 ngày từ lần sao lưu gần nhất. Hãy xuất file .json để đồng bộ an toàn giữa PC và Android.',
              'Over 7 days since your last backup. Export a .json file to sync safely between PC and Android.'
            )}
          </p>
          <button
            onClick={() => navigate('/library')}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-blush-border text-xs font-medium text-blush"
          >
            <Download className="w-3.5 h-3.5" />
            {t('Sao lưu', 'Backup')}
          </button>
        </div>
      )}

      {/* Smart 1-tap Shift Selector */}
      <section className="card p-4 space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Today shift */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">{t('Ca hôm nay', "Today's shift")}</span>
              <span className="text-[11px] text-muted">
                {uiLang === 'en'
                  ? SHIFT_META[shiftContext.effectiveShift].hoursEn
                  : SHIFT_META[shiftContext.effectiveShift].hours}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {SHIFT_OPTIONS.map((code) => {
                const active = (todayRecord?.shift ?? settings.todayShift) === code;
                const isNight = code === 'K3';
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setTodayShift(code)}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-colors min-h-[38px] ${
                      active
                        ? isNight
                          ? 'bg-coral-soft border-coral text-coral'
                          : 'bg-sage text-white border-sage'
                        : 'bg-subtle border-line text-muted hover:text-ink'
                    }`}
                  >
                    {uiLang === 'en' ? SHIFT_META[code].shortLabelEn : SHIFT_META[code].shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tomorrow shift */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">
                {t('Ca ngày mai (tự đẩy qua ngày)', "Tomorrow's shift (auto-rollover)")}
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
                    className={`py-2 rounded-xl text-xs font-semibold border transition-colors min-h-[38px] ${
                      active
                        ? code === 'K3'
                          ? 'bg-coral-soft border-coral-border text-coral'
                          : 'bg-blush-soft border-blush-border text-blush'
                        : 'bg-subtle border-line text-muted hover:text-ink'
                    }`}
                  >
                    {uiLang === 'en' ? SHIFT_META[code].shortLabelEn : SHIFT_META[code].shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tomorrow prep banner */}
        <div
          className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed border ${
            shiftContext.tomorrowBanner.tone === 'coral'
              ? 'bg-coral-soft border-coral-border text-coral'
              : shiftContext.tomorrowBanner.tone === 'blush'
                ? 'bg-blush-soft border-blush-border text-ink'
                : 'bg-sage-soft border-sage-border text-ink'
          }`}
        >
          {shiftContext.tomorrowBanner.text}
        </div>

        {/* K3 / Post-K3 recovery note */}
        {shiftContext.recoveryNote && (
          <div className="rounded-xl px-3.5 py-2.5 text-xs leading-relaxed bg-coral-soft border border-coral-border text-coral flex items-start gap-2">
            {isK3 ? <MoonStar className="w-4 h-4 shrink-0 mt-0.5" /> : <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />}
            <span>{shiftContext.recoveryNote}</span>
          </div>
        )}
      </section>

      {/* Primary Hero Card */}
      <section
        className={`card p-5 space-y-4 ${
          isK3 ? 'border-coral-border' : currentDayType === 'B' ? 'border-blush-border' : 'border-sage-border'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                  isK3
                    ? 'bg-coral-soft text-coral border-coral-border'
                    : currentDayType === 'A'
                      ? 'bg-sage-soft text-sage border-sage-border'
                      : 'bg-blush-soft text-blush border-blush-border'
                }`}
              >
                {isK3
                  ? t('Ca đêm K3 · Bảo dưỡng 15–20p', 'Night Shift K3 · 15–20m Maintenance')
                  : t(
                      `Ngày ${currentDayType} · ${shiftContext.totalMinutes} phút`,
                      `Day ${currentDayType} · ${shiftContext.totalMinutes} min`
                    )}
              </span>
              <span className="text-xs text-muted">
                {t('Khung gợi ý', 'Best window')}: {shiftContext.recommendedWindow}
              </span>
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-ink pt-0.5">
              {isAllDone
                ? t('Hôm nay bạn đã hoàn thành toàn bộ chặng học', "You've completed all study steps today")
                : nextStep
                  ? `${t('Bài tiếp theo', 'Up next')}: ${nextStep.title}`
                  : t('Sẵn sàng vào phiên học hôm nay', "Ready for today's study session")}
            </h2>
            <p className="text-sm text-muted max-w-[60ch]">
              {isAllDone
                ? t(
                    'Nghỉ ngơi thật tốt để giữ sức cho ca ngày mai. Nếu muốn, bạn vẫn có thể ôn thêm Sổ lỗi sai.',
                    'Rest well for tomorrow’s shift. You can still do a quick 2-minute Error Log review if you like.'
                  )
                : nextStep?.subtitle}
            </p>
          </div>

          {!isK3 && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl bg-subtle p-0.5 border border-line">
                {(['A', 'B'] as const).map((dt) => (
                  <button
                    key={dt}
                    type="button"
                    onClick={() => setTodayDayType(dt)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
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

              {shiftContext.effectiveShift === 'OFF' && (
                <button
                  type="button"
                  onClick={toggleDeepMode}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                    todayRecord?.deepMode
                      ? 'bg-sage-soft border-sage text-sage'
                      : 'bg-surface border-line text-muted hover:text-ink'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {t(
                    `Học sâu 60p: ${todayRecord?.deepMode ? 'Bật' : 'Tắt'}`,
                    `Deep 60m: ${todayRecord?.deepMode ? 'On' : 'Off'}`
                  )}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Single Primary CTA + Quick Warmup */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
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
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              startTimer(2, t('Ôn nhanh Sổ lỗi sai', '2-Min Error Warmup'));
              setWarmupOpen(true);
            }}
            className="btn-secondary py-3 px-4 text-sm border-blush-border text-blush bg-blush-soft/60 hover:bg-blush-soft"
          >
            {t(`Ôn lỗi 2p (${errorCount})`, `2m Warmup (${errorCount})`)}
          </button>
        </div>

        {/* Situational indicators */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-line text-center sm:text-left">
          <button
            type="button"
            onClick={() => navigate('/vocab')}
            className="rounded-xl bg-subtle px-3 py-2 hover:bg-sage-soft/50 transition-colors"
          >
            <div className="text-xs text-muted">{t('Thẻ đến hạn', 'Due cards')}</div>
            <div className={`text-sm font-bold mt-0.5 ${dueVocabCount > 0 ? 'text-coral' : 'text-sage'}`}>
              {dueVocabCount} {t('thẻ', 'due')} {isK3 ? t('· 0 mới', '· 0 new') : ''}
            </div>
          </button>
          <button
            type="button"
            onClick={() => navigate('/grammar')}
            className="rounded-xl bg-subtle px-3 py-2 hover:bg-coral-soft/50 transition-colors"
          >
            <div className="text-xs text-muted">{t('Unit cần ưu tiên', 'Weak units')}</div>
            <div className={`text-sm font-bold mt-0.5 ${weakGrammarCount > 0 ? 'text-coral' : 'text-sage'}`}>
              {weakGrammarCount > 0
                ? t(`${weakGrammarCount} mục đỏ`, `${weakGrammarCount} flagged`)
                : settings.diagnosticCompleted
                  ? t('Ổn định', 'On track')
                  : t('Chưa test', 'Not tested')}
            </div>
          </button>
          <button
            type="button"
            onClick={() => navigate('/errors')}
            className="rounded-xl bg-subtle px-3 py-2 hover:bg-blush-soft/50 transition-colors"
          >
            <div className="text-xs text-muted">{t('Sổ lỗi sai', 'Error Log')}</div>
            <div className="text-sm font-bold text-blush mt-0.5">
              {errorCount} {t('mục', 'items')}
            </div>
          </button>
        </div>
      </section>

      {/* Sequential Daily Study Steps */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">
            {t(
              `Trình tự học hôm nay (${shiftContext.totalMinutes} phút)`,
              `Today's study sequence (${shiftContext.totalMinutes} min)`
            )}
          </h2>
          <span className="text-xs text-muted">
            {t('Chạm dấu tròn để tick xong dưới 10 giây', 'Tap circle to check off in under 10s')}
          </span>
        </div>

        <div className="space-y-2.5">
          {shiftContext.steps.map((step) => {
            const done = completedIds.includes(step.id);
            const isNext = !isAllDone && nextStep?.id === step.id;
            return (
              <div
                key={step.id}
                className={`card p-3.5 sm:p-4 flex items-start gap-3 transition-colors ${
                  done ? 'bg-sage-soft/45 border-sage-border' : isNext ? 'border-sage' : 'border-line'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleStepCompleted(step.id, step.minutes)}
                  className="mt-0.5 shrink-0 text-sage hover:opacity-80"
                  aria-label={done ? `Uncheck ${step.title}` : `Check ${step.title}`}
                >
                  {done ? (
                    <CheckCircle2 className="w-6 h-6 text-sage" />
                  ) : (
                    <Circle className="w-6 h-6 text-line hover:text-sage" />
                  )}
                </button>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-subtle text-muted">
                      {step.order}. {step.minutes}
                      {t('p', 'm')}
                    </span>
                    <h3 className={`text-sm sm:text-[15px] font-semibold ${done ? 'line-through text-muted' : 'text-ink'}`}>
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-muted leading-relaxed">{step.subtitle}</p>
                </div>

                <button
                  type="button"
                  onClick={() => launchStep(step)}
                  className={`shrink-0 px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                    isNext
                      ? 'bg-sage text-white border-sage'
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

      {/* Quiet Focus Timer Control */}
      <section className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sage-soft border border-sage-border text-sage flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-muted">{timer.label}</div>
            <div className="font-mono text-xl font-bold text-ink tracking-tight">
              {formatClock(timer.remainingSeconds)}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[2, 10, 13, 15, 20].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => adjustTimerMinutes(m)}
              className="px-2.5 py-1.5 rounded-lg bg-subtle border border-line text-xs font-mono text-muted hover:text-ink"
            >
              {m}
              {t('p', 'm')}
            </button>
          ))}
          <button type="button" onClick={toggleTimer} className="btn-primary py-1.5 px-3 text-xs">
            {timer.running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {timer.running ? t('Dừng', 'Pause') : t('Chạy', 'Start')}
          </button>
          <button
            type="button"
            onClick={resetTimer}
            className="btn-secondary py-1.5 px-2.5 text-xs"
            aria-label="Reset timer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Contextual Quick-Launch External Links */}
      <QuickLinksStrip
        context="today"
        title={t('Mở nhanh bài nghe / tin tức ngoài app', 'Quick-launch listening & news sites')}
      />
    </div>
  );
};
