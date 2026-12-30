import React from 'react';
import type { ResolvedAtmosphere } from '../types/models';

interface NatureAtmosphereBackdropProps {
  atmosphere: ResolvedAtmosphere;
  /** True ONLY when Motion is ON, not low-battery, tab is visible, and NOT inside an active study lock */
  activeMotion: boolean;
  /** True when user is inside SRS, Grammar, Dictation, IPA, Speaking, Writing, or Zen Mode */
  studyLocked: boolean;
}

const MORNING_MOTES = [
  { top: '14%', left: '72%', size: 5, delay: '0s', dur: '13s' },
  { top: '24%', left: '84%', size: 4, delay: '2.5s', dur: '15s' },
  { top: '36%', left: '65%', size: 3.5, delay: '4.2s', dur: '12s' },
  { top: '19%', left: '54%', size: 4.5, delay: '1.3s', dur: '14s' },
  { top: '44%', left: '88%', size: 3, delay: '6s', dur: '16s' }
];

const GOLDEN_MOTES = [
  { top: '16%', left: '76%', size: 5, delay: '0.4s', dur: '13s' },
  { top: '28%', left: '86%', size: 4, delay: '3.1s', dur: '14s' },
  { top: '22%', left: '62%', size: 3.5, delay: '1.8s', dur: '15s' },
  { top: '40%', left: '78%', size: 4, delay: '5.0s', dur: '12s' }
];

const NIGHT_STARS = [
  { top: '8%', left: '18%', r: 1.8, delay: '0s', dur: '7s' },
  { top: '14%', left: '34%', r: 1.4, delay: '2.2s', dur: '8.5s' },
  { top: '10%', left: '58%', r: 1.6, delay: '1.1s', dur: '6.5s' },
  { top: '18%', left: '73%', r: 1.3, delay: '3.6s', dur: '8s' },
  { top: '7%', left: '84%', r: 1.9, delay: '4.5s', dur: '7.2s' }
];

const NIGHT_FIREFLIES = [
  { top: '28%', left: '22%', size: 5, delay: '0s', dur: '11s' },
  { top: '46%', left: '78%', size: 4.5, delay: '2.6s', dur: '10s' },
  { top: '64%', left: '15%', size: 4, delay: '4.4s', dur: '12s' },
  { top: '34%', left: '88%', size: 4.5, delay: '1.5s', dur: '9.5s' },
  { top: '74%', left: '82%', size: 3.5, delay: '5.2s', dur: '11.5s' }
];

/**
 * Pure CSS + Lightweight Inline SVG Living Botanical Atmosphere layer.
 * - Completely unmounts all animated rays/particles in Eco Mode OR during Auto-Zen Study Lock
 *   so CPU/GPU rest 100% and active study pages remain flat & distraction-free.
 */
