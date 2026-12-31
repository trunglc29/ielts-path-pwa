import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  CheckCircle2,
  Compass,
  Crown,
  Headphones,
  Layers,
  Lock,
  Mic,
  PenLine,
  Shield,
  Sparkles,
  Star,
  Wrench,
  Zap
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QUEST_CHAPTERS, QUEST_NODES } from '../data/seedQuestMap';
import { LockedGateModal, type LockedTarget } from '../components/LockedGateModal';
import { ScholarAvatarArt } from '../components/CozyArt';
import { ClearedBloomBadge, QuestMapScenery, RustyWitheredBadge } from '../components/QuestMapScenery';
import { BambooRoofPortalArt } from '../components/BotanicalIllustrations';
import {
  AncientGateIcon,
  ClearedFlagBadge,
  RustySiegeBadge,
  WarriorAvatarArt,
  WarriorMapScenery
} from '../components/WarriorIllustrations';
import {
  ClearedDaoSealBadge,
  CultivationAvatarArt,
  CultivationMapScenery,
  ImmortalGateIcon,
  TammaCloudBadge
} from '../components/CultivationIllustrations';
import { WARRIOR_CHAPTER_META } from '../utils/botanicalThemes';
import {
  CULTIVATION_CHAPTER_META,
  getCultivationQuestTitle,
  RTOC_GATE_BOSSES
} from '../data/rtocCultivationData';
import {
  RTOC_MARTIAL_HEART_GROUPS,
  RTOC_MARTIAL_HEART_TOTAL_STAGES
} from '../data/rtocMartialHeartRealms';
import type { QuestNodeDefinition, QuestNodeKind, StageId } from '../types/models';

const KIND_ICON: Record<QuestNodeKind, React.FC<{ className?: string }>> = {
  vocab: Layers,
  grammar: BookOpen,
  ipa: AudioLines,
  dictation: Headphones,
  reading: BookOpen,
  speaking: Mic,
  writing: PenLine,
  boss: Crown
};

/**
 * Cozy Soft Stationery Winding Quest Map (1 Real Lesson = 1 Stepping Stone Node)
 * Smooth 1-hand winding path on Android (375px–430px), 2-column chapter overview + trail on PC.
 */
