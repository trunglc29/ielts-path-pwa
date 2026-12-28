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
import { APP_NAME } from '../i18n/translations';
import { WarmupModal } from './WarmupModal';

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const Layout: React.FC = () => {
  const {
    settings,
    uiLang,
    t,
    toggleUiLang,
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

  const primaryNav = [
    { to: '/', label: t('Hôm nay', 'Today'), short: t('Hôm nay', 'Today'), icon: CalendarCheck, end: true },
    { to: '/vocab', label: t('Từ vựng SRS', 'SRS Vocab'), short: t('Từ vựng', 'Vocab'), icon: Layers },
    { to: '/grammar', label: t('Ngữ pháp', 'Grammar'), short: t('Ngữ pháp', 'Grammar'), icon: BookOpen },
    { to: '/practice', label: t('Luyện 4 kỹ năng', '4-Skill Practice'), short: t('4 kỹ năng', '4 Skills'), icon: Headphones },
    { to: '/errors', label: t('Sổ lỗi sai', 'Error Log'), short: t('Sổ lỗi', 'Errors'), icon: AlertCircle }
  ];

  const secondaryNav = [
    { to: '/progress', label: t('Lộ trình & Tiến độ', 'Roadmap & Progress'), icon: TrendingUp },
    { to: '/library', label: t('Kho nội dung & Sao lưu', 'Library & Backup'), icon: Database }
  ];

  const currentPageTitle =
    [...primaryNav, ...secondaryNav].find((item) =>
      item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to)
    )?.label ?? APP_NAME;

  const isK3 = shiftContext.effectiveShift === 'K3';
  const shiftShort =
    shiftContext.effectiveShift === 'OFF' ? t('Nghỉ', 'Off') : shiftContext.effectiveShift;

  return (
    <div className="min-h-dvh bg-paper text-ink flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-surface border-r border-line px-4 py-5 justify-between">
        <div className="space-y-6">
          {/* Brand */}
          <div className="flex items-center justify-between px-1.5 gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="./icons/icon-192.png"
                alt={APP_NAME}
                className="w-9 h-9 rounded-xl object-cover border border-sage-border shrink-0"
              />
              <div className="min-w-0">
                <div className="font-semibold text-[15px] leading-tight text-ink truncate">{APP_NAME}</div>
                <div className="text-xs text-muted truncate">
                  {settings.activeTrack === 'en-ielts'
                    ? t('A2 → B1 → IELTS', 'A2 → B1 → IELTS')
                    : t('Tiếng Trung HSK 1→4', 'Chinese HSK 1→4')}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={toggleUiLang}
                className="px-2 py-1 rounded-lg bg-subtle border border-line text-[11px] font-mono font-semibold text-ink hover:border-sage transition-colors"
                title={t('Đổi ngôn ngữ giao diện sang Tiếng Anh', 'Switch UI language to Vietnamese')}
                aria-label="Toggle UI language"
              >
                {uiLang === 'en' ? 'EN' : 'VI'}
              </button>
              <button
                onClick={toggleTheme}
                className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-subtle transition-colors"
                title={
                  settings.theme === 'dark'
                    ? t('Chuyển sang giao diện sáng', 'Switch to Light Mode')
                    : t('Chuyển sang giao diện tối (ca đêm K3)', 'Switch to Dark Mode (K3 night shift)')
                }
                aria-label="Toggle theme"
              >
                {settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Primary Nav */}
          <nav className="space-y-1" aria-label="Primary navigation">
            {primaryNav.map((item) => {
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
            {secondaryNav.map((item) => {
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
                {timer.running ? t('Tạm dừng', 'Pause') : t('Bắt đầu', 'Start')}
              </button>
              <button
                onClick={resetTimer}
                className="p-1.5 rounded-lg bg-surface border border-line text-muted hover:text-ink"
                title={t('Đặt lại đồng hồ', 'Reset timer')}
                aria-label="Reset timer"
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
              {t(`Ca ${shiftShort}`, `Shift ${shiftShort}`)}
            </span>
            <span className="inline-flex items-center gap-1 text-muted font-medium">
              <Flame className="w-3.5 h-3.5 text-blush" />
              {streak} {t('ngày', 'days')}
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header (375px - 1023px) */}
      <header className="lg:hidden sticky top-0 z-30 bg-paper/95 backdrop-blur-sm border-b border-line px-3.5 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src="./icons/icon-192.png"
            alt={APP_NAME}
            className="w-7 h-7 rounded-lg object-cover border border-sage-border shrink-0"
          />
          <span className="font-semibold text-[15px] truncate">{currentPageTitle}</span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={toggleTimer}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-mono ${
              timer.running
                ? 'bg-sage-soft border-sage-border text-sage'
                : 'bg-surface border-line text-muted'
            }`}
            title={t('Chạm để chạy/tạm dừng Focus Timer', 'Tap to start/pause Focus Timer')}
          >
            {timer.running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {formatClock(timer.remainingSeconds)}
          </button>

          <button
            onClick={toggleUiLang}
            className="px-2 py-1.5 rounded-lg bg-surface border border-line text-[11px] font-mono font-semibold text-ink"
            aria-label="Toggle UI language"
            title={t('Đổi ngôn ngữ giao diện', 'Switch UI language')}
          >
            {uiLang === 'en' ? 'EN' : 'VI'}
          </button>

          <NavLink
            to="/progress"
            className={({ isActive }) =>
              `p-1.5 rounded-lg border transition-colors ${
                isActive ? 'bg-blush-soft border-blush-border text-blush' : 'bg-surface border-line text-muted'
              }`
            }
            aria-label={t('Lộ trình và Tiến độ', 'Roadmap and Progress')}
            title={t('Lộ trình & Tiến độ', 'Roadmap & Progress')}
          >
            <TrendingUp className="w-4 h-4" />
          </NavLink>

          <NavLink
            to="/library"
            className={({ isActive }) =>
              `p-1.5 rounded-lg border transition-colors ${
                isActive ? 'bg-blush-soft border-blush-border text-blush' : 'bg-surface border-line text-muted'
              }`
            }
            aria-label={t('Kho nội dung và Sao lưu', 'Library and Backup')}
            title={t('Kho nội dung & Sao lưu', 'Library & Backup')}
          >
            <Database className="w-4 h-4" />
          </NavLink>

          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-lg bg-surface border border-line text-muted"
            aria-label="Toggle theme"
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

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/98 backdrop-blur-md border-t border-line pb-safe"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 max-w-md mx-auto">
          {primaryNav.map((item) => {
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
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`pointer-events-auto rounded-xl px-4 py-3 text-sm font-medium border shadow-sm ${
                toast.tone === 'coral'
                  ? 'bg-coral-soft border-coral-border text-coral'
                  : toast.tone === 'blush'
                    ? 'bg-blush-soft border-blush-border text-blush'
                    : 'bg-sage-soft border-sage-border text-sage'
              }`}
            >
              {toast.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
