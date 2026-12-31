import React from 'react';
import type { ShiftCode, StageId } from '../types/models';
import { getCultivationRealm } from '../data/rtocCultivationData';

/* ============================================================================
   1. 4 RTOC CULTIVATION SHIFT BANNERS (100% Static Flat-Illustrated Inline SVG)
   - K1: Azure Jade Peaks & morning sea of clouds + floating sword silhouette
   - K2: Glazed Immortal Pavilion at dusk + glowing spirit lanterns
   - OFF: Heavenly Tribulation Gate (Độ Kiếp) with twin mountain spires & Dao halo
   - K3: Quiet starry night pavilion with jade meditation lamp & crescent moon
   ============================================================================ */
export const CultivationShiftBanner: React.FC<{
  shift: ShiftCode;
  title: string;
  subtitle: string;
  badge?: string;
}> = ({ shift, title, subtitle, badge }) => {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-surface shadow-cozy cultivation-jade-card">
      <svg
        viewBox="0 0 640 164"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-32 sm:h-36 block"
        aria-hidden="true"
      >
        {shift === 'K1' && (
          <g>
            <rect width="640" height="164" className="fill-subtle" />
            {/* Morning sun & Dao halo */}
            <circle cx="510" cy="46" r="46" className="fill-butter" fillOpacity="0.14" />
            <circle cx="510" cy="46" r="24" className="fill-butter" fillOpacity="0.44" />
            {/* Layered misty immortal peaks */}
            <path d="M290 164 L372 72 L438 164 Z" className="fill-sage" fillOpacity="0.14" />
            <path d="M398 164 L486 48 L566 164 Z" className="fill-sage" fillOpacity="0.22" />
            <path d="M510 164 L582 64 L640 164 Z" className="fill-sage" fillOpacity="0.16" />
            {/* Floating cloud ribbons */}
            <path d="M350 116 Q400 104 452 116 T564 112 T640 118 L640 164 L350 164 Z" className="fill-surface" fillOpacity="0.72" />
            {/* Distant Dao pavilion silhouette on peak */}
            <path d="M466 56 Q486 44 506 56 Z" className="fill-sage" />
            <rect x="476" y="56" width="20" height="12" className="fill-surface stroke-sage" strokeWidth="1.2" />
            {/* Floating spirit sword silhouette */}
            <line x1="550" y1="30" x2="588" y2="54" className="stroke-butter" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="555" y1="42" x2="564" y2="31" className="stroke-sage" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {shift === 'K2' && (
          <g>
            <rect width="640" height="164" className="fill-subtle" />
            <rect y="56" width="640" height="108" className="fill-blush" fillOpacity="0.09" />
            <circle cx="492" cy="70" r="44" className="fill-blush" fillOpacity="0.16" />
            <circle cx="492" cy="70" r="24" className="fill-butter" fillOpacity="0.45" />
            {/* Glazed mountain cliffs */}
            <path d="M320 164 L415 86 L485 124 L568 62 L640 132 L640 164 Z" className="fill-sage" fillOpacity="0.18" />
            {/* Hanging spirit lantern on pine branch */}
            <path d="M640 30 Q580 34 548 54" className="fill-none stroke-sage" strokeWidth="2.4" />
            <line x1="566" y1="45" x2="566" y2="62" className="stroke-butter" strokeWidth="1.4" />
            <ellipse cx="566" cy="74" rx="10" ry="13" className="fill-butter" fillOpacity="0.82" />
            <ellipse cx="566" cy="74" rx="17" ry="20" className="fill-butter" fillOpacity="0.16" />
            <rect x="560" y="60" width="12" height="3" rx="1" className="fill-sage" />
            <rect x="560" y="86" width="12" height="3" rx="1" className="fill-sage" />
          </g>
        )}

        {shift === 'OFF' && (
          <g>
            <rect width="640" height="164" className="fill-subtle" />
            {/* Heavenly Tribulation Dao Circle */}
            <circle cx="516" cy="74" r="52" className="fill-none stroke-butter" strokeWidth="1.5" strokeDasharray="4 4" strokeOpacity="0.55" />
            <circle cx="516" cy="74" r="34" className="fill-sage" fillOpacity="0.14" />
            {/* Twin stone gate pillars of Immortal Domain */}
            <rect x="466" y="72" width="18" height="92" rx="2" className="fill-surface stroke-sage" strokeWidth="1.6" />
            <rect x="548" y="72" width="18" height="92" rx="2" className="fill-surface stroke-sage" strokeWidth="1.6" />
            <path d="M448 76 Q516 52 584 76 L574 84 Q516 66 458 84 Z" className="fill-sage stroke-sage-deep" strokeWidth="1.4" />
            {/* Vertical spirit sword hovering in gate center */}
            <line x1="516" y1="36" x2="516" y2="112" className="stroke-butter" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="504" y1="94" x2="528" y2="94" className="stroke-sage" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="516" cy="34" r="4" className="fill-butter" />
          </g>
        )}

        {shift === 'K3' && (
          <g>
            <rect width="640" height="164" className="fill-subtle" />
            {/* Calm starry Dao night */}
            <circle cx="408" cy="28" r="1.8" className="fill-butter" fillOpacity="0.7" />
            <circle cx="468" cy="22" r="2.2" className="fill-butter" fillOpacity="0.82" />
            <circle cx="526" cy="34" r="1.6" className="fill-sage" fillOpacity="0.7" />
            <circle cx="596" cy="26" r="1.8" className="fill-butter" fillOpacity="0.75" />
            {/* Crescent moon */}
            <path d="M558 32 A16 16 0 1 0 578 52 A13 13 0 1 1 558 32 Z" className="fill-butter" fillOpacity="0.82" />
            {/* Quiet mountain ridge */}
            <path d="M320 164 Q440 106 540 124 T640 100 L640 164 Z" className="fill-sage" fillOpacity="0.14" />
            {/* Jade meditation lotus lamp */}
            <circle cx="496" cy="118" r="26" className="fill-butter" fillOpacity="0.14" />
            <path d="M478 134 Q496 116 514 134 Z" className="fill-sage" fillOpacity="0.75" />
            <path d="M496 104 Q504 114 496 126 Q488 114 496 104 Z" className="fill-butter" />
          </g>
        )}
      </svg>

      {/* Text Scrim */}
      <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/95 to-transparent flex flex-col justify-center px-5 py-4">
        <div className="max-w-[76%] sm:max-w-[66%] space-y-1">
          {badge && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sage-soft border border-sage-border text-[11px] font-display font-bold text-sage">
              ☯️ {badge}
            </span>
          )}
          <div className="text-base sm:text-lg font-display font-extrabold text-ink leading-snug">{title}</div>
          <p className="text-xs text-muted leading-relaxed">{subtitle}</p>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   2. 6-VISUAL-TIER CULTIVATION AVATAR (Evolves seamlessly across all 17 Realms)
   ============================================================================ */
export const CultivationAvatarArt: React.FC<{
  level: number;
  mood?: 'radiant' | 'steady' | 'droopy';
  className?: string;
}> = ({ level, mood = 'steady', className = 'w-16 h-16' }) => {
  const realm = getCultivationRealm(level);
  const tier = realm.visualTier;
  const droopy = mood === 'droopy';

  return (
    <svg viewBox="0 0 88 88" className={className} aria-hidden="true">
      {/* Jade / Celestial Aura Backplate */}
      <circle cx="44" cy="44" r="40" className="fill-sage-soft stroke-sage-border" strokeWidth="2" />

      {/* Tier 3+: Rotating-style static Dao Halo ring */}
      {tier >= 3 && (
        <circle
          cx="44"
          cy="44"
          r="34"
          className="fill-none stroke-butter"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          strokeOpacity="0.7"
        />
      )}

      {/* Tier 5+: Twin floating flying swords behind shoulders */}
      {tier >= 5 && (
        <g>
          <line x1="16" y1="62" x2="26" y2="20" className="stroke-butter" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="72" y1="62" x2="62" y2="20" className="stroke-butter" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {/* Daoist Robe & Crossed Lapel */}
      <path d="M22 76 C22 58 30 52 44 52 C58 52 66 58 66 76 Z" className="fill-surface stroke-sage" strokeWidth="2" />
      <path d="M36 53 L44 68 L52 53" className="fill-none stroke-sage" strokeWidth="2.2" />
      {tier >= 2 && <path d="M34 55 L44 72 L54 55" className="fill-none stroke-butter" strokeWidth="1.5" />}

      {/* Head & Calm Scholarly Face */}
      <circle cx="44" cy="36" r="14" className="fill-surface stroke-ink" strokeOpacity="0.75" strokeWidth="1.8" />
      {/* Hair bun & jade hairpin */}
      <path d="M30 34 C30 22 58 22 58 34 C53 29 35 29 30 34 Z" className="fill-ink" fillOpacity="0.82" />
      <circle cx="44" cy="21" r="5" className="fill-ink" fillOpacity="0.85" />
      <line x1="34" y1="21" x2="54" y2="21" className="stroke-butter" strokeWidth="2" strokeLinecap="round" />

      {/* Tier 4+: Immortal Lotus Crown / Diadem */}
      {tier >= 4 && (
        <path d="M37 22 L44 12 L51 22 Z" className="fill-butter stroke-sage-deep" strokeWidth="1" />
      )}
      {tier === 6 && (
        <g>
          <circle cx="44" cy="10" r="3" className="fill-butter" />
          <circle cx="24" cy="22" r="2" className="fill-butter" />
          <circle cx="64" cy="22" r="2" className="fill-butter" />
        </g>
      )}

      {/* Calm Eyes */}
      {droopy ? (
        <g className="stroke-ink" strokeWidth="1.8" strokeLinecap="round" fill="none">
          <path d="M37 37 Q39.5 39 42 37" />
          <path d="M46 37 Q48.5 39 51 37" />
          <path d="M41 44 Q44 42 47 44" strokeOpacity="0.7" />
        </g>
      ) : (
        <g>
          <circle cx="39" cy="37" r="1.7" className="fill-ink" />
          <circle cx="49" cy="37" r="1.7" className="fill-ink" />
          <path d="M41 43 Q44 45.5 47 43" className="fill-none stroke-ink" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}

      {/* Floating Qi / Core Orb at chest */}
      <circle cx="44" cy="64" r={tier >= 4 ? 5.5 : 4} className="fill-sage" fillOpacity="0.85" />
      <circle cx="44" cy="64" r="2" className="fill-butter" />

      {/* Post-999 Ascension Golden Star (Chân Đế • Cảnh 2+) */}
      {realm.ascensionTier && realm.ascensionTier >= 2 && (
        <g transform="translate(64, 6)">
          <circle cx="9" cy="9" r="9" className="fill-butter stroke-surface" strokeWidth="1.5" />
          <text x="9" y="13" textAnchor="middle" fontSize="11" fontWeight="800" fill="#231A29">
            ★
          </text>
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
   3. 4 CULTIVATION MAP SCENERY BACKDROPS
   Ch.1: Đầu Giới | Ch.2: Minh Hàn Giới | Ch.3: Tinh Giới & Diêm Hải
   ============================================================================ */
export const CultivationMapScenery: React.FC<{ chapter: StageId; isDark?: boolean }> = ({
  chapter,
  isDark = false
}) => {
  const op = isDark ? 0.15 : 0.18;
  return (
    <svg
      viewBox="0 0 640 420"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 w-full h-full"
      aria-hidden="true"
    >
      {chapter === 1 && (
        <g>
          {/* Đầu Giới: Misty jade mountain valley & flowing clouds */}
          <path d="M0 340 Q140 240 280 310 T640 260 L640 420 L0 420 Z" className="fill-sage" fillOpacity={op} />
          <path d="M0 380 Q210 320 420 365 T640 330 L640 420 L0 420 Z" className="fill-butter" fillOpacity={op * 0.7} />
          <circle cx="540" cy="74" r="34" className="fill-butter" fillOpacity={op * 1.1} />
        </g>
      )}
      {chapter === 2 && (
        <g>
          {/* Minh Hàn Giới: Frosty sharp mountain ridges & moon */}
          <polygon points="0,420 110,220 220,420" className="fill-sage" fillOpacity={op} />
          <polygon points="410,420 530,170 640,420" className="fill-blush" fillOpacity={op} />
          <circle cx="105" cy="76" r="28" className="fill-sage" fillOpacity={op * 1.2} />
        </g>
      )}
      {chapter === 3 && (
        <g>
          {/* Tinh Giới & Diêm Hải: Astral rings + calm salt-sea horizon */}
          <circle cx="320" cy="180" r="140" className="fill-none stroke-butter" strokeWidth="1.5" strokeDasharray="6 6" strokeOpacity={op * 2.2} />
          <circle cx="320" cy="180" r="92" className="fill-none stroke-sage" strokeWidth="1.5" strokeOpacity={op * 2} />
          <path d="M0 356 Q160 336 320 356 T640 356 L640 420 L0 420 Z" className="fill-sage" fillOpacity={op * 1.1} />
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
   4. 12 STATIC SVG TREASURES FOR TÀNG BẢO CÁC (Shared Weekly Unlock Data)
   ============================================================================ */
export const CultivationTreasureArt: React.FC<{
  itemIndex: number;
  unlocked: boolean;
  className?: string;
}> = ({ itemIndex, unlocked, className = 'w-12 h-12' }) => {
  const idx = ((itemIndex % 12) + 12) % 12;
  const strokeCls = unlocked ? 'stroke-sage' : 'stroke-muted';
  const accentCls = unlocked ? 'fill-butter' : 'fill-muted';
  const mainFill = unlocked ? 'fill-sage' : 'fill-muted';

  return (
    <svg viewBox="0 0 64 64" className={`${className} ${unlocked ? '' : 'opacity-45'}`} aria-hidden="true">
      <rect x="4" y="4" width="56" height="56" rx="14" className="fill-surface stroke-line" strokeWidth="1.5" />
      {/* 0: Kiếm Ti (Sword Thread) */}
      {idx === 0 && (
        <g>
          <path d="M16 48 Q32 28 48 14" className={`fill-none ${strokeCls}`} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M18 36 Q34 32 48 26" className="fill-none stroke-butter" strokeWidth="1.6" strokeDasharray="3 2" />
          <circle cx="48" cy="14" r="3" className={accentCls} />
        </g>
      )}
      {/* 1: Cương Cầu (Gang Sphere) */}
      {idx === 1 && (
        <g>
          <circle cx="32" cy="32" r="14" className={mainFill} fillOpacity="0.22" />
          <circle cx="32" cy="32" r="14" className={`fill-none ${strokeCls}`} strokeWidth="2.2" />
          <circle cx="32" cy="32" r="6" className={accentCls} />
        </g>
      )}
      {/* 2: Vô Hình Kiếm (Formless Sword) */}
      {idx === 2 && (
        <g>
          <line x1="32" y1="12" x2="32" y2="48" className={strokeCls} strokeWidth="2.5" strokeDasharray="5 3" strokeLinecap="round" />
          <line x1="23" y1="42" x2="41" y2="42" className="stroke-butter" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="32" cy="51" r="2.6" className={accentCls} />
        </g>
      )}
      {/* 3: Vô Sắc Lưu Ly Kiếm (Colorless Glass Sword) */}
      {idx === 3 && (
        <g>
          <polygon points="32,10 38,38 32,44 26,38" className="fill-sage-soft stroke-sage" strokeWidth="1.8" />
          <line x1="32" y1="12" x2="32" y2="42" className="stroke-butter" strokeWidth="1.5" />
          <line x1="24" y1="44" x2="40" y2="44" className={strokeCls} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="32" y1="44" x2="32" y2="53" className="stroke-butter" strokeWidth="2.5" />
        </g>
      )}
      {/* 4: Vạn Tượng Nhân Duyên Đồ (Canvas of Myriad Connections) */}
      {idx === 4 && (
        <g>
          <rect x="16" y="16" width="32" height="32" rx="4" className="fill-sage-soft stroke-sage" strokeWidth="1.8" />
          <circle cx="24" cy="25" r="2.5" className={accentCls} />
          <circle cx="40" cy="24" r="2.5" className={mainFill} />
          <circle cx="32" cy="39" r="2.5" className={accentCls} />
          <path d="M24 25 L40 24 L32 39 Z" className={`fill-none ${strokeCls}`} strokeWidth="1.4" />
        </g>
      )}
      {/* 5: Khôi Lỗi Mạch Quái Quân (Puppet Core Vein) */}
      {idx === 5 && (
        <g>
          <polygon points="32,14 46,24 41,44 23,44 18,24" className="fill-sage-soft stroke-sage" strokeWidth="1.8" />
          <circle cx="32" cy="31" r="5" className={accentCls} />
          <path d="M32 14 V26 M18 24 L27 29 M46 24 L37 29" className={strokeCls} strokeWidth="1.5" />
        </g>
      )}
      {/* 6: Độ Minh Chu (Illumination Pearl) */}
      {idx === 6 && (
        <g>
          <circle cx="32" cy="32" r="16" className={accentCls} fillOpacity="0.2" />
          <circle cx="32" cy="32" r="10" className={accentCls} />
          <circle cx="29" cy="29" r="3" className="fill-surface" fillOpacity="0.7" />
        </g>
      )}
      {/* 7: Tam Thái Cực (Three Great Ultimates) */}
      {idx === 7 && (
        <g>
          <circle cx="32" cy="23" r="8" className={`fill-none ${strokeCls}`} strokeWidth="2" />
          <circle cx="24" cy="37" r="8" className="fill-none stroke-butter" strokeWidth="2" />
          <circle cx="40" cy="37" r="8" className="fill-none stroke-blush" strokeWidth="2" />
          <circle cx="32" cy="32" r="3" className={accentCls} />
        </g>
      )}
      {/* 8: Chư Thiên Kiếm (Myriad Heavens Sword) */}
      {idx === 8 && (
        <g>
          <line x1="32" y1="10" x2="32" y2="52" className={strokeCls} strokeWidth="3" strokeLinecap="round" />
          <line x1="20" y1="20" x2="20" y2="42" className="stroke-butter" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="44" y1="20" x2="44" y2="42" className="stroke-butter" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="23" y1="43" x2="41" y2="43" className="stroke-butter" strokeWidth="2.4" />
        </g>
      )}
      {/* 9: Mặt Nạ Quang Minh Bát Tiên (Eight Immortals Mask) */}
      {idx === 9 && (
        <g>
          <path d="M20 22 Q32 14 44 22 L42 42 Q32 52 22 42 Z" className="fill-sage-soft stroke-sage" strokeWidth="1.8" />
          <path d="M25 30 H30 M34 30 H39" className="stroke-butter" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="32" cy="23" r="2.2" className={accentCls} />
          <path d="M28 40 Q32 43 36 40" className={`fill-none ${strokeCls}`} strokeWidth="1.6" />
        </g>
      )}
      {/* 10: Hoa Ưu Đàm Ba La (Udumbara Flower) */}
      {idx === 10 && (
        <g>
          <path d="M32 14 Q40 24 32 36 Q24 24 32 14 Z" className={accentCls} fillOpacity="0.85" />
          <path d="M32 36 Q18 28 16 40 Q26 44 32 36 Z" className={mainFill} fillOpacity="0.7" />
          <path d="M32 36 Q46 28 48 40 Q38 44 32 36 Z" className={mainFill} fillOpacity="0.7" />
          <line x1="32" y1="36" x2="32" y2="52" className={strokeCls} strokeWidth="2" />
        </g>
      )}
      {/* 11: Tọa Vị Thiên Vực (Throne of Heavenly Domain) */}
      {idx === 11 && (
        <g>
          <circle cx="32" cy="26" r="14" className="fill-none stroke-butter" strokeWidth="1.6" strokeDasharray="3 3" />
          <path d="M18 46 H46 L42 36 H22 Z" className={mainFill} />
          <path d="M24 36 L32 16 L40 36 Z" className={accentCls} fillOpacity="0.85" />
          <circle cx="32" cy="14" r="3" className={accentCls} />
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
   5. ĐẠO ẤN / PHÙ TRIỆN (Daoist Seal Stamp for Milestones & Bosses)
   ============================================================================ */
export const DaoSealStampArt: React.FC<{
  label: string;
  sublabel: string;
  earned: boolean;
}> = ({ label, sublabel, earned }) => (
  <div className="flex flex-col items-center text-center gap-1.5 w-full">
    <svg viewBox="0 0 88 88" className={`w-[72px] h-[72px] ${earned ? '' : 'opacity-45'}`} aria-hidden="true">
      {/* Octagonal Jade Daoist Seal (Bát Quái / Đạo Ấn) */}
      <polygon
        points="28,8 60,8 80,28 80,60 60,80 28,80 8,60 8,28"
        className={earned ? 'fill-sage-soft stroke-sage' : 'fill-subtle stroke-line'}
        strokeWidth="2.4"
      />
      <polygon
        points="31,14 57,14 74,31 74,57 57,74 31,74 14,57 14,31"
        className="fill-none stroke-butter"
        strokeWidth="1.4"
        strokeDasharray={earned ? undefined : '4 3'}
      />
      <circle cx="44" cy="44" r="14" className={earned ? 'fill-sage' : 'fill-line'} fillOpacity={earned ? '0.18' : '0.4'} />
      <text
        x="44"
        y="49"
        textAnchor="middle"
        className={earned ? 'fill-sage' : 'fill-muted'}
        fontSize="18"
        fontWeight="800"
      >
        道
      </text>
    </svg>
    <div className="text-xs font-display font-extrabold text-ink leading-tight">{label}</div>
    <div className="text-[10px] text-muted leading-snug">{sublabel}</div>
  </div>
);

/* ============================================================================
   6. SMALL UI EMBLEMS (Progress Lotus, K3 Lamp, Cleared Seal, Tâm Ma, Boss Gate)
   ============================================================================ */
export const CultivationProgressLotusArt: React.FC<{ percent: number; className?: string }> = ({
  percent,
  className = 'w-11 h-11'
}) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <circle cx="24" cy="24" r="21" className="fill-sage-soft stroke-sage-border" strokeWidth="1.5" />
    <path d="M24 10 Q31 20 24 31 Q17 20 24 10 Z" className={percent >= 30 ? 'fill-sage' : 'fill-line'} />
    <path d="M24 31 Q12 24 11 34 Q19 37 24 31 Z" className={percent >= 65 ? 'fill-sage' : 'fill-line'} fillOpacity="0.75" />
    <path d="M24 31 Q36 24 37 34 Q29 37 24 31 Z" className={percent >= 65 ? 'fill-sage' : 'fill-line'} fillOpacity="0.75" />
    {percent >= 100 && <circle cx="24" cy="18" r="3" className="fill-butter" />}
  </svg>
);

export const CultivationCampfireArt: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <circle cx="32" cy="32" r="28" className="fill-sage-soft stroke-sage-border" strokeWidth="1.5" />
    <path d="M18 44 Q32 34 46 44 Z" className="fill-sage" fillOpacity="0.75" />
    <path d="M32 16 Q41 28 32 40 Q23 28 32 16 Z" className="fill-butter" />
    <circle cx="46" cy="18" r="3.5" className="fill-butter" fillOpacity="0.7" />
  </svg>
);

export const CultivationDoneSticker: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <polygon points="22,6 42,6 58,22 58,42 42,58 22,58 6,42 6,22" className="fill-sage-soft stroke-sage" strokeWidth="2" />
    <path d="M22 33 L29 40 L43 24" className="fill-none stroke-sage" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ClearedDaoSealBadge: React.FC = () => (
  <span className="w-6 h-6 rounded-full bg-surface border border-butter flex items-center justify-center shadow-sm text-[11px] font-bold text-butter-deep dark:text-butter">
    ✦
  </span>
);

export const TammaCloudBadge: React.FC<{ title?: string }> = ({ title }) => (
  <span
    className="w-6 h-6 rounded-full bg-coral text-white border border-surface flex items-center justify-center shadow-sm text-[10px] font-extrabold"
    title={title}
  >
    霧
  </span>
);

export const ImmortalGateIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 28 28" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9 Q14 3 24 9" />
    <path d="M7 10 V23 M21 10 V23" />
    <path d="M14 6 V19 M11 15 H17" />
    <path d="M4 23 H24" />
  </svg>
);
