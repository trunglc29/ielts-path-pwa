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
 * Evolving Cute Scholar Sprout Avatar SVG (4 tiers by Active Level)
 * with dynamic expression: 'radiant' (blooming) | 'steady' | 'droopy' (HP < 50% or Rusty nodes).
 */
export const ScholarAvatarArt: React.FC<{
  level: number;
  mood?: 'radiant' | 'steady' | 'droopy';
  className?: string;
}> = ({ level, mood = 'steady', className = 'w-16 h-16' }) => {
  const { tier } = getScholarAvatarTier(level);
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
            : tier >= 4
              ? 'fill-butter-soft stroke-butter-border'
              : tier >= 3
                ? 'fill-blush-soft stroke-blush-border'
                : 'fill-sage-soft stroke-sage-border'
        }
        strokeWidth="2"
      />

      {/* Radiant sparkles */}
      {isRadiant && (
        <g>
          <circle cx="14" cy="18" r="2.2" className="fill-butter" />
          <circle cx="58" cy="16" r="2.4" className="fill-blush" />
          <circle cx="60" cy="48" r="1.8" className="fill-sage" />
        </g>
      )}

      {/* Cute little round sprout-scholar body */}
      <circle cx="36" cy="43" r="16" className="fill-surface stroke-sage" strokeWidth="2.2" />
      {/* Rosy cheeks */}
      <circle cx="27" cy="45" r="2.5" className="fill-blush/55" />
      <circle cx="45" cy="45" r="2.5" className="fill-blush/55" />

      {/* Eyes & Expression */}
      {isDroopy ? (
        <>
          <path d="M28 41 Q30 43 32 41" className="stroke-ink" strokeWidth="2" strokeLinecap="round" />
          <path d="M40 41 Q42 43 44 41" className="stroke-ink" strokeWidth="2" strokeLinecap="round" />
          <path d="M33 48 Q36 46 39 48" className="stroke-coral" strokeWidth="1.8" strokeLinecap="round" />
          {/* Tiny sweat drop */}
          <path d="M53 35 C53 35 56 38 56 40 C56 41.7 54.7 43 53 43 C51.3 43 50 41.7 50 40 C50 38 53 35 53 35 Z" className="fill-coral/80" />
        </>
      ) : (
        <>
          <circle cx="30" cy="41" r="2.1" className="fill-ink" />
          <circle cx="42" cy="41" r="2.1" className="fill-ink" />
          <path
            d={isRadiant ? 'M32 46 Q36 51 40 46' : 'M33 46.5 Q36 49 39 46.5'}
            className="stroke-sage"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      )}

      {/* Tier 1 (Lv 1–100): Hạt Mầm Sương Mai — Morning Dew Seed */}
      {tier === 1 && (
        <g transform={isDroopy ? 'rotate(12 36 27)' : undefined}>
          <ellipse cx="36" cy="23" rx="6" ry="4.5" transform="rotate(-12 36 23)" className="fill-butter stroke-butter-deep" strokeWidth="1.4" />
          <path d="M44 15 C44 15 47 18.5 47 20.5 C47 22 45.7 23 44 23 C42.3 23 41 22 41 20.5 C41 18.5 44 15 44 15 Z" className="fill-sage" fillOpacity="0.85" />
        </g>
      )}

      {/* Tier 2 (Lv 101–250): Chồi Non Rừng Xanh — Green Forest Sprout */}
      {tier === 2 && (
        <g transform={isDroopy ? 'rotate(10 36 27)' : undefined}>
          <path d="M36 27 V18" className="stroke-sage" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M36 22 C27 21 25 14 31 12 C35 12 36 18 36 22 Z" className="fill-sage" />
          <path d="M36 20 C44 19 46 13 40 12 C37 12 36 16 36 20 Z" className="fill-sage" fillOpacity="0.85" />
        </g>
      )}

      {/* Tier 3 (Lv 251–400): Tán Cây Trưởng Thành — Mature Canopy */}
      {tier === 3 && (
        <g>
          <path d="M36 28 V22" className="stroke-butter-deep" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="27" cy="22" r="7" className="fill-sage" />
          <circle cx="45" cy="22" r="7" className="fill-sage" />
          <circle cx="36" cy="17" r="8.5" className="fill-sage" />
          <circle cx="36" cy="15" r="2.2" className="fill-butter" />
        </g>
      )}

      {/* Tier 4 (Lv 401–600): Cổ Thụ Nở Hoa — Blooming Ancient Tree (Main Goal 7.5) */}
      {tier === 4 && (
        <g>
          <path d="M36 29 V21" className="stroke-butter-deep" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="25" cy="22" r="7.5" className="fill-sage" />
          <circle cx="47" cy="22" r="7.5" className="fill-sage" />
          <circle cx="36" cy="16" r="9.5" className="fill-sage" />
          {/* Blooming blossoms */}
          <circle cx="24" cy="19" r="3" className="fill-blush" />
          <circle cx="36" cy="12" r="3.2" className="fill-blush" />
          <circle cx="47" cy="20" r="2.8" className="fill-blush" />
          <circle cx="36" cy="12" r="1.2" className="fill-butter" />
        </g>
      )}

      {/* Tier 5 (Lv 601–800): Rừng Nguyên Sinh — Primeval Forest (Expansion) */}
      {tier === 5 && (
        <g>
          <circle cx="36" cy="17" r="13" className="fill-butter" fillOpacity="0.2" />
          <path d="M22 28 L27 16 L32 28 Z" className="fill-sage" fillOpacity="0.85" />
          <path d="M40 28 L45 16 L50 28 Z" className="fill-sage" fillOpacity="0.85" />
          <path d="M28 27 L36 10 L44 27 Z" className="fill-sage stroke-butter" strokeWidth="1.2" />
          <circle cx="36" cy="10" r="2.6" className="fill-butter" />
        </g>
      )}

      {/* Tier 6 (Lv 801–999): Thánh Thụ Vĩnh Hằng — Eternal Sacred Tree (IELTS 9.0) */}
      {tier === 6 && (
        <g>
          <circle cx="36" cy="18" r="14" fill="none" className="stroke-butter" strokeWidth="1.8" strokeDasharray="3 2" />
          <circle cx="25" cy="21" r="7.5" className="fill-sage" />
          <circle cx="47" cy="21" r="7.5" className="fill-sage" />
          <circle cx="36" cy="15" r="9.5" className="fill-sage stroke-butter" strokeWidth="1.4" />
          {/* Golden sacred fruits & star crown */}
          <circle cx="26" cy="20" r="2.4" className="fill-butter" />
          <circle cx="46" cy="20" r="2.4" className="fill-butter" />
          <polygon points="36,6 38,11 43,11.5 39.2,14.5 40.3,19 36,16.6 31.7,19 32.8,14.5 29,11.5 34,11" className="fill-butter" />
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
