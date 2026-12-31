import React from 'react';
import { CloudSun, Coffee, MoonStar, Sun } from 'lucide-react';
import type { RpgStats, ShiftCode } from '../types/models';
import { getScholarAvatarTier } from '../utils/rpgEngine';

/**
 * Cute inline SVG sprout that visibly grows with today's completion percentage:
 * 0%: seed -> 1-49%: tiny sprout -> 50-99%: dual leaves -> 100%: blooming blush flower
 */
export const SproutProgressArt: React.FC<{ percent: number; className?: string }> = ({
  percent,
  className = 'w-14 h-14'
}) => {
  const stage = percent >= 100 ? 3 : percent >= 50 ? 2 : percent > 0 ? 1 : 0;

  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      {/* Soft pastel backdrop circle */}
      <circle cx="32" cy="32" r="30" className="fill-sage-soft stroke-sage-border" strokeWidth="1.5" />
      {/* Warm soil mound */}
      <path d="M16 48 C20 42 44 42 48 48 Z" className="fill-sage/25" />

      {stage === 0 && (
        /* Resting seed */
        <ellipse cx="32" cy="43" rx="6" ry="4.2" transform="rotate(-14 32 43)" className="fill-butter" />
      )}

      {stage >= 1 && (
        /* Main stem */
        <path
          d={stage === 1 ? 'M32 45 C32 40 32 36 32 32' : 'M32 45 C32 37 32 30 32 23'}
          className="stroke-sage"
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}

      {stage === 1 && (
        /* Tiny budding leaf */
        <path d="M32 33 C25 32 23 26 27 24 C31 24 33 29 32 33 Z" className="fill-sage" />
      )}

      {stage >= 2 && (
        <>
          {/* Left lush leaf */}
          <path d="M31 35 C20 35 16 26 21 22 C27 21 32 27 31 35 Z" className="fill-sage" />
          {/* Right lush leaf */}
          <path d="M33 32 C44 32 48 23 43 19 C37 18 32 24 33 32 Z" className="fill-sage/85" />
        </>
      )}

      {stage === 3 && (
        /* Blooming dusty-blush tiny blossom at peak */
        <g>
          <circle cx="32" cy="17" r="3.4" className="fill-blush" />
          <circle cx="28" cy="19" r="3.1" className="fill-blush/85" />
          <circle cx="36" cy="19" r="3.1" className="fill-blush/85" />
          <circle cx="32" cy="21" r="3.1" className="fill-blush/90" />
          <circle cx="32" cy="19" r="2.2" className="fill-butter" />
        </g>
      )}
    </svg>
  );
};

/**
 * Cute stationery ribbon / envelope lock sticker for locked Stage 2/3 modals.
 */
export const RibbonLockSticker: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <circle cx="32" cy="32" r="30" className="fill-blush-soft stroke-blush-border" strokeWidth="1.5" />
    {/* Mini notebook cover */}
    <rect x="19" y="18" width="26" height="30" rx="6" className="fill-surface stroke-blush" strokeWidth="2" />
    <path d="M25 18 V48" className="stroke-blush-border" strokeWidth="1.5" />
    {/* Cute pastel ribbon tie */}
    <path d="M19 32 H45" className="stroke-blush" strokeWidth="2.5" />
    <circle cx="32" cy="32" r="4.5" className="fill-coral" />
    <circle cx="32" cy="32" r="1.8" className="fill-surface" />
    {/* Tiny butter sparkles */}
    <circle cx="49" cy="18" r="2.2" className="fill-butter" />
    <circle cx="15" cy="44" r="1.8" className="fill-sage" />
  </svg>
);

/**
 * Minimalist cozy teacup & leaf sticker for empty / all-done states.
 */
export const CozyDoneSticker: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <circle cx="32" cy="32" r="30" className="fill-sage-soft stroke-sage-border" strokeWidth="1.5" />
    {/* Steam curls */}
    <path d="M27 22 C27 19 29 19 29 16" className="stroke-blush" strokeWidth="2" strokeLinecap="round" />
    <path d="M35 22 C35 19 37 19 37 16" className="stroke-butter" strokeWidth="2" strokeLinecap="round" />
    {/* Teacup body */}
    <path d="M20 28 H42 V36 C42 42 37 46 31 46 C25 46 20 42 20 36 Z" className="fill-surface stroke-sage" strokeWidth="2" />
    {/* Handle */}
    <path d="M42 31 H45 C47.5 31 48 33 48 35 C48 37 46.5 39 44 39 H41.5" className="stroke-sage" strokeWidth="2" strokeLinecap="round" />
    {/* Blush heart/dot on cup */}
    <circle cx="31" cy="37" r="3" className="fill-blush/80" />
  </svg>
);

/**
 * Shift badge icon matching K1 (morning sun), K2 (soft sunset cloud), K3 (crescent moon), OFF (cozy tea).
 */
