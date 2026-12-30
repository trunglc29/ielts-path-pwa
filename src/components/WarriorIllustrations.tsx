import React from 'react';
import type { ShiftCode, SkinMode, StageId } from '../types/models';
import { getWarriorAvatarTier } from '../utils/botanicalThemes';

/* ============================================================================
   0. 1-TAP DUAL-SKIN SWITCHER (🌿 Thiên nhiên <-> ⚔️ Chiến binh)
   ============================================================================ */
export const SkinModeToggle: React.FC<{
  skinMode: SkinMode;
  onChange: (mode: SkinMode) => void;
  uiLang: 'vi' | 'en';
  compact?: boolean;
}> = ({ skinMode, onChange, uiLang, compact = false }) => {
  const isWarrior = skinMode === 'warrior';
  return (
    <div
      className="inline-flex items-center rounded-xl bg-surface border border-line p-0.5 shadow-cozy shrink-0"
      role="group"
      aria-label={uiLang === 'en' ? 'Switch interface skin' : 'Chuyển đổi giao diện song song'}
    >
      <button
        type="button"
        onClick={() => onChange('botanical')}
        className={`inline-flex items-center gap-1 rounded-lg font-display font-bold transition-colors ${
          compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-xs'
        } ${
          !isWarrior
            ? 'bg-sage-soft text-sage border border-sage-border'
            : 'text-muted hover:text-ink border border-transparent'
        }`}
        aria-pressed={!isWarrior}
        title={uiLang === 'en' ? 'Botanical Stationery Skin' : 'Giao diện Thiên Nhiên Sổ Tay'}
      >
        <span aria-hidden="true">🌿</span>
        <span>{uiLang === 'en' ? 'Botanical' : 'Thiên nhiên'}</span>
      </button>
      <button
        type="button"
        onClick={() => onChange('warrior')}
        className={`inline-flex items-center gap-1 rounded-lg font-display font-bold transition-colors ${
          compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-xs'
        } ${
          isWarrior
            ? 'bg-sage text-white border border-sage-deep'
            : 'text-muted hover:text-ink border border-transparent'
        }`}
        aria-pressed={isWarrior}
        title={uiLang === 'en' ? 'Crimson Vanguard Skin' : 'Giao diện Chiến Trường Quân Kỳ'}
      >
        <span aria-hidden="true">⚔️</span>
        <span>{uiLang === 'en' ? 'Vanguard' : 'Chiến binh'}</span>
      </button>
    </div>
  );
};

