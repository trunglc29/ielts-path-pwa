import React, { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  AlertCircle,
  BatteryCharging,
  BookOpen,
  CalendarCheck,
  Compass,
  Database,
  Flame,
  Headphones,
  Layers,
  Leaf,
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
import { APP_NAME } from '../i18n/translations';
import { ShiftBadgeIcon } from './CozyArt';
import { WarmupModal } from './WarmupModal';
import { RecoveryPolishModal } from './RecoveryPolishModal';
import { NatureAtmosphereBackdrop } from './NatureAtmosphereBackdrop';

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
    zenMode,
    toggleZenMode,
    syncStatus,
    syncGistNow,
    toasts,
    warmupOpen,
    setWarmupOpen,
    recoveryOpen,
    setRecoveryOpen,
    resolvedAtmosphere,
    effectiveMotionEnabled,
    ecoModeActive,
    isTabVisible,
    toggleMotionEnabled
  } = useApp();
  const location = useLocation();

  // Auto-Zen Study Lock: freeze all background nature motion inside active study sessions
  const studyLocked =
    ['/vocab', '/grammar', '/practice'].some((p) => location.pathname.startsWith(p)) ||
    warmupOpen ||
    recoveryOpen ||
    zenMode;

  useEffect(() => {
    document.documentElement.classList.toggle('study-lock', studyLocked);
    return () => {
      document.documentElement.classList.remove('study-lock');
    };
  }, [studyLocked]);

  const primaryNav = [
    { to: '/', label: t('Hôm nay', 'Today'), short: t('Hôm nay', 'Today'), icon: CalendarCheck, tone: 'sage' as const, end: true },
    { to: '/vocab', label: t('Từ vựng SRS', 'SRS Vocab'), short: t('Từ vựng', 'Vocab'), icon: Layers, tone: 'sage' as const },
    { to: '/grammar', label: t('Ngữ pháp', 'Grammar'), short: t('Ngữ pháp', 'Grammar'), icon: BookOpen, tone: 'butter' as const },
    { to: '/practice', label: t('Luyện 4 kỹ năng', '4-Skill Practice'), short: t('4 kỹ năng', '4 Skills'), icon: Headphones, tone: 'blush' as const },
    { to: '/errors', label: t('Sổ lỗi sai', 'Error Log'), short: t('Sổ lỗi', 'Errors'), icon: AlertCircle, tone: 'coral' as const }
  ];

  const secondaryNav = [
    { to: '/map', label: t('Bản đồ Ải (Quest Map)', 'Quest Map'), icon: Compass },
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
      ? 'bg-butter animate-pulse'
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
      {/* Living Botanical Nature Atmosphere (auto-unmounts in Eco Mode or Study Lock) */}
      <NatureAtmosphereBackdrop
        atmosphere={resolvedAtmosphere}
        activeMotion={effectiveMotionEnabled && isTabVisible}
        studyLocked={studyLocked}
      />

      {/* Zen Focus Mode Floating Compact Bar */}
      {zenMode && (
        <div className="eco-solid-nav fixed top-3 right-3 z-40 flex items-center gap-1.5 rounded-full bg-surface/95 backdrop-blur-md border border-sage-border shadow-cozy-float px-3 py-1.5">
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
      )}

      {/* Desktop Left Sidebar (Hidden in Zen Focus Mode) */}
      {!zenMode && (
      <aside className="eco-solid-nav hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 z-20 bg-surface/95 backdrop-blur-sm border-r border-line px-4 py-5 justify-between">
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
                onClick={toggleMotionEnabled}
                className={`p-1.5 rounded-xl border transition-colors ${
                  ecoModeActive
                    ? 'bg-butter-soft border-butter-border text-butter-deep dark:text-butter'
                    : 'bg-sage-soft border-sage-border text-sage'
                }`}
                title={
                  ecoModeActive
                    ? t('Đang bật Tiết kiệm pin (Eco Mode) — bấm để bật Sống động', 'Eco Battery-Saver ON — click for Living Motion')
                    : t('Đang bật Sống động — bấm để bật Tiết kiệm pin (Eco)', 'Living Motion ON — click for Eco Battery-Saver')
                }
                aria-label="Toggle motion and battery eco mode"
              >
                {ecoModeActive ? <BatteryCharging className="w-4 h-4" strokeWidth={2} /> : <Leaf className="w-4 h-4" strokeWidth={2} />}
              </button>
              <button
                onClick={toggleTheme}
                className="p-1.5 rounded-xl text-muted hover:text-ink hover:bg-subtle transition-colors"
                title={
                  resolvedAtmosphere === 'night'
                    ? t('Chuyển sang ánh sáng ban ngày', 'Switch to Daytime Atmosphere')
                    : t('Chuyển sang Rừng đêm (ca đêm K3)', 'Switch to Starry Forest Night Mode')
                }
                aria-label="Toggle theme"
              >
                {resolvedAtmosphere === 'night' ? <Sun className="w-4 h-4" strokeWidth={2} /> : <Moon className="w-4 h-4" strokeWidth={2} />}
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
              <span className="truncate pr-2 font-medium">{timer.label}</span>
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
        </div>
      </aside>
      )}

      {/* Mobile Top Header (375px - 1023px, hidden in Zen Focus Mode) */}
      {!zenMode && (
      <header className="eco-solid-nav lg:hidden sticky top-0 z-30 bg-paper/90 backdrop-blur-md border-b border-line/80 px-3 h-14 flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src="./icons/icon-192.png"
            alt={APP_NAME}
            className="w-8 h-8 rounded-xl object-cover border border-sage-border shrink-0"
          />
          <span className="font-display font-extrabold text-[15px] truncate">{currentPageTitle}</span>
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
            onClick={toggleMotionEnabled}
            className={`p-1.5 rounded-xl border transition-colors ${
              ecoModeActive
                ? 'bg-butter-soft border-butter-border text-butter-deep dark:text-butter'
                : 'bg-sage-soft border-sage-border text-sage'
            }`}
            aria-label="Toggle Eco Mode"
            title={ecoModeActive ? t('Tiết kiệm pin (Eco)', 'Eco Mode ON') : t('Sống động (Motion ON)', 'Living Motion ON')}
          >
            {ecoModeActive ? <BatteryCharging className="w-4 h-4" strokeWidth={2} /> : <Leaf className="w-4 h-4" strokeWidth={2} />}
          </button>

          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-xl bg-surface border border-line text-muted"
            aria-label="Toggle theme"
          >
            {resolvedAtmosphere === 'night' ? <Sun className="w-4 h-4" strokeWidth={2} /> : <Moon className="w-4 h-4" strokeWidth={2} />}
          </button>
        </div>
      </header>
      )}

      {/* Main Study Canvas */}
      <main className={`relative z-10 flex-1 ${zenMode ? 'pb-12 pt-10' : 'lg:pl-64 pb-28 lg:pb-12'}`}>
        <div className={`${zenMode ? 'max-w-[920px]' : 'max-w-[840px]'} mx-auto px-4 sm:px-6 pt-5 sm:pt-7`}>
          <Outlet />
        </div>
      </main>

      {/* Floating Rounded-3xl Pill Bottom Navigation Bar on Android (hidden in Zen Mode) */}
      {!zenMode && (
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 px-3 pb-safe pointer-events-none">
        <nav
          className="eco-solid-nav pointer-events-auto max-w-md mx-auto mb-2 rounded-3xl bg-surface/92 backdrop-blur-md border border-line/90 shadow-cozy-float px-1.5 py-1.5"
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
