import React, { useEffect, useRef } from 'react';
import type { ShiftCode, SkinMode } from '../types/models';
import { getScholarAvatarTier } from '../utils/rpgEngine';
import { getWarriorAvatarTier } from '../utils/botanicalThemes';
import { getCultivationRealm } from '../data/rtocCultivationData';

/* ============================================================================
   LAYER 5: ISOLATED CANVAS PARTICLE OVERLAY (Zero React Re-renders!)
   - Runs ONLY when motionEnabled === true AND !frozen (Auto-Zen Freeze!)
   - Strictly zero blue/cyan/pure-black particles:
     * NATURE: sun motes / pastel pink petals (#F497B0) / golden fireflies (#E5BE67)
     * WARRIOR: rising warm orange-gold embers (#FF784E / #E5A94C)
     * CULTIVATION: drifting celestial gold (#D6A85C) & emerald-jade (#66B58B) spirit qi
   ============================================================================ */
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
  color: string;
}

export const Layer5ParticleCanvas: React.FC<{
  skinMode: SkinMode;
  isDark: boolean;
  enabled: boolean;
  frozen: boolean;
  celebrate?: boolean;
}> = React.memo(({ skinMode, isDark, enabled, frozen, celebrate = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !enabled || frozen) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const width = (canvas.width = canvas.offsetWidth || 640);
    const height = (canvas.height = canvas.offsetHeight || 168);

    const palette =
      skinMode === 'botanical'
        ? isDark
          ? ['#E5BE67', '#72C496', '#F497B0']
          : ['#F497B0', '#EF8585', '#E5B454']
        : skinMode === 'warrior'
          ? ['#FF784E', '#E5A94C', '#F26B4E']
          : isDark
            ? ['#D6A85C', '#66B58B', '#B984C4']
            : ['#C68B2C', '#2C7A5B', '#E5B85C'];

    const count = celebrate ? 24 : 16;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: skinMode === 'warrior' ? (Math.random() - 0.5) * 0.35 : (Math.random() - 0.35) * 0.32,
      vy:
        skinMode === 'warrior'
          ? -(0.35 + Math.random() * 0.55)
          : skinMode === 'cultivation'
            ? -(0.18 + Math.random() * 0.32)
            : isDark
              ? (Math.random() - 0.5) * 0.25
              : 0.16 + Math.random() * 0.26,
      r: 1.6 + Math.random() * 2.1,
      alpha: 0.35 + Math.random() * 0.45,
      phase: i * 0.9,
      color: palette[i % palette.length]
    }));

    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(48, now - lastTs) / 16.67;
      lastTs = now;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.phase += 0.025 * dt;
        p.x += (p.vx + Math.sin(p.phase) * 0.18) * dt;
        p.y += p.vy * dt;

        if (p.y < -8) {
          p.y = height + 6;
          p.x = Math.random() * width;
        } else if (p.y > height + 8) {
          p.y = -6;
          p.x = Math.random() * width;
        }
        if (p.x < -8) p.x = width + 6;
        if (p.x > width + 8) p.x = -6;

        const twinkle = 0.65 + 0.35 * Math.sin(p.phase * 1.4);
        ctx.globalAlpha = p.alpha * twinkle;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        if (skinMode === 'botanical' && !isDark && p.r > 2.6) {
          // Soft petal oval
          ctx.ellipse(p.x, p.y, p.r * 1.35, p.r * 0.72, p.phase, 0, Math.PI * 2);
        } else {
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [skinMode, isDark, enabled, frozen, celebrate]);

  if (!enabled || frozen) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 w-full h-full z-[5]"
      aria-hidden="true"
    />
  );
});