export const ShiftBadgeIcon: React.FC<{ shift: ShiftCode; className?: string }> = ({
  shift,
  className = 'w-3.5 h-3.5'
}) => {
  if (shift === 'K1') return <Sun className={className} strokeWidth={2.1} />;
  if (shift === 'K2') return <CloudSun className={className} strokeWidth={2.1} />;
  if (shift === 'K3') return <MoonStar className={className} strokeWidth={2.1} />;
  return <Coffee className={className} strokeWidth={2.1} />;
};

/**
 * Static celebratory badge hook (100% static — zero confetti/spark animations for battery & focus).
 */
export const CelebrationSparks: React.FC<{ active: boolean }> = () => null;

/**
 * Evolving 9-Tier Nature Avatar SVG (ShiftHealth-synced, growing directly on grassy earth mound — NO pots!)
 * 1 Hạt Mầm -> 2 Chồi Non -> 3 Trúc Non -> 4 Cây Non -> 5 Cây Nở Hoa -> 6 Khóm Trúc -> 7 Cổ Thụ -> 8 Linh Thụ -> 9 Thế Giới Thụ (+ ★ post-999)
 */
export const ScholarAvatarArt: React.FC<{
  level: number;
  mood?: 'radiant' | 'steady' | 'droopy';
  className?: string;
}> = ({ level, mood = 'steady', className = 'w-16 h-16' }) => {
  const { tier, ascensionTier } = getScholarAvatarTier(level);
  const isDroopy = mood === 'droopy';
  const isRadiant = mood === 'radiant';

  return (
    <svg viewBox="0 0 72 72" fill="none" className={className} aria-hidden="true">
      {/* Backdrop pastel aura */}
      <circle
        cx="36"
        cy="36"
        r="34"
        className={
          isDroopy
            ? 'fill-coral-soft stroke-coral-border'
            : tier >= 8
              ? 'fill-butter-soft stroke-butter-border'
              : 'fill-sage-soft stroke-sage-border'
        }
        strokeWidth="2"
      />

      {/* Luminous halo for Linh Thụ (8) & Thế Giới Thụ (9) */}
      {tier >= 8 && (
        <circle
          cx="36"
          cy="32"
          r={tier === 9 ? 24 : 18}
          className="fill-butter"
          fillOpacity={isRadiant ? '0.26' : '0.16'}
        />
      )}

      {/* Grassy earth mound with pastel pink #F497B0 & coral #EF8585 wildflowers (ZERO pots!) */}
      <path d="M12 56 Q36 42 60 56 Q48 64 36 64 Q24 64 12 56 Z" className="fill-sage" fillOpacity="0.35" />
      <path d="M16 58 Q36 47 56 58 Q46 64 36 64 Q26 64 16 58 Z" className="fill-sage" fillOpacity="0.62" />
      <circle cx="22" cy="54" r="2.2" fill="#F497B0" />
      <circle cx="50" cy="54" r="2.2" fill="#EF8585" />
      <circle cx="29" cy="57" r="1.8" fill="#EF8585" />
      <circle cx="44" cy="57" r="1.8" fill="#F497B0" />

      {/* 1. Hạt Mầm (2 leaves + dewdrop) */}
      {tier === 1 && (
        <g transform={isDroopy ? 'rotate(10 36 50)' : undefined}>
          <path d="M36 51 V34" className="stroke-sage" strokeWidth="3" strokeLinecap="round" />
          <path d="M36 37 C24 34 22 25 30 23 C35 23 37 31 36 37 Z" className="fill-sage" />
          <path d="M36 39 C47 36 49 27 42 25 C37 25 35 33 36 39 Z" className="fill-sage" fillOpacity="0.82" />
          <circle cx="43" cy="29" r="2" className="fill-surface" />
        </g>
      )}

      {/* 2. Chồi Non (tall bamboo shoot) */}
      {tier === 2 && (
        <g>
          <path d="M29 52 L36 22 L43 52 Z" className="fill-sage" />
          <line x1="31" y1="42" x2="41" y2="42" className="stroke-butter" strokeWidth="1.6" />
          <line x1="33" y1="33" x2="39" y2="33" className="stroke-butter" strokeWidth="1.6" />
          <path d="M38 30 C49 27 52 19 46 18 C41 18 38 24 38 30 Z" className="fill-sage" fillOpacity="0.88" />
        </g>
      )}

      {/* 3. Trúc Non / 6. Khóm Trúc (bamboo culms + pastel pink blossoms) */}
      {(tier === 3 || tier === 6) && (
        <g>
          <line x1="36" y1="53" x2="36" y2="16" className="stroke-sage" strokeWidth="4.2" strokeLinecap="round" />
          {tier === 6 && (
            <>
              <line x1="26" y1="53" x2="27" y2="23" className="stroke-sage" strokeOpacity="0.8" strokeWidth="3.2" strokeLinecap="round" />
              <line x1="46" y1="53" x2="45" y2="21" className="stroke-sage" strokeOpacity="0.8" strokeWidth="3.2" strokeLinecap="round" />
            </>
          )}
          <ellipse cx="26" cy="29" rx="8" ry="3.2" transform="rotate(-18 26 29)" className="fill-sage" />
          <ellipse cx="46" cy="24" rx="8" ry="3.2" transform="rotate(18 46 24)" className="fill-sage" />
          <circle cx="28" cy="23" r="3" fill="#F497B0" />
          <circle cx="44" cy="31" r="2.8" fill="#EF8585" />
        </g>
      )}

      {/* 4 Cây Non / 5 Cây Nở Hoa / 7 Cổ Thụ / 8 Linh Thụ / 9 Thế Giới Thụ */}
      {(tier === 4 || tier === 5 || tier >= 7) && (
        <g>
          <path
            d={tier >= 7 ? 'M31 53 Q33 38 34 30 H38 Q39 38 41 53 Z' : 'M33 53 L34 31 H38 L39 53 Z'}
            fill="#7A5438"
          />
          <circle cx="36" cy="28" r={tier >= 7 ? 15 : 12} className="fill-sage" />
          <circle cx="25" cy="33" r={tier >= 7 ? 10 : 8} className="fill-sage" fillOpacity="0.9" />
          <circle cx="47" cy="33" r={tier >= 7 ? 10 : 8} className="fill-sage" fillOpacity="0.9" />
          <circle cx="36" cy="20" r={tier >= 7 ? 10 : 8} className="fill-sage" fillOpacity="0.85" />
          {(tier === 5 || tier >= 7) && (
            <g>
              <circle cx="25" cy="30" r="3" fill="#F497B0" />
              <circle cx="46" cy="29" r="3" fill="#EF8585" />
              <circle cx="36" cy="18" r="3" fill="#F497B0" />
              <circle cx="32" cy="34" r="2.4" className="fill-butter" />
            </g>
          )}
          {tier === 9 && (
            <circle cx="36" cy="29" r="23" fill="none" className="stroke-butter" strokeWidth="1.5" strokeDasharray="3 3" />
          )}
        </g>
      )}

      {/* Post-999 Golden Ascension Star Badge */}
      {ascensionTier && ascensionTier >= 2 && (
        <g transform="translate(50, 6)">
          <circle cx="8" cy="8" r="8" className="fill-butter stroke-surface" strokeWidth="1.4" />
          <text x="8" y="11.5" textAnchor="middle" fontSize="10" fontWeight="800" fill="#223026">
            ★
          </text>
        </g>
      )}
    </svg>
  );
};

