# Changelog

## Unreleased

- Chemistry section expanded (all keys checked to render in KaTeX + mhchem):
  - **bonds**: single `-`, double `=`, triple `#`, plus `\bond{~}`, `\bond{~-}`, `\bond{~=}`, `\bond{...}` and dative `\bond{->}` / `\bond{<-}`;
  - **arrows**: `<=>>`, `<<=>`, `<-->`, and arrows with text above / above-and-below (`->[…]`, `->[…][…]`), light `->[hν]`;
  - **species**: oxidation states (`Fe^{II}`), radicals (`X^{.}`), electron, α and γ particles, charges `^+ ^-`;
  - **notation**: complexes `[…]`, cell diagrams `|` and `||`, fractions `1/2`;
  - **units** (`\pu`): °C, K, kJ mol⁻¹, mol L⁻¹, kPa, g mol⁻¹;
  - **thermodynamics**: ΔH°, ΔG°, K_eq, K_a, pK_a, pH.
  Templates put the cursor in the right place (inside `->[…]`, the complex brackets).
- Removed ready-made formula keys (H₂O, CO₂, NaCl…) from Chemistry; type formulas in a chemistry box instead.
- Removed redundant Chemistry keys: the state keys `(s)` `(l)` `(g)` `(aq)`, `X^{2+}` / `X^{3-}`, the isotope template `^{14}_{6}C`, the neutron `^{1}_{0}n`, the concentration `[X]`, and the duplicate `\rightleftharpoons` / `\xrightarrow` (both stay in Arrows). All of these can still be typed inside a `\ce{}` box.
- Palette keys with long labels widen to two or more columns instead of being clipped.
- Palette sections are toggle buttons instead of tabs. Several can be open at once, and the buttons wrap on narrow screens. New options `sections` and `open`; new methods `getOpenSections()`, `setOpenSections()` and `toggleSection()`. `tabs` still works as an alias for `sections`.
- Toolbar buttons sit edge to edge, sharing borders, with no gaps.
- Removed the move (← → ↑ ↓), next-box, delete and “edit as LaTeX” buttons; Undo, Redo and Clear moved to the top bar next to the size buttons. Keyboard shortcuts and double-click editing still work.
- The toolbar never takes focus: buttons are out of the Tab order, and clicking any button or empty toolbar space keeps focus in the formula. Fixes the Editor.js toolbar closing when you clicked a button.
- Basic is the only section open when an editor starts; section choices are no longer remembered between page loads.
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
