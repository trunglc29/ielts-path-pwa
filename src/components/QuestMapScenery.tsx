import React from 'react';
import type { ResolvedAtmosphere, StageId } from '../types/models';

interface QuestMapSceneryProps {
  chapter: StageId;
  atmosphere: ResolvedAtmosphere;
}

/**
 * Lightweight Inline SVG Living Botanical Scenery Backdrop for the 3 Quest Map Chapters:
 * - Ch 1 (Foundation Woods): Soft grass hills, winding pebble path, bushes & wildflowers
 * - Ch 2 (Citadel 6.0): Stone bridge over a gentle pastel stream & ivy-draped archway
 * - Ch 3 (Summit 7.5): Mountain ridges rising above soft mist clouds under sunrise / starry sky
 */
export const QuestMapScenery: React.FC<QuestMapSceneryProps> = ({ chapter, atmosphere }) => {
  const isNight = atmosphere === 'night';
  const isGolden = atmosphere === 'golden';

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl" aria-hidden="true">
      {/* CHAPTER 1: RỪNG NỀN TẢNG — Rolling sage grass hills, bushes & wildflowers */}
      {chapter === 1 && (
        <>
          <svg viewBox="0 0 600 180" preserveAspectRatio="none" className="absolute top-0 inset-x-0 w-full h-36 opacity-50">
            <path
              d="M0 95 Q130 45 280 88 T600 72 L600 0 L0 0 Z"
              className={isNight ? 'fill-sage/12' : isGolden ? 'fill-butter/12' : 'fill-sage/14'}
            />
            <path
              d="M0 54 Q180 18 350 56 T600 38 L600 0 L0 0 Z"
              className={isNight ? 'fill-sage/18' : 'fill-sage/10'}
            />
          </svg>

          {/* Bottom soft grass hill + tiny bushes & blush wildflowers */}
          <svg viewBox="0 0 600 140" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-28 opacity-65">
            <path d="M0 140 L0 72 Q150 32 320 68 T600 58 L600 140 Z" className="fill-sage/15" />
            <path d="M0 140 L0 95 Q210 68 410 96 T600 84 L600 140 Z" className="fill-sage/22" />
            {/* Tiny pastel wildflowers */}
            <circle cx="72" cy="86" r="4" className="fill-blush/70" />
            <circle cx="84" cy="92" r="3" className="fill-butter/75" />
            <circle cx="515" cy="82" r="4" className="fill-blush/70" />
            <circle cx="530" cy="88" r="3.2" className="fill-butter/75" />
            {/* Cozy rounded bush tufts */}
            <ellipse cx="42" cy="108" rx="28" ry="16" className="fill-sage/30" />
            <ellipse cx="556" cy="106" rx="32" ry="18" className="fill-sage/30" />
          </svg>
        </>
      )}

      {/* CHAPTER 2: THÀNH TRÌ 6.0 — Stone bridge, pastel stream & ivy-covered citadel arches */}
      {chapter === 2 && (
        <>
          <svg viewBox="0 0 600 180" preserveAspectRatio="none" className="absolute top-0 inset-x-0 w-full h-36 opacity-55">
            {/* Soft citadel battlement silhouette */}
            <path
              d="M0 0 H600 V58 H535 V40 H505 V58 H475 V40 H445 V58 H155 V40 H125 V58 H95 V40 H65 V58 H0 Z"
              className={isNight ? 'fill-sage/16' : 'fill-blush/12'}
            />
            {/* Hanging pastel ivy vines */}
            <path d="M82 58 Q76 84 90 104" fill="none" className="stroke-sage/45" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M518 58 Q526 88 510 112" fill="none" className="stroke-sage/45" strokeWidth="2.5" strokeLinecap="round" />
          </svg>

          {/* Gentle pastel stream & stone bridge arch at bottom */}
          <svg viewBox="0 0 600 140" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-28 opacity-65">
            <path d="M0 102 Q180 76 360 102 T600 94 L600 140 L0 140 Z" className="fill-sage/16" />
            {/* Stone bridge arch */}
            <path d="M190 140 Q300 54 410 140" fill="none" className="stroke-butter/45" strokeWidth="10" strokeLinecap="round" />
            <path d="M210 140 Q300 72 390 140" fill="none" className="stroke-surface/80" strokeWidth="4" />
          </svg>
        </>
      )}

      {/* CHAPTER 3: ĐỈNH 7.5 — Mountain peaks & pastel mist clouds under sunrise/stars */}
      {chapter === 3 && (
        <>
          <svg viewBox="0 0 600 190" preserveAspectRatio="none" className="absolute top-0 inset-x-0 w-full h-40 opacity-55">
            {/* Soft sunrise / moon glow */}
            <circle
              cx="300"
              cy="52"
              r="34"
              className={isNight ? 'fill-butter/20' : 'fill-butter/28'}
            />
            {/* Mountain peaks */}
            <path d="M0 165 L140 62 L260 138 L370 46 L500 130 L600 76 L600 0 L0 0 Z" className="fill-blush/10" />
          </svg>

          <svg viewBox="0 0 600 140" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-28 opacity-70">
            <path d="M0 140 L95 66 L195 112 L310 52 L440 108 L545 64 L600 96 L600 140 Z" className="fill-sage/15" />
            {/* Soft pastel mist clouds */}
            <ellipse cx="140" cy="112" rx="84" ry="20" className="fill-surface/75" />
            <ellipse cx="450" cy="116" rx="96" ry="22" className="fill-surface/75" />
          </svg>
        </>
      )}
    </div>
  );
};

/** Tiny decorative blooming flower / sprout badge for Cleared Quest Map nodes */
export const ClearedBloomBadge: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
    <circle cx="12" cy="12" r="11" className="fill-surface stroke-sage-border" strokeWidth="1.5" />
    <path d="M12 18 V11" className="stroke-sage" strokeWidth="2" strokeLinecap="round" />
    <circle cx="12" cy="8.5" r="2.3" className="fill-blush" />
    <circle cx="9.2" cy="10.2" r="2" className="fill-blush/85" />
    <circle cx="14.8" cy="10.2" r="2" className="fill-blush/85" />
    <circle cx="12" cy="10.2" r="1.4" className="fill-butter" />
  </svg>
);

/** Tiny withered vine / dry leaf badge for Rusty Quest Map nodes */
export const RustyWitheredBadge: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
    <circle cx="12" cy="12" r="11" className="fill-coral-soft stroke-coral" strokeWidth="1.5" />
    <path d="M7 15 C10 10 14 9 17 8 C16 12 13 16 7 15 Z" className="fill-coral" />
    <path d="M8 16 C11 13 13 12 16 9" className="stroke-surface" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);
