import type {
  BotanicalThemeId,
  ResolvedBotanicalTheme,
  ResolvedWarriorTheme,
  ShiftCode,
  StageId,
  WarriorThemeId
} from '../types/models';

/** Returns true during Night Shift K3 or evening/night hours (19:00–05:59 local time) */
export function isAutoNightWindow(effectiveShift: ShiftCode, currentHour: number): boolean {
  return effectiveShift === 'K3' || currentHour >= 19 || currentHour < 6;
}

export interface BotanicalThemeMeta {
  id: ResolvedBotanicalTheme;
  nameVi: string;
  nameEn: string;
  shortVi: string;
  shortEn: string;
  isDark: boolean;
  themeColor: string;
  swatches: [string, string, string]; // [paper, primary, secondary]
}

export interface WarriorThemeMeta {
  id: ResolvedWarriorTheme;
  nameVi: string;
  nameEn: string;
  shortVi: string;
  shortEn: string;
  isDark: boolean;
  themeColor: string;
  swatches: [string, string, string]; // [bg, crimson, brass]
}

export const WARRIOR_THEMES: WarriorThemeMeta[] = [
  {
    id: 'obsidian-crimson',
    nameVi: 'Đêm Chiến Trường (Obsidian Crimson)',
    nameEn: 'Obsidian Crimson (Dark)',
    shortVi: 'Đêm Chiến',
    shortEn: 'Obsidian',
    isDark: true,
    themeColor: '#121012',
    swatches: ['#121012', '#C43E3E', '#D4A154']
  },
  {
    id: 'war-parchment',
    nameVi: 'Bản Đồ Da Thuộc (War Parchment)',
    nameEn: 'War Parchment (Light)',
    shortVi: 'Da Thuộc',
    shortEn: 'Parchment',
    isDark: false,
    themeColor: '#A83232',
    swatches: ['#F5EFE6', '#A83232', '#B3813B']
  }
];

export const WARRIOR_THEME_MAP: Record<ResolvedWarriorTheme, WarriorThemeMeta> =
  WARRIOR_THEMES.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<ResolvedWarriorTheme, WarriorThemeMeta>);

/**
 * Resolves active static Crimson Vanguard (Warrior) Theme independently of Botanical:
 * - Explicit theme ID -> returns that theme directly
 * - 'auto' -> Light (War Parchment) 06:00–18:59, Dark (Obsidian Crimson) 19:00–05:59 or Shift K3
 */
export function resolveWarriorTheme(params: {
  selected: WarriorThemeId;
  effectiveShift: ShiftCode;
  currentHour: number;
}): ResolvedWarriorTheme {
  const { selected, effectiveShift, currentHour } = params;
  if (selected !== 'auto' && selected in WARRIOR_THEME_MAP) {
    return selected;
  }
  if (isAutoNightWindow(effectiveShift, currentHour)) {
    return 'obsidian-crimson';
  }
  return 'war-parchment';
}

export interface WarriorAvatarTier {
  tier: 1 | 2 | 3 | 4;
  titleVi: string;
  titleEn: string;
  rangeLabel: string;
}

export function getWarriorAvatarTier(activeLevel: number): WarriorAvatarTier {
  if (activeLevel >= 121) {
    return { tier: 4, titleVi: 'Thống Soái 7.5', titleEn: 'Band 7.5 Warlord', rangeLabel: 'Lv. 121+' };
  }
  if (activeLevel >= 61) {
    return { tier: 3, titleVi: 'Kỵ Sĩ Pháo Đài', titleEn: 'Citadel Knight', rangeLabel: 'Lv. 61–120' };
  }
  if (activeLevel >= 21) {
    return { tier: 2, titleVi: 'Trinh Sát Tiền Tuyến', titleEn: 'Frontline Scout', rangeLabel: 'Lv. 21–60' };
  }
  return { tier: 1, titleVi: 'Tân Binh Bút Sắt', titleEn: 'Iron-Pen Recruit', rangeLabel: 'Lv. 1–20' };
}

export const WARRIOR_CHAPTER_META: Record<
  StageId,
  { nameVi: string; nameEn: string; shortVi: string; shortEn: string }
