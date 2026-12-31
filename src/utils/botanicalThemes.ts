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

/** Returns true during Night Shift K3, OS dark preference (in System mode), or evening/night hours (19:00–05:59) */
export function isAutoNightWindow(
  effectiveShift: ShiftCode,
  currentHour: number,
  systemDark = false
): boolean {
  return systemDark || effectiveShift === 'K3' || currentHour >= 19 || currentHour < 6;
}

export interface BotanicalThemeMeta {
  id: ResolvedBotanicalTheme;
  nameVi: string;
  nameEn: string;
  shortVi: string;
  shortEn: string;
  isDark: boolean;
  isCore?: boolean;
  themeColor: string;
  swatches: [string, string, string];
}

export interface WarriorThemeMeta {
  id: ResolvedWarriorTheme;
  nameVi: string;
  nameEn: string;
  shortVi: string;
  shortEn: string;
  isDark: boolean;
  isCore?: boolean;
  themeColor: string;
  swatches: [string, string, string];
}

export interface CultivationThemeMeta {
  id: ResolvedCultivationTheme;
  nameVi: string;
  nameEn: string;
  shortVi: string;
  shortEn: string;
  isDark: boolean;
  isCore?: boolean;
  themeColor: string;
  swatches: [string, string, string];
}

/* ============================================================================
   1. NATURE (BOTANICAL) — ZERO BLUE / ZERO PURE BLACK
   Core Light: Khu vườn ban mai | Core Dark: Rừng rêu đêm
   ============================================================================ */
export const BOTANICAL_THEMES: BotanicalThemeMeta[] = [
  {
    id: 'morning-pine',
    nameVi: 'Khu Vườn Ban Mai',
    nameEn: 'Morning Garden',
    shortVi: 'Vườn Mai',
    shortEn: 'Garden',
    isDark: false,
    isCore: true,
    themeColor: '#2E7D52',
    swatches: ['#F4F7F0', '#2E7D52', '#E27D98']
  },
  {
    id: 'starry-campfire',
    nameVi: 'Rừng Rêu Đêm',
    nameEn: 'Night Moss Forest',
    shortVi: 'Rừng Rêu',
    shortEn: 'Moss Night',
    isDark: true,
    isCore: true,
    themeColor: '#182920',
    swatches: ['#182920', '#72C496', '#E5BE67']
  },
  {
    id: 'golden-meadow',
    nameVi: 'Đồi Cỏ Nắng',
    nameEn: 'Golden Meadow',
    shortVi: 'Đồi Cỏ',
    shortEn: 'Meadow',
    isDark: false,
    themeColor: '#4A8042',
    swatches: ['#F7F3E6', '#4A8042', '#D4922C']
  },
  {
    id: 'sakura-washi',
    nameVi: 'Anh Đào Washi',
    nameEn: 'Sakura Washi',
    shortVi: 'Anh Đào',
    shortEn: 'Sakura',
    isDark: false,
    themeColor: '#DE728E',
    swatches: ['#F8F0F3', '#DE728E', '#38805C']
  },
  {
    id: 'autumn-lake',
    nameVi: 'Rừng Thu Hổ Phách',
    nameEn: 'Amber Autumn Moss',
    shortVi: 'Thu Hổ Phách',
    shortEn: 'Amber Moss',
    isDark: true,
    themeColor: '#1E261B',
    swatches: ['#1E261B', '#8FB878', '#E0B45C']
  },
  {
    id: 'midnight-ink',
    nameVi: 'Gỗ Ấm Đêm Rừng',
    nameEn: 'Warm Forest Wood',
    shortVi: 'Gỗ Ấm',
    shortEn: 'Warm Wood',
    isDark: true,
    themeColor: '#22201A',
    swatches: ['#22201A', '#7DC292', '#DDA96B']
  }
];

export const BOTANICAL_THEME_MAP: Record<ResolvedBotanicalTheme, BotanicalThemeMeta> =
  BOTANICAL_THEMES.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<ResolvedBotanicalTheme, BotanicalThemeMeta>);