/**
 * Cozy Campfire SVG for K3 Night Shift Campfire Mode (23:30–07:30)
 */
export const CampfireNightArt: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <circle cx="32" cy="32" r="30" className="fill-coral-soft stroke-coral-border" strokeWidth="1.5" />
    {/* Crescent moon & tiny stars */}
    <path d="M46 15 C42 15 40 19 42 22 C44 25 48 24 49 22 C46 22 45 18 46 15 Z" className="fill-butter" />
    <circle cx="18" cy="18" r="1.6" className="fill-butter" />
    <circle cx="24" cy="13" r="1.2" className="fill-blush" />
    {/* Crossed cozy logs */}
    <rect x="19" y="44" width="26" height="5" rx="2.5" transform="rotate(-10 19 44)" className="fill-sage/75" />
    <rect x="20" y="42" width="26" height="5" rx="2.5" transform="rotate(10 20 42)" className="fill-sage" />
    {/* Soft warm campfire flame */}
    <path d="M32 20 C38 27 41 33 39 39 C37 43 27 43 25 39 C23 33 26 27 32 20 Z" className="fill-coral" />
    <path d="M32 27 C35 31 36 35 35 38 C34 40 30 40 29 38 C28 35 29 31 32 27 Z" className="fill-butter" />
  </svg>
);

/**
 * Lightweight 5-Axis RPG Radar Chart (VOC / GRM / EAR / OUT / ACC)
 */
