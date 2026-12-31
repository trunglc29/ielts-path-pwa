import type { UiLang } from '../types/models';

export const APP_NAME = 'FluentPath';
export const APP_VERSION = 'v2.1.1';

/**
 * Bilingual UI helper: returns English UI text when uiLang === 'en' and Vietnamese when uiLang === 'vi'.
 * Note: Study meanings, translations, and detailed Vietnamese explanations remain visible in Vietnamese
 * in both modes so learners get full English immersion without losing comprehension.
 */
export function tr(lang: UiLang, vi: string, en: string): string {
  return lang === 'en' ? en : vi;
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
