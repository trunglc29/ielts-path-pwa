import type {
  BotanicalThemeId,
  CultivationThemeId,
  ResolvedBotanicalTheme,
  ResolvedCultivationTheme,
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
  swatches: [string, string, string]; // [bg, primary, accent]
}

/* ============================================================================
   6 EASTERN WARRIOR THEMES (3 Crisp High-Appeal Light + 3 Relaxing Eye-Safe Dark)
   ============================================================================ */
export const WARRIOR_THEMES: WarriorThemeMeta[] = [
  {
    id: 'crimson-dawn',
    nameVi: 'Chu Sa Bình Minh',
    nameEn: 'Vermilion Dawn',
    shortVi: 'Chu Sa',
    shortEn: 'Vermilion',
    isDark: false,
    themeColor: '#B52B2B',
    swatches: ['#F3EBE0', '#B52B2B', '#B87D28']
  },
  {
    id: 'sunset-wall',
    nameVi: 'Trường Thành Hoàng Hôn',
    nameEn: 'Sunset Great Wall',
    shortVi: 'Hoàng Hôn',
    shortEn: 'Sunset Wall',
    isDark: false,
    themeColor: '#A83B2E',
    swatches: ['#F5ECE2', '#A83B2E', '#3A7563']
  },
  {
    id: 'white-tiger',
    nameVi: 'Bạch Hổ Giấy Cổ',
    nameEn: 'White Tiger Scroll',
    shortVi: 'Bạch Hổ',
    shortEn: 'White Tiger',
    isDark: false,
    themeColor: '#9E2626',
    swatches: ['#EFECE8', '#9E2626', '#A88234']
  },
  {
    id: 'night-camp',
    nameVi: 'Doanh Trại Đêm',
    nameEn: 'Night Garrison',
    shortVi: 'Doanh Trại',
    shortEn: 'Night Camp',
    isDark: true,
    themeColor: '#141011',
    swatches: ['#141011', '#BD4F4F', '#C99559']
  },
  {
    id: 'obsidian-forge',
    nameVi: 'Huyền Thiết Lò Rèn',
    nameEn: 'Obsidian Forge',
    shortVi: 'Huyền Thiết',
    shortEn: 'Obsidian',
    isDark: true,
    themeColor: '#0E0D0F',
    swatches: ['#0E0D0F', '#A84448', '#568F72']
  },
  {
    id: 'bamboo-pavilion',
    nameVi: 'Trúc Đêm Kiếm Các',
    nameEn: 'Bamboo Sword Pavilion',
    shortVi: 'Kiếm Các',
    shortEn: 'Pavilion',
    isDark: true,
    themeColor: '#101514',
    swatches: ['#101514', '#B85652', '#5C9482']
  }
];

export const WARRIOR_THEME_MAP: Record<ResolvedWarriorTheme, WarriorThemeMeta> =
  WARRIOR_THEMES.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<ResolvedWarriorTheme, WarriorThemeMeta>);

/** Maps legacy v1.5–v1.7 warrior theme IDs cleanly onto the 6 Eastern Warrior palettes */
export function normalizeWarriorThemeId(raw?: string): WarriorThemeId {
  if (!raw || raw === 'auto') return 'auto';
  if (raw === 'obsidian-crimson') return 'night-camp';
  if (raw === 'war-parchment') return 'crimson-dawn';
  if (raw in WARRIOR_THEME_MAP) return raw as ResolvedWarriorTheme;
  return 'auto';
}

/**
 * Resolves active static Eastern Warrior Theme independently of Botanical:
 * - Explicit theme ID -> returns that theme directly
 * - 'auto' -> Dark (Doanh Trại Đêm) 19:00–05:59 or Shift K3; Light (Chu Sa Bình Minh / Trường Thành / Bạch Hổ) 06:00–18:59
 */
