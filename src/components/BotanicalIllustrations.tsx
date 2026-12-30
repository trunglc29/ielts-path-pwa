import React from 'react';
import type { ShiftCode } from '../types/models';

/* ============================================================================
   1. 4 LAYERED SHIFT POSTCARD BANNERS (100% Static Flat-Illustrated Inline SVG)
   ============================================================================ */
export const ShiftPostcardBanner: React.FC<{
  shift: ShiftCode;
  title: string;
  subtitle: string;
  badge?: string;
}> = ({ shift, title, subtitle, badge }) => {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-surface shadow-cozy">
      <svg
        viewBox="0 0 640 164"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-32 sm:h-36 block"
        aria-hidden="true"
      >
        {/* K1 (07:30-15:30): Open wooden window, diagonal static morning sunlight, green hill & coffee cup */}
        {shift === 'K1' && (
          <g>
            <rect width="640" height="164" className="fill-sage-soft" />
            {/* Soft morning hill silhouette */}
            <path d="M0 130 Q180 72 390 118 T640 96 L640 164 L0 164 Z" className="fill-sage" fillOpacity="0.22" />
            <path d="M0 144 Q240 104 470 136 T640 122 L640 164 L0 164 Z" className="fill-sage" fillOpacity="0.32" />
            {/* Static diagonal morning sunbeams */}
            <polygon points="410,0 520,0 385,164 295,164" className="fill-butter" fillOpacity="0.2" />
            <polygon points="545,0 615,0 495,164 435,164" className="fill-butter" fillOpacity="0.14" />
            {/* Morning sun */}
            <circle cx="536" cy="40" r="22" className="fill-butter" fillOpacity="0.75" />
            {/* Open wooden window frame on left */}
            <rect x="0" y="0" width="14" height="164" className="fill-butter-deep" fillOpacity="0.35" />
            <rect x="0" y="136" width="640" height="28" className="fill-surface" />
            <line x1="0" y1="136" x2="640" y2="136" className="stroke-line" strokeWidth="2" />
            {/* Cozy steaming coffee cup on right sill */}
            <g transform="translate(532, 98)">
              <path d="M12 0 Q10 -7 14 -12" fill="none" className="stroke-muted" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
              <path d="M22 -2 Q20 -8 24 -13" fill="none" className="stroke-muted" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
              <path d="M4 8 H32 V24 C32 32 26 37 18 37 C10 37 4 32 4 24 Z" className="fill-surface stroke-sage" strokeWidth="2.2" />
              <path d="M32 13 H37 C41 13 42 17 42 20 C42 24 40 27 36 27 H31" fill="none" className="stroke-sage" strokeWidth="2.2" />
              <circle cx="18" cy="23" r="3.5" className="fill-blush" fillOpacity="0.75" />
            </g>
            {/* Tiny potted sprout on sill */}
            <g transform="translate(476, 108)">
              <rect x="4" y="14" width="20" height="14" rx="4" className="fill-blush" fillOpacity="0.65" />
              <path d="M14 14 V5" className="stroke-sage" strokeWidth="2.2" />
              <path d="M14 8 C7 7 6 1 11 1 C14 1 14 5 14 8 Z" className="fill-sage" />
              <path d="M14 7 C20 6 22 1 17 1 C14 1 14 4 14 7 Z" className="fill-sage" fillOpacity="0.8" />
            </g>
          </g>
        )}

        {/* K2 (15:30-23:30): Study desk corner overlooking warm terracotta-peach sunset sky & calm clouds */}
        {shift === 'K2' && (
          <g>
            <rect width="640" height="164" className="fill-blush-soft" />
            <rect y="64" width="640" height="100" className="fill-butter-soft" fillOpacity="0.7" />
            {/* Setting golden sun */}
            <circle cx="520" cy="84" r="32" className="fill-butter" fillOpacity="0.75" />
            <circle cx="520" cy="84" r="46" className="fill-butter" fillOpacity="0.2" />
            {/* Calm layered dusk clouds */}
            <ellipse cx="445" cy="52" rx="54" ry="12" className="fill-surface" fillOpacity="0.75" />
            <ellipse cx="566" cy="44" rx="42" ry="10" className="fill-surface" fillOpacity="0.65" />
            <ellipse cx="320" cy="68" rx="46" ry="11" className="fill-surface" fillOpacity="0.6" />
            {/* Distant meadow hill */}
            <path d="M0 132 Q210 92 430 124 T640 108 L640 164 L0 164 Z" className="fill-sage" fillOpacity="0.25" />
            {/* Desk edge & open notebook silhouette */}
            <rect x="0" y="138" width="640" height="26" className="fill-surface" />
            <line x1="0" y1="138" x2="640" y2="138" className="stroke-line" strokeWidth="2" />
            <g transform="translate(500, 114)">
              <rect x="0" y="6" width="54" height="20" rx="4" className="fill-surface stroke-blush" strokeWidth="2" />
              <line x1="27" y1="6" x2="27" y2="26" className="stroke-blush-border" strokeWidth="1.5" />
              <line x1="7" y1="13" x2="21" y2="13" className="stroke-muted" strokeOpacity="0.5" strokeWidth="1.5" />
              <line x1="33" y1="13" x2="47" y2="13" className="stroke-muted" strokeOpacity="0.5" strokeWidth="1.5" />
            </g>
          </g>
        )}

        {/* K3 (23:30-07:30): Crescent moon over pine forest, canvas tent & warm static campfire */}
        {shift === 'K3' && (
          <g>
            <rect width="640" height="164" className="fill-subtle" />
            {/* Static star dots */}
            <circle cx="370" cy="28" r="2" className="fill-butter" />
            <circle cx="430" cy="46" r="1.5" className="fill-butter" fillOpacity="0.8" />
            <circle cx="485" cy="22" r="2.2" className="fill-butter" />
            <circle cx="595" cy="36" r="1.8" className="fill-butter" fillOpacity="0.8" />
            {/* Crescent moon */}
            <path d="M552 24 C538 26 532 39 538 50 C543 60 556 63 566 57 C555 59 548 52 547 43 C546 34 548 28 552 24 Z" className="fill-butter" />
            {/* Pine forest silhouettes */}
            <path d="M350 140 L372 78 L394 140 Z" className="fill-sage" fillOpacity="0.35" />
            <path d="M385 140 L414 62 L443 140 Z" className="fill-sage" fillOpacity="0.45" />
            <path d="M565 140 L592 70 L619 140 Z" className="fill-sage" fillOpacity="0.4" />
            {/* Cozy canvas tent */}
            <path d="M446 140 L482 88 L518 140 Z" className="fill-surface stroke-sage" fillOpacity="0.9" strokeWidth="2" />
            <path d="M474 140 L482 114 L490 140 Z" className="fill-blush" fillOpacity="0.55" />
            {/* Warm static campfire */}
            <circle cx="540" cy="128" r="24" className="fill-blush" fillOpacity="0.2" />
            <rect x="528" y="136" width="24" height="4" rx="2" className="fill-sage" fillOpacity="0.8" />
            <path d="M540 108 C547 118 550 126 547 134 C544 138 536 138 533 134 C530 126 533 118 540 108 Z" className="fill-coral" />
            <path d="M540 118 C544 123 545 128 543 133 C541 135 539 135 537 133 C535 128 536 123 540 118 Z" className="fill-butter" />
            {/* Ground */}
            <rect y="140" width="640" height="24" className="fill-sage" fillOpacity="0.2" />
          </g>
        )}

        {/* OFF: Peaceful tea table beneath leafy shade tree beside tranquil pastel lake */}
        {shift === 'OFF' && (
          <g>
            <rect width="640" height="164" className="fill-sage-soft" fillOpacity="0.8" />
            {/* Soft distant pastel hills */}
            <path d="M0 108 Q190 66 390 100 T640 86 L640 164 L0 164 Z" className="fill-sage" fillOpacity="0.18" />
            {/* Calm pastel lake reflection */}
            <rect y="112" width="640" height="52" className="fill-blush-soft" fillOpacity="0.7" />
            <line x1="380" y1="126" x2="465" y2="126" className="stroke-surface" strokeOpacity="0.85" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="420" y1="138" x2="490" y2="138" className="stroke-surface" strokeOpacity="0.75" strokeWidth="2" strokeLinecap="round" />
            {/* Overhanging leafy shade canopy on right */}
            <circle cx="570" cy="24" r="46" className="fill-sage" fillOpacity="0.3" />
            <circle cx="520" cy="18" r="34" className="fill-sage" fillOpacity="0.22" />
            <circle cx="614" cy="48" r="38" className="fill-sage" fillOpacity="0.34" />
            {/* Tiny blossom accents in tree */}
            <circle cx="534" cy="28" r="4" className="fill-blush" fillOpacity="0.85" />
            <circle cx="578" cy="36" r="3.5" className="fill-blush" fillOpacity="0.85" />
            {/* Wooden lakeside tea table + teapot */}
            <rect x="492" y="128" width="96" height="8" rx="3" className="fill-butter-deep" fillOpacity="0.55" />
            <rect x="506" y="136" width="7" height="28" className="fill-butter-deep" fillOpacity="0.45" />
            <rect x="568" y="136" width="7" height="28" className="fill-butter-deep" fillOpacity="0.45" />
            <circle cx="536" cy="119" r="10" className="fill-surface stroke-sage" strokeWidth="2" />
            <path d="M546 116 H552 C554 116 555 119 553 121 H546" fill="none" className="stroke-sage" strokeWidth="2" />
            <circle cx="564" cy="123" r="5" className="fill-blush" fillOpacity="0.8" />
          </g>
        )}
      </svg>

      {/* Clean solid-paper fade on left side so illustration colors NEVER drown out the text */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-[82%] sm:w-[70%] bg-gradient-to-r from-surface via-surface/95 to-transparent"
        aria-hidden="true"
      />

      {/* High-contrast readable stationery caption on crisp paper scrim */}
      <div className="absolute inset-y-0 left-0 flex flex-col justify-center px-5 py-3 max-w-[78%] sm:max-w-[66%]">
        {badge && (
          <span className="inline-flex self-start items-center px-2.5 py-0.5 rounded-full text-[11px] font-display font-bold bg-sage-soft text-sage border border-sage-border mb-1.5">
            {badge}
          </span>
        )}
        <h2 className="text-base sm:text-lg font-extrabold text-ink leading-snug">
          {title}
        </h2>
        <p className="text-xs font-medium text-muted mt-0.5 line-clamp-2">{subtitle}</p>
      </div>
    </div>
  );
};

