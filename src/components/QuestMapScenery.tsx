import React from 'react';
import type { StageId } from '../types/models';

interface QuestMapSceneryProps {
  chapter: StageId;
  isDark: boolean;
}

/**
 * 100% Static Multi-Layered Inline SVG Botanical Scenery for the 3 Quest Map Chapters:
 * - Ch 1 (Foundation Woods): Rolling grass valley, pebble trail, tiny stream, cute forest mushrooms & wildflowers
 * - Ch 2 (Citadel 6.0): Stone bridge, ivy-draped tiled stairs, clock tower silhouette & paper lanterns
 * - Ch 3 (Summit 7.5): Mountain ridges rising through layered cloud tiers, stone archway welcoming sunrise/moon
 */
export const QuestMapScenery: React.FC<QuestMapSceneryProps> = ({ chapter, isDark }) => {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl" aria-hidden="true">
      {/* CHAPTER 1: RỪNG NỀN TẢNG — Valley, stream, mushrooms & wildflowers */}
      {chapter === 1 && (
        <>
          <svg viewBox="0 0 600 180" preserveAspectRatio="none" className="absolute top-0 inset-x-0 w-full h-36 opacity-50">
            <path d="M0 95 Q130 42 280 88 T600 72 L600 0 L0 0 Z" className="fill-sage" fillOpacity="0.14" />
            <path d="M0 54 Q180 18 350 56 T600 38 L600 0 L0 0 Z" className="fill-sage" fillOpacity="0.1" />
            {/* Winding brook ribbon */}
            <path d="M510 0 Q460 55 520 115 T470 180" fill="none" className="stroke-sage" strokeOpacity="0.2" strokeWidth="14" strokeLinecap="round" />
          </svg>

          <svg viewBox="0 0 600 140" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-28 opacity-65">
            <path d="M0 140 L0 72 Q150 32 320 68 T600 58 L600 140 Z" className="fill-sage" fillOpacity="0.15" />
            <path d="M0 140 L0 95 Q210 68 410 96 T600 84 L600 140 Z" className="fill-sage" fillOpacity="0.22" />
            {/* Forest mushroom cluster on left */}
            <g transform="translate(56, 84)">
              <rect x="7" y="12" width="6" height="10" rx="2" className="fill-surface" />
              <path d="M2 14 C2 5 18 5 18 14 Z" className="fill-coral" fillOpacity="0.85" />
              <circle cx="8" cy="10" r="1.5" className="fill-surface" />
              <circle cx="13" cy="11" r="1.2" className="fill-surface" />
            </g>
            {/* Wildflowers on right */}
            <circle cx="510" cy="84" r="4.5" className="fill-blush" fillOpacity="0.8" />
            <circle cx="526" cy="92" r="3.5" className="fill-butter" fillOpacity="0.85" />
            <circle cx="542" cy="82" r="3.8" className="fill-blush" fillOpacity="0.7" />
            {/* Pebble stepping dots */}
            <ellipse cx="290" cy="114" rx="10" ry="4" className="fill-surface" fillOpacity="0.65" />
            <ellipse cx="322" cy="104" rx="8" ry="3.5" className="fill-surface" fillOpacity="0.55" />
          </svg>
        </>
      )}

      {/* CHAPTER 2: THÀNH TRÌ 6.0 — Stone bridge, ivy stairs, clock tower & paper lanterns */}
      {chapter === 2 && (
        <>
          <svg viewBox="0 0 600 190" preserveAspectRatio="none" className="absolute top-0 inset-x-0 w-full h-40 opacity-50">
            {/* Citadel battlements + clock tower silhouette */}
            <path
              d="M0 0 H600 V58 H535 V40 H505 V58 H475 V40 H445 V58 H335 V18 L300 4 L265 18 V58 H155 V40 H125 V58 H95 V40 H65 V58 H0 Z"
              className="fill-sage"
              fillOpacity="0.16"
            />
            <circle cx="300" cy="36" r="10" className="fill-surface stroke-butter" fillOpacity="0.85" strokeWidth="1.8" />
            <line x1="300" y1="36" x2="300" y2="30" className="stroke-ink" strokeOpacity="0.6" strokeWidth="1.5" />
            <line x1="300" y1="36" x2="305" y2="36" className="stroke-ink" strokeOpacity="0.6" strokeWidth="1.5" />
            {/* Hanging paper lanterns */}
            <line x1="88" y1="58" x2="88" y2="76" className="stroke-butter-deep" strokeOpacity="0.6" strokeWidth="1.5" />
            <ellipse cx="88" cy="84" rx="8" ry="10" className="fill-butter stroke-coral" fillOpacity="0.75" strokeOpacity="0.6" strokeWidth="1.2" />
            <line x1="512" y1="58" x2="512" y2="76" className="stroke-butter-deep" strokeOpacity="0.6" strokeWidth="1.5" />
            <ellipse cx="512" cy="84" rx="8" ry="10" className="fill-butter stroke-coral" fillOpacity="0.75" strokeOpacity="0.6" strokeWidth="1.2" />
            {/* Trailing ivy */}
            <path d="M116 58 Q110 88 126 112" fill="none" className="stroke-sage" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M484 58 Q492 90 474 114" fill="none" className="stroke-sage" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
          </svg>

          {/* Ancient stone bridge & tiled steps at bottom */}
          <svg viewBox="0 0 600 140" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-28 opacity-65">
            <path d="M0 104 Q180 78 360 104 T600 94 L600 140 L0 140 Z" className="fill-sage" fillOpacity="0.18" />
            <path d="M178 140 Q300 48 422 140" fill="none" className="stroke-butter" strokeOpacity="0.55" strokeWidth="12" strokeLinecap="round" />
            <path d="M202 140 Q300 68 398 140" fill="none" className="stroke-surface" strokeOpacity="0.85" strokeWidth="4" />
          </svg>
        </>
      )}

      {/* CHAPTER 3: ĐỈNH 7.5 — Layered cloud mountains & stone summit archway */}
      {chapter === 3 && (
        <>
          <svg viewBox="0 0 600 190" preserveAspectRatio="none" className="absolute top-0 inset-x-0 w-full h-40 opacity-55">
            <circle cx="300" cy="48" r="30" className="fill-butter" fillOpacity={isDark ? 0.24 : 0.3} />
            <path d="M0 165 L140 62 L260 138 L370 46 L500 130 L600 76 L600 0 L0 0 Z" className="fill-blush" fillOpacity="0.12" />
            {/* Stone summit archway silhouette */}
            <rect x="266" y="42" width="68" height="6" rx="2" className="fill-coral" fillOpacity="0.55" />
            <rect x="276" y="48" width="6" height="34" className="fill-coral" fillOpacity="0.45" />
            <rect x="318" y="48" width="6" height="34" className="fill-coral" fillOpacity="0.45" />
          </svg>

          <svg viewBox="0 0 600 140" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-28 opacity-65">
            <path d="M0 140 L95 66 L195 112 L310 52 L440 108 L545 64 L600 96 L600 140 Z" className="fill-sage" fillOpacity="0.18" />
            <ellipse cx="145" cy="112" rx="88" ry="20" className="fill-surface" fillOpacity="0.8" />
            <ellipse cx="450" cy="116" rx="96" ry="22" className="fill-surface" fillOpacity="0.8" />
          </svg>
        </>
      )}
    </div>
  );
};

/** Static blooming flower badge for Cleared Quest Map nodes */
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

/** Static withered dry leaf & moss badge for Rusty Quest Map nodes */
export const RustyWitheredBadge: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
    <circle cx="12" cy="12" r="11" className="fill-coral-soft stroke-coral" strokeWidth="1.5" />
    <path d="M7 15 C10 10 14 9 17 8 C16 12 13 16 7 15 Z" className="fill-coral" />
    <path d="M8 16 C11 13 13 12 16 9" className="stroke-surface" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);
