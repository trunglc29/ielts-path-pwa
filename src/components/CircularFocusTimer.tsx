import React from 'react';
import { Clock, Link2, Pause, Play, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { localizeTimerLabel } from '../i18n/translations';

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Soft Circular Progress Ring Focus Timer with Auto-Chain across daily steps
 * and cumulative study hours indicator (500–800h milestone).
 */
export const CircularFocusTimer: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { timer, cumulativeHours, uiLang, t, toggleTimer, resetTimer, adjustTimerMinutes, toggleAutoChain } = useApp();

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const ratio = timer.totalSeconds > 0 ? timer.remainingSeconds / timer.totalSeconds : 0;
  const dashOffset = circumference * (1 - Math.max(0, Math.min(1, ratio)));

  return (
    <section className="card p-4 sm:p-5 space-y-3.5">
      <div className={`flex flex-col ${compact ? 'gap-3.5' : 'sm:flex-row sm:items-center justify-between gap-4'}`}>
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
              <circle cx="40" cy="40" r={radius} fill="none" className="stroke-subtle" strokeWidth="6" />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                className={timer.running ? 'stroke-sage' : 'stroke-blush'}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 0.5s ease' }}
              />
            </svg>
            <span className="absolute font-display font-extrabold text-[15px] tracking-tight text-ink">
              {formatClock(timer.remainingSeconds)}
            </span>
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-block text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full bg-sage-soft text-sage">
                {t('Đồng hồ tập trung', 'Focus Timer')}
              </span>
              <button
                type="button"
                onClick={toggleAutoChain}
                className={`inline-flex items-center gap-1 text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full border transition-colors ${
                  timer.autoChain
                    ? 'bg-blush-soft border-blush-border text-blush'
                    : 'bg-subtle border-line text-muted'
                }`}
                title={t('Tự động chuyển sang chặng kế tiếp khi hết giờ', 'Automatically chain to the next daily step when timer ends')}
              >
                <Link2 className="w-3 h-3" />
                {timer.autoChain ? t('Tự nối chặng: BẬT', 'Auto-Chain: ON') : t('Tự nối chặng: TẮT', 'Auto-Chain: OFF')}
              </button>
            </div>
            <div className="text-sm font-bold text-ink truncate">{localizeTimerLabel(timer.label, uiLang)}</div>
            <p className="text-xs text-muted">
              {timer.running
                ? t('Đang đếm ngược nhẹ nhàng ở nền...', 'Counting down calmly in the background...')
                : t('Bấm học từng chặng để tự động nối tiếp đồng hồ nhé', 'Start any step to auto-chain timers smoothly')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[5, 15, 20, 30].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => adjustTimerMinutes(m)}
              className={`px-3 py-1.5 rounded-full text-xs font-display font-bold border transition-all active:scale-95 ${
                Math.round(timer.totalSeconds / 60) === m
                  ? 'bg-butter-soft border-butter-border text-butter-deep dark:text-butter'
                  : 'bg-subtle border-line text-muted hover:text-ink'
              }`}
            >
              {m}
              {t('p', 'm')}
            </button>
          ))}

          <button type="button" onClick={toggleTimer} className="btn-primary py-2 px-3.5 text-xs">
            {timer.running ? <Pause className="w-3.5 h-3.5" strokeWidth={2.2} /> : <Play className="w-3.5 h-3.5" strokeWidth={2.2} />}
            {timer.running ? t('Tạm dừng', 'Pause') : t('Bắt đầu', 'Start')}
          </button>

          <button
            type="button"
            onClick={resetTimer}
            className="btn-secondary py-2 px-2.5 text-xs"
            aria-label="Reset timer"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Cumulative Real Study Hours toward 500–800h milestone */}
      <div className="pt-3 border-t border-line flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 text-muted">
          <Clock className="w-3.5 h-3.5 text-sage shrink-0" />
          <span>
            {t('Tổng giờ học thực tế tích lũy:', 'Cumulative real study hours:')}{' '}
            <strong className="font-display text-ink">{cumulativeHours.totalHours}h</strong>
            <span className="ml-1">
              ({t('Học chủ động', 'Active')} {Math.round(((cumulativeHours.totalMinutes - cumulativeHours.immersionMinutes) / 60) * 10) / 10}h + Immersion {Math.round((cumulativeHours.immersionMinutes / 60) * 10) / 10}h)
            </span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-28 h-2 rounded-full bg-subtle overflow-hidden">
            <div className="progress-fill-sage" style={{ width: `${Math.max(cumulativeHours.totalHours > 0 ? 4 : 0, cumulativeHours.progressPct)}%` }} />
          </div>
          <span className="font-display font-bold text-[11px] text-sage">
            {t('Mục tiêu 500–800h', '500–800h goal')}
          </span>
        </div>
      </div>
    </section>
  );
};