/* ============================================================================
   1. 4 WARRIOR SHIFT BANNERS (100% Static Flat-Illustrated Inline SVG)
   - K1: Stone fortress + crimson flag at dawn
   - K2: Stone citadel + crimson banner at deep crimson dusk
   - OFF: Boss Fortress Gate + greatsword in stone (Boss Raid Tuần)
   - K3: Quiet nocturnal military camp + soft red campfire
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
        {/* K1: Crimson banner on stone fortress welcoming dawn light */}
        {shift === 'K1' && (
          <g>
            <rect width="640" height="164" className="fill-subtle" />
            {/* Dawn warm brass glow */}
            <circle cx="520" cy="48" r="44" className="fill-butter" fillOpacity="0.16" />
            <circle cx="520" cy="48" r="24" className="fill-butter" fillOpacity="0.45" />
            {/* Static diagonal dawn rays */}
            <polygon points="440,0 530,0 410,164 340,164" className="fill-butter" fillOpacity="0.09" />
            <polygon points="550,0 610,0 505,164 460,164" className="fill-sage" fillOpacity="0.08" />
            {/* Distant tactical ridge */}
            <path d="M0 132 L180 94 L320 124 L480 86 L640 112 L640 164 L0 164 Z" className="fill-sage" fillOpacity="0.14" />
            {/* Stone fortress silhouette on right */}
            <path
              d="M420 164 V92 H440 V78 H456 V92 H472 V78 H488 V92 H514 V66 H530 V54 H546 V66 H562 V54 H578 V66 H594 V92 H640 V164 Z"
              className="fill-surface stroke-line"
              strokeWidth="2"
            />
            {/* Arrow slits */}
            <rect x="454" y="108" width="5" height="18" rx="2" className="fill-butter" fillOpacity="0.6" />
            <rect x="548" y="88" width="6" height="22" rx="2" className="fill-butter" fillOpacity="0.7" />
            {/* Tall flagpole & crimson military banner */}
            <line x1="551" y1="54" x2="551" y2="14" className="stroke-butter" strokeWidth="2.5" />
            <circle cx="551" cy="12" r="3" className="fill-butter" />
            <path d="M552 16 L608 25 L594 35 L608 45 L552 44 Z" className="fill-sage" />
            <line x1="560" y1="30" x2="584" y2="30" className="stroke-butter" strokeWidth="2" />
          </g>
        )}

        {/* K2: Deep crimson sunset over stone bastion & war flag */}
        {shift === 'K2' && (
          <g>
            <rect width="640" height="164" className="fill-subtle" />
            <rect y="58" width="640" height="106" className="fill-sage" fillOpacity="0.12" />
            {/* Setting deep crimson sun */}
            <circle cx="496" cy="78" r="46" className="fill-sage" fillOpacity="0.18" />
            <circle cx="496" cy="78" r="28" className="fill-sage" fillOpacity="0.45" />
            <circle cx="496" cy="78" r="16" className="fill-butter" fillOpacity="0.55" />
            {/* Horizon ridges */}
            <path d="M0 130 L200 100 L370 128 L530 96 L640 116 L640 164 L0 164 Z" className="fill-surface" fillOpacity="0.5" />
            {/* Bastion walls on right */}
            <path
              d="M446 164 V98 H468 V84 H486 V98 H504 V84 H522 V98 H544 V74 H562 V62 H580 V74 H598 V98 H640 V164 Z"
              className="fill-surface stroke-line"
              strokeWidth="2"
            />
            {/* Glowing bastion brazier */}
            <path d="M500 84 L506 72 L512 84 Z" className="fill-butter" fillOpacity="0.85" />
            {/* War banner */}
            <line x1="571" y1="62" x2="571" y2="18" className="stroke-butter" strokeWidth="2.5" />
            <path d="M572 20 L624 28 L612 38 L624 48 L572 48 Z" className="fill-sage" />
            <polygon points="586,28 591,34 586,40 581,34" className="fill-butter" />
          </g>
        )}

        {/* OFF: Boss Fortress Gate with Greatsword in Stone (Boss Raid Tuần) */}
        {shift === 'OFF' && (
          <g>
            <rect width="640" height="164" className="fill-subtle" />
            {/* Radiant brass crest behind Boss Gate */}
            <circle cx="532" cy="74" r="54" className="fill-sage" fillOpacity="0.14" />
            <circle cx="532" cy="74" r="34" className="fill-butter" fillOpacity="0.16" />
            {/* Boss Fortress Gate walls */}
            <path
              d="M442 164 V64 H462 V48 H482 V64 H582 V48 H602 V64 H622 V164 Z"
              className="fill-surface stroke-line"
              strokeWidth="2"
            />
            {/* Dark arched gate opening */}
            <path d="M494 164 V104 C494 82 512 70 532 70 C552 70 570 82 570 104 V164 Z" className="fill-subtle stroke-butter" strokeWidth="2" />
            {/* Iron portcullis lattice */}
            <line x1="512" y1="74" x2="512" y2="112" className="stroke-line" strokeWidth="1.6" />
            <line x1="532" y1="70" x2="532" y2="112" className="stroke-line" strokeWidth="1.6" />
            <line x1="552" y1="74" x2="552" y2="112" className="stroke-line" strokeWidth="1.6" />
            <line x1="496" y1="96" x2="568" y2="96" className="stroke-line" strokeWidth="1.6" />
            {/* Twin crimson gate banners */}
            <path d="M466 76 H480 V120 L473 112 L466 120 Z" className="fill-sage" />
            <path d="M584 76 H598 V120 L591 112 L584 120 Z" className="fill-sage" />
            {/* Stone pedestal + Greatsword planted in center */}
            <path d="M510 164 L518 144 H546 L554 164 Z" className="fill-surface stroke-butter" strokeWidth="1.8" />
            <rect x="529" y="102" width="6" height="44" className="fill-ink" fillOpacity="0.85" />
            <rect x="518" y="104" width="28" height="5" rx="1.5" className="fill-butter" />
            <rect x="530" y="90" width="4" height="14" className="fill-sage" />
            <circle cx="532" cy="88" r="4" className="fill-butter" />
          </g>
        )}

        {/* K3 (Night Shift): Quiet night garrison beside soft warm-red campfire */}
        {shift === 'K3' && (
          <g>
            <rect width="640" height="164" className="fill-subtle" />
            {/* Quiet night stars */}
            <circle cx="388" cy="26" r="1.8" className="fill-butter" fillOpacity="0.7" />
            <circle cx="448" cy="40" r="1.5" className="fill-butter" fillOpacity="0.6" />
            <circle cx="512" cy="22" r="2" className="fill-butter" fillOpacity="0.75" />
            <circle cx="604" cy="34" r="1.6" className="fill-butter" fillOpacity="0.65" />
            {/* Crescent moon */}
            <path d="M566 22 C552 24 547 36 552 46 C557 55 569 58 579 52 C568 54 562 48 561 40 C560 32 562 26 566 22 Z" className="fill-butter" fillOpacity="0.8" />
            {/* Garrison watch ridge */}
            <path d="M350 142 L410 108 L475 134 L560 102 L640 128 L640 164 L350 164 Z" className="fill-surface" fillOpacity="0.45" />
            {/* Military command tent */}
            <path d="M430 142 L472 86 L514 142 Z" className="fill-surface stroke-line" strokeWidth="2" />
            <line x1="472" y1="86" x2="472" y2="70" className="stroke-butter" strokeWidth="2" />
            <path d="M472 71 L492 76 L472 82 Z" className="fill-sage" />
            <path d="M462 142 L472 114 L482 142 Z" className="fill-sage" fillOpacity="0.35" />
            {/* Shield resting beside tent */}
            <path d="M518 122 L528 119 L538 122 V132 C538 137 533 141 528 143 C523 141 518 137 518 132 Z" className="fill-surface stroke-butter" strokeWidth="1.8" />
            {/* Soft warm-red campfire */}
            <circle cx="566" cy="128" r="28" className="fill-sage" fillOpacity="0.2" />
            <rect x="553" y="137" width="26" height="4" rx="2" className="fill-line" />
            <path d="M566 106 C573 116 576 125 573 134 C570 138 562 138 559 134 C556 125 559 116 566 106 Z" className="fill-sage" />
            <path d="M566 118 C570 123 571 128 569 133 C567 135 565 135 563 133 C561 128 562 123 566 118 Z" className="fill-butter" />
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
   2. WARRIOR AVATAR (4 EVOLUTION TIERS BY ACTIVE LEVEL — 100% Static SVG)
   - Lv.1-20: Tân Binh Bút Sắt (Iron-Pen Recruit)
   - Lv.21-60: Trinh Sát Tiền Tuyến (Frontline Scout)
   - Lv.61-120: Kỵ Sĩ Pháo Đài (Citadel Knight)
   - Lv.121+: Thống Soái 7.5 (Band 7.5 Warlord)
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
      {/* Tactical octagonal emblem frame */}
      <polygon
        points="22,4 50,4 68,22 68,50 50,68 22,68 4,50 4,22"
        className={
          isDroopy
            ? 'fill-coral-soft stroke-coral'
            : tier >= 4
              ? 'fill-butter-soft stroke-butter'
              : 'fill-sage-soft stroke-sage-border'
        }
        strokeWidth="2.2"
      />
      <polygon
        points="24,9 48,9 63,24 63,48 48,63 24,63 9,48 9,24"
        fill="none"
        className="stroke-butter"
        strokeOpacity={tier >= 3 ? '0.65' : '0.3'}
        strokeWidth="1"
      />

      {/* Radiant tactical brass pips */}
      {isRadiant && (
        <g>
          <polygon points="15,15 17,18 15,21 13,18" className="fill-butter" />
          <polygon points="57,15 59,18 57,21 55,18" className="fill-butter" />
        </g>
      )}

      {/* Shoulders / Cloak armor base */}
      <path d="M18 62 C20 51 28 48 36 48 C44 48 52 51 54 62 Z" className="fill-surface stroke-line" strokeWidth="2" />
      <path d="M26 50 L36 58 L46 50" className="stroke-sage" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

      {/* Tier 1 (Lv 1-20): Iron-Pen Recruit */}
      {tier === 1 && (
        <g>
          {/* Steel recruiter helm */}
          <path d="M22 36 C22 23 50 23 50 36 V43 H22 Z" className="fill-surface stroke-ink" strokeOpacity="0.85" strokeWidth="2" />
          {/* Crimson brow band */}
          <rect x="21" y="31" width="30" height="5" rx="1.5" className="fill-sage" />
          {/* Visor & focused eyes */}
          <rect x="25" y="37" width="22" height="8" rx="2" className="fill-subtle" />
          <rect x="28" y="40" width="5" height="2.4" rx="1" className="fill-butter" />
          <rect x="39" y="40" width="5" height="2.4" rx="1" className="fill-butter" />
          {/* Iron pen-blade at right */}
          <path d="M55 24 L59 38 L55 46 L51 38 Z" className="fill-butter stroke-ink" strokeWidth="1.2" />
        </g>
      )}

      {/* Tier 2 (Lv 21-60): Frontline Scout */}
      {tier === 2 && (
        <g>
          {/* Crimson scout hood */}
          <path d="M18 46 C18 22 30 16 36 16 C42 16 54 22 54 46 L48 48 H24 Z" className="fill-sage stroke-sage-deep" strokeWidth="1.8" />
          {/* Tactical dark face mask + brass visor */}
          <path d="M25 32 H47 V45 C47 48 42 50 36 50 C30 50 25 48 25 45 Z" className="fill-subtle stroke-line" strokeWidth="1.6" />
          <path d="M27 37 H45" className="stroke-butter" strokeWidth="2.8" strokeLinecap="round" />
          {/* Brass compass badge on cloak */}
          <circle cx="36" cy="57" r="4.5" className="fill-butter-soft stroke-butter" strokeWidth="1.5" />
          <circle cx="36" cy="57" r="1.5" className="fill-sage" />
        </g>
      )}

      {/* Tier 3 (Lv 61-120): Citadel Knight */}
      {tier === 3 && (
        <g>
          {/* Crimson knight plume */}
          <path d="M36 10 C44 10 47 16 44 23 H32 C30 16 32 11 36 10 Z" className="fill-sage" />
          {/* Armored steel helm */}
          <path d="M22 31 C22 20 50 20 50 31 V45 L36 51 L22 45 Z" className="fill-surface stroke-butter" strokeWidth="2" />
          {/* T-shaped knight visor */}
          <path d="M26 34 H46 M36 34 V47" className="stroke-ink" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="29" y="33" width="4" height="2.2" className="fill-butter" />
          <rect x="39" y="33" width="4" height="2.2" className="fill-butter" />
          {/* Mini fortress kite shield on right */}
          <path d="M51 42 L58 40 L65 42 V51 C65 56 61 60 58 62 C55 60 51 56 51 51 Z" className="fill-sage stroke-butter" strokeWidth="1.6" />
          <line x1="58" y1="43" x2="58" y2="57" className="stroke-butter" strokeWidth="1.4" />
        </g>
      )}

      {/* Tier 4 (Lv 121+): Band 7.5 Warlord */}
      {tier === 4 && (
        <g>
          {/* Sovereign brass war crown */}
          <path
            d="M21 26 L25 14 L31 21 L36 11 L41 21 L47 14 L51 26 Z"
            className="fill-butter stroke-butter-deep"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="36" cy="20" r="2.2" className="fill-sage" />
          {/* Warlord horned/winged faceplate */}
          <path d="M23 27 H49 V44 L36 51 L23 44 Z" className="fill-surface stroke-butter" strokeWidth="2" />
          <path d="M26 36 L33 38 M46 36 L39 38" className="stroke-sage" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="36" y1="27" x2="36" y2="49" className="stroke-butter" strokeWidth="1.6" />
          {/* Warlord greatsword behind right shoulder */}
          <line x1="57" y1="18" x2="57" y2="54" className="stroke-ink" strokeWidth="3" />
          <line x1="51" y1="44" x2="63" y2="44" className="stroke-butter" strokeWidth="2.5" />
        </g>
      )}

      {/* Cracked shield warning indicator when Armor < 50% or Rusty */}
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
   3. VANGUARD STANDARD PROGRESS ART (Replaces SproutProgressArt in Warrior Mode)
   ============================================================================ */
export const VanguardStandardArt: React.FC<{ percent: number; className?: string }> = ({
  percent,
  className = 'w-11 h-11'
}) => {
  const stage = percent >= 100 ? 3 : percent >= 50 ? 2 : percent > 0 ? 1 : 0;
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="4" width="56" height="56" rx="12" className="fill-sage-soft stroke-sage-border" strokeWidth="1.8" />
      {/* Stone ground base */}
      <path d="M14 50 L20 44 H44 L50 50 Z" className="fill-surface stroke-line" strokeWidth="1.5" />
      {/* Flagpole */}
      <line x1="24" y1="45" x2="24" y2={stage === 0 ? '30' : '15'} className="stroke-butter" strokeWidth="3" strokeLinecap="round" />
      {stage >= 1 && (
        <circle cx="24" cy="14" r="3" className="fill-butter" />
      )}
      {stage === 1 && (
        /* Small forward scout pennant */
        <path d="M25 18 L44 23 L25 29 Z" className="fill-sage" />
      )}
      {stage >= 2 && (
        /* Full crimson war banner */
        <path d="M25 17 H50 L43 26 L50 35 H25 Z" className="fill-sage stroke-sage-deep" strokeWidth="1.2" />
      )}
      {stage === 3 && (
        /* Brass star / victory crest on unfurled standard */
        <polygon points="36,21 38,25 42,25.5 39,28 40,32 36,30 32,32 33,28 30,25.5 34,25" className="fill-butter" />
      )}
    </svg>
  );
};

/* ============================================================================
   4. WARRIOR NIGHT GARRISON CAMPFIRE (Replaces CampfireNightArt in K3)
   ============================================================================ */
export const WarriorCampfireArt: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <rect x="4" y="4" width="56" height="56" rx="12" className="fill-coral-soft stroke-coral-border" strokeWidth="1.8" />
    {/* Crescent moon */}
    <path d="M48 14 C44 14 42 18 44 21 C46 24 50 23 51 21 C48 21 47 17 48 14 Z" className="fill-butter" />
    {/* Garrison tent behind */}
    <path d="M12 46 L24 24 L36 46 Z" className="fill-surface stroke-line" strokeWidth="1.6" />
    <path d="M21 46 L24 36 L27 46 Z" className="fill-sage" fillOpacity="0.45" />
    {/* Warm soft crimson campfire */}
    <rect x="33" y="45" width="18" height="4" rx="1.5" className="fill-line" />
    <path d="M42 25 C47 31 49 37 47 43 C45 46 39 46 37 43 C35 37 37 31 42 25 Z" className="fill-sage" />
    <path d="M42 33 C44.5 36 45 40 44 43 C43 44 41 44 40 43 C39 40 39.5 36 42 33 Z" className="fill-butter" />
  </svg>
);

