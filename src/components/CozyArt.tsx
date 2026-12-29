import React from 'react';
import { CloudSun, Coffee, MoonStar, Sun } from 'lucide-react';
import type { ShiftCode } from '../types/models';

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
 * Tiny CSS-only pastel spark burst (< 600ms) fired only when finishing the full daily session.
 */
export const CelebrationSparks: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;
  const dots = [
    { tx: '-42px', ty: '-34px', color: 'bg-sage' },
    { tx: '44px', ty: '-32px', color: 'bg-blush' },
    { tx: '-50px', ty: '8px', color: 'bg-butter' },
    { tx: '50px', ty: '10px', color: 'bg-sage' },
    { tx: '-18px', ty: '-48px', color: 'bg-blush' },
    { tx: '20px', ty: '-46px', color: 'bg-butter' },
    { tx: '-26px', ty: '36px', color: 'bg-coral' },
    { tx: '28px', ty: '34px', color: 'bg-blush' }
  ];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {dots.map((d, idx) => (
        <span
          key={idx}
          className={`spark-dot ${d.color}`}
          style={{ '--tx': d.tx, '--ty': d.ty } as React.CSSProperties}
        />
      ))}
    </div>
  );
};
