import React from 'react';
import type { ShiftCode, SkinMode, StageId } from '../types/models';
import { getWarriorAvatarTier } from '../utils/botanicalThemes';

/* ============================================================================
   0. 1-TAP TRI-SKIN SWITCHER (🌿 Thiên nhiên <-> ⚔️ Chiến binh <-> ☯️ Tu tiên)
   ============================================================================ */
export const SkinModeToggle: React.FC<{
  skinMode: SkinMode;
  onChange: (mode: SkinMode) => void;
  uiLang: 'vi' | 'en';
  compact?: boolean;
}> = ({ skinMode, onChange, uiLang, compact = false }) => {
  const items: Array<{ id: SkinMode; icon: string; vi: string; en: string; titleVi: string; titleEn: string }> = [
    {
      id: 'botanical',
      icon: '🌿',
      vi: 'Thiên nhiên',
      en: 'Botanical',
      titleVi: 'Giao diện Thiên Nhiên Sổ Tay',
      titleEn: 'Botanical Stationery Skin'
    },
    {
      id: 'warrior',
      icon: '⚔️',
      vi: 'Chiến binh',
      en: 'Warrior',
      titleVi: 'Giao diện Chiến Binh Phương Đông',
      titleEn: 'Eastern Warrior Skin'
    },
    {
      id: 'cultivation',
      icon: '☯️',
      vi: 'Tu tiên',
      en: 'Cultivation',
      titleVi: 'Giao diện Tu Tiên RTOC (17 Cảnh giới)',
      titleEn: 'RTOC Cultivation Skin (17 Realms)'
    }
  ];

  return (
    <div
      className="inline-flex flex-wrap items-center rounded-xl bg-surface border border-line p-0.5 shadow-cozy shrink-0"
      role="group"
      aria-label={uiLang === 'en' ? 'Switch interface skin' : 'Chuyển đổi 3 giao diện song song'}
    >
      {items.map((item) => {
        const active = skinMode === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={`inline-flex items-center gap-1 rounded-lg font-display font-bold transition-colors ${
              compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-xs min-h-[36px]'
            } ${
              active
                ? item.id === 'botanical'
                  ? 'bg-sage-soft text-sage border border-sage-border'
                  : 'bg-sage text-white border border-sage-deep'
                : 'text-muted hover:text-ink border border-transparent'
            }`}
            aria-pressed={active}
            title={uiLang === 'en' ? item.titleEn : item.titleVi}
          >
            <span aria-hidden="true">{item.icon}</span>
            <span>{uiLang === 'en' ? item.en : item.vi}</span>
          </button>
        );
      })}
    </div>
  );
};

/* ============================================================================
   1. 4 EASTERN WARRIOR SHIFT BANNERS (100% Static Flat-Illustrated Inline SVG)
   - K1: Curved tiled pavilion roof & ancient stone city wall at dawn + vermilion command banner
   - K2: Great Wall stepping ridge at crimson dusk + glowing red lantern on watchtower
   - OFF: Ancient City Gate (Cổng Thành Cổ) with double curved eaves & ceremonial spear/sword
   - K3: Quiet Eastern night camp with glowing red lantern, crescent moon & warm campfire
   ============================================================================ */
