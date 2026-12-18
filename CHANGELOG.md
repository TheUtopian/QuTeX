# Changelog

## Unreleased

- Palette sections are toggle buttons instead of tabs. Several can be open at once, and the buttons wrap on narrow screens. New options `sections` and `open`; new methods `getOpenSections()`, `setOpenSections()` and `toggleSection()`. `tabs` still works as an alias for `sections`.
- Toolbar buttons sit edge to edge, sharing borders, with no gaps.
- Removed the Copy LaTeX button. Ctrl+C / ⌘C still copies as LaTeX, and the LaTeX view shows the code.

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
