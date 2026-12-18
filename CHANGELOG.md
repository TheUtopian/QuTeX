# Changelog

## 0.1.0 — 2026-12-18

First release.

- `QuTeXEditor`: click-and-type editing of KaTeX-rendered formulas.
  - Fractions, roots, scripts, delimiters that grow with their content, accents, fonts, big operators, matrices and cases.
  - Normal, Display and LaTeX views.
  - Undo and redo, copy and paste as LaTeX, and LaTeX editing of any selected part.
- Chemistry with mhchem: `\ce` and `\pu` boxes, with a live preview while editing.
- Interface in English, Azerbaijani and Russian, plus `addLocale()` for more languages.
- Editor.js block tool (`qutex/editorjs`).
- Builds: ES modules, CommonJS, a browser script (`window.QuTeX`), TypeScript types.