export function resolveWarriorTheme(params: {
  selected: WarriorThemeId | string;
  effectiveShift: ShiftCode;
  currentHour: number;
}): ResolvedWarriorTheme {
  const normalized = normalizeWarriorThemeId(params.selected);
  if (normalized !== 'auto') {
    return normalized;
  }
  if (isAutoNightWindow(params.effectiveShift, params.currentHour)) {
    return 'night-camp';
  }
  if (params.effectiveShift === 'K2') {
    return 'sunset-wall';
  }
  if (params.effectiveShift === 'OFF') {
    return 'white-tiger';
  }
  return 'crimson-dawn';
}

export interface WarriorAvatarTier {
  tier: 1 | 2 | 3 | 4 | 5 | 6;
  titleVi: string;
  titleEn: string;
  bandLabel: string;
  rangeLabel: string;
  minLv: number;
  maxLv: number;
  isExpansion?: boolean;
}

/**
 * 6-Tier Eastern Warrior Evolution up to Lv. 999 (IELTS 9.0):
 * Lv. 1–100: Tân Binh (Mộc Kiếm)
 * Lv. 101–250: Chiến Binh (Thiết Đao)
 * Lv. 251–400: Hiệp Khách (Thanh Kiếm)
 * Lv. 401–600: Tướng Quân (Chiến Giáp & Cờ Lệnh) — Main Goal 7.5
 * Lv. 601–800: Quốc Vương (Vương Ấn & Trường Thương) — Expansion
 * Lv. 801–999: Hoàng Đế (Ngọc Tỷ & Long Kỳ) — Expansion 9.0
 */
export function getWarriorAvatarTier(activeLevel: number): WarriorAvatarTier {
  if (activeLevel >= 801) {
    return {
      tier: 6,
      titleVi: 'Hoàng Đế (Ngọc Tỷ & Long Kỳ)',
      titleEn: 'Emperor · Imperial Seal',
      bandLabel: '8.5 → 9.0',
      rangeLabel: 'Lv. 801–999',
      minLv: 801,
      maxLv: 999,
      isExpansion: true
    };
  }
  if (activeLevel >= 601) {
    return {
      tier: 5,
      titleVi: 'Quốc Vương (Vương Ấn & Trường Thương)',
      titleEn: 'Monarch · Royal Spear',
      bandLabel: '7.5 → 8.5',
      rangeLabel: 'Lv. 601–800',
      minLv: 601,
      maxLv: 800,
      isExpansion: true
    };
  }
  if (activeLevel >= 401) {
    return {
      tier: 4,
      titleVi: 'Tướng Quân (Chiến Giáp & Cờ Lệnh)',
      titleEn: 'General · Armor & Banner',
      bandLabel: '6.5 → 7.5',
      rangeLabel: 'Lv. 401–600',
      minLv: 401,
      maxLv: 600
    };
  }
  if (activeLevel >= 251) {
    return {
      tier: 3,
      titleVi: 'Hiệp Khách (Thanh Kiếm)',
      titleEn: 'Swordsman · Jade Blade',
      bandLabel: '6.0 → 6.5',
      rangeLabel: 'Lv. 251–400',
      minLv: 251,
      maxLv: 400
    };
  }
  if (activeLevel >= 101) {
    return {
      tier: 2,
      titleVi: 'Chiến Binh (Thiết Đao)',
      titleEn: 'Warrior · Iron Sabre',
      bandLabel: 'B1 → 6.0',
      rangeLabel: 'Lv. 101–250',
      minLv: 101,
      maxLv: 250
    };
  }
  return {
    tier: 1,
    titleVi: 'Tân Binh (Mộc Kiếm)',
    titleEn: 'Recruit · Wooden Sword',
    bandLabel: 'A2 → B1 (5.0)',
    rangeLabel: 'Lv. 1–100',
    minLv: 1,
    maxLv: 100
  };
}

export const WARRIOR_CHAPTER_META: Record<
  StageId,
  { nameVi: string; nameEn: string; shortVi: string; shortEn: string; levelRange: string }