> = {
  1: {
    nameVi: 'Chiến Tuyến 1 — Nền Tảng',
    nameEn: 'Frontline 1 — Foundation',
    shortVi: 'Chiến Tuyến 1 · A2 → B1',
    shortEn: 'Frontline 1 · A2 → B1'
  },
  2: {
    nameVi: 'Pháo Đài 6.0',
    nameEn: 'Fortress 6.0',
    shortVi: 'Pháo Đài 6.0 · B1 → 6.0',
    shortEn: 'Fortress 6.0 · B1 → 6.0'
  },
  3: {
    nameVi: 'Đỉnh Vinh Quang 7.5',
    nameEn: 'Summit of Glory 7.5',
    shortVi: 'Đỉnh Vinh Quang · 6.0 → 7.5+',
    shortEn: 'Summit of Glory · 6.0 → 7.5+'
  }
};

export const BOTANICAL_THEMES: BotanicalThemeMeta[] = [
  {
    id: 'morning-pine',
    nameVi: 'Sương Mai Rừng Thông',
    nameEn: 'Morning Pine',
    shortVi: 'Rừng Thông',
    shortEn: 'Pine',
    isDark: false,
    themeColor: '#4E7E63',
    swatches: ['#FCF9F2', '#4E7E63', '#D9A75A']
  },
  {
    id: 'golden-meadow',
    nameVi: 'Nắng Chiều Đồi Cỏ',
    nameEn: 'Golden Meadow',
    shortVi: 'Đồi Cỏ',
    shortEn: 'Meadow',
    isDark: false,
    themeColor: '#C97A57',
    swatches: ['#FDF7EE', '#C97A57', '#6A8258']
  },
  {
    id: 'sakura-washi',
    nameVi: 'Vườn Anh Đào Giấy Washi',
    nameEn: 'Sakura Washi',
    shortVi: 'Anh Đào',
    shortEn: 'Sakura',
    isDark: false,
    themeColor: '#C87A8E',
    swatches: ['#FDF8FA', '#C87A8E', '#5C8D73']
  },
  {
    id: 'autumn-lake',
    nameVi: 'Hồ Thu Tĩnh Lặng',
    nameEn: 'Autumn Lake',
    shortVi: 'Hồ Thu',
    shortEn: 'Lake',
    isDark: false,
    themeColor: '#4A748A',
    swatches: ['#F6F7F5', '#4A748A', '#C98A4B']
  },
  {
    id: 'starry-campfire',
    nameVi: 'Rừng Đêm Lửa Trại',
    nameEn: 'Starry Campfire',
    shortVi: 'Lửa Trại',
    shortEn: 'Campfire',
    isDark: true,
    themeColor: '#1B2620',
    swatches: ['#1B2620', '#76A88C', '#E09F67']
  },
  {
    id: 'midnight-ink',
    nameVi: 'Xanh Lam Đêm Dịu',
    nameEn: 'Midnight Slate',
    shortVi: 'Lam Đêm',
    shortEn: 'Slate',
    isDark: true,
    themeColor: '#1A232B',
    swatches: ['#1A232B', '#70B6AE', '#DEC07A']
  }
];

export const BOTANICAL_THEME_MAP: Record<ResolvedBotanicalTheme, BotanicalThemeMeta> =
  BOTANICAL_THEMES.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<ResolvedBotanicalTheme, BotanicalThemeMeta>);

/**
 * Resolves active static Botanical Theme independently of Warrior:
 * - Explicit theme ID -> returns that theme directly
 * - 'auto' -> Dark (Starry Campfire) 19:00–05:59 or Shift K3; Light by shift (K1 Pine, K2 Meadow, OFF Sakura) 06:00–18:59
 */
export function resolveBotanicalTheme(params: {
  selected: BotanicalThemeId;
  effectiveShift: ShiftCode;
  currentHour: number;
}): ResolvedBotanicalTheme {
  const { selected, effectiveShift, currentHour } = params;
  if (selected !== 'auto' && selected in BOTANICAL_THEME_MAP) {
    return selected;
  }
  if (isAutoNightWindow(effectiveShift, currentHour)) {
    return 'starry-campfire';
  }
  if (effectiveShift === 'K2') {
    return 'golden-meadow';
  }
  if (effectiveShift === 'OFF') {
    return 'sakura-washi';
  }
  return 'morning-pine';
}