/* ============================================================================
   2. 12 DISTINCT BOTANICAL PLANT SPECIES (100% Static Inline SVG Collection)
   ============================================================================ */
export interface BotanicalSpeciesMeta {
  id: string;
  nameVi: string;
  nameEn: string;
}

export const BOTANICAL_SPECIES: BotanicalSpeciesMeta[] = [
  { id: 'fern', nameVi: 'Cây Dương Xỉ', nameEn: 'Forest Fern' },
  { id: 'succulent', nameVi: 'Sen Đá', nameEn: 'Jade Succulent' },
  { id: 'bamboo', nameVi: 'Trúc Xanh', nameEn: 'Green Bamboo' },
  { id: 'daisy', nameVi: 'Hoa Cúc', nameEn: 'Meadow Daisy' },
  { id: 'lavender', nameVi: 'Oải Hương', nameEn: 'Lavender' },
  { id: 'bonsai', nameVi: 'Bonsai Thông', nameEn: 'Pine Bonsai' },
  { id: 'sakura', nameVi: 'Hoa Anh Đào', nameEn: 'Sakura Branch' },
  { id: 'monstera', nameVi: 'Trầu Bà Lá Xẻ', nameEn: 'Monstera' },
  { id: 'camellia', nameVi: 'Hoa Trà', nameEn: 'Camellia' },
  { id: 'sunflower', nameVi: 'Hướng Dương', nameEn: 'Sunflower' },
  { id: 'ginkgo', nameVi: 'Bạch Quả', nameEn: 'Golden Ginkgo' },
  { id: 'orchid', nameVi: 'Lan Hồ Điệp', nameEn: 'Moth Orchid' }
];