export const RadarStatsChart: React.FC<{ stats: RpgStats; className?: string }> = ({
  stats,
  className = 'w-full max-w-[240px] mx-auto'
}) => {
  const axes: Array<{ key: keyof RpgStats; label: string }> = [
    { key: 'voc', label: 'VOC' },
    { key: 'grm', label: 'GRM' },
    { key: 'ear', label: 'EAR' },
    { key: 'out', label: 'OUT' },
    { key: 'acc', label: 'ACC' }
  ];
  const cx = 110;
  const cy = 105;
  const maxR = 72;

  const pt = (index: number, pct: number) => {
    const angle = (-90 + index * 72) * (Math.PI / 180);
    const r = (Math.max(8, Math.min(100, pct)) / 100) * maxR;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const ringPoints = (ringPct: number) =>
    axes.map((_, i) => {
      const p = pt(i, ringPct);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');

  const dataPolygon = axes
    .map((ax, i) => {
      const p = pt(i, stats[ax.key]);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg viewBox="0 0 220 210" className={className} role="img" aria-label="5 RPG Stats Radar Chart">
      {[33, 66, 100].map((ring) => (
        <polygon
          key={ring}
          points={ringPoints(ring)}
          fill="none"
          className="stroke-line"
          strokeWidth="1"
          strokeDasharray={ring === 100 ? undefined : '2 2'}
        />
      ))}

      {axes.map((ax, i) => {
        const edge = pt(i, 100);
        const lbl = pt(i, 124);
        return (
          <g key={ax.key}>
            <line x1={cx} y1={cy} x2={edge.x} y2={edge.y} className="stroke-line" strokeWidth="1" />
            <text
              x={lbl.x}
              y={lbl.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-ink font-display font-extrabold text-[10px]"
            >
              {ax.label} {stats[ax.key]}
            </text>
          </g>
        );
      })}

      <polygon points={dataPolygon} className="fill-sage/25 stroke-sage" strokeWidth="2.2" strokeLinejoin="round" />

      {axes.map((ax, i) => {
        const p = pt(i, stats[ax.key]);
        return <circle key={ax.key} cx={p.x} cy={p.y} r="3.4" className="fill-blush stroke-surface" strokeWidth="1.5" />;
      })}
    </svg>
  );
};

/**
 * Clean Inline SVG Line Chart for Dynamic Active Level vs Peak Level (7d / 30d)
 */
export const LevelTrendChart: React.FC<{
  series: Array<{ date: string; shortLabel: string; activeLevel: number; peakLevel: number }>;
}> = ({ series }) => {
  if (series.length === 0) return null;

  const w = 520;
  const h = 155;
  const padL = 34;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const allVals = series.flatMap((d) => [d.activeLevel, d.peakLevel]);
  const rawMin = Math.min(...allVals);
  const rawMax = Math.max(...allVals);
  const minVal = Math.max(0, Math.floor(rawMin - 0.5));
  const maxVal = Math.max(minVal + 2, Math.ceil(rawMax + 0.5));

  const xAt = (idx: number) =>
    series.length === 1 ? padL + plotW / 2 : padL + (idx / (series.length - 1)) * plotW;
  const yAt = (val: number) => padT + plotH - ((val - minVal) / (maxVal - minVal)) * plotH;

  const activePath = series
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(d.activeLevel).toFixed(1)}`)
    .join(' ');
  const peakPath = series
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(d.peakLevel).toFixed(1)}`)
    .join(' ');
  const areaPath = `${activePath} L ${xAt(series.length - 1).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${xAt(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  const labelStep = series.length > 10 ? 5 : 1;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto" role="img" aria-label="Active Level Trend Line Chart">
      {/* Horizontal grid lines */}
      {[0, 0.5, 1].map((frac) => {
        const val = minVal + frac * (maxVal - minVal);
        const y = yAt(val);
        return (
          <g key={frac}>
            <line x1={padL} y1={y} x2={w - padR} y2={y} className="stroke-line" strokeDasharray="3 3" strokeWidth="1" />
            <text x={padL - 6} y={y + 3} textAnchor="end" className="fill-muted font-mono text-[9px]">
              {val.toFixed(1)}
            </text>
          </g>
        );
      })}

      {/* Soft sage area fill under Active Level */}
      <path d={areaPath} className="fill-sage" fillOpacity="0.14" />

      {/* Dashed Butter Peak Level line */}
      <path d={peakPath} fill="none" className="stroke-butter" strokeWidth="1.6" strokeDasharray="4 3" />

      {/* Solid Sage Active Level line */}
      <path d={activePath} fill="none" className="stroke-sage" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />

      {/* Data dots & X-axis labels */}
      {series.map((d, i) => {
        const x = xAt(i);
        const y = yAt(d.activeLevel);
        const showLabel = i === 0 || i === series.length - 1 || i % labelStep === 0;
        const dipped = d.activeLevel < d.peakLevel;
        return (
          <g key={d.date}>
            {(series.length <= 10 || i === series.length - 1) && (
              <circle
                cx={x}
                cy={y}
                r={i === series.length - 1 ? 4.2 : 3}
                className={dipped ? 'fill-coral stroke-surface' : 'fill-sage stroke-surface'}
                strokeWidth="1.5"
              />
            )}
            {showLabel && (
              <text x={x} y={h - 6} textAnchor="middle" className="fill-muted font-mono text-[9px]">
                {d.shortLabel}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};