/* ============================================================================
   5-LAYER LANDSCAPE BANNER (Synced with ShiftHealth — Zero Blue, Zero Pure Black)
   Layers:
     1. Sky & Celestial Light Gradient (brightens warmly on isDailyGoalDone)
     2. Distant Hills / Mountains
     3. Foreground Ground (Mound + Wildflowers / Eastern Sword-Planted Earth / Sumeru Cloud Terrace)
     4. Central Evolving Subject (9-Tier Nature / 9-Tier Eastern Warrior / 17-Realm Cultivation)
     5. Optional Layer-5 Canvas Particles (Auto-Frozen when studying or motionEnabled=false)
   ============================================================================ */
export const LayeredLandscapeBanner: React.FC<{
  skinMode: SkinMode;
  isDark: boolean;
  shift: ShiftCode;
  level: number;
  isDailyGoalDone: boolean;
  motionEnabled: boolean;
  zenMode: boolean;
  badge?: string;
  title: string;
  subtitle: string;
}> = ({
  skinMode,
  isDark,
  shift,
  level,
  isDailyGoalDone,
  motionEnabled,
  zenMode,
  badge,
  title,
  subtitle
}) => {
  const skyGradId = `sky-${skinMode}-${isDark ? 'd' : 'l'}`;
  const natureTier = getScholarAvatarTier(level).tier;
  const warriorTier = getWarriorAvatarTier(level).tier;
  const cultVisualTier = getCultivationRealm(level).visualTier;

  // Exact Sky Gradients from Spec (Zero blue/cyan/pure-black)
  const skyStops: [string, string] =
    skinMode === 'botanical'
      ? isDark
        ? ['#1A2E24', '#253F31']
        : ['#E6F4E4', '#FFF8E5']
      : skinMode === 'warrior'
        ? isDark
          ? ['#2B1418', '#471A1F']
          : ['#FCE9E0', '#F4C8B8']
        : isDark
          ? ['#281D31', '#3E293B']
          : ['#F7F1E1', '#E8F2E8'];

  const hillFar =
    skinMode === 'botanical'
      ? isDark
        ? '#233E2F'
        : '#C4E8C9'
      : skinMode === 'warrior'
        ? isDark
          ? '#3A1A1E'
          : '#E8B8A8'
        : isDark
          ? '#352640'
          : '#D5E5D6';

  const hillNear =
    skinMode === 'botanical'
      ? isDark
        ? '#1D3528'
        : '#A1DAAC'
      : skinMode === 'warrior'
        ? isDark
          ? '#2F1518'
          : '#D89E8E'
        : isDark
          ? '#2B1F34'
          : '#BED8C4';

  const goalBoost = isDailyGoalDone ? 0.24 : 0;

  return (
    <div
      className={`relative overflow-hidden border border-line bg-surface shadow-cozy card-ambient-top ${
        skinMode === 'warrior' ? 'rounded-xl warrior-tactical-card' : skinMode === 'cultivation' ? 'rounded-2xl cultivation-jade-card' : 'rounded-3xl'
      }`}
    >
      <svg
        viewBox="0 0 640 168"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-36 sm:h-40 block"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={skyGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={skyStops[0]} />
            <stop offset="100%" stopColor={skyStops[1]} />
          </linearGradient>
        </defs>

        {/* LAYER 1: Sky & Celestial Light */}
        <rect width="640" height="168" fill={`url(#${skyGradId})`} />
        {isDark || shift === 'K3' ? (
          <g>
            {/* Warm golden crescent moon + gentle warm halo */}
            <circle cx="536" cy="40" r={isDailyGoalDone ? 44 : 32} fill="#E5BE67" fillOpacity={0.14 + goalBoost * 0.45} />
            <path d="M532 24 A16 16 0 1 0 552 44 A13 13 0 1 1 532 24 Z" fill="#E5BE67" fillOpacity="0.88" />
            <circle cx="430" cy="24" r="1.6" fill="#E5BE67" fillOpacity="0.65" />
            <circle cx="478" cy="18" r="2" fill="#E5BE67" fillOpacity="0.78" />
            <circle cx="596" cy="28" r="1.8" fill="#E5BE67" fillOpacity="0.72" />
          </g>
        ) : (
          <g>
            {/* Warm sun halo (brighter & fuller when daily goal is done!) */}
            <circle cx="534" cy="44" r={isDailyGoalDone ? 56 : 42} fill="#E5A94C" fillOpacity={0.16 + goalBoost * 0.5} />
            <circle cx="534" cy="44" r="22" fill="#F2C86B" fillOpacity={0.55 + goalBoost * 0.3} />
          </g>
        )}

        {/* LAYER 2: Distant Hills / Mountains */}
        {skinMode === 'botanical' && (
          <g>
            <path d="M0 124 Q160 80 330 116 T640 94 L640 168 L0 168 Z" fill={hillFar} />
            <path d="M0 142 Q220 108 420 132 T640 112 L640 168 L0 168 Z" fill={hillNear} />
          </g>
        )}

        {skinMode === 'warrior' && (
          <g>
            <path d="M0 130 L120 96 L245 122 L385 82 L510 114 L640 78 L640 168 L0 168 Z" fill={hillFar} />
            {/* Distant Eastern watchtower with curved tiled eaves */}
            <g transform="translate(572, 62)">
              <rect x="6" y="16" width="32" height="24" fill={hillNear} />
              <path d="M0 18 Q22 6 44 18 Z" fill={isDark ? '#78282B' : '#B71C1C'} />
              <path d="M6 10 Q22 0 38 10 Z" fill={isDark ? '#8C2F32' : '#9E1A1A'} />
            </g>
            <path d="M0 144 Q190 122 390 136 T640 120 L640 168 L0 168 Z" fill={hillNear} />
          </g>
        )}

        {skinMode === 'cultivation' && (
          <g>
            {/* Tu Di Sơn cloud-wrapped peaks */}
            <path d="M260 168 L355 76 L430 168 Z" fill={hillFar} />
            <path d="M380 168 L475 56 L565 168 Z" fill={hillNear} />
            <path d="M510 168 L590 78 L640 168 Z" fill={hillFar} />
            {/* Distant Stone Dao Pavilion on peak */}
            <path d="M457 62 Q475 51 493 62 Z" fill={isDark ? '#D6A85C' : '#2C7A5B'} />
            <rect x="466" y="62" width="18" height="10" fill={isDark ? '#392C42' : '#FFFFFF'} fillOpacity="0.8" />
            {/* Flowing mist band */}
            <path d="M280 126 Q370 112 465 124 T640 118 L640 168 L280 168 Z" fill={isDark ? '#3E2E4A' : '#F5F2E9'} fillOpacity="0.55" />
          </g>
        )}

        {/* LAYER 3 + LAYER 4: Foreground Ground + Central Evolving Subject (right focal stage) */}
        {skinMode === 'botanical' && (
          <g>
            {/* Grassy Earth Mound — NO isolated flowerpots! */}
            <path d="M370 168 Q490 126 620 168 Z" fill={isDark ? '#2B4C39' : '#6DB57E'} />
            <path d="M402 168 Q496 138 594 168 Z" fill={isDark ? '#38634B' : '#85C993'} />
            {/* Pastel pink #F497B0 & coral #EF8585 wildflowers planted directly in grass */}
            <g>
              <circle cx="436" cy="154" r={isDailyGoalDone ? 4.2 : 3.2} fill="#F497B0" />
              <circle cx="452" cy="148" r={isDailyGoalDone ? 3.8 : 2.8} fill="#EF8585" />
              <circle cx="546" cy="150" r={isDailyGoalDone ? 4.2 : 3.2} fill="#F497B0" />
              <circle cx="562" cy="156" r={isDailyGoalDone ? 3.8 : 2.8} fill="#EF8585" />
              <circle cx="472" cy="156" r="2.6" fill="#E5BE67" />
              {isDailyGoalDone && (
                <>
                  <circle cx="420" cy="158" r="3.4" fill="#EF8585" />
                  <circle cx="578" cy="158" r="3.4" fill="#F497B0" />
                </>
              )}
            </g>

            {/* LAYER 4: 9-Tier Evolving Botanical Subject growing straight from mound */}
            <g transform="translate(496, 146)">
              {natureTier >= 8 && (
                /* Luminous aura for Linh Thụ / Thế Giới Thụ */
                <circle cx="0" cy="-46" r={natureTier === 9 ? 54 : 42} fill="#E5BE67" fillOpacity={isDailyGoalDone ? 0.24 : 0.14} />
              )}
              {natureTier === 1 && (
                /* 1. Hạt Mầm (2 leaves + dewdrop) */
                <g>
                  <line x1="0" y1="0" x2="0" y2="-22" stroke="#2E7D52" strokeWidth="3.5" strokeLinecap="round" />
                  <path d="M0 -18 C-14 -24 -18 -34 -8 -36 C-1 -36 2 -26 0 -18 Z" fill={isDark ? '#72C496' : '#2E7D52'} />
                  <path d="M0 -15 C14 -22 18 -32 8 -34 C1 -34 -2 -24 0 -15 Z" fill={isDark ? '#8BD4AA' : '#409B69'} />
                  <circle cx="9" cy="-28" r="2.2" fill="#FFF8E5" />
                </g>
              )}
              {natureTier === 2 && (
                /* 2. Chồi Non (tall bamboo shoot) */
                <g>
                  <path d="M-8 0 L0 -44 L8 0 Z" fill={isDark ? '#72C496' : '#2E7D52'} />
                  <line x1="-5" y1="-14" x2="5" y2="-14" stroke="#E5BE67" strokeWidth="1.6" />
                  <line x1="-3" y1="-28" x2="3" y2="-28" stroke="#E5BE67" strokeWidth="1.6" />
                  <path d="M2 -34 C16 -38 20 -48 12 -50 C6 -50 2 -42 2 -34 Z" fill={isDark ? '#8BD4AA' : '#409B69'} />
                </g>
              )}
              {(natureTier === 3 || natureTier === 6) && (
                /* 3. Trúc Non / 6. Khóm Trúc (bamboo culms + pastel pink flowers) */
                <g>
                  <line x1="0" y1="2" x2="0" y2="-76" stroke={isDark ? '#72C496' : '#2E7D52'} strokeWidth="5.5" strokeLinecap="round" />
                  {natureTier === 6 && (
                    <>
                      <line x1="-16" y1="2" x2="-14" y2="-62" stroke={isDark ? '#58A87B' : '#3C8E60'} strokeWidth="4.5" strokeLinecap="round" />
                      <line x1="16" y1="2" x2="14" y2="-66" stroke={isDark ? '#58A87B' : '#3C8E60'} strokeWidth="4.5" strokeLinecap="round" />
                    </>
                  )}
                  <ellipse cx="-12" cy="-54" rx="11" ry="4.5" transform="rotate(-20 -12 -54)" fill={isDark ? '#8BD4AA' : '#46A36E'} />
                  <ellipse cx="14" cy="-64" rx="12" ry="4.5" transform="rotate(18 14 -64)" fill={isDark ? '#8BD4AA' : '#46A36E'} />
                  <circle cx="-10" cy="-64" r="4" fill="#F497B0" />
                  <circle cx="12" cy="-50" r="3.6" fill="#EF8585" />
                </g>
              )}
              {(natureTier === 4 || natureTier === 5 || natureTier >= 7) && (
                /* 4 Cây Non / 5 Cây Nở Hoa / 7 Cổ Thụ / 8 Linh Thụ / 9 Thế Giới Thụ */
                <g>
                  <path
                    d={natureTier >= 7 ? 'M-9 2 Q-6 -28 -3 -46 L3 -46 Q6 -28 9 2 Z' : 'M-5 2 L-3 -42 L3 -42 L5 2 Z'}
                    fill={isDark ? '#7D5C43' : '#7A5438'}
                  />
                  <circle cx="0" cy="-56" r={natureTier >= 7 ? 32 : 24} fill={isDark ? '#4E9E72' : '#2E7D52'} />
                  <circle cx="-22" cy="-46" r={natureTier >= 7 ? 22 : 16} fill={isDark ? '#65B588' : '#3D9664'} />
                  <circle cx="22" cy="-46" r={natureTier >= 7 ? 22 : 16} fill={isDark ? '#65B588' : '#3D9664'} />
                  <circle cx="0" cy="-72" r={natureTier >= 7 ? 20 : 14} fill={isDark ? '#72C496' : '#4CA873'} />
                  {(natureTier === 5 || natureTier >= 7) && (
                    <g>
                      <circle cx="-18" cy="-54" r="4" fill="#F497B0" />
                      <circle cx="14" cy="-60" r="4" fill="#EF8585" />
                      <circle cx="2" cy="-48" r="3.6" fill="#F497B0" />
                      <circle cx="-6" cy="-72" r="3.5" fill="#E5BE67" />
                      {natureTier >= 8 && <circle cx="18" cy="-44" r="3.8" fill="#E5BE67" />}
                    </g>
                  )}
                </g>
              )}
            </g>
          </g>
        )}

        {skinMode === 'warrior' && (
          <g>
            {/* LAYER 3: Cracked Rocky Eastern Battlefield Ground (NO burial mounds, NO T-shaped tombstones) */}
            <polygon points="330,168 380,140 500,136 640,144 640,168" fill={isDark ? '#381B1E' : '#C88D7C'} />
            {/* Glowing ember ground fissures */}
            <path
              d="M398 164 L424 150 L446 156 M518 164 L544 148 L566 154"
              fill="none"
              stroke="#FF784E"
              strokeWidth={isDailyGoalDone ? '2.4' : '1.6'}
              strokeOpacity={isDailyGoalDone ? '0.9' : '0.62'}
              strokeLinecap="round"
            />
            {/* 4 Slanted Ancient Eastern Swords/Sabres planted into earth with red tassels */}
            {[
              { x: 416, y: 148, rot: -18 },
              { x: 446, y: 144, rot: 14 },
              { x: 548, y: 146, rot: -15 },
              { x: 576, y: 150, rot: 20 }
            ].map((sw, idx) => (
              <g key={idx} transform={`translate(${sw.x}, ${sw.y}) rotate(${sw.rot})`}>
                <line x1="0" y1="0" x2="0" y2="-32" stroke={isDark ? '#D8CCC8' : '#5E4442'} strokeWidth="2.4" strokeLinecap="round" />
                <line x1="-6" y1="-24" x2="6" y2="-24" stroke="#E5A94C" strokeWidth="2.4" strokeLinecap="round" />
                <line x1="0" y1="-24" x2="0" y2="-34" stroke="#8C4832" strokeWidth="2.4" />
                {/* Red martial tassel */}
                <path d="M0 -34 Q5 -28 4 -22" fill="none" stroke="#E04844" strokeWidth="1.8" strokeLinecap="round" />
              </g>
            ))}

            {/* LAYER 4: Central Eastern Warrior Silhouette / Serrated Command Banner */}
            <g transform="translate(496, 144)">
              {/* Warm torch / battle aura behind subject */}
              <circle cx="0" cy="-48" r={isDailyGoalDone ? 52 : 36} fill="#E5A94C" fillOpacity={isDailyGoalDone ? 0.24 : 0.12} />
              {/* Serrated Eastern War Banner (Chiến Kỳ Răng Cưa) */}
              <line x1="22" y1="0" x2="22" y2="-92" stroke="#E5A94C" strokeWidth="2.8" strokeLinecap="round" />
              <path
                d="M24 -88 L56 -80 L48 -70 L56 -60 L48 -50 L24 -44 Z"
                fill={isDark ? '#C64848' : '#B71C1C'}
                stroke="#E5A94C"
                strokeWidth="1.2"
              />
              {/* Warrior armor torso + helmet by tier */}
              <path d="M-20 0 C-18 -26 -10 -34 0 -34 C10 -34 18 -26 20 0 Z" fill={isDark ? '#591D20' : '#B71C1C'} stroke="#E5A94C" strokeWidth="1.6" />
              <circle cx="0" cy="-48" r="11" fill={isDark ? '#F6ECEA' : '#FFFFFF'} stroke={isDark ? '#E5A94C' : '#6E5252'} strokeWidth="1.6" />
              {warriorTier >= 9 ? (
                /* Hoàng Đế: Mũ Bình Thiên chuỗi ngọc */
                <g>
                  <rect x="-16" y="-64" width="32" height="5" rx="1.5" fill="#E5A94C" />
                  <line x1="-12" y1="-59" x2="-12" y2="-51" stroke="#E5A94C" strokeWidth="1.4" strokeDasharray="2 1.5" />
                  <line x1="12" y1="-59" x2="12" y2="-51" stroke="#E5A94C" strokeWidth="1.4" strokeDasharray="2 1.5" />
                  <circle cx="0" cy="-48" r="24" fill="none" stroke="#E5A94C" strokeOpacity="0.55" strokeWidth="1.5" />
                </g>
              ) : warriorTier >= 4 ? (
                /* Hiệu Úy → Thân Vương: Mũ trụ chỏm lông đỏ */
                <g>
                  <path d="M-12 -52 C-12 -64 12 -64 12 -52 Z" fill={isDark ? '#E5A94C' : '#A86F24'} />
                  <path d="M0 -62 C6 -72 14 -68 12 -58" fill="none" stroke="#E04844" strokeWidth="3.2" strokeLinecap="round" />
                </g>
              ) : (
                /* Dân Binh / Bộ Binh / Tiên Phong: Băng trán đỏ / Nón sắt phương Đông */
                <rect x="-11" y="-54" width="22" height="4.5" rx="1.5" fill="#E04844" />
              )}
              {/* Glowing Eastern Jian / Halberd held upright */}
              <line x1="-22" y1="0" x2="-22" y2="-76" stroke={isDailyGoalDone ? '#FF9850' : '#E5A94C'} strokeWidth="2.8" strokeLinecap="round" />
              <line x1="-28" y1="-22" x2="-16" y2="-22" stroke="#E5A94C" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          </g>
        )}

        {skinMode === 'cultivation' && (
          <g>
            {/* LAYER 3: Tu Di Sơn Cloud Terrace + Gold-Jade Spirit Rune */}
            <path d="M368 168 Q496 132 624 168 Z" fill={isDark ? '#392C42' : '#DCE9DF'} />
            <ellipse
              cx="496"
              cy="152"
              rx="66"
              ry="12"
              fill="none"
              stroke={isDark ? '#D6A85C' : '#C68B2C'}
              strokeWidth="1.5"
              strokeDasharray="5 4"
              strokeOpacity={isDailyGoalDone ? '0.88' : '0.52'}
            />

            {/* LAYER 4: Traditional Daoist Cultivator + Gold/Jade Sword Qi (NO blue, NO furnace, NO whisk) */}
            <g transform="translate(496, 146)">
              <circle
                cx="0"
                cy="-48"
                r={isDailyGoalDone ? 54 : 40}
                fill={isDark ? '#D6A85C' : '#2C7A5B'}
                fillOpacity={isDailyGoalDone ? 0.22 : 0.12}
              />
              {/* Floating Gold-Jade Spirit Ring */}
              <circle
                cx="0"
                cy="-50"
                r={cultVisualTier >= 4 ? 36 : 28}
                fill="none"
                stroke={isDark ? '#D6A85C' : '#C68B2C'}
                strokeWidth="1.5"
                strokeDasharray="4 4"
                strokeOpacity="0.72"
              />
              {/* Floating Twin Spirit Swords in Gold & Emerald */}
              <line x1="-34" y1="-20" x2="-24" y2="-76" stroke={isDark ? '#D6A85C' : '#C68B2C'} strokeWidth="2.4" strokeLinecap="round" />
              <line x1="34" y1="-20" x2="24" y2="-76" stroke={isDark ? '#66B58B' : '#2C7A5B'} strokeWidth="2.4" strokeLinecap="round" />
              {/* Traditional Cross-Collar Daoist Robe */}
              <path d="M-20 0 C-18 -26 -10 -34 0 -34 C10 -34 18 -26 20 0 Z" fill={isDark ? '#2E2336' : '#FFFFFF'} stroke={isDark ? '#66B58B' : '#2C7A5B'} strokeWidth="1.8" />
              <path d="M-8 -33 L0 -18 L8 -33" fill="none" stroke={isDark ? '#D6A85C' : '#C68B2C'} strokeWidth="2" />
              <circle cx="0" cy="-47" r="10.5" fill={isDark ? '#F2EDE6' : '#FFFFFF'} stroke={isDark ? '#D6A85C' : '#2C7A5B'} strokeWidth="1.6" />
              <circle cx="0" cy="-60" r="4" fill={isDark ? '#503F5C' : '#26241E'} />
              <line x1="-9" y1="-60" x2="9" y2="-60" stroke={isDark ? '#D6A85C' : '#C68B2C'} strokeWidth="2" strokeLinecap="round" />
            </g>
          </g>
        )}
      </svg>

      {/* LAYER 5: Optional Motion Particle Canvas (Auto-Frozen in Zen / Study Routes) */}
      <Layer5ParticleCanvas
        skinMode={skinMode}
        isDark={isDark}
        enabled={motionEnabled}
        frozen={zenMode}
        celebrate={isDailyGoalDone}
      />

      {/* Crisp Left-Aligned Text Scrim */}
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-surface via-surface/95 to-transparent flex flex-col justify-center px-5 py-4">
        <div className="max-w-[76%] sm:max-w-[65%] space-y-1">
          {badge && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sage-soft border border-sage-border text-[11px] font-display font-bold text-sage">
              {badge}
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
   SUBTLE CORNER WATERMARK (alpha 0.075 — Leafy Branch / War Sword-Cloud / Sumeru Cloud)
   Auto-hidden when Zen Mode is active!
   ============================================================================ */
export const CardCornerWatermark: React.FC<{ skinMode: SkinMode }> = ({ skinMode }) => (
  <svg
    viewBox="0 0 120 120"
    className="pointer-events-none absolute right-0 bottom-0 w-28 h-28 opacity-[0.075] text-sage"
    fill="none"
    stroke="currentColor"
    aria-hidden="true"
  >
    {skinMode === 'botanical' && (
      <g strokeWidth="3" strokeLinecap="round">
        <path d="M24 110 Q66 78 108 26" />
        <path d="M58 80 C44 66 44 50 56 46 C66 50 66 66 58 80 Z" fill="currentColor" />
        <path d="M82 54 C96 52 106 60 102 72 C90 74 80 66 82 54 Z" fill="currentColor" />
        <circle cx="96" cy="36" r="6" fill="currentColor" />
      </g>
    )}
    {skinMode === 'warrior' && (
      <g strokeWidth="3" strokeLinecap="round">
        <line x1="28" y1="104" x2="104" y2="24" />
        <line x1="40" y1="80" x2="54" y2="94" />
        <path d="M52 104 Q72 88 94 94 T118 86" />
        <path d="M74 114 Q92 102 114 106" />
      </g>
    )}
    {skinMode === 'cultivation' && (
      <g strokeWidth="2.6" strokeLinecap="round">
        <path d="M18 104 L54 58 L82 84 L106 42 L120 68" />
        <path d="M24 94 Q48 82 72 92 T116 86" />
        <circle cx="88" cy="34" r="14" strokeDasharray="4 4" />
      </g>
    )}
  </svg>
);