/* ============================================================================
   5. WARRIOR ARMORY — 12 STATIC SVG TACTICAL BADGES & WEAPONS
   Shares 100% weekly unlock data with the 12 Botanical Plant Species!
   ============================================================================ */
export interface WarriorArmoryMeta {
  id: string;
  nameVi: string;
  nameEn: string;
}

export const WARRIOR_ARMORY_ITEMS: WarriorArmoryMeta[] = [
  { id: 'short-sword', nameVi: 'Kiếm Ngắn', nameEn: 'Short Sword' },
  { id: 'wood-shield', nameVi: 'Khiên Gỗ', nameEn: 'Timber Shield' },
  { id: 'bronze-spear', nameVi: 'Giáo Đồng', nameEn: 'Bronze Spear' },
  { id: 'war-bow', nameVi: 'Cung Tên', nameEn: 'War Bow' },
  { id: 'pennant', nameVi: 'Cờ Hiệu', nameEn: 'Vanguard Pennant' },
  { id: 'iron-helm', nameVi: 'Mũ Sắt', nameEn: 'Iron Helm' },
  { id: 'silver-cuirass', nameVi: 'Giáp Bạc', nameEn: 'Steel Cuirass' },
  { id: 'tactical-compass', nameVi: 'La Bàn Chiến Thuật', nameEn: 'Tactical Compass' },
  { id: 'war-hammer', nameVi: 'Búa Rèn', nameEn: 'War Hammer' },
  { id: 'greatsword', nameVi: 'Đại Kiếm', nameEn: 'Greatsword' },
  { id: 'iron-crown', nameVi: 'Vương Miện Sắt', nameEn: 'Iron Crown' },
  { id: 'war-banner-75', nameVi: 'Chiến Kỳ 7.5', nameEn: 'Band 7.5 Banner' }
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
      {/* Tactical octagonal badge backing */}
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

      {/* 0: Short Sword */}
      {idx === 0 && (
        <g>
          <path d="M44 16 L47 19 L27 39 L22 34 L42 14 Z" className="fill-ink" fillOpacity="0.85" />
          <line x1="21" y1="30" x2="31" y2="40" className="stroke-butter" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="24" y1="37" x2="17" y2="44" className="stroke-sage" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="16" cy="45" r="2.8" className="fill-butter" />
        </g>
      )}

      {/* 1: Timber Shield */}
      {idx === 1 && (
        <g>
          <path d="M18 18 L32 14 L46 18 V33 C46 43 39 49 32 52 C25 49 18 43 18 33 Z" className="fill-butter stroke-butter-deep" strokeWidth="2" />
          <line x1="32" y1="15" x2="32" y2="50" className="stroke-surface" strokeWidth="2.2" />
          <line x1="20" y1="31" x2="44" y2="31" className="stroke-surface" strokeWidth="2.2" />
          <circle cx="32" cy="31" r="4.5" className="fill-sage stroke-surface" strokeWidth="1.5" />
        </g>
      )}

      {/* 2: Bronze Spear */}
      {idx === 2 && (
        <g>
          <line x1="16" y1="48" x2="42" y2="22" className="stroke-butter-deep" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M48 16 L44 27 L37 20 Z" className="fill-butter stroke-ink" strokeWidth="1.2" />
          <path d="M36 28 L42 35 L33 34 Z" className="fill-sage" />
        </g>
      )}

      {/* 3: War Bow */}
      {idx === 3 && (
        <g>
          <path d="M22 16 C40 18 46 32 36 48" className="stroke-butter" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="22" y1="16" x2="36" y2="48" className="stroke-line" strokeWidth="1.4" />
          <line x1="18" y1="42" x2="46" y2="20" className="stroke-ink" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="48,18 42,18 46,24" className="fill-sage" />
        </g>
      )}

      {/* 4: Vanguard Pennant */}
      {idx === 4 && (
        <g>
          <line x1="20" y1="15" x2="20" y2="50" className="stroke-butter" strokeWidth="3" strokeLinecap="round" />
          <circle cx="20" cy="14" r="2.6" className="fill-butter" />
          <path d="M21 17 H48 L41 26 L48 35 H21 Z" className="fill-sage" />
          <polygon points="32,22 35,26 32,30 29,26" className="fill-butter" />
        </g>
      )}

      {/* 5: Iron Helm */}
      {idx === 5 && (
        <g>
          <path d="M32 13 C38 13 40 17 38 22 H28 C27 17 28 13 32 13 Z" className="fill-sage" />
          <path d="M20 32 C20 21 44 21 44 32 V45 L32 50 L20 45 Z" className="fill-surface stroke-ink" strokeWidth="2" />
          <path d="M24 34 H40 M32 34 V46" className="stroke-butter" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}

      {/* 6: Steel Cuirass */}
      {idx === 6 && (
        <g>
          <path d="M20 19 L27 16 L32 21 L37 16 L44 19 L46 31 L42 48 H22 L18 31 Z" className="fill-surface stroke-ink" strokeWidth="2" />
          <path d="M24 27 L32 33 L40 27" className="stroke-butter" strokeWidth="2.2" />
          <polygon points="32,35 35,40 32,45 29,40" className="fill-sage" />
        </g>
      )}

      {/* 7: Tactical Compass */}
      {idx === 7 && (
        <g>
          <circle cx="32" cy="32" r="16" className="fill-surface stroke-butter" strokeWidth="2.2" />
          <circle cx="32" cy="32" r="11" fill="none" className="stroke-line" strokeWidth="1" strokeDasharray="2 2" />
          <polygon points="32,19 36,32 32,30 28,32" className="fill-sage" />
          <polygon points="32,45 36,32 32,34 28,32" className="fill-butter" />
          <circle cx="32" cy="32" r="2.2" className="fill-ink" />
        </g>
      )}

      {/* 8: War Hammer */}
      {idx === 8 && (
        <g>
          <line x1="32" y1="22" x2="32" y2="50" className="stroke-butter-deep" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="17" y="16" width="30" height="13" rx="2.5" className="fill-surface stroke-ink" strokeWidth="2" />
          <rect x="28" y="15" width="8" height="15" className="fill-sage" />
          <line x1="20" y1="22.5" x2="25" y2="22.5" className="stroke-butter" strokeWidth="2" />
          <line x1="39" y1="22.5" x2="44" y2="22.5" className="stroke-butter" strokeWidth="2" />
        </g>
      )}

      {/* 9: Greatsword */}
      {idx === 9 && (
        <g>
          <path d="M32 11 L36 18 V40 H28 V18 Z" className="fill-ink" fillOpacity="0.85" />
          <line x1="32" y1="15" x2="32" y2="38" className="stroke-surface" strokeWidth="1.2" />
          <path d="M19 40 H45" className="stroke-butter" strokeWidth="4" strokeLinecap="round" />
          <line x1="32" y1="41" x2="32" y2="51" className="stroke-sage" strokeWidth="4" />
          <circle cx="32" cy="52" r="3" className="fill-butter" />
        </g>
      )}

      {/* 10: Iron Crown */}
      {idx === 10 && (
        <g>
          <path
            d="M15 44 L19 22 L27 31 L32 17 L37 31 L45 22 L49 44 Z"
            className="fill-surface stroke-butter"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect x="15" y="42" width="34" height="5" rx="1.5" className="fill-sage" />
          <circle cx="32" cy="34" r="2.8" className="fill-sage" />
          <circle cx="22" cy="36" r="2" className="fill-butter" />
          <circle cx="42" cy="36" r="2" className="fill-butter" />
        </g>
      )}

      {/* 11: Band 7.5 War Banner */}
      {idx === 11 && (
        <g>
          <line x1="18" y1="14" x2="46" y2="14" className="stroke-butter" strokeWidth="3" strokeLinecap="round" />
          <path d="M21 15 H43 V44 L32 52 L21 44 Z" className="fill-sage stroke-butter" strokeWidth="1.8" />
          <text
            x="32"
            y="34"
            textAnchor="middle"
            className="fill-butter font-display font-extrabold text-[12px]"
          >
            7.5
          </text>
          <line x1="25" y1="39" x2="39" y2="39" className="stroke-butter" strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
   6. RED WAX SEAL STAMP (Replaces Vintage Postal Stamp in Warrior Mode)
   ============================================================================ */
export const WaxSealStampArt: React.FC<{
  label: string;
  sublabel: string;
  earned: boolean;
}> = ({ label, sublabel, earned }) => {
  return (
    <div className={`flex flex-col items-center text-center gap-1 ${earned ? '' : 'opacity-45'}`}>
      <svg viewBox="0 0 88 88" className="w-20 h-20" aria-hidden="true">
        {/* Scalloped organic wax seal rim */}
        <path
          d="M44 4 C51 4 54 9 61 9 C68 9 72 15 76 21 C80 27 83 33 82 41 C81 48 84 54 79 61 C74 68 71 75 63 78 C55 81 50 84 42 83 C34 82 28 83 22 77 C16 71 10 68 8 60 C6 52 4 46 6 38 C8 30 7 23 13 17 C19 11 25 8 32 7 C37 6 39 4 44 4 Z"
          className={earned ? 'fill-sage stroke-sage-deep' : 'fill-subtle stroke-line'}
          strokeWidth="2"
        />
        {/* Embossed inner wax ring */}
        <circle
          cx="44"
          cy="44"
          r="30"
          fill="none"
          className={earned ? 'stroke-butter' : 'stroke-line'}
          strokeWidth="1.8"
          strokeOpacity={earned ? '0.9' : '0.6'}
        />
        <circle
          cx="44"
          cy="44"
          r="25"
          fill="none"
          className={earned ? 'stroke-butter' : 'stroke-line'}
          strokeWidth="1"
          strokeDasharray="3 2"
          strokeOpacity={earned ? '0.75' : '0.5'}
        />
        {/* Top crest star */}
        <polygon
          points="44,21 45.8,24.8 50,25.2 46.8,27.8 47.7,31.8 44,29.6 40.3,31.8 41.2,27.8 38,25.2 42.2,24.8"
          className={earned ? 'fill-butter' : 'fill-muted'}
        />
        <text
          x="44"
          y="45"
          textAnchor="middle"
          className={`font-display font-extrabold text-[10.5px] ${earned ? 'fill-white' : 'fill-muted'}`}
        >
          {label}
        </text>
        <text
          x="44"
          y="58"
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
   7. CAMPAIGN MAP STATIC SCENERY & NODE BADGES (Warrior Quest Map)
   ============================================================================ */
export const WarriorMapScenery: React.FC<{ chapter: StageId; isDark: boolean }> = ({ chapter, isDark }) => {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl" aria-hidden="true">
      {/* FRONTLINE 1: Tactical contour lines, palisade stakes & camp banners */}
      {chapter === 1 && (
        <>
          <svg viewBox="0 0 600 180" preserveAspectRatio="none" className="absolute top-0 inset-x-0 w-full h-36 opacity-55">
            <path d="M0 95 L150 56 L300 84 L460 48 L600 76 L600 0 L0 0 Z" className="fill-sage" fillOpacity="0.14" />
            <path d="M0 60 L190 30 L390 54 L600 32" fill="none" className="stroke-butter" strokeOpacity="0.24" strokeWidth="1.5" strokeDasharray="6 4" />
            <path d="M0 112 L220 80 L430 106 L600 86" fill="none" className="stroke-sage" strokeOpacity="0.2" strokeWidth="1.5" strokeDasharray="4 4" />
          </svg>
          <svg viewBox="0 0 600 140" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-28 opacity-65">
            <path d="M0 140 L0 88 L170 62 L350 92 L510 58 L600 78 L600 140 Z" className="fill-sage" fillOpacity="0.14" />
            {/* Forward camp flag on left */}
            <line x1="68" y1="118" x2="68" y2="74" className="stroke-butter" strokeWidth="2.4" />
            <path d="M69 76 L98 83 L69 91 Z" className="fill-sage" />
            {/* Wooden palisade stakes on right */}
            {[490, 504, 518, 532, 546].map((x) => (
              <path key={x} d={`M${x} 134 V96 L${x + 4} 88 L${x + 8} 96 V134 Z`} className="fill-surface stroke-line" strokeWidth="1.2" />
            ))}
          </svg>
        </>
      )}

      {/* FORTRESS 6.0: Stone fortress walls, battlements, twin banners */}
      {chapter === 2 && (
        <>
          <svg viewBox="0 0 600 190" preserveAspectRatio="none" className="absolute top-0 inset-x-0 w-full h-40 opacity-55">
            <path
              d="M0 0 H600 V62 H540 V42 H510 V62 H480 V42 H450 V62 H340 V26 H318 V14 H282 V26 H260 V62 H150 V42 H120 V62 H90 V42 H60 V62 H0 Z"
              className="fill-sage"
              fillOpacity="0.16"
            />
            {/* Twin hanging crimson fortress banners */}
            <path d="M74 62 H92 V106 L83 96 L74 106 Z" className="fill-sage" fillOpacity="0.65" />
            <path d="M508 62 H526 V106 L517 96 L508 106 Z" className="fill-sage" fillOpacity="0.65" />
            {/* Brass crest in central tower */}
            <polygon points="300,26 308,36 300,46 292,36" className="fill-butter" fillOpacity="0.75" />
          </svg>
          <svg viewBox="0 0 600 140" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-28 opacity-65">
            <path d="M0 108 L180 84 L380 104 L600 88 L600 140 L0 140 Z" className="fill-sage" fillOpacity="0.16" />
            <path d="M180 140 Q300 54 420 140" fill="none" className="stroke-butter" strokeOpacity="0.45" strokeWidth="10" />
            <path d="M204 140 Q300 72 396 140" fill="none" className="stroke-surface" strokeOpacity="0.8" strokeWidth="3.5" />
          </svg>
        </>
      )}

      {/* SUMMIT 7.5: Rugged citadel peaks, radiant brass sun & victory standards */}
      {chapter === 3 && (
        <>
          <svg viewBox="0 0 600 190" preserveAspectRatio="none" className="absolute top-0 inset-x-0 w-full h-40 opacity-55">
            <circle cx="300" cy="48" r="34" className="fill-butter" fillOpacity={isDark ? 0.22 : 0.28} />
            <path d="M0 165 L130 58 L250 132 L365 44 L495 128 L600 72 L600 0 L0 0 Z" className="fill-sage" fillOpacity="0.14" />
            {/* Summit War Arch */}
            <rect x="264" y="42" width="72" height="7" rx="1.5" className="fill-butter" fillOpacity="0.65" />
            <rect x="276" y="49" width="7" height="36" className="fill-sage" fillOpacity="0.55" />
            <rect x="317" y="49" width="7" height="36" className="fill-sage" fillOpacity="0.55" />
          </svg>
          <svg viewBox="0 0 600 140" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-28 opacity-65">
            <path d="M0 140 L90 66 L195 112 L310 50 L435 108 L545 64 L600 96 L600 140 Z" className="fill-sage" fillOpacity="0.18" />
            <line x1="310" y1="50" x2="310" y2="20" className="stroke-butter" strokeWidth="2.4" />
            <path d="M311 22 L338 29 L311 36 Z" className="fill-sage" />
          </svg>
        </>
      )}
    </div>
  );
};

/** Static Crimson & Brass conquered flag badge for Cleared Campaign Map nodes */
export const ClearedFlagBadge: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
    <circle cx="12" cy="12" r="11" className="fill-surface stroke-butter" strokeWidth="1.6" />
    <line x1="8.5" y1="18" x2="8.5" y2="6.5" className="stroke-butter" strokeWidth="2" strokeLinecap="round" />
    <path d="M9 7 L17.5 9.8 L9 13 Z" className="fill-sage" />
  </svg>
);

/** Static Cracked Shield badge for Besieged / Rusty Campaign Map nodes */
export const RustySiegeBadge: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
    <circle cx="12" cy="12" r="11" className="fill-coral-soft stroke-coral" strokeWidth="1.6" />
    <path d="M12 5.5 L17.5 7.5 V12.5 C17.5 15.8 15 18 12 19 C9 18 6.5 15.8 6.5 12.5 V7.5 Z" className="fill-surface stroke-coral" strokeWidth="1.4" />
    <path d="M12 6.5 L10.3 11 L13.5 12.5 L11.5 17.5" fill="none" className="stroke-coral" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/** Clean tactical shield checkmark for empty/all-cleared states in Warrior Mode */
export const WarriorDoneSticker: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <polygon
      points="20,4 44,4 60,20 60,44 44,60 20,60 4,44 4,20"
      className="fill-sage-soft stroke-sage-border"
      strokeWidth="1.8"
    />
    <path d="M20 18 L32 14 L44 18 V33 C44 42 38 48 32 51 C26 48 20 42 20 33 Z" className="fill-surface stroke-butter" strokeWidth="2.2" />
    <path d="M26 32 L30.5 36.5 L39 27" className="stroke-sage" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
