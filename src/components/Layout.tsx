import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CalendarCheck,
  Compass,
  Database,
  Flame,
  Headphones,
  Layers,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Sun,
  TrendingUp
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { APP_NAME, APP_VERSION, localizeTimerLabel } from '../i18n/translations';
import { ShiftBadgeIcon } from './CozyArt';
import { WarmupModal } from './WarmupModal';
import { RecoveryPolishModal } from './RecoveryPolishModal';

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
    todayRecord,
    streak,
    timer,
    toggleTimer,
    resetTimer,
    zenMode,
    toggleZenMode,
    syncStatus,
    syncGistNow,
    toasts,
    warmupOpen,
    setWarmupOpen,
    recoveryOpen,
    setRecoveryOpen,
    isDarkTheme,
    isWarrior,
    isCultivation
  } = useApp();
  const location = useLocation();

  const completedIds = todayRecord?.completedStepIds ?? [];
  const zenProgressPct =
    shiftContext.steps.length > 0
      ? Math.round((shiftContext.steps.filter((s) => completedIds.includes(s.id)).length / shiftContext.steps.length) * 100)
      : 0;

  const primaryNav = [
    { to: '/', label: t('Hôm nay', 'Today'), short: t('Hôm nay', 'Today'), icon: CalendarCheck, tone: 'sage' as const, end: true },
    { to: '/vocab', label: t('Từ vựng SRS', 'SRS Vocab'), short: t('Từ vựng', 'Vocab'), icon: Layers, tone: 'sage' as const },
    { to: '/grammar', label: t('Ngữ pháp', 'Grammar'), short: t('Ngữ pháp', 'Grammar'), icon: BookOpen, tone: 'butter' as const },
    { to: '/practice', label: t('Luyện 4 kỹ năng', '4-Skill Practice'), short: t('4 kỹ năng', '4 Skills'), icon: Headphones, tone: 'blush' as const },
    {
      to: '/errors',
      label: isWarrior ? t('Báo cáo thương vong', 'Casualty Report') : t('Sổ lỗi sai', 'Error Log'),
      short: isWarrior ? t('Báo lỗi', 'Report') : t('Sổ lỗi', 'Errors'),
      icon: AlertCircle,
      tone: 'coral' as const
    }
  ];

  const secondaryNav = [
    {
      to: '/map',
      label: isCultivation
        ? t('Tiên Đồ Ải (Quest Map)', 'Realm Quest Map')
        : isWarrior
          ? t('Bản đồ Chiến dịch', 'Campaign Map')
          : t('Bản đồ Ải (Quest Map)', 'Quest Map'),
      icon: Compass
    },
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
  const hasGistSync = Boolean(settings.gistToken?.trim());
  const syncDotCls =
    syncStatus === 'syncing'
      ? 'bg-butter'
      : syncStatus === 'synced'
        ? 'bg-sage'
        : syncStatus === 'offline' || syncStatus === 'error'
          ? 'bg-coral'
          : 'bg-muted/60';
  const syncLabel =
    syncStatus === 'syncing'
      ? t('Đang đồng bộ', 'Syncing')
      : syncStatus === 'synced'
        ? t('Đã đồng bộ', 'Synced')
        : syncStatus === 'offline'
          ? t('Ngoại tuyến', 'Offline')
          : syncStatus === 'error'
            ? t('Lỗi sync', 'Sync err')
            : t('Đồng bộ ngay', 'Sync now');

  return (
    <div className="min-h-dvh text-ink flex flex-col lg:flex-row relative">
      {/* Zen Focus Mode: Thin Top Progress Strip + Compact Solid Paper Bar */}
      {zenMode && (
        <>
          <div className="fixed top-0 inset-x-0 z-40 h-1 bg-subtle" aria-hidden="true">
            <div className="h-full bg-sage" style={{ width: `${Math.max(6, zenProgressPct)}%` }} />
          </div>
          <div className="fixed top-3 right-3 z-40 flex items-center gap-1.5 rounded-full bg-surface border border-sage-border shadow-cozy-float px-3 py-1.5">
            <button
              type="button"
              onClick={toggleTimer}
              className="inline-flex items-center gap-1 text-xs font-display font-extrabold text-sage"
              title={t('Chạy / Tạm dừng đồng hồ', 'Play / Pause Focus Timer')}
            >
              {timer.running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {formatClock(timer.remainingSeconds)}
            </button>
            <span className="text-line">|</span>
            <button
              type="button"
              onClick={toggleZenMode}
              className="inline-flex items-center gap-1 text-xs font-display font-bold text-ink hover:text-coral"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              {t('Thoát Zen', 'Exit Zen')}
            </button>
          </div>
        </>
      )}

      {/* Desktop Left Sidebar (Solid Paper, Zero Blur — Hidden in Zen Focus Mode) */}
      {!zenMode && (
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 z-20 bg-surface border-r border-line px-4 py-5 justify-between">
        <div className="space-y-6">
          {/* Brand */}
          <div className="flex items-center justify-between px-1 gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="./icons/icon-192.png"
                alt={APP_NAME}
                className="w-10 h-10 rounded-2xl object-cover border border-sage-border shadow-sm shrink-0"
              />
              <div className="min-w-0">
                <div className="font-display font-extrabold text-[16px] leading-tight text-ink truncate">{APP_NAME}</div>
                <div className="text-[11px] text-muted truncate">
                  {settings.activeTrack === 'en-ielts'
                    ? 'A2 → B1 → IELTS'
                    : t('Tiếng Trung HSK 1→4', 'Chinese HSK 1→4')}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={toggleUiLang}
                className="px-2 py-1 rounded-xl bg-subtle border border-line text-[11px] font-display font-bold text-ink hover:border-sage transition-colors"
                title={t('Đổi ngôn ngữ giao diện sang Tiếng Anh', 'Switch UI language to Vietnamese')}
                aria-label="Toggle UI language"
              >
                {uiLang === 'en' ? 'EN' : 'VI'}
              </button>
              <button
                onClick={toggleTheme}
                className="p-1.5 rounded-xl bg-subtle border border-line text-muted hover:text-ink hover:border-sage transition-colors"
                title={
                  isCultivation
                    ? isDarkTheme
                      ? t('Chuyển sang Thanh Vân Ngọc Giản (Sáng)', 'Switch to Emerald Cloud Jade (Light)')
                      : t('Chuyển sang Tử Khí Tu Di (Tối)', 'Switch to Sumeru Violet Aura (Dark)')
                    : isWarrior
                      ? isDarkTheme
                        ? t('Chuyển sang Sa Trường Bình Minh (Sáng)', 'Switch to Battlefield Dawn (Light)')
                        : t('Chuyển sang Đêm Huyết Chiến (Tối)', 'Switch to Crimson Night Camp (Dark)')
                      : isDarkTheme
                        ? t('Chuyển sang Khu Vườn Ban Mai (Sáng)', 'Switch to Morning Garden (Light)')
                        : t('Chuyển sang Rừng Rêu Đêm (Tối)', 'Switch to Night Moss Forest (Dark)')
                }
                aria-label="Toggle theme"
              >
                {isDarkTheme ? <Sun className="w-4 h-4" strokeWidth={2} /> : <Moon className="w-4 h-4" strokeWidth={2} />}
              </button>
            </div>
          </div>

          {/* Primary Nav with soft pastel circular icon chips */}
          <nav className="space-y-1.5" aria-label="Primary navigation">
            {primaryNav.map((item) => {
              const Icon = item.icon;
              const chipCls =
                item.tone === 'coral'
                  ? 'bg-coral-soft text-coral'
                  : item.tone === 'blush'
                    ? 'bg-blush-soft text-blush'
                    : item.tone === 'butter'
                      ? 'bg-butter-soft text-butter-deep dark:text-butter'
                      : 'bg-sage-soft text-sage';
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-2.5 py-2 rounded-2xl text-sm font-display font-bold transition-all ${
                      isActive
                        ? 'bg-sage-soft text-sage border border-sage-border shadow-sm'
                        : 'text-muted hover:text-ink hover:bg-subtle border border-transparent'
                    }`
                  }
                >
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${chipCls}`}>
                    <Icon className="w-4 h-4" strokeWidth={2} />
                  </span>
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="border-t border-line pt-4 space-y-1.5">
            {secondaryNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-2.5 py-2 rounded-2xl text-sm font-display font-bold transition-all ${
                      isActive
                        ? 'bg-blush-soft text-blush border border-blush-border'
                        : 'text-muted hover:text-ink hover:bg-subtle border border-transparent'
                    }`
                  }
                >
                  <span className="w-7 h-7 rounded-full bg-blush-soft text-blush flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" strokeWidth={2} />
                  </span>
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>

        {/* Bottom Sidebar: Compact Focus Timer & Cute Shift + Butter Streak */}
        <div className="space-y-3 pt-4 border-t border-line">
          <div className="rounded-2xl bg-subtle border border-line p-3">
            <div className="flex items-center justify-between text-xs text-muted mb-2">
              <span className="truncate pr-2 font-medium">{localizeTimerLabel(timer.label, uiLang)}</span>
              <span className="font-display font-extrabold text-sm text-ink">{formatClock(timer.remainingSeconds)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={toggleTimer}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-surface border border-line border-b-2 text-xs font-display font-bold text-ink hover:border-sage active:translate-y-[1px] transition-all"
              >
                {timer.running ? <Pause className="w-3.5 h-3.5" strokeWidth={2} /> : <Play className="w-3.5 h-3.5" strokeWidth={2} />}
                {timer.running ? t('Tạm dừng', 'Pause') : t('Bắt đầu', 'Start')}
              </button>
              <button
                onClick={resetTimer}
                className="p-1.5 rounded-xl bg-surface border border-line text-muted hover:text-ink"
                title={t('Đặt lại đồng hồ', 'Reset timer')}
                aria-label="Reset timer"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
              <button
                onClick={toggleZenMode}
                className="p-1.5 rounded-xl bg-sage-soft border border-sage-border text-sage hover:opacity-90"
                title={t('Bật Zen Focus Mode (ẩn menu)', 'Enter Zen Focus Mode')}
                aria-label="Enter Zen Focus Mode"
              >
                <Maximize2 className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between px-1 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-display font-bold border ${
                isK3 ? 'bg-coral-soft text-coral border-coral-border' : 'bg-sage-soft text-sage border-sage-border'
              }`}
            >
              <ShiftBadgeIcon shift={shiftContext.effectiveShift} className="w-3.5 h-3.5" />
              {t(`Ca ${shiftShort}`, `Shift ${shiftShort}`)}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-butter-soft border border-butter-border text-butter-deep dark:text-butter font-display font-bold">
              <Flame className="w-3.5 h-3.5" strokeWidth={2.2} />
              {streak} {t('ngày', 'd')}
            </span>
          </div>

          {hasGistSync && (
            <button
              type="button"
              onClick={() => syncGistNow()}
              disabled={syncStatus === 'syncing'}
              className="w-full flex items-center justify-between px-3 py-1.5 rounded-2xl bg-subtle border border-line hover:border-sage-border text-[11px] font-display font-bold text-ink transition-colors"
              title={t('Bấm để đồng bộ ngay với Private GitHub Gist', 'Tap to sync now with Private GitHub Gist')}
            >
              <span className="inline-flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${syncDotCls}`} />
                <span>{syncLabel}</span>
              </span>
              <RefreshCw className={`w-3 h-3 text-muted ${syncStatus === 'syncing' ? 'animate-spin text-sage' : ''}`} />
            </button>
          )}

          {/* Compact Build Version Footer (helps verify PC & Android match the exact same PWA release) */}
          <div className="flex items-center justify-between px-1.5 pt-0.5 text-[10px] font-mono text-muted">
            <span>{APP_NAME}</span>
            <span className="px-1.5 py-0.5 rounded-md bg-subtle border border-line font-semibold text-ink/80">
              {APP_VERSION}
            </span>
          </div>
        </div>
      </aside>
      )}

      {/* Mobile Top Header (Solid Paper, Zero Blur — hidden in Zen Focus Mode) */}
      {!zenMode && (
      <header className="lg:hidden sticky top-0 z-30 bg-paper border-b border-line px-3 h-14 flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src="./icons/icon-192.png"
            alt={APP_NAME}
            className="w-8 h-8 rounded-xl object-cover border border-sage-border shrink-0"
          />
          <div className="min-w-0 flex items-center gap-1.5">
            <span className="font-display font-extrabold text-[15px] truncate">{currentPageTitle}</span>
            <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-md bg-subtle border border-line text-muted shrink-0">
              {APP_VERSION}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {hasGistSync && (
            <button
              type="button"
              onClick={() => syncGistNow()}
              disabled={syncStatus === 'syncing'}
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-full bg-surface border border-line text-[10px] font-display font-bold text-ink"
              title={syncLabel}
              aria-label={syncLabel}
            >
              <span className={`w-2 h-2 rounded-full ${syncDotCls}`} />
              <span className="hidden xs:inline">{syncLabel}</span>
            </button>
          )}
          <button
            onClick={toggleTimer}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-[11px] font-display font-bold ${
              timer.running
                ? 'bg-sage-soft border-sage-border text-sage'
                : 'bg-surface border-line text-muted'
            }`}
            title={t('Chạm để chạy/tạm dừng Focus Timer', 'Tap to start/pause Focus Timer')}
          >
            {timer.running ? <Pause className="w-3 h-3" strokeWidth={2.2} /> : <Play className="w-3 h-3" strokeWidth={2.2} />}
            {formatClock(timer.remainingSeconds)}
          </button>

          <button
            onClick={toggleUiLang}
            className="px-2 py-1.5 rounded-xl bg-surface border border-line text-[11px] font-display font-bold text-ink"
            aria-label="Toggle UI language"
            title={t('Đổi ngôn ngữ giao diện', 'Switch UI language')}
          >
            {uiLang === 'en' ? 'EN' : 'VI'}
          </button>

          <NavLink
            to="/map"
            className={({ isActive }) =>
              `p-2 rounded-xl border transition-colors ${
                isActive ? 'bg-sage-soft border-sage-border text-sage' : 'bg-surface border-line text-muted'
              }`
            }
            aria-label={t('Bản đồ Ải', 'Quest Map')}
            title={t('Bản đồ Ải (Quest Map)', 'Quest Map')}
          >
            <Compass className="w-4 h-4" strokeWidth={2} />
          </NavLink>

          <NavLink
            to="/progress"
            className={({ isActive }) =>
              `p-2 rounded-xl border transition-colors ${
                isActive ? 'bg-blush-soft border-blush-border text-blush' : 'bg-surface border-line text-muted'
              }`
            }
            aria-label={t('Lộ trình và Tiến độ', 'Roadmap and Progress')}
            title={t('Lộ trình & Tiến độ', 'Roadmap & Progress')}
          >
            <TrendingUp className="w-4 h-4" strokeWidth={2} />
          </NavLink>

          <NavLink
            to="/library"
            className={({ isActive }) =>
              `p-2 rounded-xl border transition-colors ${
                isActive ? 'bg-blush-soft border-blush-border text-blush' : 'bg-surface border-line text-muted'
              }`
            }
            aria-label={t('Kho nội dung và Sao lưu', 'Library and Backup')}
            title={t('Kho nội dung & Sao lưu', 'Library & Backup')}
          >
            <Database className="w-4 h-4" strokeWidth={2} />
          </NavLink>

          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-xl bg-surface border border-line text-muted"
            aria-label="Toggle theme"
          >
            {isDarkTheme ? <Sun className="w-4 h-4" strokeWidth={2} /> : <Moon className="w-4 h-4" strokeWidth={2} />}
          </button>
        </div>
      </header>
      )}

      {/* Main Study Canvas — Spacious PC Bento (max-w-6xl), Clean Centered Zen Mode */}
      <main className={`relative z-10 flex-1 ${zenMode ? 'pb-12 pt-10' : 'lg:pl-64 pb-28 lg:pb-12'}`}>
        <div className={`${zenMode ? 'max-w-[920px]' : 'max-w-6xl'} mx-auto px-4 sm:px-6 pt-5 sm:pt-7`}>
          <Outlet />
        </div>
      </main>

      {/* Solid Floating Rounded-3xl Pill Bottom Navigation Bar on Android (Zero GPU Blur, hidden in Zen Mode) */}
      {!zenMode && (
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 px-3 pb-safe pointer-events-none">
        <nav
          className={`pointer-events-auto max-w-md mx-auto mb-2 ${isWarrior ? 'rounded-2xl' : 'rounded-3xl'} bg-surface border border-line shadow-cozy-float px-1.5 py-1.5`}
          aria-label="Mobile navigation"
        >
          <div className="grid grid-cols-5 gap-0.5">
            {primaryNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex flex-col items-center justify-center py-1.5 px-1 gap-0.5 rounded-2xl text-[11px] font-display font-bold transition-all min-h-[48px] min-w-[44px] active:scale-95 ${
                      isActive ? 'text-sage' : 'text-muted'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`px-3.5 py-1 rounded-full transition-colors ${
                          isActive ? 'bg-sage-soft text-sage' : ''
                        }`}
                      >
                        <Icon className="w-[19px] h-[19px]" strokeWidth={2} />
                      </span>
                      <span className="truncate max-w-full leading-tight">{item.short}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>
      </div>
      )}

      {/* Warmup & Recovery Polish Modals */}
      {warmupOpen && <WarmupModal onClose={() => setWarmupOpen(false)} />}
      {recoveryOpen && <RecoveryPolishModal onClose={() => setRecoveryOpen(false)} />}

      {/* Calm Cozy Toasts */}
      {toasts.length > 0 && (
        <div className="fixed bottom-24 lg:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-50 space-y-2 pointer-events-none">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`pointer-events-auto rounded-2xl px-4 py-3 text-sm font-display font-bold border shadow-cozy ${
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
