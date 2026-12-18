/* qutex — UI translations. Add a language with addLocale(code, strings); missing keys fall back to English. */
import en from './locales/en.js';
import az from './locales/az.js';
import ru from './locales/ru.js';

export const locales = {en, az, ru};
/** Register or extend a locale. Missing keys fall back to English. */
export function addLocale(code, strings) { locales[code] = merge(locales[code] || {}, strings); }
function merge(a, b) { const o = {...a}; for (const k in b) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? merge(a[k] || {}, b[k]) : b[k]; return o; }
/** Strings for a language code ('az', 'ru-RU' → 'ru'), merged over English. */
export function strings(lang) {
  const code = String(lang || 'en').toLowerCase();
  const l = locales[code] || locales[code.split('-')[0]] || {};
  return merge(en, l);
}
