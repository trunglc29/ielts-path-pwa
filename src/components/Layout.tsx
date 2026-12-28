import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CalendarCheck,
  Database,
  Flame,
  Headphones,
  Layers,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
  TrendingUp
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WarmupModal } from './WarmupModal';

const PRIMARY_NAV = [
  { to: '/', label: 'Hôm nay', short: 'Hôm nay', icon: CalendarCheck, end: true },
  { to: '/vocab', label: 'Từ vựng SRS', short: 'Từ vựng', icon: Layers },
  { to: '/grammar', label: 'Ngữ pháp', short: 'Ngữ pháp', icon: BookOpen },
  { to: '/practice', label: 'Luyện 4 kỹ năng', short: '4 kỹ năng', icon: Headphones },
  { to: '/errors', label: 'Sổ lỗi sai', short: 'Sổ lỗi', icon: AlertCircle }
];

const SECONDARY_NAV = [
  { to: '/progress', label: 'Lộ trình & Tiến độ', icon: TrendingUp },
  { to: '/library', label: 'Kho nội dung & Sao lưu', icon: Database }
];

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const Layout: React.FC = () => {
  const {
    settings,
    toggleTheme,
    shiftContext,
    streak,
    timer,
    toggleTimer,
    resetTimer,
    toasts,
    warmupOpen,
    setWarmupOpen
  } = useApp();
  const location = useLocation();

  const currentPageTitle =
    [...PRIMARY_NAV, ...SECONDARY_NAV].find((item) =>
      item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to)
    )?.label ?? 'Lộ Trình 7.5';

  const isK3 = shiftContext.effectiveShift === 'K3';

  return (
    <div className="min-h-dvh bg-paper text-ink flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-surface border-r border-line px-4 py-5 justify-between">
        <div className="space-y-6">
          {/* Brand */}
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2.5">
              <img
                src="./icons/icon-192.png"
                alt="Lộ Trình 7.5"
                className="w-9 h-9 rounded-xl object-cover border border-sage-border shrink-0"
              />
              <div>
                <div className="font-semibold text-[15px] leading-tight text-ink">Lộ Trình 7.5</div>
                <div className="text-xs text-muted">
                  {settings.activeTrack === 'en-ielts' ? 'A2 → B1 → IELTS 7.5' : 'Tiếng Trung HSK 1→4'}
                </div>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-muted hover:text-ink hover:bg-subtle transition-colors"
              title={settings.theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối (ca đêm K3)'}
              aria-label="Đổi giao diện sáng tối"
            >
              {settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          {/* Primary Nav */}
          <nav className="space-y-1" aria-label="Điều hướng chính">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-sage-soft text-sage border border-sage-border'
                        : 'text-muted hover:text-ink hover:bg-subtle border border-transparent'
                    }`
                  }
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="border-t border-line pt-4 space-y-1">
            {SECONDARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blush-soft text-blush border border-blush-border'
                        : 'text-muted hover:text-ink hover:bg-subtle border border-transparent'
                    }`
                  }
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>

        {/* Bottom Sidebar: Compact Focus Timer & Shift Badge */}
        <div className="space-y-3 pt-4 border-t border-line">
          <div className="rounded-xl bg-subtle border border-line p-3">
            <div className="flex items-center justify-between text-xs text-muted mb-1.5">
              <span className="truncate pr-2">{timer.label}</span>
              <span className="font-mono font-medium text-ink">{formatClock(timer.remainingSeconds)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={toggleTimer}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-surface border border-line text-xs font-medium text-ink hover:border-sage"
              >
                {timer.running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {timer.running ? 'Tạm dừng' : 'Bắt đầu'}
              </button>
              <button
                onClick={resetTimer}
                className="p-1.5 rounded-lg bg-surface border border-line text-muted hover:text-ink"
                title="Đặt lại đồng hồ"
                aria-label="Đặt lại đồng hồ"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between px-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium ${
                isK3 ? 'bg-coral-soft text-coral border border-coral-border' : 'bg-sage-soft text-sage border border-sage-border'
              }`}
            >
              Ca {shiftContext.effectiveShift === 'OFF' ? 'Nghỉ' : shiftContext.effectiveShift}
            </span>
            <span className="inline-flex items-center gap-1 text-muted font-medium">
              <Flame className="w-3.5 h-3.5 text-blush" />
              {streak} ngày
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header (375px - 1023px) */}
      <header className="lg:hidden sticky top-0 z-30 bg-paper/95 backdrop-blur-sm border-b border-line px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src="./icons/icon-192.png"
            alt="Lộ Trình 7.5"
            className="w-7 h-7 rounded-lg object-cover border border-sage-border shrink-0"
          />
          <span className="font-semibold text-[15px] truncate">{currentPageTitle}</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Compact running timer pill on mobile */}
          <button
            onClick={toggleTimer}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-mono ${
              timer.running
                ? 'bg-sage-soft border-sage-border text-sage'
                : 'bg-surface border-line text-muted'
            }`}
            title="Chạm để chạy/tạm dừng Focus Timer"
          >
            {timer.running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {formatClock(timer.remainingSeconds)}
          </button>

          <NavLink
            to="/progress"
            className={({ isActive }) =>
              `p-2 rounded-lg border transition-colors ${
                isActive ? 'bg-blush-soft border-blush-border text-blush' : 'bg-surface border-line text-muted'
              }`
            }
            aria-label="Lộ trình và Tiến độ"
            title="Lộ trình & Tiến độ"
          >
            <TrendingUp className="w-4 h-4" />
          </NavLink>

          <NavLink
            to="/library"
            className={({ isActive }) =>
              `p-2 rounded-lg border transition-colors ${
                isActive ? 'bg-blush-soft border-blush-border text-blush' : 'bg-surface border-line text-muted'
              }`
            }
            aria-label="Kho nội dung và Sao lưu"
            title="Kho nội dung & Sao lưu"
          >
            <Database className="w-4 h-4" />
          </NavLink>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-surface border border-line text-muted"
            aria-label="Đổi giao diện sáng tối"
          >
            {settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Study Canvas */}
      <main className="flex-1 lg:pl-64 pb-24 lg:pb-12">
        <div className="max-w-[840px] mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar (1-hand thumb friendly) */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/98 backdrop-blur-md border-t border-line pb-safe"
        aria-label="Thanh điều hướng di động"
      >
        <div className="grid grid-cols-5 max-w-md mx-auto">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center py-2 px-1 gap-0.5 text-[11px] font-medium transition-colors min-h-[56px] ${
                    isActive ? 'text-sage' : 'text-muted'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`px-3 py-1 rounded-full transition-colors ${
                        isActive ? 'bg-sage-soft' : ''
                      }`}
                    >
                      <Icon className="w-[19px] h-[19px]" />
                    </span>
                    <span className="truncate max-w-full">{item.short}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Warmup Modal */}
      {warmupOpen && <WarmupModal onClose={() => setWarmupOpen(false)} />}

      {/* Calm Toasts */}
      {toasts.length > 0 && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-50 space-y-2 pointer-events-none">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`pointer-events-auto rounded-xl px-4 py-3 text-sm font-medium border shadow-sm ${
                t.tone === 'coral'
                  ? 'bg-coral-soft border-coral-border text-coral'
                  : t.tone === 'blush'
                    ? 'bg-blush-soft border-blush-border text-blush'
                    : 'bg-sage-soft border-sage-border text-sage'
              }`}
            >
              {t.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