export const QuestMapPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    uiLang,
    t,
    settings,
    levelGate,
    rpgState,
    questNodes,
    activeQuestDef,
    memoryShield,
    weeklyLevelDelta,
    isDarkTheme,
    isWarrior,
    isCultivation,
    zenMode,
    setZenMode,
    setRecoveryOpen
  } = useApp();

  const [selectedChapter, setSelectedChapter] = useState<StageId>(1);
  const [selectedNodeId, setSelectedNodeId] = useState<string>(activeQuestDef.id);
  const [lockedTarget, setLockedTarget] = useState<LockedTarget | null>(null);
  const [martialPreviewOpen, setMartialPreviewOpen] = useState(false);

  const nodeProgressMap = useMemo(() => new Map(questNodes.map((n) => [n.id, n])), [questNodes]);

  const chapterNodes = useMemo(
    () => QUEST_NODES.filter((n) => n.chapter === selectedChapter),
    [selectedChapter]
  );

  const selectedDef: QuestNodeDefinition = useMemo(
    () => QUEST_NODES.find((n) => n.id === selectedNodeId) ?? activeQuestDef,
    [selectedNodeId, activeQuestDef]
  );
  const selectedProg = nodeProgressMap.get(selectedDef.id);

  const avatarMood =
    memoryShield.hp < 50 || memoryShield.rustyCount > 0 || rpgState.activeLevel < rpgState.peakLevel
      ? 'droopy'
      : weeklyLevelDelta >= 0 && memoryShield.hp >= 75
        ? 'radiant'
        : 'steady';

  const handleSelectChapter = (ch: StageId) => {
    if (ch === 2 && !levelGate.stage2Unlocked) {
      setLockedTarget('stage2');
      return;
    }
    if (ch === 3 && !levelGate.stage3Unlocked) {
      setLockedTarget('stage3');
      return;
    }
    setSelectedChapter(ch);
    const firstInChapter = QUEST_NODES.find((n) => n.chapter === ch);
    if (firstInChapter) setSelectedNodeId(firstInChapter.id);
  };

  const enterNodeInZenFocus = (def: QuestNodeDefinition) => {
    setZenMode(true);
    navigate(def.route);
  };

  // Gentle horizontal snake offset pattern for winding cozy trail
  const offsets = ['0%', '20%', '30%', '18%', '-12%', '-26%', '-14%', '8%'];

  const needsRecovery = rpgState.activeLevel < rpgState.peakLevel || memoryShield.rustyCount > 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted">
            {t(
              '1 bài học thật = 1 ải trên bản đồ · Tự bật Zen Focus Mode khi bước vào ải',
              '1 real lesson = 1 map node · Auto-enables Zen Focus Mode when entering a node'
            )}
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink mt-0.5 flex items-center gap-2">
            <Compass className="w-6 h-6 text-sage" />
            {isCultivation
              ? t('Tiên Đồ Ải (Quest Map)', 'Immortal Realm Map')
              : isWarrior
                ? t('Bản đồ Chiến dịch', 'Campaign Map')
                : t('Bản đồ Ải (Quest Map)', 'Quest Map')}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-full bg-sage-soft border border-sage-border text-xs font-display font-tactical-num font-extrabold text-sage">
            Lv. {rpgState.activeLevel.toFixed(1)}
            <span className="font-normal text-muted ml-1">
              ({t('Đỉnh', 'Peak')} {rpgState.peakLevel.toFixed(1)})
            </span>
          </span>
        </div>
      </div>

      {/* 1-tap Recovery Boost banner when Rusty or Active < Peak */}
      {needsRecovery && (
        <div className={`${isWarrior ? 'rounded-xl' : 'rounded-3xl'} bg-coral-soft/75 border border-coral-border p-4 flex flex-wrap items-center justify-between gap-3 shadow-cozy`}>
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <span className="w-9 h-9 rounded-full bg-surface border border-coral-border text-coral flex items-center justify-center shrink-0">
              <Wrench className="w-4 h-4" />
            </span>
            <div className="text-xs leading-relaxed">
              <div className="font-display font-extrabold text-coral">
                {memoryShield.rustyCount > 0
                  ? isCultivation
                    ? t(`Tâm Ma Quấy Nhiễu (${memoryShield.rustyCount} ải) — cần Tu Bổ Căn Cơ!`, `Heart-Demon Check (${memoryShield.rustyCount} nodes) — Stabilize Core!`)
                    : isWarrior
                      ? t(`Có ${memoryShield.rustyCount} cứ điểm đang bị vây cần tái chiếm!`, `${memoryShield.rustyCount} besieged stronghold(s) need retaking!`)
                      : t(`Có ${memoryShield.rustyCount} ải bị Rỉ sét cần đánh bóng!`, `${memoryShield.rustyCount} Rusty node(s) need polishing!`)
                  : t(`Phong độ đang thấp hơn Đỉnh (Lv.${rpgState.peakLevel.toFixed(1)})`, `Active Level is below Peak (Lv.${rpgState.peakLevel.toFixed(1)})`)}
              </div>
              <p className="text-ink/85 mt-0.5">
                {t(
                  'Ôn nhanh thẻ quá hạn + lỗi sai đạt ≥85% để hồi Level nhanh gấp 1.5x và làm sáng lại ải.',
                  'Clear overdue cards & error fixes at ≥85% for 1.5x Recovery Boost and restore rusty nodes.'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRecoveryOpen(true)}
            className="btn-primary bg-coral border-b-coral-deep text-white text-xs py-2.5 px-4 shrink-0"
          >
            <Zap className="w-3.5 h-3.5" />
            {isCultivation
              ? t('Tu Bổ Căn Cơ (Hồi Lv 1.5x)', 'Stabilize Core (1.5x Lv)')
              : isWarrior
                ? t('Tái chiếm cứ điểm (Hồi Lv nhanh)', 'Retake Stronghold (1.5x Lv)')
                : t('Đánh bóng (Hồi Lv 1.5x)', 'Polish (1.5x Recovery)')}
          </button>
        </div>
      )}

      {/* 3-Chapter Gate Selector + Locked Lv. 601–999 Expansion Preview */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {QUEST_CHAPTERS.map((ch) => {
          const unlocked =
            ch.chapter === 1 ||
            (ch.chapter === 2 && levelGate.stage2Unlocked) ||
            (ch.chapter === 3 && levelGate.stage3Unlocked);
          const active = selectedChapter === ch.chapter;
          const chClearedCount = questNodes.filter((q) => q.chapter === ch.chapter && q.status === 'cleared').length;
          const chTotal = QUEST_NODES.filter((q) => q.chapter === ch.chapter).length;
          const chapterLabel = isCultivation
            ? uiLang === 'en'
              ? CULTIVATION_CHAPTER_META[ch.chapter].nameEn
              : CULTIVATION_CHAPTER_META[ch.chapter].nameVi
            : isWarrior
              ? uiLang === 'en'
                ? WARRIOR_CHAPTER_META[ch.chapter].nameEn
                : WARRIOR_CHAPTER_META[ch.chapter].nameVi
              : uiLang === 'en'
                ? ch.nameEn
                : ch.nameVi;
          const rangeText = isCultivation
            ? CULTIVATION_CHAPTER_META[ch.chapter].levelRange
            : isWarrior
              ? WARRIOR_CHAPTER_META[ch.chapter].levelRange
              : ch.levelRange;

          return (
            <button
              key={ch.chapter}
              type="button"
              onClick={() => handleSelectChapter(ch.chapter)}
              className={`${isWarrior ? 'rounded-xl' : 'rounded-3xl'} p-3.5 text-left border transition-all space-y-1.5 ${
                active && unlocked
                  ? 'bg-sage-soft border-sage border-b-2 shadow-cozy'
                  : unlocked
                    ? 'bg-surface border-line hover:border-sage-border'
                    : 'bg-subtle/80 border-line text-muted hover:border-blush-border'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-display font-extrabold ${active && unlocked ? 'text-sage' : 'text-ink'}`}>
                  {chapterLabel}
                </span>
                {!unlocked ? (
                  <Lock className="w-3.5 h-3.5 text-coral shrink-0" />
                ) : (
                  <span className="text-[11px] font-display font-bold text-sage shrink-0">
                    {chClearedCount}/{chTotal}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between text-[11px] text-muted">
                <span>{ch.bandLabel} · {rangeText}</span>
                {!unlocked && (
                  <span className="text-blush font-bold">
                    {ch.chapter === 2 ? `${levelGate.stage2ProgressPct}%` : `${levelGate.stage3ProgressPct}%`}
                  </span>
                )}
              </div>
            </button>
          );
        })}

        {/* Locked Expansion Gate: Lv. 601–999 (IELTS 7.5 → 9.0) */}
        <button
          type="button"
          onClick={() => setLockedTarget('stretch8')}
          className={`${isWarrior ? 'rounded-xl' : 'rounded-3xl'} p-3.5 text-left border border-dashed border-butter-border bg-butter-soft/45 text-muted hover:border-butter transition-all space-y-1.5`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-display font-extrabold text-ink">
              {isCultivation
                ? t('Chân Tu Di Sơn & Thiên Vực', 'True Sumeru & Heaven')
                : isWarrior
                  ? t('Thiên Đỉnh 9.0', 'Celestial Summit 9.0')
                  : t('Thánh Thụ 9.0', 'Sacred Canopy 9.0')}
            </span>
            <Lock className="w-3.5 h-3.5 text-butter-deep dark:text-butter shrink-0" />
          </div>
          <div className="flex items-center justify-between text-[11px] text-muted">
            <span>7.5 → 9.0 · Lv. 601–999</span>
            <span className="text-butter-deep dark:text-butter font-bold">{t('Mở rộng', 'Expansion')}</span>
          </div>
        </button>
      </section>

      {/* Main 2-Column PC / Single-Column 1-Hand Android Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr,310px] gap-5 items-start">
        {/* Winding Stepping-Stone Trail with Layered Static Scenery (Hidden in Zen Focus Mode) */}
        <section
          className={`card relative overflow-hidden p-5 sm:p-6 space-y-4 ${
            isCultivation ? 'cultivation-jade-card' : isWarrior ? 'warrior-tactical-card' : ''
          }`}
        >
          {!zenMode &&
            (isCultivation ? (
              <CultivationMapScenery chapter={selectedChapter} isDark={isDarkTheme} />
            ) : isWarrior ? (
              <WarriorMapScenery chapter={selectedChapter} isDark={isDarkTheme} />
            ) : (
              <QuestMapScenery chapter={selectedChapter} isDark={isDarkTheme} />
            ))}

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
            <div>
              <h2 className="text-sm font-extrabold text-ink">
                {isCultivation
                  ? uiLang === 'en'
                    ? CULTIVATION_CHAPTER_META[selectedChapter].nameEn
                    : CULTIVATION_CHAPTER_META[selectedChapter].nameVi
                  : isWarrior
                    ? uiLang === 'en'
                      ? WARRIOR_CHAPTER_META[selectedChapter].nameEn
                      : WARRIOR_CHAPTER_META[selectedChapter].nameVi
                    : uiLang === 'en'
                      ? QUEST_CHAPTERS[selectedChapter - 1].nameEn
                      : QUEST_CHAPTERS[selectedChapter - 1].nameVi}
              </h2>
              <p className="text-xs text-muted mt-0.5">
                {isCultivation
                  ? uiLang === 'en'
                    ? CULTIVATION_CHAPTER_META[selectedChapter].summaryEn
                    : CULTIVATION_CHAPTER_META[selectedChapter].summaryVi
                  : uiLang === 'en'
                    ? QUEST_CHAPTERS[selectedChapter - 1].summaryEn
                    : QUEST_CHAPTERS[selectedChapter - 1].summaryVi}
              </p>
            </div>
          </div>

          <div className="relative py-4 flex flex-col items-center gap-6">
            {chapterNodes.map((def, idx) => {
              const prog = nodeProgressMap.get(def.id);
              const status = prog?.status ?? 'locked';
              const stars = prog?.stars ?? 0;
              const isSelected = selectedDef.id === def.id;
              const Icon = KIND_ICON[def.kind];
              const xOffset = offsets[idx % offsets.length];

              // Visual states: Cleared (Sage), Rusty (Coral Siege), Active (Blush/Butter), Boss (Fortress Gate in Warrior / Coral Crown), Locked (Muted)
              const circleCls =
                status === 'rusty'
                  ? 'bg-coral-soft border-coral text-coral ring-4 ring-coral-soft/70'
                  : status === 'cleared'
                    ? 'bg-sage text-white border-sage-deep'
                    : status === 'active'
                      ? def.isBoss
                        ? isWarrior
                          ? 'bg-sage text-white border-butter ring-4 ring-sage-soft'
                          : 'bg-coral text-white border-coral-deep ring-4 ring-coral-soft'
                        : 'bg-blush text-white border-blush-deep ring-4 ring-butter-soft'
                      : def.isBoss
                        ? isWarrior
                          ? 'bg-sage-soft border-sage text-sage'
                          : 'bg-coral-soft/50 border-coral-border text-coral/70'
                        : 'bg-subtle border-line text-muted';

              return (
                <div
                  key={def.id}
                  className="relative flex flex-col items-center w-full"
                  style={{ transform: `translateX(${xOffset})` }}
                >
                  {/* Dotted connector line to next node */}
                  {idx < chapterNodes.length - 1 && (
                    <div
                      className="absolute top-14 w-0.5 h-8 border-l-2 border-dashed border-line/90 pointer-events-none"
                      aria-hidden="true"
                    />
                  )}

                  <div className="relative flex items-center gap-3">
                    {/* Live Avatar perched beside Active Node */}
                    {status === 'active' &&
                      (isCultivation ? (
                        <CultivationAvatarArt
                          level={rpgState.activeLevel}
                          mood={avatarMood}
                          className="w-12 h-12 shrink-0 -ml-14 sm:-ml-16 drop-shadow-sm"
                        />
                      ) : isWarrior ? (
                        <WarriorAvatarArt
                          level={rpgState.activeLevel}
                          mood={avatarMood}
                          className="w-12 h-12 shrink-0 -ml-14 sm:-ml-16 drop-shadow-sm"
                        />
                      ) : (
                        <ScholarAvatarArt
                          level={rpgState.activeLevel}
                          mood={avatarMood}
                          className="w-12 h-12 shrink-0 -ml-14 sm:-ml-16 drop-shadow-sm"
                        />
                      ))}

                    <button
                      type="button"
                      onClick={() => setSelectedNodeId(def.id)}
                      className={`relative ${
                        isWarrior
                          ? 'rounded-2xl border-2 border-b-4'
                          : isCultivation && def.isBoss
                            ? 'rounded-2xl border-2 border-b-4'
                            : 'rounded-full border-2 border-b-4'
                      } flex flex-col items-center justify-center transition-all active:scale-95 ${
                        def.isBoss ? 'w-[76px] h-[76px]' : 'w-16 h-16'
                      } ${circleCls} ${isSelected ? 'scale-105 shadow-cozy-float' : 'shadow-cozy'}`}
                      aria-label={isCultivation ? getCultivationQuestTitle(def, uiLang).title : uiLang === 'en' ? def.titleEn : def.titleVi}
                    >
                      {status === 'locked' && !def.isBoss ? (
                        <Lock className="w-5 h-5" />
                      ) : def.isBoss && isCultivation ? (
                        <ImmortalGateIcon className="w-6 h-6" />
                      ) : def.isBoss && isWarrior ? (
                        <AncientGateIcon className="w-6 h-6" />
                      ) : (
                        <Icon className={def.isBoss ? 'w-6 h-6' : 'w-5 h-5'} />
                      )}
                      <span className="text-[10px] font-display font-tactical-num font-extrabold leading-none mt-0.5">
                        {def.isBoss
                          ? isCultivation
                            ? getCultivationQuestTitle(def, uiLang).badgeText || t('KIẾP', 'TRIAL')
                            : isWarrior
                              ? t('CỔNG', 'GATE')
                              : 'BOSS'
                          : `Lv.${def.levelNumber}`}
                      </span>

                      {/* Cleared badge */}
                      {status === 'cleared' && !prog?.crackedStar && (
                        <span className="absolute -top-2 -right-2">
                          {isCultivation ? <ClearedDaoSealBadge /> : isWarrior ? <ClearedFlagBadge /> : <ClearedBloomBadge />}
                        </span>
                      )}

                      {/* Rusty / Besieged / Tâm Ma badge */}
                      {status === 'rusty' && (
                        <span className="absolute -top-2 -right-2">
                          {isCultivation ? <TammaCloudBadge /> : isWarrior ? <RustySiegeBadge /> : <RustyWitheredBadge />}
                        </span>
                      )}

                      {/* Cracked star badge */}
                      {prog?.crackedStar && status !== 'rusty' && (
                        <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-coral text-white text-[9px] font-bold border border-surface">
                          !
                        </span>
                      )}
                    </button>
                  </div>

                  {/* Node title & Stars */}
                  <div className="mt-1.5 text-center max-w-[215px]">
                    <div className={`text-xs font-display font-bold leading-tight ${status === 'locked' ? 'text-muted' : 'text-ink'}`}>
                      {isCultivation ? getCultivationQuestTitle(def, uiLang).title : uiLang === 'en' ? def.titleEn : def.titleVi}
                    </div>
                    {(status === 'cleared' || status === 'rusty') && (
                      <div className="flex items-center justify-center gap-0.5 mt-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= stars
                                ? prog?.crackedStar || status === 'rusty'
                                  ? 'fill-coral text-coral'
                                  : 'fill-butter text-butter'
                                : 'text-line'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* RTOC 7 Storyline Gate Bosses Roadmap (Visible in Cultivation Skin) */}
          {isCultivation && (
            <div className="relative z-10 rounded-2xl bg-subtle/85 border border-line p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                <span className="font-display font-extrabold text-ink">
                  ☯️ {t('7 Đại Boss Tiên Đạo RTOC (Chốt mốc Cảnh Giới)', '7 RTOC Immortal Gate Bosses')}
                </span>
                <span className="text-[11px] text-muted">
                  {t('Mini-Boss tuần: Lôi Kiếp / Tâm Ma Kiếp', 'Weekly Mini-Boss: Thunder / Heart-Demon Trial')}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {RTOC_GATE_BOSSES.map((boss) => {
                  const defeated =
                    (boss.questNodeId && nodeProgressMap.get(boss.questNodeId)?.status === 'cleared') ||
                    rpgState.peakLevel >= boss.levelNumber;
                  return (
                    <div
                      key={boss.id}
                      className={`rounded-xl px-2.5 py-2 border text-[11px] flex items-start justify-between gap-2 ${
                        defeated
                          ? 'bg-sage-soft/55 border-sage-border'
                          : boss.isExpansion
                            ? 'bg-surface/65 border-dashed border-butter-border'
                            : 'bg-surface border-line'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-display font-extrabold text-ink truncate">
                          {boss.nameVi}
                        </div>
                        <div className="text-[10px] text-muted truncate">
                          {boss.milestoneVi} · {boss.subtitleVi}
                        </div>
                      </div>
                      <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-subtle border border-line text-sage shrink-0">
                        Lv.{boss.levelNumber} · {boss.bandLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Secret Portal at Bottom of Map: zh-hsk (Tiled Roof + Bamboo + Võ Đạo/Tâm Đạo Preview) & 8.0 Stretch */}
          <div className="relative z-10 pt-4 border-t border-line space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/library')}
                  className="inline-flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-subtle border border-line text-left text-muted hover:text-ink hover:border-sage-border transition-colors"
                >
                  <BambooRoofPortalArt className="w-12 h-8 shrink-0" />
                  <span className="leading-tight">
                    <span className="block text-[11px] font-display font-extrabold text-ink">
                      {settings.zhUnlocked
                        ? t('Cổng Tiếng Trung (HSK 1→4) · Đã mở', 'Chinese Portal (HSK 1→4) · Open')
                        : t('Cổng bí mật · Tiếng Trung HSK 1→4', 'Secret Portal · Chinese HSK 1→4')}
                    </span>
                    <span className="block text-[10px] text-muted">
                      {settings.zhUnlocked ? t('Chuyển track trong Kho nội dung', 'Switch track in Library') : t('Mái ngói & trúc xanh · Đang khóa ẩn', 'Tiled roof & bamboo · Locked')}
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setMartialPreviewOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-2xl bg-butter-soft/65 border border-dashed border-butter-border text-butter-deep dark:text-butter font-display font-bold"
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {t(
                      `Võ Đạo / Tâm Đạo (${RTOC_MARTIAL_HEART_TOTAL_STAGES} bậc · Xem trước)`,
                      `Martial / Heart Dao (${RTOC_MARTIAL_HEART_TOTAL_STAGES} stages · Preview)`
                    )}
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => (levelGate.stretch8Unlocked ? navigate('/progress') : setLockedTarget('stretch8'))}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-blush-soft border border-blush-border text-blush font-display font-bold"
              >
                <Sparkles className="w-3.5 h-3.5" />
                8.0 Stretch {levelGate.stretch8Unlocked ? '✓' : '(≥7.0)'}
              </button>
            </div>

            {/* Locked Preview Card for Võ Đạo / Tâm Đạo (zh-hsk) */}
            {martialPreviewOpen && (
              <div className="rounded-2xl bg-subtle/90 border border-dashed border-butter-border p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-display font-bold px-2 py-0.5 rounded-full bg-butter-soft border border-butter-border text-butter-deep dark:text-butter">
                      <Lock className="w-3 h-3" />
                      {t('Đã khóa — Mở cùng lộ trình Tiếng Trung (zh-hsk)', 'Locked — Unlocks with Chinese Track (zh-hsk)')}
                    </span>
                    <h3 className="text-sm font-extrabold text-ink mt-1">
                      {t('Hệ thống Cảnh Giới Võ Đạo & Tâm Đạo RTOC', 'RTOC Martial & Heart-Tribe Realms')}
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {RTOC_MARTIAL_HEART_GROUPS.map((grp) => (
                    <div key={grp.id} className="rounded-xl bg-surface border border-line p-3 space-y-1.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-display font-extrabold text-ink">{grp.titleVi}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-subtle text-sage font-bold shrink-0">
                          {grp.badgeVi}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted leading-snug">{grp.subtitleVi}</p>
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {grp.stages.map((st) => (
                          <span
                            key={st.id}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-subtle border border-line text-[10px] font-semibold text-ink"
                            title={`${st.summaryVi} (${st.hskMapping})`}
                          >
                            <span>{st.nameVi}</span>
                            {st.hanzi && <span className="text-muted font-normal">{st.hanzi}</span>}
                            {st.swordQiNoteVi && <span className="text-sage">· {st.swordQiNoteVi}</span>}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Sticky Node Briefing Card (PC right side / Android right below map) */}
        <aside className="card p-5 space-y-4 lg:sticky lg:top-6 border-sage-border">
          <div className="flex items-start justify-between gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-display font-bold border ${
                selectedDef.isBoss
                  ? 'bg-coral-soft text-coral border-coral-border'
                  : selectedProg?.status === 'rusty'
                    ? 'bg-coral-soft text-coral border-coral-border'
                    : 'bg-sage-soft text-sage border-sage-border'
              }`}
            >
              {selectedDef.isBoss
                ? t('Ải Boss · Đủ 4 bước', 'Boss Node · Full 4-Step Loop')
                : `Lv. ${selectedDef.levelNumber} · ${selectedDef.kind.toUpperCase()}`}
            </span>
            {selectedProg?.status === 'cleared' && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-sage">
                <CheckCircle2 className="w-4 h-4" />
                {t('Đã qua', 'Cleared')}
              </span>
            )}
          </div>

          <div>
            <h3 className="text-base font-extrabold text-ink">
              {isCultivation
                ? getCultivationQuestTitle(selectedDef, uiLang).title
                : uiLang === 'en'
                  ? selectedDef.titleEn
                  : selectedDef.titleVi}
            </h3>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              {isCultivation
                ? getCultivationQuestTitle(selectedDef, uiLang).subtitle
                : uiLang === 'en'
                  ? selectedDef.subtitleEn
                  : selectedDef.subtitleVi}
            </p>
          </div>

          <div className="rounded-2xl bg-subtle border border-line p-3 space-y-1.5 text-[11px] text-muted">
            <div className="font-bold text-ink flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-sage" />
              {t('Chuẩn sao & Thưởng Level động:', 'Star Criteria & Dynamic Level:')}
            </div>
            <div>• 1★ (75–84%): +0.5 Lv</div>
            <div>• 2★ (85–94%): +1.0 Lv</div>
            <div>• 3★ (≥95% {t('không gợi ý', 'no hint')}): +1.2 Lv {selectedDef.isBoss ? '· Boss +1.5 Lv' : ''}</div>
            <div className="text-coral">• &lt;70%: -0.3 Lv & {t('nứt sao', 'cracked star')}</div>
          </div>

          {selectedProg?.status === 'rusty' ? (
            <button
              type="button"
              onClick={() => setRecoveryOpen(true)}
              className="btn-primary bg-coral border-b-coral-deep text-white w-full py-3 text-xs"
            >
              <Wrench className="w-4 h-4" />
              {isCultivation
                ? t('Tâm Ma Quấy Nhiễu — Tu Bổ Căn Cơ', 'Heart-Demon Check — Stabilize Core')
                : isWarrior
                  ? t('Tái chiếm cứ điểm (Hồi Lv nhanh)', 'Retake Stronghold (1.5x Lv)')
                  : t('Đánh bóng ải Rỉ sét (Hồi Lv 1.5x)', 'Polish Rusty Node (1.5x Lv)')}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => enterNodeInZenFocus(selectedDef)}
              className="btn-primary w-full py-3 text-xs"
            >
              <span>
                {isCultivation
                  ? selectedDef.isBoss
                    ? t(`Độ Kiếp Boss Lv. ${selectedDef.levelNumber} (Zen Focus)`, `Tribulation Boss Lv. ${selectedDef.levelNumber} (Zen Focus)`)
                    : t(`Bế quan tu luyện Lv. ${selectedDef.levelNumber} (Zen Focus)`, `Cultivate Lv. ${selectedDef.levelNumber} (Zen Focus)`)
                  : isWarrior
                    ? t(`Xuất kích Ải Lv. ${selectedDef.levelNumber} (Zen Focus)`, `Deploy Lv. ${selectedDef.levelNumber} (Zen Focus)`)
                    : t('Vào ải ngay (bật Zen Focus)', 'Enter Node (Zen Focus)')}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </aside>
      </div>

      {lockedTarget && (
        <LockedGateModal
          target={lockedTarget}
          levelGate={levelGate}
          onClose={() => setLockedTarget(null)}
        />
      )}
    </div>
  );
};
