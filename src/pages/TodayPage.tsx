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
import type { ShiftCode } from '../types/models';
import { SHIFT_META, formatVietnameseDate } from '../utils/shiftEngine';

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
            <p className="text-xs text-muted">{formatVietnameseDate(todayStr)}</p>
            <button
              type="button"
              onClick={() => navigate('/progress')}
              className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sage-soft text-sage border border-sage-border hover:opacity-90"
            >
              {levelGate.highestUnlockedStage === 1
                ? 'Stage 1 · A2 → B1'
                : levelGate.highestUnlockedStage === 2
                  ? 'Stage 2 · B1 → 6.0'
                  : 'Stage 3 · 6.0 → 7.5'}
            </button>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-0.5">Hôm nay</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface border border-line text-xs font-medium text-ink">
            <Flame className="w-3.5 h-3.5 text-blush" />
            Streak {streak} ngày
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface border border-line text-xs font-medium text-muted">
            {completedStepsCount}/{totalSteps} chặng
          </span>
        </div>
      </div>

      {/* 7-day backup nudge */}
      {needsBackupReminder && (
        <div className="rounded-xl bg-blush-soft border border-blush-border px-4 py-3 flex items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-ink">
            Đã hơn 7 ngày từ lần sao lưu gần nhất. Hãy xuất file <span className="font-mono">.json</span> để đồng bộ an toàn giữa PC và Android.
          </p>
          <button
            onClick={() => navigate('/library')}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-blush-border text-xs font-medium text-blush"
          >
            <Download className="w-3.5 h-3.5" />
            Sao lưu
          </button>
        </div>
      )}

      {/* Smart 1-tap Shift Selector: Today & Tomorrow */}
      <section className="card p-4 space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Today shift */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">Ca hôm nay</span>
              <span className="text-[11px] text-muted">{SHIFT_META[shiftContext.effectiveShift].hours}</span>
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
                    {SHIFT_META[code].shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tomorrow shift */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">Ca ngày mai (tự đẩy qua ngày)</span>
              <span className="text-[11px] text-muted">{SHIFT_META[settings.tomorrowShift].hours}</span>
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
                    {SHIFT_META[code].shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tomorrow 1-line preparation banner */}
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

      {/* Primary Hero Card: "Học tiếp bài hôm nay" */}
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
                  ? 'Ca đêm K3 · Bảo dưỡng 15–20p'
                  : `Ngày ${currentDayType} · ${shiftContext.totalMinutes} phút`}
              </span>
              <span className="text-xs text-muted">Khung gợi ý: {shiftContext.recommendedWindow}</span>
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-ink pt-0.5">
              {isAllDone
                ? 'Hôm nay bạn đã hoàn thành toàn bộ chặng học'
                : nextStep
                  ? `Bài tiếp theo: ${nextStep.title}`
                  : 'Sẵn sàng vào phiên học hôm nay'}
            </h2>
            <p className="text-sm text-muted max-w-[60ch]">
              {isAllDone
                ? 'Nghỉ ngơi thật tốt để giữ sức cho ca ngày mai. Nếu muốn, bạn vẫn có thể ôn thêm Sổ lỗi sai.'
                : nextStep?.subtitle}
            </p>
          </div>

          {/* Day A / B toggle or OFF deep 60m switch */}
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
                    Ngày {dt}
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
                  Học sâu 60p: {todayRecord?.deepMode ? 'Bật' : 'Tắt'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Single primary CTA + Quick Warmup */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          {nextStep && (
            <button
              type="button"
              onClick={() => launchStep(nextStep)}
              className="btn-primary py-3 px-5 text-sm flex-1 sm:flex-none"
            >
              <span>{isAllDone ? 'Ôn lại chặng đầu' : 'Học tiếp bài hôm nay'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              startTimer(2, 'Ôn nhanh Sổ lỗi sai');
              setWarmupOpen(true);
            }}
            className="btn-secondary py-3 px-4 text-sm border-blush-border text-blush bg-blush-soft/60 hover:bg-blush-soft"
          >
            Ôn lỗi 2p ({errorCount})
          </button>
        </div>

        {/* Quick situational indicators */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-line text-center sm:text-left">
          <button
            type="button"
            onClick={() => navigate('/vocab')}
            className="rounded-xl bg-subtle px-3 py-2 hover:bg-sage-soft/50 transition-colors"
          >
            <div className="text-xs text-muted">Thẻ đến hạn</div>
            <div className={`text-sm font-bold mt-0.5 ${dueVocabCount > 0 ? 'text-coral' : 'text-sage'}`}>
              {dueVocabCount} thẻ {isK3 ? '· 0 mới' : ''}
            </div>
          </button>
          <button
            type="button"
            onClick={() => navigate('/grammar')}
            className="rounded-xl bg-subtle px-3 py-2 hover:bg-coral-soft/50 transition-colors"
          >
            <div className="text-xs text-muted">Unit cần ưu tiên</div>
            <div className={`text-sm font-bold mt-0.5 ${weakGrammarCount > 0 ? 'text-coral' : 'text-sage'}`}>
              {weakGrammarCount > 0 ? `${weakGrammarCount} mục đỏ` : settings.diagnosticCompleted ? 'Ổn định' : 'Chưa test'}
            </div>
          </button>
          <button
            type="button"
            onClick={() => navigate('/errors')}
            className="rounded-xl bg-subtle px-3 py-2 hover:bg-blush-soft/50 transition-colors"
          >
            <div className="text-xs text-muted">Sổ lỗi sai</div>
            <div className="text-sm font-bold text-blush mt-0.5">{errorCount} mục</div>
          </button>
        </div>
      </section>

      {/* Sequential Daily Study Steps */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">
            Trình tự học hôm nay ({shiftContext.totalMinutes} phút)
          </h2>
          <span className="text-xs text-muted">Chạm dấu tròn để tick xong dưới 10 giây</span>
        </div>

        <div className="space-y-2.5">
          {shiftContext.steps.map((step) => {
            const done = completedIds.includes(step.id);
            const isNext = !isAllDone && nextStep?.id === step.id;
            return (
              <div
                key={step.id}
                className={`card p-3.5 sm:p-4 flex items-start gap-3 transition-colors ${
                  done
                    ? 'bg-sage-soft/45 border-sage-border'
                    : isNext
                      ? 'border-sage'
                      : 'border-line'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleStepCompleted(step.id, step.minutes)}
                  className="mt-0.5 shrink-0 text-sage hover:opacity-80"
                  aria-label={done ? `Bỏ đánh dấu ${step.title}` : `Đánh dấu xong ${step.title}`}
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
                      {step.order}. {step.minutes}p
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
              {m}p
            </button>
          ))}
          <button type="button" onClick={toggleTimer} className="btn-primary py-1.5 px-3 text-xs">
            {timer.running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {timer.running ? 'Dừng' : 'Chạy'}
          </button>
          <button
            type="button"
            onClick={resetTimer}
            className="btn-secondary py-1.5 px-2.5 text-xs"
            aria-label="Đặt lại đồng hồ"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Contextual Quick-Launch External Links */}
      <QuickLinksStrip context="today" title="Mở nhanh bài nghe / tin tức ngoài app" />
    </div>
  );
};
