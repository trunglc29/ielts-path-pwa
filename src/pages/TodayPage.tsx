import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  Download,
  Flame,
  Layers,
  Maximize2,
  Palette,
  Shield,
  ShieldAlert,
  Sparkles,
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
  ScholarAvatarArt,
  ShiftBadgeIcon,
  SproutProgressArt
} from '../components/CozyArt';
import { BOTANICAL_SPECIES, BotanicalPlantArt, ShiftPostcardBanner } from '../components/BotanicalIllustrations';
import {
  SkinModeToggle,
  VanguardStandardArt,
  WARRIOR_ARMORY_ITEMS,
  WarriorArmoryArt,
  WarriorAvatarArt,
  WarriorCampfireArt,
  WarriorShiftBanner
} from '../components/WarriorIllustrations';
import {
  CultivationAvatarArt,
  CultivationCampfireArt,
  CultivationProgressLotusArt,
  CultivationShiftBanner,
  CultivationTreasureArt
} from '../components/CultivationIllustrations';
import { CompanionHeroStrip } from '../components/CompanionPanel';
import { formatStudyDate } from '../i18n/translations';
import type { ShiftCode, ShiftDayRecord } from '../types/models';
import { SHIFT_META } from '../utils/shiftEngine';
import { getScholarAvatarTier, MAX_RPG_LEVEL } from '../utils/rpgEngine';
import {
  BOTANICAL_THEMES,
  CULTIVATION_THEMES,
  getWarriorAvatarTier,
  WARRIOR_CHAPTER_META,
  WARRIOR_THEMES
} from '../utils/botanicalThemes';
import {
  CULTIVATION_CHAPTER_META,
  getCultivationRealm,
  RTOC_TREASURES
} from '../data/rtocCultivationData';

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
    skinMode,
    isWarrior,
    isCultivation,
    setSkinMode,
    botanicalTheme,
    warriorTheme,
    cultivationTheme,
    zenMode,
    setBotanicalTheme,
    setWarriorTheme,
    setCultivationTheme,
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

  const allShiftDays = useLiveQuery(() => db.shiftDays.toArray(), [], [] as ShiftDayRecord[]);

  // Shared 12-week unlock count for Right-Column Garden / Eastern Armory Bento Preview
  const unlockedCollectionCount = useMemo(() => {
    const activeDates = allShiftDays
      .filter((r) => r.completedSession || r.completedStepIds.length > 0 || r.reviewedVocabToday > 0 || (r.immersionMinutes ?? 0) >= 10)
      .map((r) => r.date);
    if (activeDates.length === 0) return 1;
    const weekBuckets = new Map<string, number>();
    for (const dt of activeDates) {
      const d = new Date(`${dt}T12:00:00`);
      const key = String(Math.floor(d.getTime() / (7 * 86400 * 1000)));
      weekBuckets.set(key, (weekBuckets.get(key) ?? 0) + 1);
    }
    const fullWeeks = Array.from(weekBuckets.values()).filter((cnt) => cnt >= 4).length;
    return Math.min(12, Math.max(1, fullWeeks + 1));
  }, [allShiftDays]);

  const previewIndices = useMemo(() => {
    const start = Math.max(0, unlockedCollectionCount - 3);
    return [start, Math.min(11, start + 1), Math.min(11, start + 2)].filter((v, i, a) => a.indexOf(v) === i);
  }, [unlockedCollectionCount]);

  const completedIds = todayRecord?.completedStepIds ?? [];
  const completedStepsCount = shiftContext.steps.filter((s) => completedIds.includes(s.id)).length;
  const totalSteps = shiftContext.steps.length;
  const progressPct = totalSteps > 0 ? Math.round((completedStepsCount / totalSteps) * 100) : 0;
  const nextStep = shiftContext.steps.find((s) => !completedIds.includes(s.id)) ?? shiftContext.steps[0];
  const isAllDone = totalSteps > 0 && completedStepsCount === totalSteps;
  const isK3 = shiftContext.effectiveShift === 'K3';
  const currentDayType = todayRecord?.dayType ?? settings.todayDayType;
  const isFastTrack = shiftContext.intensityMode === 'fast-track';

  const cultivationRealm = useMemo(
    () => getCultivationRealm(rpgState.activeLevel),
    [rpgState.activeLevel]
  );
  const avatarTier = isWarrior
    ? getWarriorAvatarTier(rpgState.activeLevel)
    : getScholarAvatarTier(rpgState.activeLevel);
  const needsRecovery = rpgState.activeLevel < rpgState.peakLevel || memoryShield.rustyCount > 0;
  const avatarMood =
    memoryShield.hp < 50 || needsRecovery
      ? 'droopy'
      : weeklyLevelDelta >= 0 && memoryShield.hp >= 75
        ? 'radiant'
        : 'steady';

  const handleToggleStep = async (stepId: string, minutes: number) => {
    const wasDone = completedIds.includes(stepId);
    if (!wasDone && completedStepsCount + 1 < totalSteps) {
      showToast(
        isCultivation
          ? t('☯️ Xong 1 chặng tu luyện! Tiếp tục tinh tiến nhé.', '☯️ Step refined! Continue your Dao path.')
          : isWarrior
            ? t('⚔️ Chiếm lĩnh thành công! Tiến sang chặng tiếp theo.', '⚔️ Sector secured! Advance to the next step.')
            : t('Xong 1 chặng rồi! Cứ thong thả bước tiếp nhé.', '1 step done! Keep the gentle rhythm.'),
        'sage'
      );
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
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs text-muted">{formatStudyDate(todayStr, uiLang)}</p>
            <button
              type="button"
              onClick={() => navigate('/map')}
              className="text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full bg-sage-soft text-sage border border-sage-border hover:opacity-90"
            >
              {isCultivation
                ? uiLang === 'en'
                  ? CULTIVATION_CHAPTER_META[levelGate.highestUnlockedStage].shortEn
                  : CULTIVATION_CHAPTER_META[levelGate.highestUnlockedStage].shortVi
                : isWarrior
                  ? uiLang === 'en'
                    ? WARRIOR_CHAPTER_META[levelGate.highestUnlockedStage].shortEn
                    : WARRIOR_CHAPTER_META[levelGate.highestUnlockedStage].shortVi
                  : levelGate.highestUnlockedStage === 1
                    ? t('Chương 1 · A2 → B1', 'Ch.1 · A2 → B1')
                    : levelGate.highestUnlockedStage === 2
                      ? t('Chương 2 · B1 → 6.0', 'Ch.2 · B1 → 6.0')
                      : t('Chương 3 · 6.0 → 7.5+', 'Ch.3 · 6.0 → 7.5+')}
            </button>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink mt-0.5">
            {isK3
              ? isCultivation
                ? t('Tĩnh Tọa Ca Đêm · Ca K3', 'Night Meditation · Shift K3')
                : isWarrior
                  ? t('Doanh trại dưỡng quân · Ca K3', 'Night Garrison · Shift K3')
                  : t('Lửa trại ca đêm K3', 'K3 Campfire Night')
              : isCultivation
                ? t('Tĩnh Thất Tu Luyện', 'Dao Sanctuary · Today')
                : isWarrior
                  ? t('Soái Phủ Hôm Nay', 'Today Command')
                  : t('Hôm nay', 'Today')}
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
            className="p-2 rounded-full bg-surface border border-line text-muted hover:text-sage hover:border-sage-border min-w-[36px] min-h-[36px] flex items-center justify-center"
            title={t('Bật Zen Focus Mode (ẩn thanh điều hướng)', 'Toggle Zen Focus Mode')}
            aria-label="Toggle Zen Focus Mode"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Prominent 1-Tap Tri-Skin Switcher + 6-Theme Palette Bar (Clean, Zero Clutter) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SkinModeToggle skinMode={skinMode} onChange={setSkinMode} uiLang={uiLang} />

        {isCultivation ? (
          <div className="inline-flex flex-wrap items-center gap-1 rounded-2xl bg-surface border border-line p-1 shadow-cozy">
            <button
              type="button"
              onClick={() => setCultivationTheme('auto')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-display font-bold transition-colors ${
                cultivationTheme === 'auto'
                  ? 'bg-sage-soft text-sage border border-sage-border'
                  : 'text-muted hover:text-ink border border-transparent'
              }`}
              title={t(
                'Tự động đổi Sáng/Tối riêng cho Tu tiên: Sáng (06:00–19:00) · Tối (19:00–06:00 & ca K3)',
                'Auto Light/Dark for Cultivation: Light (06:00–19:00) · Dark (19:00–06:00 & Shift K3)'
              )}
            >
              <Palette className="w-3 h-3 shrink-0" />
              <span>{t('Tự động', 'Auto')}</span>
            </button>

            {CULTIVATION_THEMES.map((th) => {
              const active = cultivationTheme === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setCultivationTheme(th.id)}
                  className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-xl text-[11px] font-display font-bold transition-colors ${
                    active
                      ? 'bg-sage-soft text-sage border border-sage-border'
                      : 'text-muted hover:text-ink border border-transparent'
                  }`}
                  title={uiLang === 'en' ? th.nameEn : th.nameVi}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-line shrink-0"
                    style={{ background: th.swatches[1], boxShadow: `inset 0 0 0 2px ${th.swatches[0]}` }}
                  />
                  <span className="hidden xl:inline">{uiLang === 'en' ? th.shortEn : th.shortVi}</span>
                </button>
              );
            })}
          </div>
        ) : isWarrior ? (
          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-surface border border-line p-1 shadow-cozy">
            <button
              type="button"
              onClick={() => setWarriorTheme('auto')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-display font-bold transition-colors ${
                warriorTheme === 'auto'
                  ? 'bg-sage-soft text-sage border border-sage-border'
                  : 'text-muted hover:text-ink border border-transparent'
              }`}
              title={t(
                'Tự động đổi Sáng/Tối riêng cho Chiến binh: Sáng (06:00–19:00) · Tối (19:00–06:00 & ca K3)',
                'Auto Light/Dark for Warrior: Light (06:00–19:00) · Dark (19:00–06:00 & Shift K3)'
              )}
            >
              <Palette className="w-3 h-3 shrink-0" />
              <span>{t('Tự động', 'Auto')}</span>
            </button>

            {WARRIOR_THEMES.map((th) => {
              const active = warriorTheme === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setWarriorTheme(th.id)}
                  className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-display font-bold transition-colors ${
                    active
                      ? 'bg-sage-soft text-sage border border-sage-border'
                      : 'text-muted hover:text-ink border border-transparent'
                  }`}
                  title={uiLang === 'en' ? th.nameEn : th.nameVi}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-line shrink-0"
                    style={{ background: th.swatches[1], boxShadow: `inset 0 0 0 2px ${th.swatches[0]}` }}
                  />
                  <span className="hidden xl:inline">{uiLang === 'en' ? th.shortEn : th.shortVi}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="inline-flex flex-wrap items-center gap-1 rounded-2xl bg-surface border border-line p-1 shadow-cozy">
            <button
              type="button"
              onClick={() => setBotanicalTheme('auto')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-display font-bold transition-colors ${
                botanicalTheme === 'auto'
                  ? 'bg-sage-soft text-sage border border-sage-border'
                  : 'text-muted hover:text-ink border border-transparent'
              }`}
              title={t(
                'Tự động đổi Sáng/Tối riêng cho Thiên nhiên: Sáng theo ca (06:00–19:00) · Tối (19:00–06:00 & ca K3)',
                'Auto Light/Dark for Botanical: Light by shift (06:00–19:00) · Dark (19:00–06:00 & Shift K3)'
              )}
            >
              <Palette className="w-3 h-3 shrink-0" />
              <span>{t('Tự động', 'Auto')}</span>
            </button>

            {BOTANICAL_THEMES.map((th) => {
              const active = botanicalTheme === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setBotanicalTheme(th.id)}
                  className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-xl text-[11px] font-display font-bold transition-colors ${
                    active
                      ? 'bg-sage-soft text-sage border border-sage-border'
                      : 'text-muted hover:text-ink border border-transparent'
                  }`}
                  title={uiLang === 'en' ? th.nameEn : th.nameVi}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-line shrink-0"
                    style={{ background: th.swatches[1], boxShadow: `inset 0 0 0 2px ${th.swatches[0]}` }}
                  />
                  <span className="hidden xl:inline">{uiLang === 'en' ? th.shortEn : th.shortVi}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Notices (Full-Width Above Bento Grid when active) */}
      {inactivityNotice && (
        <div
          className={`${isWarrior ? 'rounded-xl' : 'rounded-3xl'} px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 border shadow-cozy ${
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
                  `Bạn gián đoạn ${inactivityNotice.missedDays} ngày → giảm -${inactivityNotice.decayApplied.toFixed(1)} Lv và có ải chuyển sang Rỉ sét. Bấm để hồi Lv nhanh 1.5x!`,
                  `Missed ${inactivityNotice.missedDays} days → -${inactivityNotice.decayApplied.toFixed(1)} Lv & nodes rusted. Tap for 1.5x Recovery Boost!`
                )}
          </p>
          {!inactivityNotice.warningOnly && (
            <button
              type="button"
              onClick={() => setRecoveryOpen(true)}
              className="btn-primary bg-coral border-b-coral-deep text-white text-xs py-1.5 px-3 shrink-0"
            >
              <Wrench className="w-3.5 h-3.5" />
              {isCultivation
                ? t('Tu bổ căn cơ', 'Stabilize Core')
                : isWarrior
                  ? t('Tái chiếm ngay', 'Retake Now')
                  : t('Đánh bóng ngay', 'Polish Now')}
            </button>
          )}
        </div>
      )}

      {needsBackupReminder && (
        <div className={`${isWarrior ? 'rounded-xl' : 'rounded-3xl'} bg-blush-soft border border-blush-border px-4 py-3 flex items-center justify-between gap-3 shadow-cozy`}>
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

      {/* =====================================================================
          PC BENTO 2-COLUMN LAYOUT (62% Left Study Core | 38% Right Tools)
          Android (375px–430px): Clean Single Vertical Column, >= 44px Touch Targets
          ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,62fr)_minmax(0,38fr)] gap-5 items-start">
        {/* ================= LEFT COLUMN (62%): Banner + Hero Card + Daily Quests ================= */}
        <div className="space-y-5 min-w-0">
          {/* Layered Static Shift Banner (Hidden automatically in Zen Focus Mode) */}
          {!zenMode && (
            isCultivation ? (
              <CultivationShiftBanner
                shift={shiftContext.effectiveShift}
                badge={
                  shiftContext.effectiveShift === 'OFF'
                    ? t('Ngày Nghỉ · Độ Kiếp & Tổng Ôn', 'Day Off · Tribulation & Review')
                    : `${shiftContext.effectiveShift} · ${uiLang === 'en' ? SHIFT_META[shiftContext.effectiveShift].hoursEn : SHIFT_META[shiftContext.effectiveShift].hours}`
                }
                title={
                  shiftContext.effectiveShift === 'K1'
                    ? t('Thanh Vân đón nắng sớm — tụ linh khí đầu ngày', 'Azure peaks at dawn — gather morning spirit qi')
                    : shiftContext.effectiveShift === 'K2'
                      ? t('Lưu Ly hoàng hôn — tinh luyện kiếm ý bền bỉ', 'Glazed pavilion dusk — refine your focus steadily')
                      : shiftContext.effectiveShift === 'K3'
                        ? t('Tĩnh tọa canh đêm K3 — ôn thẻ cũ giữ vững Đạo Tâm', 'Quiet night meditation — review due cards to guard Dao Heart')
                        : t('Tiên Môn khai mở — sẵn sàng Độ Kiếp Lôi Kiếp tuần', 'Immortal Gate opens — ready for weekly Tribulation trial')
                }
                subtitle={`${t('Giờ bế quan gợi ý:', 'Recommended window:')} ${shiftContext.recommendedWindow} · ${shiftContext.totalMinutes}${t(' phút', ' min')}`}
              />
            ) : isWarrior ? (
              <WarriorShiftBanner
                shift={shiftContext.effectiveShift}
                badge={
                  shiftContext.effectiveShift === 'OFF'
                    ? t('Ngày Nghỉ · Cổng Thành Boss', 'Day Off · Ancient Boss Gate')
                    : `${shiftContext.effectiveShift} · ${uiLang === 'en' ? SHIFT_META[shiftContext.effectiveShift].hoursEn : SHIFT_META[shiftContext.effectiveShift].hours}`
                }
                title={
                  shiftContext.effectiveShift === 'K1'
                    ? t('Mái ngói cổ & tường thành đón nắng bình minh', 'Ancient eaves & stone wall at vermilion dawn')
                    : shiftContext.effectiveShift === 'K2'
                      ? t('Trường thành hoàng hôn — đèn lồng đỏ rọi bước', 'Great Wall dusk — red lanterns light the march')
                      : shiftContext.effectiveShift === 'K3'
                        ? t('Đóng trại dưỡng quân — chỉ ôn thẻ cũ giữ Khiên', 'Night garrison — review due cards to hold the Shield')
                        : t('Cổng Thành Cổ khai mở — sẵn sàng Boss Raid Tuần', 'Ancient City Gate opens — ready for Weekly Boss Raid')
                }
                subtitle={`${t('Khung xuất kích:', 'Target window:')} ${shiftContext.recommendedWindow} · ${shiftContext.totalMinutes}${t(' phút', ' min')}`}
              />
            ) : (
              <ShiftPostcardBanner
                shift={shiftContext.effectiveShift}
                badge={
                  shiftContext.effectiveShift === 'OFF'
                    ? t('Ngày Nghỉ · Bên Hồ', 'Day Off · Lakeside')
                    : `${shiftContext.effectiveShift} · ${uiLang === 'en' ? SHIFT_META[shiftContext.effectiveShift].hoursEn : SHIFT_META[shiftContext.effectiveShift].hours}`
                }
                title={
                  shiftContext.effectiveShift === 'K1'
                    ? t('Nắng sớm bên khung cửa sổ', 'Morning light by the window')
                    : shiftContext.effectiveShift === 'K2'
                      ? t('Hoàng hôn ấm áp góc bàn học', 'Warm sunset at your study desk')
                      : shiftContext.effectiveShift === 'K3'
                        ? t('Lửa trại rừng đêm giữ nhịp nhẹ', 'Starry campfire · Gentle night pace')
                        : t('Tách trà yên tĩnh dưới tán cây', 'Quiet tea under the lakeside canopy')
                }
                subtitle={`${t('Khung học gợi ý:', 'Best window:')} ${shiftContext.recommendedWindow} · ${shiftContext.totalMinutes}${t(' phút', ' min')}`}
              />
            )
          )}

          {/* DYNAMIC MASTERY HERO CARD (Lv. 1–999 + Avatar + HP/Armor/Dao + 5 Stats + Bold CTA + Companion) */}
          <section
            className={`card relative overflow-hidden p-5 space-y-4 ${
              isCultivation ? 'cultivation-jade-card' : isWarrior ? 'warrior-tactical-card' : ''
            } ${
              needsRecovery
                ? 'border-coral-border'
                : isK3
                  ? 'border-coral-border'
                  : currentDayType === 'B'
                    ? 'border-blush-border'
                    : 'border-sage-border'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/map')}
                className="shrink-0 transition-transform active:scale-95"
                title={
                  isCultivation
                    ? t('Mở Tiên Đồ Ải', 'Open Cultivation Realm Map')
                    : isWarrior
                      ? t('Mở Bản đồ Chiến dịch', 'Open Campaign Map')
                      : t('Mở Bản đồ Ải', 'Open Quest Map')
                }
              >
                {isCultivation ? (
                  <CultivationAvatarArt level={rpgState.activeLevel} mood={avatarMood} className="w-[74px] h-[74px]" />
                ) : isWarrior ? (
                  <WarriorAvatarArt level={rpgState.activeLevel} mood={avatarMood} className="w-[74px] h-[74px]" />
                ) : (
                  <ScholarAvatarArt level={rpgState.activeLevel} mood={avatarMood} className="w-[74px] h-[74px]" />
                )}
              </button>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display font-tactical-num font-extrabold text-2xl sm:text-3xl tracking-tight text-ink leading-none">
                    Lv. {rpgState.activeLevel.toFixed(1)}
                  </span>
                  <span className="text-[11px] font-mono text-muted">/ {MAX_RPG_LEVEL}</span>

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
                    {isCultivation
                      ? uiLang === 'en'
                        ? cultivationRealm.fullTitleEn
                        : cultivationRealm.fullTitleVi
                      : uiLang === 'en'
                        ? avatarTier.titleEn
                        : avatarTier.titleVi}
                  </span>
                  <span>·</span>
                  <span className="font-mono text-[11px]">
                    {isCultivation ? cultivationRealm.bandLabel : avatarTier.bandLabel}
                  </span>
                  <span>·</span>
                  <span>
                    {isK3
                      ? t(`Ca K3 · ${shiftContext.totalMinutes}p`, `Night K3 · ${shiftContext.totalMinutes}m`)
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

                {/* Memory Shield / Armor Bar */}
                <div className="space-y-1 pt-0.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-display font-bold text-ink inline-flex items-center gap-1">
                      {isWarrior && (memoryShield.hp < 50 || needsRecovery) ? (
                        <ShieldAlert className="w-3.5 h-3.5 text-coral" />
                      ) : (
                        <Shield className={`w-3.5 h-3.5 ${memoryShield.hp < 50 ? 'text-coral' : 'text-sage'}`} />
                      )}
                      {isCultivation
                        ? t('Đạo Tâm / Linh Lực', 'Dao Heart / Spirit Qi')
                        : isWarrior
                          ? t('Giáp Phòng Thủ (Armor / Shield)', 'Armor / Shield')
                          : t('HP Kiến thức (Memory Shield)', 'Memory Shield HP')}
                    </span>
                    <span className={`font-display font-tactical-num font-extrabold ${memoryShield.hp < 50 ? 'text-coral' : 'text-sage'}`}>
                      {memoryShield.hp}%
                      {memoryShield.rustyCount > 0
                        ? ` · ${memoryShield.rustyCount} ${
                            isCultivation
                              ? t('tâm ma', 'heart-demon')
                              : isWarrior
                                ? t('ải bị vây', 'besieged')
                                : t('rỉ sét', 'rusty')
                          }`
                        : ''}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-subtle overflow-hidden">
                    <div
                      className={
                        memoryShield.hp < 50
                          ? 'h-full rounded-full bg-coral transition-all'
                          : isCultivation
                            ? 'progress-fill-dao'
                            : isWarrior
                              ? 'progress-fill-armor'
                              : 'progress-fill-sage'
                      }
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
                  className={`${isWarrior ? 'rounded-xl' : 'rounded-2xl'} border py-1.5 px-1 text-center transition-transform active:scale-95 ${st.cls}`}
                  title={t('Xem biểu đồ Radar 5 chỉ số trong Tiến độ', 'View 5-stat Radar in Progress')}
                >
                  <div className="text-[10px] font-display font-bold opacity-85">{st.code}</div>
                  <div className="text-xs font-display font-tactical-num font-extrabold leading-tight">{st.val}</div>
                </button>
              ))}
            </div>

            {/* High-Appeal Primary CTA (border-b-[3px]) + Secondary Shortcuts */}
            <div className="flex flex-wrap items-center gap-2">
              {needsRecovery ? (
                <button
                  type="button"
                  onClick={() => setRecoveryOpen(true)}
                  className="btn-primary bg-coral border-b-[3px] border-b-coral-deep text-white py-3 px-5 text-sm min-h-[46px] flex-1 sm:flex-none shadow-cozy"
                >
                  <Wrench className="w-4 h-4" />
                  <span>
                    {isCultivation
                      ? t('Tâm Ma Quấy Nhiễu — Tu Bổ Căn Cơ', 'Heart-Demon Check — Stabilize Core')
                      : isWarrior
                        ? t('Tái chiếm cứ điểm (Hồi Lv nhanh)', 'Retake Stronghold (1.5x Lv)')
                        : t('Đánh bóng ải Rỉ sét (Hồi Lv 1.5x)', 'Polish Rusty Nodes (1.5x Recovery)')}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={launchActiveQuestNode}
                  className="btn-primary border-b-[3px] py-3 px-5 text-sm min-h-[46px] flex-1 sm:flex-none shadow-cozy"
                >
                  <span>
                    {isCultivation
                      ? activeQuestDef.isBoss
                        ? t(`Độ Kiếp Boss Lv. ${activeQuestDef.levelNumber}`, `Tribulation Boss Lv. ${activeQuestDef.levelNumber}`)
                        : t(`Bế quan tu luyện Lv. ${activeQuestDef.levelNumber}`, `Cultivate Lv. ${activeQuestDef.levelNumber}`)
                      : isWarrior
                        ? t(`Xuất kích Ải Lv. ${activeQuestDef.levelNumber}`, `Deploy Lv. ${activeQuestDef.levelNumber}`)
                        : t(
                            `Tiếp tục chinh phục Lv. ${activeQuestDef.levelNumber}`,
                            `Conquer Lv. ${activeQuestDef.levelNumber}`
                          )}
                  </span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2.4} />
                </button>
              )}

              <button
                type="button"
                onClick={() => navigate('/map')}
                className="btn-secondary py-3 px-3.5 text-xs min-h-[46px] border-sage-border text-sage bg-sage-soft/55"
              >
                <Compass className="w-4 h-4" />
                {isCultivation
                  ? t('Tiên Đồ Ải', 'Realm Map')
                  : isWarrior
                    ? t('Bản đồ Chiến dịch', 'Campaign Map')
                    : t('Bản đồ Ải', 'Quest Map')}
              </button>

              <button
                type="button"
                onClick={() => {
                  startTimer(isFastTrack ? 5 : 2, t('Gõ sửa lỗi cũ (Warmup)', 'Active Error Warmup'), shiftContext.steps[0]?.id);
                  setWarmupOpen(true);
                }}
                className="btn-secondary py-3 px-3.5 text-xs min-h-[46px] border-blush-border text-blush bg-blush-soft/75 hover:bg-blush-soft"
              >
                <Sparkles className="w-4 h-4" strokeWidth={2} />
                {isWarrior ? t(`Báo cáo lỗi (${errorCount})`, `Report (${errorCount})`) : t(`Sổ lỗi (${errorCount})`, `Errors (${errorCount})`)}
              </button>
            </div>

            {/* Shared 6-Companion Active Strip (Hidden automatically in Zen Focus Mode) */}
            {!zenMode && (
              <CompanionHeroStrip
                isK3={isK3}
                needsRecovery={needsRecovery}
                isBossOrOff={Boolean(activeQuestDef.isBoss || shiftContext.effectiveShift === 'OFF')}
                dueVocabCount={dueVocabCount}
                isAllDone={isAllDone}
              />
            )}

            {/* Today's Sprout / Command Banner / Cultivation Lotus Progress Bar */}
            <div className="pt-2 border-t border-line flex items-center gap-3">
              {isCultivation ? (
                <CultivationProgressLotusArt percent={progressPct} className="w-11 h-11 shrink-0" />
              ) : isWarrior ? (
                <VanguardStandardArt percent={progressPct} className="w-11 h-11 shrink-0" />
              ) : (
                <SproutProgressArt percent={progressPct} className="w-11 h-11 shrink-0" />
              )}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-ink truncate">
                    {isAllDone
                      ? isCultivation
                        ? t('Công khóa hôm nay viên mãn! Đạo tâm vững vàng.', 'Daily cultivation complete! Dao Heart strengthened.')
                        : isWarrior
                          ? t('Chiếm lĩnh thành công! Toàn bộ nhiệm vụ hôm nay đã xong.', 'Mission accomplished! All sectors secured.')
                          : t('Hôm nay giữ chuỗi an toàn rồi!', 'Today’s quests are complete!')
                      : nextStep?.title}
                  </span>
                  <span className="font-display font-tactical-num font-extrabold text-sage shrink-0 ml-2">
                    {completedStepsCount}/{totalSteps} ({progressPct}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className={
                      isK3
                        ? 'progress-fill-blush'
                        : isCultivation
                          ? 'progress-fill-dao'
                          : isWarrior
                            ? 'progress-fill-armor'
                            : 'progress-fill-sage'
                    }
                    style={{ width: `${Math.max(progressPct > 0 ? 8 : 0, progressPct)}%` }}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* K3 Night Garrison / Campfire / Meditation Dedicated Banner */}
          {isK3 && (
            <section className="card relative overflow-hidden p-4 border-coral-border bg-coral-soft/45 flex items-center gap-3.5">
              {isCultivation ? (
                <CultivationCampfireArt className="w-14 h-14 shrink-0" />
              ) : isWarrior ? (
                <WarriorCampfireArt className="w-14 h-14 shrink-0" />
              ) : (
                <CampfireNightArt className="w-14 h-14 shrink-0" />
              )}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-display font-extrabold text-coral">
                    {isCultivation
                      ? t('☯️ Tĩnh Tọa Dưỡng Thần · Ca đêm K3 (23:30–07:30)', '☯️ Quiet Night Meditation · Shift K3 (23:30–07:30)')
                      : isWarrior
                        ? t('🏮 Đóng trại dưỡng quân · Ca đêm K3 (23:30–07:30)', '🏮 Night Garrison · Shift K3 (23:30–07:30)')
                        : t('🔥 Campfire Mode · Ca đêm K3 (23:30–07:30)', '🔥 Campfire Mode · Night Shift K3')}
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
                  {isCultivation
                    ? t(
                        'Đêm K3 tĩnh tọa dưỡng thần — chỉ dọn thẻ cũ giữ vững Đạo Tâm, không cưỡng ép nạp mới. Nghỉ ngơi đủ sức cho ngày mai!',
                        'Night shift meditation — clear due cards only to protect your Dao Heart. Rest well for tomorrow!'
                      )
                    : isWarrior
                      ? t(
                          'Đóng trại dưỡng quân — chỉ ôn thẻ cũ giữ Khiên chống tụt cấp. Nghỉ ngơi đủ sức cho trận ngày mai!',
                          'Hold the night camp — review due cards only to keep your Shield intact. Rest up for tomorrow!'
                        )
                      : t(
                          'Đêm nay chỉ cần dọn thẻ FSRS đến hạn + nghe nhẹ để bật Khiên chống tụt cấp. Nghỉ ngơi đủ sức nhé!',
                          'Tonight only requires clearing due FSRS cards + light listening to activate your Anti-Decay Shield.'
                        )}
                </p>
              </div>
            </section>
          )}

          {/* Sequential Daily Quest Steps (Active Next Step Highlighted Clearly!) */}
          <section className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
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
                      done
                        ? 'bg-sage-soft/45 border-sage-border'
                        : isNext
                          ? 'border-2 border-sage ring-2 ring-sage-soft shadow-cozy-float'
                          : 'border-line'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleStep(step.id, step.minutes)}
                      className="mt-0.5 shrink-0 transition-transform active:scale-90 min-w-[28px] min-h-[28px] flex items-center justify-center"
                      aria-label={done ? `Uncheck ${step.title}` : `Check ${step.title}`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-6 h-6 text-sage" strokeWidth={2.2} />
                      ) : (
                        <Circle className={`w-6 h-6 ${isNext ? 'text-sage' : 'text-line hover:text-sage'}`} strokeWidth={2} />
                      )}
                    </button>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`font-display font-bold text-[11px] px-2.5 py-0.5 rounded-full ${accentPill}`}>
                          {step.order}. {step.minutes}
                          {t('p', 'm')}
                        </span>
                        {isNext && (
                          <span className="font-display font-bold text-[10px] px-2 py-0.5 rounded-full bg-sage text-white">
                            {t('Đang tới bước này', 'Up Next')}
                          </span>
                        )}
                        <h3 className={`text-sm sm:text-[15px] font-bold ${done ? 'line-through text-muted' : 'text-ink'}`}>
                          {step.title}
                        </h3>
                      </div>
                      <p className="text-xs sm:text-sm text-muted leading-relaxed">{step.subtitle}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => launchStep(step)}
                      className={`shrink-0 px-3.5 py-2.5 min-h-[42px] ${isWarrior ? 'rounded-xl' : 'rounded-2xl'} text-xs font-display font-bold border transition-all active:scale-95 ${
                        isNext
                          ? 'bg-sage text-white border-sage border-b-[3px] border-b-sage-deep shadow-sm'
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
        </div>

        {/* ================= RIGHT COLUMN (38%): Shift Picker + Focus Timer + 3 Quick Stats + Armory/Garden Preview ================= */}
        <div className="space-y-4 min-w-0">
          {/* 1. Smart 1-Tap Intensity & Shift Selector */}
          <section className="card p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-7 h-7 rounded-full bg-sage-soft text-sage flex items-center justify-center shrink-0">
                  <Zap className="w-3.5 h-3.5" strokeWidth={2.2} />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-display font-bold text-ink truncate">
                    {t('Nhịp học & Lịch ca', 'Intensity & Shifts')}
                  </div>
                  <div className="text-[11px] text-muted truncate">
                    {isFastTrack ? t('Fast-Track · 75–120p', 'Fast-Track · 75–120m') : t('Standard · 40p nhẹ nhàng', 'Standard · 40m steady')}
                  </div>
                </div>
              </div>

              <div className="inline-flex rounded-full bg-subtle p-0.5 border border-line shrink-0">
                <button
                  type="button"
                  onClick={() => setIntensityMode('fast-track')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-display font-bold transition-all ${
                    isFastTrack ? 'bg-sage text-white shadow-sm' : 'text-muted hover:text-ink'
                  }`}
                >
                  ⚡ Fast-Track
                </button>
                <button
                  type="button"
                  onClick={() => setIntensityMode('standard')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-display font-bold transition-all ${
                    !isFastTrack ? 'bg-blush text-white shadow-sm' : 'text-muted hover:text-ink'
                  }`}
                >
                  {t('Standard', 'Standard')}
                </button>
              </div>
            </div>

            {/* Today Shift */}
            <div className="space-y-1.5">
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
                      className={`py-2 px-1 ${isWarrior ? 'rounded-xl' : 'rounded-2xl'} text-xs font-display font-bold border transition-all active:scale-95 min-h-[44px] inline-flex items-center justify-center gap-1 ${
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

            {/* Tomorrow Shift */}
            <div className="space-y-1.5">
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
                      className={`py-2 px-1 ${isWarrior ? 'rounded-xl' : 'rounded-2xl'} text-xs font-display font-bold border transition-all active:scale-95 min-h-[44px] inline-flex items-center justify-center gap-1 ${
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

            {/* Tomorrow 1-line preparation banner */}
            <div
              className={`rounded-xl px-3 py-2 text-xs leading-relaxed border ${
                shiftContext.tomorrowBanner.tone === 'coral'
                  ? 'bg-coral-soft border-coral-border text-coral'
                  : shiftContext.tomorrowBanner.tone === 'blush'
                    ? 'bg-blush-soft border-blush-border text-ink'
                    : 'bg-sage-soft border-sage-border text-ink'
              }`}
            >
              {shiftContext.tomorrowBanner.text}
            </div>

            {/* K3 / Post-K3 recovery note + Optional K3 +5 switch */}
            {shiftContext.recoveryNote && (
              <div className="rounded-xl px-3 py-2 text-xs leading-relaxed bg-coral-soft border border-coral-border text-coral space-y-2">
                <div className="flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />
                  <span>{shiftContext.recoveryNote}</span>
                </div>
                {isK3 && isFastTrack && (
                  <button
                    type="button"
                    onClick={toggleK3FeelingGood}
                    className={`w-full px-3 py-1.5 rounded-full text-[11px] font-display font-bold border transition-all ${
                      todayRecord?.k3FeelingGood
                        ? 'bg-sage text-white border-sage'
                        : 'bg-surface border-coral-border text-coral hover:bg-subtle'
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

          {/* 2. Circular Focus Timer (Compact for Bento Right Column) */}
          <CircularFocusTimer compact />

          {/* 3. Three Quick Stat Tiles (FSRS Due · Weak Grammar · Error Log) */}
          <section className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                setZenMode(true);
                navigate('/vocab');
              }}
              className="card p-3 text-left hover:border-sage-border transition-colors flex flex-col gap-1 min-h-[84px]"
            >
              <span className="w-6 h-6 rounded-full bg-sage-soft text-sage flex items-center justify-center">
                <Layers className="w-3.5 h-3.5" strokeWidth={2} />
              </span>
              <div className="text-[11px] text-muted leading-tight">{t('Thẻ đến hạn', 'Due FSRS')}</div>
              <div className={`text-xs font-display font-extrabold leading-tight ${dueVocabCount > 0 ? 'text-coral' : 'text-sage'}`}>
                {dueVocabCount} {t('thẻ', 'due')} · {isK3 ? (todayRecord?.k3FeelingGood && isFastTrack ? 5 : 0) : settings.dailyNewLimit} {t('mới', 'new')}
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setZenMode(true);
                navigate('/grammar');
              }}
              className="card p-3 text-left hover:border-butter-border transition-colors flex flex-col gap-1 min-h-[84px]"
            >
              <span className="w-6 h-6 rounded-full bg-butter-soft text-butter-deep dark:text-butter flex items-center justify-center">
                <BookOpen className="w-3.5 h-3.5" strokeWidth={2} />
              </span>
              <div className="text-[11px] text-muted leading-tight">{t('Ngữ pháp yếu', 'Weak units')}</div>
              <div className={`text-xs font-display font-extrabold leading-tight ${weakGrammarCount > 0 ? 'text-coral' : 'text-sage'}`}>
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
              className="card p-3 text-left hover:border-coral-border transition-colors flex flex-col gap-1 min-h-[84px]"
            >
              <span className="w-6 h-6 rounded-full bg-coral-soft text-coral flex items-center justify-center">
                <AlertCircle className="w-3.5 h-3.5" strokeWidth={2} />
              </span>
              <div className="text-[11px] text-muted leading-tight">
                {isWarrior ? t('Báo cáo lỗi', 'Casualties') : t('Sổ lỗi sai', 'Error Log')}
              </div>
              <div className="text-xs font-display font-extrabold text-blush leading-tight">
                {errorCount} {t('mục', 'items')}
              </div>
            </button>
          </section>

          {/* 4. Botanical Garden / Eastern Armory / Cultivation Tàng Bảo Các Preview Widget */}
          <section
            className={`card p-4 space-y-3 border-sage-border ${
              isCultivation ? 'cultivation-jade-card' : isWarrior ? 'warrior-tactical-card' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-xs font-display font-extrabold text-ink truncate">
                  {isCultivation
                    ? t('☯️ Tàng Bảo Các (12 Bảo Vật)', '☯️ Treasure Pavilion (12 Relics)')
                    : isWarrior
                      ? t('⚔️ Phòng Quân Công (12 Bảo Vật)', '⚔️ Eastern Armory (12 Relics)')
                      : t('🌿 Vườn Thực Vật (12 Loài Cây)', '🌿 Botanical Garden (12 Plants)')}
                </h2>
                <p className="text-[11px] text-muted">
                  {t(`Đã mở ${unlockedCollectionCount}/12 mốc tuần`, `${unlockedCollectionCount}/12 weekly unlocks`)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/progress')}
                className="text-[11px] font-display font-bold text-sage hover:underline shrink-0"
              >
                {t('Xem tất cả →', 'View all →')}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {previewIndices.map((idx) => {
                const item = isCultivation
                  ? RTOC_TREASURES[idx]
                  : isWarrior
                    ? WARRIOR_ARMORY_ITEMS[idx]
                    : BOTANICAL_SPECIES[idx];
                const unlocked = idx < unlockedCollectionCount;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate('/progress')}
                    className={`${isWarrior ? 'rounded-xl' : 'rounded-2xl'} p-2 border flex flex-col items-center gap-1 text-center transition-colors ${
                      unlocked ? 'bg-sage-soft/50 border-sage-border' : 'bg-subtle border-line opacity-75'
                    }`}
                  >
                    {isCultivation ? (
                      <CultivationTreasureArt itemIndex={idx} unlocked={unlocked} className="w-11 h-11" />
                    ) : isWarrior ? (
                      <WarriorArmoryArt itemIndex={idx} unlocked={unlocked} className="w-11 h-11" />
                    ) : (
                      <BotanicalPlantArt speciesIndex={idx} unlocked={unlocked} className="w-11 h-11" />
                    )}
                    <span className="text-[10px] font-display font-bold text-ink truncate w-full">
                      {uiLang === 'en' ? item.nameEn : item.nameVi}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 5. Contextual Quick-Launch External Links */}
          <QuickLinksStrip
            context="today"
            title={t('Mở nhanh bài nghe / tin tức', 'Quick-launch listening & news')}
          />
        </div>
      </div>
    </div>
  );
};