export function resolveBotanicalTheme(params: {
  selected: BotanicalThemeId;
  effectiveShift: ShiftCode;
  currentHour: number;
  systemDark?: boolean;
}): ResolvedBotanicalTheme {
  const { selected, effectiveShift, currentHour, systemDark } = params;
  if (selected !== 'auto' && selected in BOTANICAL_THEME_MAP) {
    return selected;
  }
  if (isAutoNightWindow(effectiveShift, currentHour, systemDark)) {
    return 'starry-campfire';
  }
  return 'morning-pine';
}

/* ============================================================================
   2. EASTERN WARRIOR — ZERO BLUE / ZERO PURE BLACK
   Core Light: Sa Trường Bình Minh | Core Dark: Đêm Huyết Chiến (mahogany wood)
   ============================================================================ */
export const WARRIOR_THEMES: WarriorThemeMeta[] = [
  {
    id: 'crimson-dawn',
    nameVi: 'Sa Trường Bình Minh',
    nameEn: 'Battlefield Dawn',
    shortVi: 'Bình Minh',
    shortEn: 'Dawn',
    isDark: false,
    isCore: true,
    themeColor: '#B71C1C',
    swatches: ['#FAF3EF', '#B71C1C', '#A86F24']
  },
  {
    id: 'night-camp',
    nameVi: 'Đêm Huyết Chiến',
    nameEn: 'Crimson Night Camp',
    shortVi: 'Huyết Chiến',
    shortEn: 'Night Camp',
    isDark: true,
    isCore: true,
    themeColor: '#241416',
    swatches: ['#241416', '#E04844', '#E5A94C']
  },
  {
    id: 'sunset-wall',
    nameVi: 'Trường Thành Hoàng Hôn',
    nameEn: 'Sunset Great Wall',
    shortVi: 'Hoàng Hôn',
    shortEn: 'Sunset Wall',
    isDark: false,
    themeColor: '#A83B2E',
    swatches: ['#F7EEE5', '#A83B2E', '#C47B2B']
  },
  {
    id: 'white-tiger',
    nameVi: 'Bạch Hổ Tuyên Chỉ',
    nameEn: 'White Tiger Scroll',
    shortVi: 'Bạch Hổ',
    shortEn: 'White Tiger',
    isDark: false,
    themeColor: '#9E2626',
    swatches: ['#F3EEE8', '#9E2626', '#A88234']
  },
  {
    id: 'obsidian-forge',
    nameVi: 'Lò Rèn Đồng Đỏ',
    nameEn: 'Bronze Ember Forge',
    shortVi: 'Lò Rèn',
    shortEn: 'Bronze Forge',
    isDark: true,
    themeColor: '#281917',
    swatches: ['#281917', '#D95848', '#E2A84C']
  },
  {
    id: 'bamboo-pavilion',
    nameVi: 'Trúc Đêm Kiếm Các',
    nameEn: 'Bamboo Sword Pavilion',
    shortVi: 'Kiếm Các',
    shortEn: 'Pavilion',
    isDark: true,
    themeColor: '#1D261F',
    swatches: ['#1D261F', '#D65A54', '#72B888']
  }
];

export const WARRIOR_THEME_MAP: Record<ResolvedWarriorTheme, WarriorThemeMeta> =
  WARRIOR_THEMES.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<ResolvedWarriorTheme, WarriorThemeMeta>);

export function normalizeWarriorThemeId(raw?: string): WarriorThemeId {
  if (!raw || raw === 'auto') return 'auto';
  if (raw === 'obsidian-crimson') return 'night-camp';
  if (raw === 'war-parchment') return 'crimson-dawn';
  if (raw in WARRIOR_THEME_MAP) return raw as ResolvedWarriorTheme;
  return 'auto';
}

