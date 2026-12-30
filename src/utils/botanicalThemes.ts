import type { BotanicalThemeId, ResolvedBotanicalTheme, ShiftCode, ThemeMode } from '../types/models';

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
    themeColor: '#131A16',
    swatches: ['#131A16', '#76A88C', '#E09F67']
  },
  {
    id: 'midnight-ink',
    nameVi: 'Mực Đêm Tối Giản (OLED)',
    nameEn: 'Midnight Ink (OLED)',
    shortVi: 'Mực Đêm',
    shortEn: 'Midnight',
    isDark: true,
    themeColor: '#0F1316',
    swatches: ['#0F1316', '#63A69F', '#D4B46A']
  }
];

export const BOTANICAL_THEME_MAP: Record<ResolvedBotanicalTheme, BotanicalThemeMeta> =
  BOTANICAL_THEMES.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<ResolvedBotanicalTheme, BotanicalThemeMeta>);

/**
 * Resolves active static Botanical Theme:
 * - Explicit theme ID -> returns that theme directly
 * - 'auto' -> maps smoothly by Shift (K1 Pine, K2 Meadow, K3 Campfire, OFF Sakura) or Dark preference
 */
export function resolveBotanicalTheme(params: {
  selected: BotanicalThemeId;
  effectiveShift: ShiftCode;
  legacyTheme: ThemeMode;
}): ResolvedBotanicalTheme {
  const { selected, effectiveShift, legacyTheme } = params;
  if (selected !== 'auto' && selected in BOTANICAL_THEME_MAP) {
    return selected;
  }
  if (effectiveShift === 'K3' || legacyTheme === 'dark') {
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
