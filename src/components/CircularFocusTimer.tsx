import React from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Soft Circular Progress Ring Focus Timer (15m / 25m / quick presets)
 */
export const CircularFocusTimer: React.FC = () => {
  const { timer, t, toggleTimer, resetTimer, adjustTimerMinutes } = useApp();

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const ratio = timer.totalSeconds > 0 ? timer.remainingSeconds / timer.totalSeconds : 0;
  const dashOffset = circumference * (1 - Math.max(0, Math.min(1, ratio)));

  return (
    <section className="card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
          <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
            <circle
              cx="40"
              cy="40"
              r={radius}
              fill="none"
              className="stroke-subtle"
              strokeWidth="6"
            />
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

        <div className="min-w-0">
          <span className="inline-block text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full bg-sage-soft text-sage mb-1">
            Focus Timer
          </span>
          <div className="text-sm font-semibold text-ink truncate">{timer.label}</div>
          <p className="text-xs text-muted mt-0.5">
            {timer.running
              ? t('Đang đếm ngược nhẹ nhàng ở nền...', 'Counting down calmly in the background...')
              : t('Chọn nhanh số phút rồi bấm bắt đầu nhé', 'Pick a preset and tap start')}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {[2, 10, 15, 25].map((m) => (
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
    </section>
  );
};
