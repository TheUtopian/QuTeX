/* qutex — public API */
import {parse} from './core/parser.js';
import {ex} from './core/serializer.js';

export {QuTeXEditor} from './editor/QuTeXEditor.js';
export {renderStatic, injectStyles, toHTML} from './editor/static.js';
export {PALETTE, SECTION_KEYS, TAB_KEYS} from './editor/palette.js';
export {setKatex, getKatex, hasMhchem} from './core/katex.js';
export {locales, addLocale, strings} from './i18n/index.js';
export {parse, ex as toLatex};

/** Parse and re-export LaTeX (e.g. '\\frac12' → '\\frac{1}{2}'). */
export const normalize = latex => ex(parse(latex));
export const version = '__VERSION__';