export const WarriorShiftBanner: React.FC<{
  shift: ShiftCode;
  title: string;
  subtitle: string;
  badge?: string;
}> = ({ shift, title, subtitle, badge }) => {
  return (
    <div className="relative overflow-hidden rounded-xl border border-line bg-surface shadow-cozy warrior-tactical-card">
      <svg
        viewBox="0 0 640 164"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-32 sm:h-36 block"
        aria-hidden="true"
      >
        {/* K1: Curved tiled eaves & ancient stone city wall welcoming dawn sun */}
        {shift === 'K1' && (
          <g>
            <rect width="640" height="164" className="fill-subtle" />
            {/* Morning sun & soft warm rays */}
            <circle cx="516" cy="48" r="44" className="fill-butter" fillOpacity="0.16" />
            <circle cx="516" cy="48" r="24" className="fill-butter" fillOpacity="0.48" />
            <polygon points="432,0 520,0 400,164 330,164" className="fill-butter" fillOpacity="0.09" />
            {/* Distant ink-wash mountain peaks */}
            <path d="M0 132 Q160 80 310 122 T640 94 L640 164 L0 164 Z" className="fill-sage" fillOpacity="0.12" />
            {/* Ancient Eastern city wall */}
            <path
              d="M412 164 V104 H432 V94 H448 V104 H464 V94 H480 V104 H640 V164 Z"
              className="fill-surface stroke-line"
              strokeWidth="1.8"
            />
            {/* Curved tiled pavilion watchtower on wall */}
            <rect x="498" y="68" width="76" height="36" className="fill-surface stroke-line" strokeWidth="1.8" />
            <line x1="516" y1="68" x2="516" y2="104" className="stroke-sage" strokeWidth="2.4" />
            <line x1="556" y1="68" x2="556" y2="104" className="stroke-sage" strokeWidth="2.4" />
            {/* Double curved Oriental tiled roofs */}
            <path d="M474 70 Q536 52 598 70 Q568 62 536 62 Q504 62 474 70 Z" className="fill-sage stroke-sage-deep" strokeWidth="1.4" />
            <path d="M488 54 Q536 38 584 54 Q560 48 536 48 Q512 48 488 54 Z" className="fill-sage stroke-sage-deep" strokeWidth="1.4" />
            <rect x="510" y="53" width="52" height="12" className="fill-subtle stroke-line" strokeWidth="1.2" />
            {/* Vertical Eastern Command Banner (Cờ Lệnh) */}
            <line x1="598" y1="104" x2="598" y2="24" className="stroke-butter" strokeWidth="2.5" />
            <circle cx="598" cy="22" r="3" className="fill-butter" />
            <path d="M600 28 H624 V74 L612 66 L600 74 Z" className="fill-sage" />
            <line x1="612" y1="36" x2="612" y2="56" className="stroke-butter" strokeWidth="2" />
          </g>
        )}

        {/* K2: Great Wall stepping ridge at warm crimson dusk + glowing red lanterns */}
        {shift === 'K2' && (
          <g>
            <rect width="640" height="164" className="fill-subtle" />
            <rect y="56" width="640" height="108" className="fill-sage" fillOpacity="0.11" />
            {/* Setting crimson dusk sun */}
            <circle cx="486" cy="76" r="46" className="fill-sage" fillOpacity="0.16" />
            <circle cx="486" cy="76" r="28" className="fill-sage" fillOpacity="0.42" />
            <circle cx="486" cy="76" r="15" className="fill-butter" fillOpacity="0.52" />
            {/* Mountain range + winding Great Wall */}
            <path d="M0 138 Q180 96 360 126 T640 88 L640 164 L0 164 Z" className="fill-surface" fillOpacity="0.5" />
            <path
              d="M428 164 V116 L478 96 H522 V72 H584 V96 H640 V164 Z"
              className="fill-surface stroke-line"
              strokeWidth="1.8"
            />
            {/* Watchtower curved roof */}
            <path d="M510 74 Q553 54 596 74 Q572 67 553 67 Q534 67 510 74 Z" className="fill-sage stroke-sage-deep" strokeWidth="1.4" />
            {/* Hanging Red Lanterns (Đèn Lồng Đỏ) */}
            <line x1="522" y1="74" x2="522" y2="82" className="stroke-butter" strokeWidth="1.4" />
            <ellipse cx="522" cy="89" rx="7" ry="8.5" className="fill-sage stroke-butter" strokeWidth="1.4" />
            <line x1="522" y1="98" x2="522" y2="104" className="stroke-butter" strokeWidth="1.4" />
            <line x1="584" y1="74" x2="584" y2="82" className="stroke-butter" strokeWidth="1.4" />
            <ellipse cx="584" cy="89" rx="7" ry="8.5" className="fill-sage stroke-butter" strokeWidth="1.4" />
            <line x1="584" y1="98" x2="584" y2="104" className="stroke-butter" strokeWidth="1.4" />
          </g>
        )}

        {/* OFF: Ancient City Gate (Cổng Thành Cổ) with curved eaves ready for Weekly Boss Raid */}
        {shift === 'OFF' && (
          <g>
            <rect width="640" height="164" className="fill-subtle" />
            <circle cx="534" cy="72" r="54" className="fill-sage" fillOpacity="0.14" />
            <circle cx="534" cy="72" r="34" className="fill-butter" fillOpacity="0.16" />
            {/* Ancient City Gate stone base */}
            <rect x="448" y="88" width="172" height="76" className="fill-surface stroke-line" strokeWidth="1.8" />
            {/* Curved arched city gate opening */}
            <path d="M500 164 V116 C500 98 515 88 534 88 C553 88 568 98 568 116 V164 Z" className="fill-subtle stroke-butter" strokeWidth="2" />
            {/* Upper gatehouse with double curved Oriental eaves */}
            <rect x="476" y="56" width="116" height="32" className="fill-surface stroke-line" strokeWidth="1.6" />
            <path d="M446 60 Q534 38 622 60 Q578 52 534 52 Q490 52 446 60 Z" className="fill-sage stroke-sage-deep" strokeWidth="1.4" />
            <path d="M468 42 Q534 24 600 42 Q566 35 534 35 Q502 35 468 42 Z" className="fill-sage stroke-sage-deep" strokeWidth="1.4" />
            {/* Twin vertical vermilion command banners */}
            <path d="M462 96 H476 V140 L469 132 L462 140 Z" className="fill-sage" />
            <path d="M592 96 H606 V140 L599 132 L592 140 Z" className="fill-sage" />
            {/* Ceremonial Eastern Sword & Spear pedestal inside arch */}
            <path d="M514 164 L522 148 H546 L554 164 Z" className="fill-surface stroke-butter" strokeWidth="1.6" />
            <line x1="534" y1="104" x2="534" y2="148" className="stroke-ink" strokeWidth="3.5" />
            <path d="M524 114 Q534 110 544 114" fill="none" className="stroke-butter" strokeWidth="3" strokeLinecap="round" />
            <circle cx="534" cy="100" r="3.5" className="fill-butter" />
          </g>
        )}

        {/* K3 (Night Shift): Quiet Eastern night camp with glowing red lantern & calm campfire */}
        {shift === 'K3' && (
          <g>
            <rect width="640" height="164" className="fill-subtle" />
            {/* Quiet night stars */}
            <circle cx="386" cy="26" r="1.8" className="fill-butter" fillOpacity="0.65" />
            <circle cx="446" cy="40" r="1.5" className="fill-butter" fillOpacity="0.55" />
            <circle cx="508" cy="22" r="2" className="fill-butter" fillOpacity="0.7" />
            <circle cx="604" cy="34" r="1.6" className="fill-butter" fillOpacity="0.6" />
            {/* Crescent moon */}
            <path d="M566 22 C552 24 547 36 552 46 C557 55 569 58 579 52 C568 54 562 48 561 40 C560 32 562 26 566 22 Z" className="fill-butter" fillOpacity="0.82" />
            {/* Distant hills */}
            <path d="M350 142 Q435 104 510 132 T640 116 L640 164 L350 164 Z" className="fill-surface" fillOpacity="0.45" />
            {/* Eastern round-topped command tent (Quân Trướng) */}
            <path d="M432 142 V108 Q472 82 512 108 V142 Z" className="fill-surface stroke-line" strokeWidth="1.8" />
            <path d="M424 110 Q472 74 520 110" fill="none" className="stroke-sage" strokeWidth="3" strokeLinecap="round" />
            <path d="M462 142 V118 Q472 110 482 118 V142 Z" className="fill-sage" fillOpacity="0.35" />
            {/* Lantern post with glowing red lantern */}
            <line x1="528" y1="142" x2="528" y2="82" className="stroke-butter" strokeWidth="2.2" />
            <line x1="528" y1="84" x2="544" y2="84" className="stroke-butter" strokeWidth="2" />
            <circle cx="544" cy="96" r="18" className="fill-sage" fillOpacity="0.18" />
            <ellipse cx="544" cy="96" rx="7" ry="9" className="fill-sage stroke-butter" strokeWidth="1.4" />
            <line x1="544" y1="106" x2="544" y2="112" className="stroke-butter" strokeWidth="1.4" />
            {/* Gentle campfire */}
            <circle cx="582" cy="128" r="24" className="fill-butter" fillOpacity="0.16" />
            <rect x="570" y="137" width="24" height="4" rx="2" className="fill-line" />
            <path d="M582 108 C588 117 591 125 588 134 C585 138 579 138 576 134 C573 125 576 117 582 108 Z" className="fill-sage" />
            <path d="M582 118 C586 123 587 128 585 133 C583 135 581 135 579 133 C577 128 578 123 582 118 Z" className="fill-butter" />
            <rect y="142" width="640" height="22" className="fill-surface" fillOpacity="0.65" />
          </g>
        )}
      </svg>

      {/* Clean left fade scrim so text always stays >= 7:1 contrast */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-[82%] sm:w-[70%] bg-gradient-to-r from-surface via-surface/95 to-transparent"
        aria-hidden="true"
      />

      <div className="absolute inset-y-0 left-0 flex flex-col justify-center px-5 py-3 max-w-[78%] sm:max-w-[66%]">
        {badge && (
          <span className="inline-flex self-start items-center px-2.5 py-0.5 rounded-md text-[11px] font-display font-bold bg-sage-soft text-sage border border-sage-border mb-1.5">
            {badge}
          </span>
        )}
        <h2 className="text-base sm:text-lg font-extrabold text-ink leading-snug">{title}</h2>
        <p className="text-xs font-medium text-muted mt-0.5 line-clamp-2">{subtitle}</p>
      </div>
    </div>
  );
};

/* ============================================================================
   2. EASTERN WARRIOR AVATAR (6 EVOLUTION TIERS UP TO LV. 999 — 100% Static SVG)
   1: Lv.1–100   Tân Binh (Mộc Kiếm)
   2: Lv.101–250 Chiến Binh (Thiết Đao)
   3: Lv.251–400 Hiệp Khách (Thanh Kiếm)
   4: Lv.401–600 Tướng Quân (Chiến Giáp & Cờ Lệnh)
   5: Lv.601–800 Quốc Vương (Vương Ấn & Trường Thương)
   6: Lv.801–999 Hoàng Đế (Ngọc Tỷ & Long Kỳ)
   ============================================================================ */
export const WarriorAvatarArt: React.FC<{
  level: number;
  mood?: 'radiant' | 'steady' | 'droopy';
  className?: string;
}> = ({ level, mood = 'steady', className = 'w-16 h-16' }) => {
  const { tier } = getWarriorAvatarTier(level);
  const isDroopy = mood === 'droopy';
  const isRadiant = mood === 'radiant';

  return (
    <svg viewBox="0 0 72 72" fill="none" className={className} aria-hidden="true">
      {/* Oriental octagonal jade/vermilion frame */}
      <polygon
        points="22,4 50,4 68,22 68,50 50,68 22,68 4,50 4,22"
        className={
          isDroopy
            ? 'fill-coral-soft stroke-coral'
            : tier >= 5
              ? 'fill-butter-soft stroke-butter'
              : 'fill-sage-soft stroke-sage-border'
        }
        strokeWidth="2.2"
      />
      <polygon
        points="24,9 48,9 63,24 63,48 48,63 24,63 9,48 9,24"
        fill="none"
        className="stroke-butter"
        strokeOpacity={tier >= 4 ? '0.7' : '0.32'}
        strokeWidth="1"
      />

      {isRadiant && (
        <g>
          <polygon points="15,15 17,18 15,21 13,18" className="fill-butter" />
          <polygon points="57,15 59,18 57,21 55,18" className="fill-butter" />
        </g>
      )}

      {/* Eastern crossed-collar robe / lamellar armor base */}
      <path d="M18 62 C20 51 28 48 36 48 C44 48 52 51 54 62 Z" className="fill-surface stroke-line" strokeWidth="1.8" />
      <path d="M26 50 L36 59 L46 50" className="stroke-sage" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

      {/* Tier 1 (Lv 1–100): Tân Binh — Cloth headband + Wooden Sword (Mộc Kiếm) */}
      {tier === 1 && (
        <g>
          <circle cx="36" cy="36" r="12" className="fill-surface stroke-ink" strokeOpacity="0.85" strokeWidth="1.8" />
          {/* Crimson martial headband + trailing knot */}
          <rect x="24" y="28" width="24" height="5" rx="1.5" className="fill-sage" />
          <path d="M48 30 L55 34 L52 38" className="stroke-sage" strokeWidth="2" strokeLinecap="round" />
          {/* Calm focused eyes */}
          <rect x="29" y="36" width="4" height="2.2" rx="1" className="fill-ink" />
          <rect x="39" y="36" width="4" height="2.2" rx="1" className="fill-ink" />
          {/* Wooden training sword on right */}
          <line x1="56" y1="20" x2="56" y2="52" className="stroke-butter" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="51" y1="42" x2="61" y2="42" className="stroke-sage" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {/* Tier 2 (Lv 101–250): Chiến Binh — Eastern iron cap + Curved Iron Sabre (Thiết Đao) */}
      {tier === 2 && (
        <g>
          <path d="M23 36 C23 23 49 23 49 36 V44 C49 47 43 49 36 49 C29 49 23 47 23 44 Z" className="fill-surface stroke-ink" strokeWidth="1.8" />
          {/* Iron dome helm + red tassel */}
          <path d="M22 33 C24 21 48 21 50 33 Z" className="fill-subtle stroke-butter" strokeWidth="1.8" />
          <circle cx="36" cy="20" r="3" className="fill-sage" />
          <rect x="29" y="37" width="4.5" height="2.2" rx="1" className="fill-butter" />
          <rect x="38.5" y="37" width="4.5" height="2.2" rx="1" className="fill-butter" />
          {/* Curved Iron Sabre (Thiết Đao) */}
          <path d="M55 18 Q62 30 56 46" fill="none" className="stroke-ink" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="56" cy="46" r="2.8" className="fill-butter" />
        </g>
      )}

      {/* Tier 3 (Lv 251–400): Hiệp Khách — Bamboo conical hat (Nón Trúc) + Jade Sword (Thanh Kiếm) */}
      {tier === 3 && (
        <g>
          <circle cx="36" cy="39" r="11" className="fill-surface stroke-ink" strokeWidth="1.8" />
          {/* Classic Eastern bamboo martial hat */}
          <path d="M13 33 L36 18 L59 33 Q36 37 13 33 Z" className="fill-butter stroke-butter-deep" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M22 31 Q36 34 50 31" fill="none" className="stroke-sage" strokeWidth="2.2" />
          {/* Sharp eyes beneath brim */}
          <line x1="29" y1="39" x2="33" y2="39" className="stroke-ink" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="39" y1="39" x2="43" y2="39" className="stroke-ink" strokeWidth="2.2" strokeLinecap="round" />
          {/* Jade straight Jian sword diagonally behind */}
          <line x1="56" y1="16" x2="52" y2="54" className="stroke-blush" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="48" y1="45" x2="58" y2="46" className="stroke-butter" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {/* Tier 4 (Lv 401–600): Tướng Quân — Plumed General Helm + Lamellar Armor & Command Banner */}
      {tier === 4 && (
        <g>
          {/* Red horsehair plume crest */}
          <path d="M36 10 C42 10 46 15 44 21 H28 C26 15 30 10 36 10 Z" className="fill-sage" />
          {/* General helm with cheek guards */}
          <path d="M22 33 C22 21 50 21 50 33 V46 L36 51 L22 46 Z" className="fill-surface stroke-butter" strokeWidth="2" />
          <rect x="26" y="34" width="20" height="7" rx="2" className="fill-subtle" />
          <rect x="29" y="36.5" width="4.5" height="2.2" rx="1" className="fill-butter" />
          <rect x="38.5" y="36.5" width="4.5" height="2.2" rx="1" className="fill-butter" />
          {/* Vertical Command Banner behind right shoulder */}
          <line x1="57" y1="14" x2="57" y2="54" className="stroke-butter" strokeWidth="2.2" />
          <path d="M57 16 H65 V38 L61 33 L57 38 Z" className="fill-sage" />
        </g>
      )}

      {/* Tier 5 (Lv 601–800): Quốc Vương — Royal Crown + Royal Seal & Long Spear */}
      {tier === 5 && (
        <g>
          {/* Royal Eastern Crown (Vương Miện Phương Đông) */}
          <path d="M24 27 H48 L45 16 L36 20 L27 16 Z" className="fill-butter stroke-butter-deep" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="36" cy="21" r="2.2" className="fill-sage" />
          <path d="M24 28 H48 V44 L36 50 L24 44 Z" className="fill-surface stroke-butter" strokeWidth="1.8" />
          <rect x="29" y="35" width="4.5" height="2.2" rx="1" className="fill-ink" />
          <rect x="38.5" y="35" width="4.5" height="2.2" rx="1" className="fill-ink" />
          {/* Long Spear with red tassel */}
          <line x1="57" y1="14" x2="57" y2="58" className="stroke-butter" strokeWidth="2.4" />
          <polygon points="57,9 61,20 53,20" className="fill-ink" />
          <path d="M54 20 L60 20 L58 27 L56 27 Z" className="fill-sage" />
        </g>
      )}

      {/* Tier 6 (Lv 801–999): Hoàng Đế — Imperial Mianliu Tassel Crown + Jade Seal & Dragon Banner */}
      {tier === 6 && (
        <g>
          {/* Imperial flat Mian board + golden beaded tassels */}
          <rect x="19" y="16" width="34" height="5" rx="1.5" className="fill-butter stroke-butter-deep" strokeWidth="1.4" />
          <line x1="23" y1="21" x2="23" y2="29" className="stroke-butter" strokeWidth="1.4" strokeDasharray="2 1.5" />
          <line x1="30" y1="21" x2="30" y2="28" className="stroke-butter" strokeWidth="1.4" strokeDasharray="2 1.5" />
          <line x1="42" y1="21" x2="42" y2="28" className="stroke-butter" strokeWidth="1.4" strokeDasharray="2 1.5" />
          <line x1="49" y1="21" x2="49" y2="29" className="stroke-butter" strokeWidth="1.4" strokeDasharray="2 1.5" />
          {/* Imperial radiant halo behind head */}
          <circle cx="36" cy="36" r="15" fill="none" className="stroke-butter" strokeOpacity="0.55" strokeWidth="1.5" />
          <path d="M25 27 H47 V44 L36 50 L25 44 Z" className="fill-surface stroke-butter" strokeWidth="2" />
          <rect x="29" y="36" width="4.5" height="2.2" rx="1" className="fill-sage" />
          <rect x="38.5" y="36" width="4.5" height="2.2" rx="1" className="fill-sage" />
          {/* Imperial Jade Seal (Ngọc Tỷ) emblem on chest */}
          <rect x="31" y="52" width="10" height="8" rx="1.5" className="fill-sage stroke-butter" strokeWidth="1.4" />
          <circle cx="36" cy="56" r="1.6" className="fill-butter" />
        </g>
      )}

      {/* Besieged / Cracked shield warning when Armor < 50% or Rusty */}
      {isDroopy && (
        <g transform="translate(48, 46)">
          <circle cx="10" cy="10" r="9.5" className="fill-coral-soft stroke-coral" strokeWidth="1.6" />
          <path d="M10 4 L15 6 V11 C15 14 12.5 16 10 17 C7.5 16 5 14 5 11 V6 Z" className="fill-surface stroke-coral" strokeWidth="1.4" />
          <path d="M10 5 L8.5 9.5 L11.5 11 L9.5 15.5" fill="none" className="stroke-coral" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
   3. EASTERN COMMAND BANNER PROGRESS ART (Replaces SproutProgressArt)
   ============================================================================ */
export const VanguardStandardArt: React.FC<{ percent: number; className?: string }> = ({
  percent,
  className = 'w-11 h-11'
}) => {
  const stage = percent >= 100 ? 3 : percent >= 50 ? 2 : percent > 0 ? 1 : 0;
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="4" width="56" height="56" rx="12" className="fill-sage-soft stroke-sage-border" strokeWidth="1.8" />
      <path d="M14 50 L20 44 H44 L50 50 Z" className="fill-surface stroke-line" strokeWidth="1.5" />
      {/* Eastern vertical pole + crossbeam */}
      <line x1="26" y1="45" x2="26" y2={stage === 0 ? '30' : '14'} className="stroke-butter" strokeWidth="3" strokeLinecap="round" />
      {stage >= 1 && <circle cx="26" cy="13" r="3" className="fill-butter" />}
      {stage === 1 && <path d="M27 17 L45 22 L27 28 Z" className="fill-sage" />}
      {stage >= 2 && (
        <g>
          <line x1="26" y1="18" x2="48" y2="18" className="stroke-butter" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M29 19 H46 V39 L37.5 34 L29 39 Z" className="fill-sage stroke-sage-deep" strokeWidth="1.2" />
        </g>
      )}
      {stage === 3 && (
        <rect x="34" y="23" width="7" height="7" rx="1" className="fill-butter" />
      )}
    </svg>
  );
};

/* ============================================================================
   4. EASTERN NIGHT CAMPFIRE & LANTERN ART (K3 Night Garrison)
   ============================================================================ */
export const WarriorCampfireArt: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <rect x="4" y="4" width="56" height="56" rx="12" className="fill-coral-soft stroke-coral-border" strokeWidth="1.8" />
    {/* Crescent moon */}
    <path d="M48 14 C44 14 42 18 44 21 C46 24 50 23 51 21 C48 21 47 17 48 14 Z" className="fill-butter" />
    {/* Red hanging lantern on left */}
    <line x1="22" y1="14" x2="22" y2="20" className="stroke-butter" strokeWidth="1.8" />
    <ellipse cx="22" cy="28" rx="8" ry="9" className="fill-sage stroke-butter" strokeWidth="1.6" />
    <line x1="22" y1="37" x2="22" y2="43" className="stroke-butter" strokeWidth="1.8" />
    {/* Calm night campfire on right */}
    <rect x="34" y="45" width="18" height="4" rx="1.5" className="fill-line" />
    <path d="M43 26 C48 32 50 38 48 43 C46 46 40 46 38 43 C36 38 38 32 43 26 Z" className="fill-sage" />
    <path d="M43 34 C45.5 37 46 40 45 43 C44 44 42 44 41 43 C40 40 40.5 37 43 34 Z" className="fill-butter" />
  </svg>
);

/* ============================================================================
   5. EASTERN WARRIOR ARMORY — 12 STATIC SVG ORIENTAL WEAPONS & TREASURES
   Shares 100% weekly unlock data with the 12 Botanical Plant Species!
   ============================================================================ */
export interface WarriorArmoryMeta {
  id: string;
  nameVi: string;
  nameEn: string;
}

export const WARRIOR_ARMORY_ITEMS: WarriorArmoryMeta[] = [
  { id: 'wooden-sword', nameVi: 'Mộc Kiếm', nameEn: 'Wooden Sword' },
  { id: 'short-sabre', nameVi: 'Đao Ngắn', nameEn: 'Short Sabre' },
  { id: 'long-spear', nameVi: 'Trường Thương', nameEn: 'Long Spear' },
  { id: 'recurve-bow', nameVi: 'Cung Tên', nameEn: 'Recurve Bow' },
  { id: 'command-banner', nameVi: 'Cờ Lệnh', nameEn: 'Command Banner' },
  { id: 'heart-mirror', nameVi: 'Hộ Tâm Kính', nameEn: 'Heart Mirror' },
  { id: 'lamellar-armor', nameVi: 'Chiến Giáp', nameEn: 'Lamellar Armor' },
  { id: 'military-compass', nameVi: 'La Bàn Quân Sự', nameEn: 'Military Compass' },
  { id: 'war-drum', nameVi: 'Trống Trận', nameEn: 'War Drum' },
  { id: 'dragon-guandao', nameVi: 'Thanh Long Đao', nameEn: 'Dragon Guandao' },
  { id: 'royal-seal', nameVi: 'Vương Ấn', nameEn: 'Royal Seal' },
  { id: 'imperial-jade-seal', nameVi: 'Ngọc Tỷ Hoàng Đế', nameEn: 'Imperial Jade Seal' }
];

export const WarriorArmoryArt: React.FC<{
  itemIndex: number;
  unlocked?: boolean;
  className?: string;
}> = ({ itemIndex, unlocked = true, className = 'w-14 h-14' }) => {
  const idx = ((itemIndex % 12) + 12) % 12;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={`${className} ${unlocked ? '' : 'opacity-30 grayscale'}`}
      aria-hidden="true"
    >
      {/* Oriental octagonal medallion */}
      <polygon
        points="20,4 44,4 60,20 60,44 44,60 20,60 4,44 4,20"
        className="fill-sage-soft stroke-sage-border"
        strokeWidth="1.8"
      />
      <polygon
        points="22,9 42,9 55,22 55,42 42,55 22,55 9,42 9,22"
        fill="none"
        className="stroke-butter"
        strokeOpacity="0.4"
        strokeWidth="1"
      />

      {/* 0: Mộc Kiếm (Wooden Sword) */}
      {idx === 0 && (
        <g>
          <path d="M44 15 L47 18 L27 38 L22 33 L42 13 Z" className="fill-butter stroke-butter-deep" strokeWidth="1.4" />
          <line x1="21" y1="30" x2="31" y2="40" className="stroke-sage" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="24" y1="37" x2="17" y2="44" className="stroke-butter-deep" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="16" cy="45" r="2.6" className="fill-sage" />
        </g>
      )}

      {/* 1: Đao Ngắn (Curved Eastern Short Sabre) */}
      {idx === 1 && (
        <g>
          <path d="M45 14 Q49 28 31 41 L25 36 Q38 25 39 14 Z" className="fill-ink" fillOpacity="0.82" />
          <circle cx="26" cy="39" r="4" className="fill-butter" />
          <line x1="24" y1="41" x2="17" y2="48" className="stroke-sage" strokeWidth="3.4" strokeLinecap="round" />
        </g>
      )}

      {/* 2: Trường Thương (Long Spear with Red Tassel) */}
      {idx === 2 && (
        <g>
          <line x1="15" y1="49" x2="43" y2="21" className="stroke-butter-deep" strokeWidth="3" strokeLinecap="round" />
          <path d="M49 15 L44 26 L38 20 Z" className="fill-ink" fillOpacity="0.85" />
          <path d="M36 27 L43 34 L34 34 Z" className="fill-sage" />
        </g>
      )}

      {/* 3: Cung Tên (Eastern Recurve Bow) */}
      {idx === 3 && (
        <g>
          <path d="M22 15 Q34 22 36 32 Q34 42 22 49" className="stroke-butter" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="22" y1="15" x2="22" y2="49" className="stroke-line" strokeWidth="1.4" />
          <line x1="16" y1="32" x2="48" y2="32" className="stroke-ink" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="50,32 43,28 43,36" className="fill-sage" />
        </g>
      )}

      {/* 4: Cờ Lệnh (Vertical Command Banner) */}
      {idx === 4 && (
        <g>
          <line x1="20" y1="14" x2="20" y2="50" className="stroke-butter" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="20" y1="18" x2="46" y2="18" className="stroke-butter" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M24 19 H44 V42 L34 36 L24 42 Z" className="fill-sage" />
          <rect x="31" y="25" width="6" height="6" rx="1" className="fill-butter" />
        </g>
      )}

      {/* 5: Hộ Tâm Kính (Bronze Heart Mirror Plate) */}
      {idx === 5 && (
        <g>
          <circle cx="32" cy="32" r="15" className="fill-butter stroke-butter-deep" strokeWidth="2.2" />
          <circle cx="32" cy="32" r="10" className="fill-surface stroke-sage" strokeWidth="1.8" />
          <circle cx="32" cy="32" r="4" className="fill-sage" />
        </g>
      )}

      {/* 6: Chiến Giáp (Eastern Lamellar Armor) */}
      {idx === 6 && (
        <g>
          <path d="M19 20 L27 16 L32 21 L37 16 L45 20 L47 33 L43 48 H21 L17 33 Z" className="fill-surface stroke-butter" strokeWidth="2" />
          <line x1="21" y1="28" x2="43" y2="28" className="stroke-line" strokeWidth="1.6" />
          <line x1="20" y1="35" x2="44" y2="35" className="stroke-line" strokeWidth="1.6" />
          <line x1="22" y1="42" x2="42" y2="42" className="stroke-line" strokeWidth="1.6" />
          <circle cx="32" cy="31" r="4" className="fill-sage stroke-butter" strokeWidth="1.4" />
        </g>
      )}

      {/* 7: La Bàn Quân Sự (Military Compass) */}
      {idx === 7 && (
        <g>
          <circle cx="32" cy="32" r="16" className="fill-surface stroke-butter" strokeWidth="2.2" />
          <circle cx="32" cy="32" r="11" fill="none" className="stroke-line" strokeWidth="1" strokeDasharray="2 2" />
          <polygon points="32,18 36,32 32,29 28,32" className="fill-sage" />
          <polygon points="32,46 36,32 32,35 28,32" className="fill-butter" />
          <circle cx="32" cy="32" r="2.2" className="fill-ink" />
        </g>
      )}

      {/* 8: Trống Trận (Eastern War Drum on Stand) */}
      {idx === 8 && (
        <g>
          <path d="M22 49 L27 38 M42 49 L37 38" className="stroke-butter-deep" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="32" cy="29" rx="15" ry="12" className="fill-sage stroke-butter" strokeWidth="2" />
          <ellipse cx="32" cy="29" rx="10" ry="8" className="fill-surface stroke-butter" strokeWidth="1.4" />
          <circle cx="32" cy="29" r="3" className="fill-sage" />
        </g>
      )}

      {/* 9: Thanh Long Đao (Azure Dragon Guandao) */}
      {idx === 9 && (
        <g>
          <line x1="18" y1="50" x2="36" y2="26" className="stroke-butter" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M35 27 Q49 12 46 29 Q42 35 34 31 Z" className="fill-blush stroke-ink" strokeWidth="1.4" />
          <path d="M31 32 L38 38 L30 39 Z" className="fill-sage" />
        </g>
      )}

      {/* 10: Vương Ấn (Royal Square Seal) */}
      {idx === 10 && (
        <g>
          <rect x="18" y="34" width="28" height="14" rx="2" className="fill-butter stroke-butter-deep" strokeWidth="1.8" />
          <path d="M24 34 V24 Q32 16 40 24 V34" className="fill-surface stroke-butter" strokeWidth="2.2" />
          <rect x="24" y="38" width="16" height="6" rx="1" className="fill-sage" />
        </g>
      )}

      {/* 11: Ngọc Tỷ Hoàng Đế (Imperial Jade Seal) */}
      {idx === 11 && (
        <g>
          <rect x="16" y="34" width="32" height="15" rx="2.5" className="fill-sage stroke-butter" strokeWidth="2" />
          <path d="M23 34 C23 22 30 16 32 16 C34 16 41 22 41 34" className="fill-butter stroke-butter-deep" strokeWidth="1.8" />
          <circle cx="32" cy="24" r="3" className="fill-sage" />
          <text x="32" y="45" textAnchor="middle" className="fill-butter font-display font-extrabold text-[9px]">
            9.0
          </text>
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
   6. RED SQUARE VERMILION SEAL STAMP (Ấn Triện Vuông Đỏ Chu Sa)
   Replaces circular wax seal with crisp minimalist Eastern square seal!
   ============================================================================ */
export const SquareSealStampArt: React.FC<{
  label: string;
  sublabel: string;
  earned: boolean;
}> = ({ label, sublabel, earned }) => {
  return (
    <div className={`flex flex-col items-center text-center gap-1 ${earned ? '' : 'opacity-45'}`}>
      <svg viewBox="0 0 88 88" className="w-20 h-20" aria-hidden="true">
        {/* Square vermilion seal outer frame */}
        <rect
          x="8"
          y="8"
          width="72"
          height="72"
          rx="8"
          className={earned ? 'fill-sage stroke-sage-deep' : 'fill-subtle stroke-line'}
          strokeWidth="2.4"
        />
        {/* Minimalist inner seal border & corner ticks */}
        <rect
          x="14"
          y="14"
          width="60"
          height="60"
          rx="4"
          fill="none"
          className={earned ? 'stroke-surface' : 'stroke-line'}
          strokeOpacity={earned ? '0.88' : '0.6'}
          strokeWidth="1.8"
        />
        {/* Subtle horizontal seal divider */}
        <line
          x1="22"
          y1="49"
          x2="66"
          y2="49"
          className={earned ? 'stroke-surface' : 'stroke-line'}
          strokeOpacity={earned ? '0.55' : '0.45'}
          strokeWidth="1.2"
        />
        {/* Minimalist top diamond seal glyph */}
        <rect
          x="41"
          y="20"
          width="6"
          height="6"
          transform="rotate(45 44 23)"
          className={earned ? 'fill-butter' : 'fill-muted'}
        />
        <text
          x="44"
          y="42"
          textAnchor="middle"
          className={`font-display font-extrabold text-[11px] ${earned ? 'fill-white' : 'fill-muted'}`}
        >
          {label}
        </text>
        <text
          x="44"
          y="63"
          textAnchor="middle"
          className={`font-mono text-[8px] ${earned ? 'fill-butter' : 'fill-muted'}`}
        >
          {earned ? sublabel : 'LOCKED'}
        </text>
      </svg>
    </div>
  );
};

/* ============================================================================
   7. EASTERN CAMPAIGN MAP STATIC SCENERY & NODE BADGES
   - Ch 1: Quan Ải Cổ Đạo (Ancient Mountain Pass)
   - Ch 2: Trường Thành 6.5 (Great Wall Watchtowers & Red Lanterns)
   - Ch 3: Hoàng Thành 7.5 (Imperial Citadel Curved Roofs & Dragon Banners)
   ============================================================================ */
export const WarriorMapScenery: React.FC<{ chapter: StageId; isDark: boolean }> = ({ chapter, isDark }) => {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl" aria-hidden="true">
      {/* CH 1: QUAN ẢI CỔ ĐẠO */}
      {chapter === 1 && (
        <>
          <svg viewBox="0 0 600 180" preserveAspectRatio="none" className="absolute top-0 inset-x-0 w-full h-36 opacity-55">
            <path d="M0 95 Q150 40 300 84 T600 72 L600 0 L0 0 Z" className="fill-sage" fillOpacity="0.13" />
            <path d="M0 62 Q190 26 390 54 T600 32" fill="none" className="stroke-butter" strokeOpacity="0.24" strokeWidth="1.5" strokeDasharray="6 4" />
          </svg>
          <svg viewBox="0 0 600 140" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-28 opacity-65">
            <path d="M0 140 L0 90 Q170 52 350 92 T600 74 L600 140 Z" className="fill-sage" fillOpacity="0.13" />
            {/* Mountain pass wooden gate & vermilion banner on left */}
            <line x1="62" y1="126" x2="62" y2="76" className="stroke-butter" strokeWidth="2.4" />
            <path d="M63 78 H84 V104 L73.5 98 L63 104 Z" className="fill-sage" />
            {/* Curved-roof stone pass sentry on right */}
            <rect x="498" y="96" width="44" height="36" className="fill-surface stroke-line" strokeWidth="1.4" />
            <path d="M484 98 Q520 84 556 98 Z" className="fill-sage" fillOpacity="0.7" />
          </svg>
        </>
      )}

      {/* CH 2: TRƯỜNG THÀNH 6.5 */}
      {chapter === 2 && (
        <>
          <svg viewBox="0 0 600 190" preserveAspectRatio="none" className="absolute top-0 inset-x-0 w-full h-40 opacity-55">
            {/* Stepping Great Wall silhouette */}
            <path
              d="M0 0 H600 V60 H540 V44 H512 V60 H336 V34 H264 V60 H88 V44 H60 V60 H0 Z"
              className="fill-sage"
              fillOpacity="0.15"
            />
            {/* Curved roof over central watchtower */}
            <path d="M244 36 Q300 16 356 36 Z" className="fill-sage" fillOpacity="0.45" />
            {/* Hanging red lanterns */}
            <line x1="88" y1="60" x2="88" y2="72" className="stroke-butter" strokeWidth="1.5" />
            <ellipse cx="88" cy="80" rx="7" ry="9" className="fill-sage stroke-butter" fillOpacity="0.78" strokeWidth="1.2" />
            <line x1="512" y1="60" x2="512" y2="72" className="stroke-butter" strokeWidth="1.5" />
            <ellipse cx="512" cy="80" rx="7" ry="9" className="fill-sage stroke-butter" fillOpacity="0.78" strokeWidth="1.2" />
          </svg>
          <svg viewBox="0 0 600 140" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-28 opacity-65">
            <path d="M0 108 Q180 78 380 104 T600 88 L600 140 L0 140 Z" className="fill-sage" fillOpacity="0.16" />
            <path d="M180 140 Q300 54 420 140" fill="none" className="stroke-butter" strokeOpacity="0.45" strokeWidth="10" />
            <path d="M204 140 Q300 72 396 140" fill="none" className="stroke-surface" strokeOpacity="0.8" strokeWidth="3.5" />
          </svg>
        </>
      )}

      {/* CH 3: HOÀNG THÀNH 7.5 */}
      {chapter === 3 && (
        <>
          <svg viewBox="0 0 600 190" preserveAspectRatio="none" className="absolute top-0 inset-x-0 w-full h-40 opacity-55">
            <circle cx="300" cy="48" r="34" className="fill-butter" fillOpacity={isDark ? 0.22 : 0.28} />
            <path d="M0 165 Q140 72 250 132 T600 72 L600 0 L0 0 Z" className="fill-sage" fillOpacity="0.13" />
            {/* Imperial Palace double curved eaves arch */}
            <path d="M236 52 Q300 28 364 52 Z" className="fill-sage" fillOpacity="0.55" />
            <path d="M254 38 Q300 18 346 38 Z" className="fill-butter" fillOpacity="0.65" />
            <rect x="274" y="52" width="7" height="34" className="fill-sage" fillOpacity="0.55" />
            <rect x="319" y="52" width="7" height="34" className="fill-sage" fillOpacity="0.55" />
          </svg>
          <svg viewBox="0 0 600 140" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-28 opacity-65">
            <path d="M0 140 L90 68 L195 112 L310 52 L435 108 L545 64 L600 96 L600 140 Z" className="fill-sage" fillOpacity="0.17" />
            <line x1="310" y1="52" x2="310" y2="20" className="stroke-butter" strokeWidth="2.4" />
            <path d="M311 22 H334 V40 L322.5 35 L311 40 Z" className="fill-sage" />
          </svg>
        </>
      )}
    </div>
  );
};

/** Static Vermilion & Gold Command Flag badge for Cleared Campaign Map nodes */
export const ClearedFlagBadge: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
    <circle cx="12" cy="12" r="11" className="fill-surface stroke-butter" strokeWidth="1.6" />
    <line x1="8.5" y1="18" x2="8.5" y2="6.5" className="stroke-butter" strokeWidth="2" strokeLinecap="round" />
    <path d="M9 7 H17.5 V13.5 L13.2 11.5 L9 13.5 Z" className="fill-sage" />
  </svg>
);

/** Static Besieged Gate / Cracked Shield badge for Rusty Campaign Map nodes */
export const RustySiegeBadge: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
    <circle cx="12" cy="12" r="11" className="fill-coral-soft stroke-coral" strokeWidth="1.6" />
    <path d="M12 5.5 L17.5 7.5 V12.5 C17.5 15.8 15 18 12 19 C9 18 6.5 15.8 6.5 12.5 V7.5 Z" className="fill-surface stroke-coral" strokeWidth="1.4" />
    <path d="M12 6.5 L10.3 11 L13.5 12.5 L11.5 17.5" fill="none" className="stroke-coral" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/** Eastern Ancient City Gate icon for Boss Nodes on Campaign Map */
export const AncientGateIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M3 9 Q12 4 21 9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M5 12 H19 V20 H15 V15 C15 13.5 13.8 12.8 12 12.8 C10.2 12.8 9 13.5 9 15 V20 H5 Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <line x1="12" y1="4.5" x2="12" y2="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** Clean Oriental square seal checkmark for empty/all-cleared states in Warrior Mode */
export const WarriorDoneSticker: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <rect x="6" y="6" width="52" height="52" rx="10" className="fill-sage-soft stroke-sage-border" strokeWidth="1.8" />
    <rect x="14" y="14" width="36" height="36" rx="5" className="fill-surface stroke-butter" strokeWidth="2" />
    <path d="M23 32 L29.5 38.5 L41 26" className="stroke-sage" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