export const NatureAtmosphereBackdrop: React.FC<NatureAtmosphereBackdropProps> = ({
  atmosphere,
  activeMotion,
  studyLocked
}) => {
  // Eco Mode OR Auto-Zen Study Lock -> unmount animated DOM nodes completely!
  if (!activeMotion || studyLocked) {
    return null;
  }

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {/* 1. MORNING SUN (Komorebi sunlight rays + soft botanical canopy silhouette + 5 sun motes) */}
      {atmosphere === 'morning' && (
        <>
          {/* Soft botanical leaf silhouettes tucked along top-right canopy */}
          <svg
            viewBox="0 0 320 140"
            className="absolute top-0 right-0 w-72 sm:w-96 h-auto opacity-[0.11] text-sage"
            fill="currentColor"
          >
            <path d="M320 0 H140 C168 32 204 42 238 30 C216 58 242 84 282 72 C266 96 290 120 320 112 Z" />
            <path d="M268 0 C252 24 224 34 202 22 C226 12 244 4 268 0 Z" opacity="0.7" />
            <ellipse cx="292" cy="48" rx="22" ry="9" transform="rotate(-24 292 48)" opacity="0.6" />
          </svg>

          {/* 3 Diagonal Komorebi sunbeams (10–14% opacity, gentle 12–14s breath) */}
          <div
            className="animate-komorebi absolute -top-24 right-[6%] w-40 h-[520px] rounded-full"
            style={{
              background: 'linear-gradient(180deg, rgba(247, 224, 152, 0.72) 0%, rgba(247, 224, 152, 0) 100%)',
              animationDuration: '12s'
            }}
          />
          <div
            className="animate-komorebi absolute -top-28 right-[24%] w-28 h-[460px] rounded-full"
            style={{
              background: 'linear-gradient(180deg, rgba(235, 220, 165, 0.6) 0%, rgba(235, 220, 165, 0) 100%)',
              animationDuration: '14s',
              animationDelay: '2.5s'
            }}
          />
          <div
            className="animate-komorebi absolute -top-20 right-[-2%] w-24 h-[380px] rounded-full"
            style={{
              background: 'linear-gradient(180deg, rgba(212, 232, 206, 0.65) 0%, rgba(212, 232, 206, 0) 100%)',
              animationDuration: '11s',
              animationDelay: '4s'
            }}
          />

          {/* 5 Floating Sunlit Dust Motes */}
          {MORNING_MOTES.map((m, idx) => (
            <span
              key={idx}
              className="animate-dust absolute rounded-full"
              style={{
                top: m.top,
                left: m.left,
                width: `${m.size}px`,
                height: `${m.size}px`,
                backgroundColor: 'rgba(222, 184, 102, 0.72)',
                animationDelay: m.delay,
                animationDuration: m.dur
              }}
            />
          ))}
        </>
      )}

      {/* 2. GOLDEN HOUR (Warm honey-amber slanted beams + soft dusk motes) */}
      {atmosphere === 'golden' && (
        <>
          <svg
            viewBox="0 0 320 140"
            className="absolute top-0 right-0 w-72 sm:w-96 h-auto opacity-[0.11] text-blush"
            fill="currentColor"
          >
            <path d="M320 0 H150 C178 30 212 40 245 28 C228 58 250 86 286 74 C272 96 294 118 320 112 Z" />
          </svg>

          <div
            className="animate-komorebi absolute -top-24 right-[4%] w-48 h-[520px] rounded-full"
            style={{
              background: 'linear-gradient(180deg, rgba(242, 184, 128, 0.72) 0%, rgba(242, 184, 128, 0) 100%)',
              animationDuration: '13s'
            }}
          />
          <div
            className="animate-komorebi absolute -top-24 right-[22%] w-32 h-[440px] rounded-full"
            style={{
              background: 'linear-gradient(180deg, rgba(232, 165, 174, 0.55) 0%, rgba(232, 165, 174, 0) 100%)',
              animationDuration: '14s',
              animationDelay: '3s'
            }}
          />

          {GOLDEN_MOTES.map((m, idx) => (
            <span
              key={idx}
              className="animate-dust absolute rounded-full"
              style={{
                top: m.top,
                left: m.left,
                width: `${m.size}px`,
                height: `${m.size}px`,
                backgroundColor: 'rgba(242, 184, 128, 0.75)',
                animationDelay: m.delay,
                animationDuration: m.dur
              }}
            />
          ))}
        </>
      )}

      {/* 3. STARRY FOREST (Minimal crescent moon + 5 slow twinkling stars + 5 warm fireflies) */}
      {atmosphere === 'night' && (
        <>
          {/* Minimalist Crescent Moon in upper right */}
          <svg
            viewBox="0 0 64 64"
            className="absolute top-5 right-6 sm:right-10 w-10 h-10 opacity-45 text-butter"
            fill="currentColor"
          >
            <path d="M38 12 C27 14 21 25 24 36 C27 46 38 51 48 48 C39 50 32 43 31 34 C30 25 33 17 38 12 Z" />
          </svg>

          {/* 5 Slow Twinkling Stars (6.5–8.5s) */}
          {NIGHT_STARS.map((st, idx) => (
            <span
              key={idx}
              className="animate-star absolute rounded-full bg-butter"
              style={{
                top: st.top,
                left: st.left,
                width: `${st.r * 2}px`,
                height: `${st.r * 2}px`,
                animationDelay: st.delay,
                animationDuration: st.dur
              }}
            />
          ))}

          {/* 5 Warm Golden-Amber Fireflies (opacity 0.25–0.6) */}
          {NIGHT_FIREFLIES.map((ff, idx) => (
            <span
              key={idx}
              className="animate-firefly absolute rounded-full"
              style={{
                top: ff.top,
                left: ff.left,
                width: `${ff.size}px`,
                height: `${ff.size}px`,
                backgroundColor: 'rgba(235, 198, 120, 0.85)',
                boxShadow: '0 0 8px 2px rgba(235, 198, 120, 0.35)',
                animationDelay: ff.delay,
                animationDuration: ff.dur
              }}
            />
          ))}
        </>
      )}
    </div>
  );
};
