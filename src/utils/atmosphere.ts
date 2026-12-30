import type { AtmosphereMode, ResolvedAtmosphere, ShiftCode, ThemeMode } from '../types/models';

export interface AtmosphereInput {
  mode: AtmosphereMode;
  theme: ThemeMode;
  effectiveShift: ShiftCode;
  hour?: number;
}

/**
 * Resolves the active Living Botanical atmosphere from user preference,
 * current shift schedule (K1/K2/K3/OFF), dark mode, and local clock hour.
 */
export function resolveAtmosphere(input: AtmosphereInput): ResolvedAtmosphere {
  const { mode, theme, effectiveShift } = input;
  if (mode === 'morning' || mode === 'golden' || mode === 'night') {
    return mode;
  }

  // Auto mode: prioritize Dark Mode / Night Shift K3 -> Starry Forest
  if (theme === 'dark' || effectiveShift === 'K3') {
    return 'night';
  }

  const hour = input.hour ?? new Date().getHours();
  if (effectiveShift === 'K2' || (hour >= 15 && hour < 19)) {
    return 'golden';
  }
  if (hour >= 21 || hour < 5) {
    return 'night';
  }
  return 'morning';
}

export function detectDefaultMotionEnabled(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return true;
  try {
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return true;
  }
}

export const ATMOSPHERE_META: Record<
  AtmosphereMode,
  { labelVi: string; labelEn: string; shortVi: string; shortEn: string }
> = {
  auto: { labelVi: 'Tự động theo giờ & ca', labelEn: 'Auto (Time & Shift)', shortVi: 'Tự động', shortEn: 'Auto' },
  morning: { labelVi: 'Nắng sớm / Sương mai', labelEn: 'Morning Sun', shortVi: 'Nắng sớm', shortEn: 'Morning' },
  golden: { labelVi: 'Nắng chiều / Hoàng hôn', labelEn: 'Golden Hour', shortVi: 'Nắng chiều', shortEn: 'Golden' },
  night: { labelVi: 'Rừng đêm & Lửa trại', labelEn: 'Starry Forest', shortVi: 'Rừng đêm', shortEn: 'Night' }
};