export const BotanicalPlantArt: React.FC<{
  speciesIndex: number;
  unlocked?: boolean;
  className?: string;
}> = ({ speciesIndex, unlocked = true, className = 'w-14 h-14' }) => {
  const idx = ((speciesIndex % 12) + 12) % 12;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={`${className} ${unlocked ? '' : 'opacity-30 grayscale'}`}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="30" className="fill-sage-soft stroke-sage-border" strokeWidth="1.5" />
      {/* Clay pot base */}
      <path d="M22 44 H42 L39 54 H25 Z" className="fill-blush/55 stroke-blush-deep" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="20" y="41" width="24" height="4" rx="2" className="fill-blush/75" />

      {/* 0: Fern */}
      {idx === 0 && (
        <g>
          <path d="M32 41 Q24 28 18 18" className="stroke-sage" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M32 41 Q40 28 46 18" className="stroke-sage" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M32 41 V14" className="stroke-sage" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="26" cy="24" rx="5" ry="2.2" transform="rotate(-25 26 24)" className="fill-sage" />
          <ellipse cx="38" cy="24" rx="5" ry="2.2" transform="rotate(25 38 24)" className="fill-sage" />
          <ellipse cx="28" cy="32" rx="5.5" ry="2.2" transform="rotate(-20 28 32)" className="fill-sage/85" />
          <ellipse cx="36" cy="32" rx="5.5" ry="2.2" transform="rotate(20 36 32)" className="fill-sage/85" />
        </g>
      )}
      {/* 1: Succulent */}
      {idx === 1 && (
        <g>
          <ellipse cx="32" cy="34" rx="13" ry="7" className="fill-sage/75" />
          <ellipse cx="24" cy="32" rx="7" ry="4" transform="rotate(-28 24 32)" className="fill-sage" />
          <ellipse cx="40" cy="32" rx="7" ry="4" transform="rotate(28 40 32)" className="fill-sage" />
          <ellipse cx="32" cy="27" rx="5" ry="8" className="fill-sage" />
          <circle cx="32" cy="24" r="2.5" className="fill-blush" />
        </g>
      )}
      {/* 2: Green Bamboo */}
      {idx === 2 && (
        <g>
          <rect x="26" y="14" width="4" height="27" rx="1.5" className="fill-sage" />
          <rect x="34" y="18" width="4" height="23" rx="1.5" className="fill-sage/80" />
          <line x1="25" y1="24" x2="31" y2="24" className="stroke-surface" strokeWidth="1.5" />
          <line x1="33" y1="29" x2="39" y2="29" className="stroke-surface" strokeWidth="1.5" />
          <path d="M26 20 C18 18 17 13 22 14 C25 14 26 17 26 20 Z" className="fill-sage" />
          <path d="M38 22 C46 20 47 15 42 16 C39 16 38 19 38 22 Z" className="fill-sage/90" />
        </g>
      )}
      {/* 3: Meadow Daisy */}
      {idx === 3 && (
        <g>
          <path d="M32 41 V22" className="stroke-sage" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M32 34 C24 33 23 28 27 27 C30 27 32 30 32 34 Z" className="fill-sage" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse key={deg} cx="32" cy="14" rx="2.8" ry="5.5" transform={`rotate(${deg} 32 20)`} className="fill-surface stroke-line" strokeWidth="0.8" />
          ))}
          <circle cx="32" cy="20" r="4" className="fill-butter" />
        </g>
      )}
      {/* 4: Lavender */}
      {idx === 4 && (
        <g>
          <path d="M28 41 L24 18 M32 41 V14 M36 41 L40 18" className="stroke-sage" strokeWidth="2" strokeLinecap="round" />
          {[16, 21, 26].map((y) => (
            <g key={y}>
              <circle cx="32" cy={y} r="2.6" className="fill-blush" />
              <circle cx="25" cy={y + 3} r="2.2" className="fill-blush/85" />
              <circle cx="39" cy={y + 3} r="2.2" className="fill-blush/85" />
            </g>
          ))}
        </g>
      )}
      {/* 5: Pine Bonsai */}
      {idx === 5 && (
        <g>
          <path d="M32 41 C30 35 37 30 31 23" className="stroke-butter-deep" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="24" cy="26" rx="9" ry="5" className="fill-sage" />
          <ellipse cx="38" cy="22" rx="10" ry="5.5" className="fill-sage/90" />
          <ellipse cx="31" cy="16" rx="8" ry="4.5" className="fill-sage" />
        </g>
      )}
      {/* 6: Sakura Branch */}
      {idx === 6 && (
        <g>
          <path d="M28 41 C28 31 34 25 44 16 M32 28 L20 20" className="stroke-butter-deep" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="21" cy="19" r="4.5" className="fill-blush" />
          <circle cx="34" cy="21" r="5" className="fill-blush/90" />
          <circle cx="43" cy="17" r="4.2" className="fill-blush" />
          <circle cx="34" cy="21" r="1.6" className="fill-butter" />
        </g>
      )}
      {/* 7: Monstera */}
      {idx === 7 && (
        <g>
          <path d="M32 41 V26" className="stroke-sage" strokeWidth="2.6" />
          <path d="M32 13 C20 14 16 25 22 33 C26 36 30 34 32 32 C34 34 38 36 42 33 C48 25 44 14 32 13 Z" className="fill-sage" />
          <line x1="21" y1="22" x2="27" y2="24" className="stroke-sage-soft" strokeWidth="2" strokeLinecap="round" />
          <line x1="43" y1="22" x2="37" y2="24" className="stroke-sage-soft" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {/* 8: Camellia */}
      {idx === 8 && (
        <g>
          <path d="M32 41 V24" className="stroke-sage" strokeWidth="2.4" />
          <ellipse cx="24" cy="34" rx="6" ry="3.2" transform="rotate(-22 24 34)" className="fill-sage" />
          <ellipse cx="40" cy="34" rx="6" ry="3.2" transform="rotate(22 40 34)" className="fill-sage" />
          <circle cx="32" cy="21" r="8" className="fill-coral/85" />
          <circle cx="32" cy="21" r="4.8" className="fill-blush" />
          <circle cx="32" cy="21" r="2.2" className="fill-butter" />
        </g>
      )}
      {/* 9: Sunflower */}
      {idx === 9 && (
        <g>
          <path d="M32 41 V22" className="stroke-sage" strokeWidth="2.8" />
          <path d="M32 34 C24 33 23 28 27 27 C30 27 32 30 32 34 Z" className="fill-sage" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse key={deg} cx="32" cy="12" rx="2.6" ry="5" transform={`rotate(${deg} 32 20)`} className="fill-butter" />
          ))}
          <circle cx="32" cy="20" r="5" className="fill-butter-deep" />
        </g>
      )}
      {/* 10: Golden Ginkgo */}
      {idx === 10 && (
        <g>
          <path d="M32 41 V28 M32 32 L22 22 M32 30 L42 20" className="stroke-butter-deep" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M22 22 C15 16 19 10 25 14 C27 16 25 20 22 22 Z" className="fill-butter" />
          <path d="M32 26 C26 17 31 11 36 16 C38 19 35 24 32 26 Z" className="fill-butter" />
          <path d="M42 20 C37 12 43 9 47 15 C48 18 45 20 42 20 Z" className="fill-butter/90" />
        </g>
      )}
      {/* 11: Moth Orchid */}
      {idx === 11 && (
        <g>
          <path d="M30 41 C28 30 34 20 42 16" className="stroke-sage" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="26" cy="36" rx="7" ry="3.2" transform="rotate(-15 26 36)" className="fill-sage" />
          <circle cx="34" cy="22" r="4.5" className="fill-surface stroke-blush" strokeWidth="1.4" />
          <circle cx="42" cy="17" r="4.5" className="fill-surface stroke-blush" strokeWidth="1.4" />
          <circle cx="34" cy="22" r="1.8" className="fill-blush" />
          <circle cx="42" cy="17" r="1.8" className="fill-butter" />
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
   3. VINTAGE STUDY PASSPORT STAMPS (4 Distinct Postal Shapes — 100% Static)
   ============================================================================ */
export type PassportStampShape = 'circle' | 'square' | 'postage' | 'hexagon';

export const PassportStampArt: React.FC<{
  shape: PassportStampShape;
  label: string;
  sublabel: string;
  earned: boolean;
  tone?: 'sage' | 'blush' | 'butter' | 'coral';
}> = ({ shape, label, sublabel, earned, tone = 'sage' }) => {
  const strokeCls =
    !earned
      ? 'stroke-line text-muted'
      : tone === 'blush'
        ? 'stroke-blush text-blush'
        : tone === 'butter'
          ? 'stroke-butter-deep dark:stroke-butter text-butter-deep dark:text-butter'
          : tone === 'coral'
            ? 'stroke-coral text-coral'
            : 'stroke-sage text-sage';

  const fillCls =
    !earned
      ? 'fill-subtle/60'
      : tone === 'blush'
        ? 'fill-blush-soft/75'
        : tone === 'butter'
          ? 'fill-butter-soft/75'
          : tone === 'coral'
            ? 'fill-coral-soft/75'
            : 'fill-sage-soft/75';

  return (
    <div className={`flex flex-col items-center text-center gap-1 ${earned ? '' : 'opacity-45'}`}>
      <svg viewBox="0 0 88 88" className={`w-20 h-20 ${strokeCls}`} aria-hidden="true">
        {shape === 'circle' && (
          <>
            <circle cx="44" cy="44" r="39" className={fillCls} strokeWidth="2.2" />
            <circle cx="44" cy="44" r="33" fill="none" strokeWidth="1.2" strokeDasharray="3 3" />
          </>
        )}
        {shape === 'square' && (
          <>
            <rect x="8" y="8" width="72" height="72" rx="10" className={fillCls} strokeWidth="2.2" />
            <rect x="14" y="14" width="60" height="60" rx="6" fill="none" strokeWidth="1.2" strokeDasharray="4 2" />
          </>
        )}
        {shape === 'postage' && (
          <>
            <rect x="8" y="12" width="72" height="64" rx="4" className={fillCls} strokeWidth="2.2" strokeDasharray="5 3" />
            <rect x="15" y="19" width="58" height="50" rx="3" fill="none" strokeWidth="1.2" />
          </>
        )}
        {shape === 'hexagon' && (
          <>
            <polygon points="44,6 78,25 78,63 44,82 10,63 10,25" className={fillCls} strokeWidth="2.2" strokeLinejoin="round" />
            <polygon points="44,13 72,29 72,59 44,75 16,59 16,29" fill="none" strokeWidth="1.2" strokeDasharray="3 3" />
          </>
        )}

        <text
          x="44"
          y="41"
          textAnchor="middle"
          className="fill-current font-display font-extrabold text-[11px]"
        >
          {label}
        </text>
        <text
          x="44"
          y="55"
          textAnchor="middle"
          className="fill-current font-mono text-[8.5px] opacity-85"
        >
          {earned ? sublabel : 'LOCKED'}
        </text>
      </svg>
    </div>
  );
};

/* ============================================================================
   4. MINIMALIST STATIC CASSETTE WAVEFORM (Dictation & IPA Lab)
   ============================================================================ */
export const CassetteWaveformArt: React.FC<{ className?: string }> = ({ className = 'w-full h-7' }) => {
  const bars = [28, 48, 72, 42, 86, 60, 36, 92, 68, 44, 78, 52, 34, 84, 62, 40, 70, 50, 30, 64, 46, 26];
  return (
    <svg viewBox="0 0 220 28" className={className} preserveAspectRatio="none" aria-hidden="true">
      {bars.map((pct, i) => {
        const h = Math.max(4, (pct / 100) * 24);
        const y = (28 - h) / 2;
        return (
          <rect
            key={i}
            x={i * 10 + 2}
            y={y}
            width="5"
            height={h}
            rx="2.5"
            className={i % 3 === 0 ? 'fill-sage/75' : i % 3 === 1 ? 'fill-blush/65' : 'fill-butter/70'}
          />
        );
      })}
    </svg>
  );
};

/* ============================================================================
   5. BAMBOO & CURVED ROOF EAVES (Hidden zh-hsk Secret Portal)
   ============================================================================ */
export const BambooRoofPortalArt: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <circle cx="24" cy="24" r="22" className="fill-sage-soft stroke-sage-border" strokeWidth="1.5" />
    {/* Curved traditional eaves */}
    <path d="M8 22 Q24 11 40 22" className="stroke-blush-deep" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M12 25 Q24 17 36 25" className="stroke-blush" strokeWidth="1.8" strokeLinecap="round" />
    {/* Green bamboo stalks */}
    <line x1="20" y1="24" x2="20" y2="39" className="stroke-sage" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="28" y1="22" x2="28" y2="39" className="stroke-sage/85" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M20 30 C14 29 14 25 18 26 Z" className="fill-sage" />
    <path d="M28 28 C34 27 34 23 30 24 Z" className="fill-sage" />
  </svg>
);