export function resolveWarriorTheme(params: {
  selected: WarriorThemeId | string;
  effectiveShift: ShiftCode;
  currentHour: number;
  systemDark?: boolean;
}): ResolvedWarriorTheme {
  const normalized = normalizeWarriorThemeId(params.selected);
  if (normalized !== 'auto') {
    return normalized;
  }
  if (isAutoNightWindow(params.effectiveShift, params.currentHour, params.systemDark)) {
    return 'night-camp';
  }
  return 'crimson-dawn';
}

/* ============================================================================
   3. CULTIVATION RTOC — ZERO BLUE / ZERO CYAN / ZERO PURE BLACK
   Core Light: Thanh Vân Ngọc Giản | Core Dark: Tử Khí Tu Di (plum, gold & jade)
   ============================================================================ */
export const CULTIVATION_THEMES: CultivationThemeMeta[] = [
  {
    id: 'azure-jade',
    nameVi: 'Thanh Vân Ngọc Giản',
    nameEn: 'Emerald Cloud Jade',
    shortVi: 'Thanh Vân',
    shortEn: 'Cloud Jade',
    isDark: false,
    isCore: true,
    themeColor: '#2C7A5B',
    swatches: ['#F5F2E9', '#2C7A5B', '#C68B2C']
  },
  {
    id: 'sumeru-night',
    nameVi: 'Tử Khí Tu Di',
    nameEn: 'Sumeru Violet Aura',
    shortVi: 'Tử Khí',
    shortEn: 'Sumeru Plum',
    isDark: true,
    isCore: true,
    themeColor: '#231A29',
    swatches: ['#231A29', '#D6A85C', '#66B58B']
  },
  {
    id: 'liuli-peak',
    nameVi: 'Kim Ngọc Tiên Sơn',
    nameEn: 'Gold-Plum Immortal Peak',
    shortVi: 'Kim Ngọc',
    shortEn: 'Gold Peak',
    isDark: false,
    themeColor: '#925C96',
    swatches: ['#F6F3EA', '#925C96', '#C48A2C']
  },
  {
    id: 'white-orchid',
    nameVi: 'Bạch Lan Tuyên Chỉ',
    nameEn: 'White Orchid Xuan',
    shortVi: 'Bạch Lan',
    shortEn: 'Orchid',
    isDark: false,
    themeColor: '#B35252',
    swatches: ['#F6F1EA', '#B35252', '#2E7A5C']
  },
  {
    id: 'starry-dao',
    nameVi: 'Tử Hà Tiên Đạo',
    nameEn: 'Purple Mist Dao',
    shortVi: 'Tử Hà',
    shortEn: 'Purple Dao',
    isDark: true,
    themeColor: '#291C2D',
    swatches: ['#291C2D', '#D9AD62', '#6CB88F']
  },
  {
    id: 'xuanming-oled',
    nameVi: 'Ngọc Bích Dạ Sơn',
    nameEn: 'Night Emerald Peak',
    shortVi: 'Ngọc Bích',
    shortEn: 'Emerald Peak',
    isDark: true,
    themeColor: '#1B2622',
    swatches: ['#1B2622', '#66B58B', '#D6A85C']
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

export function resolveCultivationTheme(params: {
  selected: CultivationThemeId | string;
  effectiveShift: ShiftCode;
  currentHour: number;
  systemDark?: boolean;
}): ResolvedCultivationTheme {
  const normalized = normalizeCultivationThemeId(params.selected);
  if (normalized !== 'auto') {
    return normalized;
  }
  if (isAutoNightWindow(params.effectiveShift, params.currentHour, params.systemDark)) {
    return 'sumeru-night';
  }
  return 'azure-jade';
}

/* ============================================================================
   9-TIER EASTERN WARRIOR EVOLUTION (+ Post-999 Ascension: Hoàng Đế • Cảnh N ★)
   ============================================================================ */
export interface WarriorAvatarTier {
  tier: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  titleVi: string;
  titleEn: string;
  descVi: string;
  bandLabel: string;
  rangeLabel: string;
  minLv: number;
  maxLv: number;
  isExpansion?: boolean;
  ascensionTier?: number; // >= 2 when level > 999
}

export const WARRIOR_9_TIERS: WarriorAvatarTier[] = [
  {
    tier: 1,
    titleVi: 'Dân Binh',
    titleEn: 'Militia Recruit',
    descVi: 'Áo vải, băng trán đỏ, đoản kiếm, lửa trại',
    bandLabel: 'A2',
    rangeLabel: 'Lv. 1–25',
    minLv: 1,
    maxLv: 25
  },
  {
    tier: 2,
    titleVi: 'Bộ Binh',
    titleEn: 'Foot Soldier',
    descVi: 'Nón sắt phương Đông, trường thương & kiếm',
    bandLabel: 'A2+',
    rangeLabel: 'Lv. 26–60',
    minLv: 26,
    maxLv: 60
  },
  {
    tier: 3,
    titleVi: 'Tiên Phong',
    titleEn: 'Vanguard',
    descVi: 'Giáp nhẹ vảy cá, áo choàng đỏ ngắn',
    bandLabel: 'A2+ → B1',
    rangeLabel: 'Lv. 61–100',
    minLv: 61,
    maxLv: 100
  },
  {
    tier: 4,
    titleVi: 'Hiệu Úy',
    titleEn: 'Captain',
    descVi: 'Mũ trụ chỏm lông đỏ, giáp vai, trường kiếm',
    bandLabel: 'B1 → 5.5',
    rangeLabel: 'Lv. 101–200',
    minLv: 101,
    maxLv: 200
  },
  {
    tier: 5,
    titleVi: 'Tướng Quân',
    titleEn: 'General',
    descVi: 'Giáp thép viền đồng, áo choàng dài, đại đao',
    bandLabel: '5.5 → 6.5',
    rangeLabel: 'Lv. 201–320',
    minLv: 201,
    maxLv: 320
  },
  {
    tier: 6,
    titleVi: 'Đại Tướng',
    titleEn: 'Grand General',
    descVi: 'Giáp hoàng kim, chiến kỳ răng cưa sau lưng',
    bandLabel: '6.5 → 7.0',
    rangeLabel: 'Lv. 321–450',
    minLv: 321,
    maxLv: 450
  },
  {
    tier: 7,
    titleVi: 'Nguyên Soái',
    titleEn: 'Marshal',
    descVi: 'Chiến bào đỏ thẫm, song kỳ, kiếm khí lửa',
    bandLabel: '7.0 → 7.5',
    rangeLabel: 'Lv. 451–600',
    minLv: 451,
    maxLv: 600
  },
  {
    tier: 8,
    titleVi: 'Thân Vương',
    titleEn: 'Imperial Prince',
    descVi: 'Kim quan, giáp long lân, kiếm phát quang',
    bandLabel: '7.5 → 8.5',
    rangeLabel: 'Lv. 601–800',
    minLv: 601,
    maxLv: 800,
    isExpansion: true
  },
  {
    tier: 9,
    titleVi: 'Hoàng Đế',
    titleEn: 'Emperor',
    descVi: 'Mũ bình thiên chuỗi ngọc, long bào, Thiên Tử Kiếm',
    bandLabel: '8.5 → 9.0',
    rangeLabel: 'Lv. 801–999',
    minLv: 801,
    maxLv: 999,
    isExpansion: true
  }
];

export function getWarriorAvatarTier(activeLevel: number): WarriorAvatarTier {
  if (activeLevel > 999) {
    const ascensionTier = Math.floor((activeLevel - 1000) / 200) + 2;
    const base = WARRIOR_9_TIERS[8];
    return {
      ...base,
      titleVi: `Hoàng Đế • Cảnh ${ascensionTier}`,
      titleEn: `Emperor • Realm ${ascensionTier}`,
      rangeLabel: `Lv. ${Math.floor(activeLevel)}+`,
      bandLabel: '9.0+',
      ascensionTier
    };
  }
  const found =
    WARRIOR_9_TIERS.find((t) => activeLevel >= t.minLv && activeLevel <= t.maxLv) ??
    WARRIOR_9_TIERS[0];
  return found;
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
