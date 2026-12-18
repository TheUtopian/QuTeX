/*! qutex v0.1.0 | MIT License | KaTeX visual formula editor */
import {
  PALETTE,
  QuTeXEditor,
  SECTION_KEYS,
  TAB_KEYS,
  addLocale,
  ex,
  getKatex,
  hasMhchem,
  injectStyles,
  locales,
  parse,
  renderStatic,
  setKatex,
  strings,
  toHTML
} from "./chunks/chunk-RSLPYH5R.js";

// src/index.js
var normalize = (latex) => ex(parse(latex));
var version = "0.1.0";
export {
  PALETTE,
  QuTeXEditor,
  SECTION_KEYS,
  TAB_KEYS,
  addLocale,
  getKatex,
  hasMhchem,
  injectStyles,
  locales,
  normalize,
  parse,
  renderStatic,
  setKatex,
  strings,
  toHTML,
  ex as toLatex,
  version
};
