import React, { useState } from 'react';
import { Check, Lock, Sparkles, Users, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  COMPANIONS,
  COMPANION_MAP,
  getCompanionContextQuote,
  type CompanionProgressInfo
} from '../data/companionsData';
import type { AllyId, SkinMode } from '../types/models';

/* ============================================================================
   1. 18 STATIC INLINE SVG PORTRAITS (6 Companions x 3 Skins — 100% Static)
   ============================================================================ */
export const CompanionAvatarArt: React.FC<{
  allyId: AllyId;
  skinMode: SkinMode;
  locked?: boolean;
  className?: string;
}> = ({ allyId, skinMode, locked = false, className = 'w-11 h-11' }) => {
  const dim = locked ? 'opacity-45' : '';

  if (skinMode === 'botanical') {
    // 6 Cozy Forest Animal Companions
    return (
      <svg viewBox="0 0 64 64" className={`${className} ${dim}`} aria-hidden="true">
        <circle cx="32" cy="32" r="29" className="fill-sage-soft stroke-sage-border" strokeWidth="1.8" />
        {/* Fox (Cáo Rừng Dẫn Đường) */}
        {allyId === 'ally-discipline' && (
          <g>
            <polygon points="18,26 24,12 30,22" className="fill-blush" />
            <polygon points="46,26 40,12 34,22" className="fill-blush" />
            <circle cx="32" cy="34" r="15" className="fill-blush" fillOpacity="0.88" />
            <path d="M20 38 Q32 48 44 38 Q38 49 32 49 Q26 49 20 38 Z" className="fill-surface" />
            <circle cx="27" cy="33" r="2" className="fill-ink" />
            <circle cx="37" cy="33" r="2" className="fill-ink" />
            <circle cx="32" cy="39" r="2.2" className="fill-ink" />
          </g>
        )}
        {/* Squirrel (Sóc Tích Hạt) */}
        {allyId === 'ally-foundation' && (
          <g>
            <circle cx="22" cy="20" r="5" className="fill-butter" />
            <circle cx="42" cy="20" r="5" className="fill-butter" />
            <circle cx="32" cy="34" r="14" className="fill-butter" fillOpacity="0.85" />
            <ellipse cx="32" cy="40" rx="8" ry="6" className="fill-surface" />
            <circle cx="27" cy="32" r="1.9" className="fill-ink" />
            <circle cx="37" cy="32" r="1.9" className="fill-ink" />
            <circle cx="32" cy="37" r="1.8" className="fill-ink" />
          </g>
        )}
        {/* Night Owl (Cú Đêm Đọc Sách) */}
        {allyId === 'ally-nightwatch' && (
          <g>
            <ellipse cx="32" cy="34" rx="15" ry="16" className="fill-sage" fillOpacity="0.82" />
            <circle cx="26" cy="31" r="6" className="fill-surface stroke-sage-deep" strokeWidth="1.2" />
            <circle cx="38" cy="31" r="6" className="fill-surface stroke-sage-deep" strokeWidth="1.2" />
            <circle cx="26" cy="31" r="2.2" className="fill-ink" />
            <circle cx="38" cy="31" r="2.2" className="fill-ink" />
            <polygon points="32,34 29,39 35,39" className="fill-butter" />
          </g>
        )}
        {/* Songbird (Chim Chích Chòe) */}
        {allyId === 'ally-listening' && (
          <g>
            <circle cx="32" cy="34" r="14" className="fill-sage" fillOpacity="0.85" />
            <path d="M22 39 Q32 48 42 39" className="fill-surface" />
            <circle cx="27" cy="31" r="2" className="fill-ink" />
            <circle cx="37" cy="31" r="2" className="fill-ink" />
            <polygon points="32,34 28,38 36,38" className="fill-butter" />
            <path d="M28 19 Q32 13 36 19" className="fill-none stroke-butter" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}
        {/* Hedgehog (Nhím Ghi Chép) */}
        {allyId === 'ally-errors' && (
          <g>
            <path d="M16 34 L20 18 L27 22 L32 14 L37 22 L44 18 L48 34 Z" className="fill-ink" fillOpacity="0.65" />
            <ellipse cx="32" cy="37" rx="14" ry="12" className="fill-surface stroke-line" strokeWidth="1.5" />
            <circle cx="27" cy="35" r="1.9" className="fill-ink" />
            <circle cx="37" cy="35" r="1.9" className="fill-ink" />
            <circle cx="32" cy="40" r="2.2" className="fill-coral" />
          </g>
        )}
        {/* Ancient Stag (Hươu Cổ Thụ) */}
        {allyId === 'ally-breakthrough' && (
          <g>
            <path d="M24 23 L18 11 M21 16 L15 16 M40 23 L46 11 M43 16 L49 16" className="stroke-butter" strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx="32" cy="36" rx="13" ry="14" className="fill-butter" fillOpacity="0.78" />
            <circle cx="27" cy="34" r="1.9" className="fill-ink" />
            <circle cx="37" cy="34" r="1.9" className="fill-ink" />
            <circle cx="32" cy="41" r="2.3" className="fill-ink" />
          </g>
        )}
      </svg>
    );
  }

  if (skinMode === 'warrior') {
    // 6 Eastern Military Officer Portraits / Badges
    return (
      <svg viewBox="0 0 64 64" className={`${className} ${dim}`} aria-hidden="true">
        <rect x="4" y="4" width="56" height="56" rx="14" className="fill-sage-soft stroke-sage-border" strokeWidth="1.8" />
        {/* Helmet / Hat silhouette + role emblem */}
        <path d="M18 54 C18 42 24 38 32 38 C40 38 46 42 46 54 Z" className="fill-sage" fillOpacity="0.82" />
        <circle cx="32" cy="27" r="10" className="fill-surface stroke-ink" strokeOpacity="0.75" strokeWidth="1.5" />
        {allyId === 'ally-discipline' && (
          <>
            <path d="M21 24 Q32 13 43 24 Z" className="fill-sage" />
            <line x1="32" y1="10" x2="32" y2="17" className="stroke-butter" strokeWidth="2.6" />
          </>
        )}
        {allyId === 'ally-foundation' && (
          <>
            <rect x="22" y="14" width="20" height="8" rx="2" className="fill-ink" fillOpacity="0.82" />
            <line x1="16" y1="19" x2="48" y2="19" className="stroke-butter" strokeWidth="2" />
          </>
        )}
        {allyId === 'ally-nightwatch' && (
          <>
            <path d="M20 23 Q32 14 44 23 Z" className="fill-ink" fillOpacity="0.8" />
            <circle cx="48" cy="22" r="4.5" className="fill-butter" />
          </>
        )}
        {allyId === 'ally-listening' && (
          <>
            <path d="M19 24 L32 13 L45 24 Z" className="fill-butter" />
            <path d="M19 24 H45" className="stroke-sage-deep" strokeWidth="2" />
          </>
        )}
        {allyId === 'ally-errors' && (
          <>
            <path d="M24 22 C24 14 40 14 40 22 Z" className="fill-ink" fillOpacity="0.8" />
            <path d="M44 38 L52 28" className="stroke-butter" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}
        {allyId === 'ally-breakthrough' && (
          <>
            <path d="M20 24 L26 14 L32 19 L38 14 L44 24 Z" className="fill-butter stroke-sage-deep" strokeWidth="1.2" />
            <circle cx="32" cy="12" r="2.6" className="fill-sage" />
          </>
        )}
        <circle cx="28.5" cy="27.5" r="1.4" className="fill-ink" />
        <circle cx="35.5" cy="27.5" r="1.4" className="fill-ink" />
      </svg>
    );
  }

  // Cultivation RTOC: 6 Named Daoist/Martial Companion Portraits
  return (
    <svg viewBox="0 0 64 64" className={`${className} ${dim}`} aria-hidden="true">
      <circle cx="32" cy="32" r="29" className="fill-sage-soft stroke-sage-border" strokeWidth="1.8" />
      <circle cx="32" cy="32" r="24" className="fill-none stroke-butter" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.65" />
      {/* Robe */}
      <path d="M16 56 C16 44 22 40 32 40 C42 40 48 44 48 56 Z" className="fill-surface stroke-sage" strokeWidth="1.6" />
      <path d="M26 41 L32 51 L38 41" className="fill-none stroke-sage" strokeWidth="1.8" />
      {/* Face */}
      <circle cx="32" cy="27" r="10.5" className="fill-surface stroke-ink" strokeOpacity="0.75" strokeWidth="1.5" />
      {/* Distinct Character Accessories */}
      {allyId === 'ally-discipline' && (
        // Kim Vĩnh Huân: Disciplined headband + straight sword glint
        <g>
          <path d="M22 24 C22 15 42 15 42 24 C37 20 27 20 22 24 Z" className="fill-ink" fillOpacity="0.85" />
          <line x1="22" y1="22" x2="42" y2="22" className="stroke-sage" strokeWidth="2.2" />
          <line x1="48" y1="44" x2="54" y2="20" className="stroke-butter" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {allyId === 'ally-foundation' && (
        // Thanh Môn Lệnh: Elder topknot, silver beard, jade hairpin
        <g>
          <path d="M22 24 C22 15 42 15 42 24 Z" className="fill-muted" />
          <circle cx="32" cy="14" r="3.5" className="fill-muted" />
          <line x1="25" y1="14" x2="39" y2="14" className="stroke-butter" strokeWidth="1.8" />
          <path d="M27 36 Q32 43 37 36" className="fill-none stroke-muted" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {allyId === 'ally-nightwatch' && (
        // Bắc Hướng Hoa: Hairpin blossom + warm night lantern glow
        <g>
          <path d="M21 26 C21 15 43 15 43 26 C38 21 26 21 21 26 Z" className="fill-ink" fillOpacity="0.82" />
          <circle cx="42" cy="20" r="3.5" className="fill-blush" />
          <circle cx="42" cy="20" r="1.4" className="fill-butter" />
        </g>
      )}
      {allyId === 'ally-listening' && (
        // Kim Nghiên: Hair ribbons + golden divine-sense star
        <g>
          <path d="M21 25 C21 15 43 15 43 25 C37 21 27 21 21 25 Z" className="fill-ink" fillOpacity="0.8" />
          <circle cx="21" cy="20" r="2.8" className="fill-sage" />
          <circle cx="43" cy="20" r="2.8" className="fill-sage" />
          <circle cx="32" cy="14" r="2.2" className="fill-butter" />
        </g>
      )}
      {allyId === 'ally-errors' && (
        // Ngô Huyền Thạch: Steadfast brow & iron-jade seal collar
        <g>
          <path d="M22 24 C22 15 42 15 42 24 Z" className="fill-ink" fillOpacity="0.86" />
          <rect x="28" y="13" width="8" height="4" rx="1" className="fill-butter" />
          <path d="M26 25 H30 M34 25 H38" className="stroke-ink" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}
      {allyId === 'ally-breakthrough' && (
        // Toàn Minh Huân: Lightning gold circlet & heroic aura
        <g>
          <path d="M22 24 C22 15 42 15 42 24 Z" className="fill-ink" fillOpacity="0.85" />
          <path d="M25 18 L32 11 L39 18 Z" className="fill-butter" />
          <path d="M49 18 L45 26 L50 26 L46 34" className="fill-none stroke-butter" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      <circle cx="28.5" cy="28" r="1.4" className="fill-ink" />
      <circle cx="35.5" cy="28" r="1.4" className="fill-ink" />
    </svg>
  );
};

/* ============================================================================
   2. HERO CARD COMPANION WIDGET (Hidden in Zen Focus Mode)
   ============================================================================ */
export const CompanionHeroStrip: React.FC<{
  isK3: boolean;
  needsRecovery: boolean;
  isBossOrOff: boolean;
  dueVocabCount: number;
  isAllDone: boolean;
}> = ({ isK3, needsRecovery, isBossOrOff, dueVocabCount, isAllDone }) => {
  const {
    skinMode,
    isWarrior,
    uiLang,
    t,
    activeAllyId,
    unlockedAllyIds,
    companionProgress,
    setActiveAlly
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);

  const activeDef = COMPANION_MAP[activeAllyId] ?? COMPANIONS[0];
  const identity = activeDef.skins[skinMode] ?? activeDef.skins.botanical;
  const quote = getCompanionContextQuote({
    allyId: activeAllyId,
    skinMode,
    uiLang,
    isK3,
    needsRecovery,
    isBossOrOff,
    dueVocabCount,
    isAllDone
  });

  return (
    <>
      <div
        className={`pt-2.5 border-t border-line flex items-start gap-3 ${
          isWarrior ? 'rounded-none' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="shrink-0 transition-transform active:scale-95"
          title={t('Đổi Đồng minh đồng hành', 'Switch Companion')}
          aria-label={t('Đổi Đồng minh đồng hành', 'Switch Companion')}
        >
          <CompanionAvatarArt allyId={activeAllyId} skinMode={skinMode} className="w-11 h-11" />
        </button>

        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <span className="text-xs font-display font-extrabold text-ink truncate">
                {uiLang === 'en' ? identity.nameEn : identity.nameVi}
              </span>
              <span className="text-[10px] font-display font-bold px-2 py-0.5 rounded-full bg-subtle border border-line text-muted truncate">
                {uiLang === 'en' ? identity.roleEn : identity.roleVi}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-full bg-sage-soft border border-sage-border text-[11px] font-display font-bold text-sage hover:opacity-90 shrink-0"
            >
              <Users className="w-3 h-3" />
              <span>
                {unlockedAllyIds.length}/{COMPANIONS.length}
              </span>
            </button>
          </div>
          <p className="text-xs text-ink/85 leading-relaxed">“{quote}”</p>
        </div>
      </div>

      {modalOpen && (
        <CompanionSelectorModal
          skinMode={skinMode}
          activeAllyId={activeAllyId}
          progressList={companionProgress}
          onSelect={async (id) => {
            await setActiveAlly(id);
            setModalOpen(false);
          }}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
};

/* ============================================================================
   3. 6-COMPANION SELECTOR MODAL (Shared across all 3 skins)
   ============================================================================ */
export const CompanionSelectorModal: React.FC<{
  skinMode: SkinMode;
  activeAllyId: AllyId;
  progressList: CompanionProgressInfo[];
  onSelect: (id: AllyId) => void;
  onClose: () => void;
}> = ({ skinMode, activeAllyId, progressList, onSelect, onClose }) => {
  const { uiLang, t } = useApp();
  const progressMap = new Map(progressList.map((p) => [p.id, p]));

  return (
    <div className="fixed inset-0 z-50 bg-ink/45 flex items-center justify-center p-4">
      <div className="card w-full max-w-xl p-5 space-y-4 border-sage-border shadow-cozy-float max-h-[90dvh] overflow-y-auto">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full bg-sage-soft border border-sage-border text-sage">
              <Sparkles className="w-3 h-3" />
              {t('6 Đồng Minh · Dùng chung 3 giao diện', '6 Companions · Shared Across All 3 Skins')}
            </span>
            <h2 className="text-lg font-extrabold text-ink mt-1">
              {t('Chọn Đồng Minh Đồng Hành', 'Choose Your Study Companion')}
            </h2>
            <p className="text-xs text-muted mt-0.5">
              {t(
                'Tự động mở khóa theo thành tích học thật & đồng bộ qua GitHub Gist. Chạm vào Đồng minh đã mở để đồng hành cùng bạn.',
                'Automatically unlocked via real study milestones & synced to GitHub Gist.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-muted hover:text-ink hover:bg-subtle min-w-[40px] min-h-[40px] flex items-center justify-center"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {COMPANIONS.map((ally) => {
            const prog = progressMap.get(ally.id);
            const unlocked = Boolean(prog?.unlocked);
            const isSelected = activeAllyId === ally.id;
            const idSkin = ally.skins[skinMode] ?? ally.skins.botanical;

            return (
              <button
                key={ally.id}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && onSelect(ally.id)}
                className={`rounded-2xl p-3 border text-left transition-colors flex items-start gap-3 min-h-[84px] ${
                  isSelected
                    ? 'bg-sage-soft border-sage border-b-2'
                    : unlocked
                      ? 'bg-surface border-line hover:border-sage-border'
                      : 'bg-subtle/75 border-dashed border-line opacity-80 cursor-not-allowed'
                }`}
              >
                <CompanionAvatarArt allyId={ally.id} skinMode={skinMode} locked={!unlocked} className="w-12 h-12 shrink-0" />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-display font-extrabold text-ink truncate">
                      {uiLang === 'en' ? idSkin.nameEn : idSkin.nameVi}
                    </span>
                    {isSelected ? (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-sage text-white shrink-0">
                        <Check className="w-2.5 h-2.5" />
                        {t('Đang chọn', 'Active')}
                      </span>
                    ) : !unlocked ? (
                      <Lock className="w-3.5 h-3.5 text-muted shrink-0" />
                    ) : null}
                  </div>
                  <div className="text-[11px] text-sage font-semibold truncate">
                    {uiLang === 'en' ? idSkin.roleEn : idSkin.roleVi}
                  </div>
                  <div className="text-[10px] text-muted">
                    {uiLang === 'en' ? ally.unlockConditionEn : ally.unlockConditionVi}
                    {!unlocked && prog ? ` (${prog.current}/${prog.target})` : ''}
                  </div>
                  {!unlocked && prog && (
                    <div className="h-1.5 rounded-full bg-surface overflow-hidden border border-line">
                      <div className="h-full bg-butter rounded-full" style={{ width: `${Math.max(6, prog.pct)}%` }} />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