> = {
  1: {
    nameVi: 'Quan Ải Cổ Đạo',
    nameEn: 'Ancient Mountain Pass',
    shortVi: 'Quan Ải · A2 → B1',
    shortEn: 'Mountain Pass · A2 → B1',
    levelRange: 'Lv. 1–100'
  },
  2: {
    nameVi: 'Trường Thành 6.5',
    nameEn: 'Great Wall 6.5',
    shortVi: 'Trường Thành · B1 → 6.5',
    shortEn: 'Great Wall · B1 → 6.5',
    levelRange: 'Lv. 101–400'
  },
  3: {
    nameVi: 'Hoàng Thành 7.5',
    nameEn: 'Imperial Citadel 7.5',
    shortVi: 'Hoàng Thành · 6.5 → 7.5',
    shortEn: 'Imperial Citadel · 6.5 → 7.5',
    levelRange: 'Lv. 401–600'
  }
};

/* ============================================================================
   6 BOTANICAL STATIONERY THEMES (3 Inviting Light + 3 Relaxing Eye-Safe Dark)
   ============================================================================ */
export const BOTANICAL_THEMES: BotanicalThemeMeta[] = [
  {
    id: 'morning-pine',
    nameVi: 'Rừng Thông Sương Mai',
    nameEn: 'Morning Pine',
    shortVi: 'Rừng Thông',
    shortEn: 'Pine',
    isDark: false,
    themeColor: '#2F7A54',
    swatches: ['#F3EFE6', '#2F7A54', '#D99126']
  },
  {
    id: 'golden-meadow',
    nameVi: 'Đồi Cỏ Nắng',
    nameEn: 'Golden Meadow',
    shortVi: 'Đồi Cỏ',
    shortEn: 'Meadow',
    isDark: false,
    themeColor: '#4D7B48',
    swatches: ['#F6EFE4', '#4D7B48', '#D99126']
  },
  {
    id: 'sakura-washi',
    nameVi: 'Anh Đào Washi',
    nameEn: 'Sakura Washi',
    shortVi: 'Anh Đào',
    shortEn: 'Sakura',
    isDark: false,
    themeColor: '#D46A7E',
    swatches: ['#F6EEF1', '#D46A7E', '#3E7E60']
  },
  {
    id: 'autumn-lake',
    nameVi: 'Hồ Thu Trầm',
    nameEn: 'Calm Autumn Lake',
    shortVi: 'Hồ Thu',
    shortEn: 'Lake',
    isDark: true,
    themeColor: '#111618',
    swatches: ['#111618', '#6B99A8', '#C9A467']
  },
  {
    id: 'starry-campfire',
    nameVi: 'Lửa Trại Đêm',
    nameEn: 'Starry Campfire',
    shortVi: 'Lửa Trại',
    shortEn: 'Campfire',
    isDark: true,
    themeColor: '#111714',
    swatches: ['#111714', '#6EA688', '#C9A467']
  },
  {
    id: 'midnight-ink',
    nameVi: 'Mực Đêm OLED',
    nameEn: 'Midnight Ink OLED',
    shortVi: 'Mực Đêm',
    shortEn: 'Midnight',
    isDark: true,
    themeColor: '#0F1316',
    swatches: ['#0F1316', '#6BA39D', '#C9A467']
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
 * - 'auto' -> Dark (Lửa Trại Đêm) 19:00–05:59 or Shift K3; Light by shift (K1 Rừng Thông, K2 Đồi Cỏ, OFF Anh Đào) 06:00–18:59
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

/* ============================================================================
   6 CULTIVATION RTOC THEMES (3 Crisp High-Appeal Light + 3 Eye-Safe Relaxing Dark)
   ============================================================================ */
export interface CultivationThemeMeta {
  id: ResolvedCultivationTheme;
  nameVi: string;
  nameEn: string;
  shortVi: string;
  shortEn: string;
  isDark: boolean;
  themeColor: string;
  swatches: [string, string, string]; // [bg, primary, accent]
}

export const CULTIVATION_THEMES: CultivationThemeMeta[] = [
  {
    id: 'azure-jade',
    nameVi: 'Thanh Vân Ngọc Giản',
    nameEn: 'Azure Cloud Jade',
    shortVi: 'Thanh Vân',
    shortEn: 'Azure Jade',
    isDark: false,
    themeColor: '#1F7A6E',
    swatches: ['#EFF4F2', '#1F7A6E', '#C98E2B']
  },
  {
    id: 'liuli-peak',
    nameVi: 'Lưu Ly Tiên Sơn',
    nameEn: 'Glazed Immortal Peak',
    shortVi: 'Lưu Ly',
    shortEn: 'Liuli Peak',
    isDark: false,
    themeColor: '#2D5D9B',
    swatches: ['#EEF2F7', '#2D5D9B', '#6E5A9E']
  },
  {
    id: 'white-orchid',
    nameVi: 'Bạch Lan Tuyên Chỉ',
    nameEn: 'White Orchid Xuan',
    shortVi: 'Bạch Lan',
    shortEn: 'Orchid',
    isDark: false,
    themeColor: '#B35252',
    swatches: ['#F6F1EA', '#B35252', '#327564']
  },
  {
    id: 'starry-dao',
    nameVi: 'Tinh Hà Cổ Đạo',
    nameEn: 'Starry Ancient Dao',
    shortVi: 'Tinh Hà',
    shortEn: 'Starry Dao',
    isDark: true,
    themeColor: '#0E131D',
    swatches: ['#0E131D', '#6897D4', '#D4AE6A']
  },
  {
    id: 'sumeru-night',
    nameVi: 'Tu Di Dạ Tĩnh',
    nameEn: 'Quiet Sumeru Night',
    shortVi: 'Tu Di Đêm',
    shortEn: 'Sumeru',
    isDark: true,
    themeColor: '#13111A',
    swatches: ['#13111A', '#9683C9', '#5FA394']
  },
  {
    id: 'xuanming-oled',
    nameVi: 'Huyền Minh Ngọc Đêm',
    nameEn: 'Xuanming Jade OLED',
    shortVi: 'Huyền Minh',
    shortEn: 'Xuanming',
    isDark: true,
    themeColor: '#0B0F10',
    swatches: ['#0B0F10', '#569E92', '#C9A467']
  }
];

export const CULTIVATION_THEME_MAP: Record<ResolvedCultivationTheme, CultivationThemeMeta> =
  CULTIVATION_THEMES.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<ResolvedCultivationTheme, CultivationThemeMeta>);

export function normalizeCultivationThemeId(raw?: string): CultivationThemeId {
  if (!raw || raw === 'auto') return 'auto';
  if (raw in CULTIVATION_THEME_MAP) return raw as ResolvedCultivationTheme;
  return 'auto';
}

/**
 * Resolves active static Cultivation RTOC Theme independently of Botanical & Warrior:
 * - Explicit theme ID -> returns that theme directly
 * - 'auto' -> Dark (Tinh Hà Cổ Đạo) 19:00–05:59 or Shift K3; Light (Thanh Vân / Lưu Ly / Bạch Lan) 06:00–18:59
 */
export function resolveCultivationTheme(params: {
  selected: CultivationThemeId | string;
  effectiveShift: ShiftCode;
  currentHour: number;
}): ResolvedCultivationTheme {
  const normalized = normalizeCultivationThemeId(params.selected);
  if (normalized !== 'auto') {
    return normalized;
  }
  if (isAutoNightWindow(params.effectiveShift, params.currentHour)) {
    return 'starry-dao';
  }
  if (params.effectiveShift === 'K2') {
    return 'liuli-peak';
  }
  if (params.effectiveShift === 'OFF') {
    return 'white-orchid';
  }
  return 'azure-jade';
}
