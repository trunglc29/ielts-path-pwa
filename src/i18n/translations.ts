import type { UiLang } from '../types/models';

export const APP_NAME = 'FluentPath';
export const APP_VERSION = 'v2.1.3';

/**
 * Reads the active UI language directly from localStorage for non-React services/utilities.
 */
export function getActiveUiLang(): UiLang {
  try {
    if (typeof localStorage === 'undefined') return 'vi';
    const raw = localStorage.getItem('ielts_path_settings_v1');
    if (!raw) return 'vi';
    const parsed = JSON.parse(raw) as { uiLang?: UiLang };
    return parsed.uiLang === 'en' ? 'en' : 'vi';
  } catch {
    return 'vi';
  }
}

/**
 * Bilingual UI helper: returns English UI text when uiLang === 'en' and Vietnamese when uiLang === 'vi'.
 * Note: Study meanings, translations, and detailed Vietnamese explanations remain visible in Vietnamese
 * in both modes so learners get full English immersion without losing comprehension.
 */
export function tr(lang: UiLang, vi: string, en: string): string {
  return lang === 'en' ? en : vi;
}

/** Bilingual UI helper using current persisted UI language (for services & utilities outside React). */
export function trNow(vi: string, en: string): string {
  return getActiveUiLang() === 'en' ? en : vi;
}

/** Localizes the default focus timer label seamlessly when the user switches VI <-> EN. */
export function localizeTimerLabel(label: string, lang: UiLang): string {
  if (label === 'Phiên tập trung' || label === 'Focus Session') {
    return lang === 'en' ? 'Focus Session' : 'Phiên tập trung';
  }
  return label;
}

export function formatStudyDate(dateStr: string, lang: UiLang): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (lang === 'en') {
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${weekdays[dt.getDay()]}, ${months[dt.getMonth()]} ${d}, ${y}`;
  }
  const weekdaysVi = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  return `${weekdaysVi[dt.getDay()]}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
}
