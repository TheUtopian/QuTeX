# QuTeX

**A visual math editor that renders with KaTeX.** Click anywhere in a rendered formula and type: fractions, roots, scripts, matrices and chemical equations are real boxes you step into, and the LaTeX stays clean.

- **Three views:** Normal (inline), Display, and LaTeX (editable code)
- **Palette:** basic, Greek, relations, arrows, big operators, functions, accents, fonts, **chemistry (mhchem)**, matrices. Toggle any combination of sections on or off.
- **Fast typing:**
  - `/` makes a fraction and `^` / `_` make scripts
  - `\alpha` followed by Space inserts the symbol
  - `sin`, `cos` and `log` become operators as you type
  - `<=` turns into ≤
- **Lossless:** anything KaTeX renders but QuTeX doesn't model stays as an editable LaTeX chip
- **Interface in English, Azerbaijani and Russian**, and you can add your own languages
- **Editor.js block tool** included
- Touch keyboards supported; no dependencies besides KaTeX ≥ 0.16

## Contents

- [Install](#install)
- [Quick start](#quick-start)
- [Options](#options) · [Methods](#methods) · [Helpers](#helpers)
- [Editor.js](#editorjs)
- [Translations](#translations)
- [Chemistry](#chemistry)
- [How it works](#how-it-works)
- [Project layout](#project-layout)
- [Development](#development) · [Releasing](#releasing)

## Install

```bash
npm install qutex katex
```

Or load it with a script tag, which exposes a global `QuTeX`:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
<script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
<!-- optional: chemistry (\ce, \pu) -->
<script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/mhchem.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/qutex@0.1/dist/qutex.min.js"></script>
```

QuTeX's stylesheet is injected automatically. To ship it yourself, pass `injectStyles: false` and include `qutex/style.css` (`dist/qutex.css`).

## Quick start

```js
import katex from 'katex';
import 'katex/contrib/mhchem';            // optional: chemistry
import 'katex/dist/katex.min.css';
import { QuTeXEditor } from 'qutex';

const editor = new QuTeXEditor(document.getElementById('formula'), {
  katex,                                  // or rely on window.katex
  latex: 'x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}',
  lang: 'az',                             // 'en' | 'az' | 'ru'
  onChange: latex => console.log(latex),
});

editor.getLatex();            // current LaTeX
editor.setLatex('E=mc^2');
editor.setView('latex');      // 'normal' | 'display' | 'latex'
editor.setLang('ru');
```

With the script-tag build, write `new QuTeX.QuTeXEditor(...)`. See [`examples/basic.html`](examples/basic.html).

## Options

| Option | Default | Description |
|---|---|---|
| `latex` | `''` | Initial formula |
| `view` | `'display'` | `'normal'`, `'display'` or `'latex'` |
| `lang` | `'en'` | `'en'`, `'az'`, `'ru'` or a code added with `addLocale`. A region code like `'ru-RU'` falls back to `ru`. |
| `toolbar` | `true` | `true` shows it always, `'focus'` only while editing, `false` never |
| `viewSwitch` | `true` | Show the Normal / Display / LaTeX switch |
| `theme` | `'light'` | `'light'`, `'dark'` or `'auto'` (follows the OS) |
| `sections` | all | Palette sections offered as toggle buttons, e.g. `['basic', 'greek', 'chemistry']` |
| `open` | `['basic']` | Sections shown at start. Several can be open at once. Remembered with `storageKey`. |
| `scale` | `1.9` | Formula size relative to the surrounding text |
| `readOnly` | `false` | Display only, no editing |
| `autofocus` | `false` | |
| `storageKey` | `null` | Save the formula and view in `localStorage` under this key |
| `injectStyles` | `true` | Inject the stylesheet once per document |
| `katex` | `window.katex` | The KaTeX instance to use |
| `onChange(latex, editor)` | | Called after every edit |
| `onExit(direction, editor)` | | The caret tried to leave the formula: `'left'`, `'right'`, `'up'` or `'down'` |
| `onFocus(editor)`, `onBlur(editor)` | | |

## Methods

- `getLatex()`
- `setLatex(latex, {silent})`
- `getView()`, `setView(view)`
- `isDisplay()`
- `setLang(lang)`, `getLang()`
- `getOpenSections()`, `setOpenSections(list)`, `toggleSection(name, on?)`
- `focus()`, `setCaret('start' | 'end')`
- `insertLatex(latex)`
- `undo()`, `redo()`
- `destroy()`
- `element`: the editor's root node

## Helpers

```js
import { renderStatic, toHTML, normalize, parse, toLatex, addLocale, PALETTE } from 'qutex';

renderStatic(el, '\\sqrt{2}', { display: true });   // read-only render into an element
toHTML('\\sqrt{2}');                                 // KaTeX HTML string
normalize('\\frac12');                               // '\\frac{1}{2}'
```

## Editor.js

```js
import EditorJS from '@editorjs/editorjs';
import katex from 'katex';
import 'katex/contrib/mhchem';
import 'katex/dist/katex.min.css';
import FormulaTool from 'qutex/editorjs';

const editor = new EditorJS({
  holder: 'editor',
  tools: {
    formula: { class: FormulaTool, config: { katex, lang: 'az' } },
  },
  i18n: { messages: { toolNames: { Formula: FormulaTool.toolName('az') } } }, // "Düstur"
});
```

With the script-tag build, use `QuTeX.FormulaTool`. See [`examples/editorjs.html`](examples/editorjs.html).

**Saved block:**

```json
{ "type": "formula", "data": { "latex": "E_k=\\frac{1}{2}mv^2", "display": true } }
```

**How the block behaves:**
- The toolbar appears only while a formula is being edited.
- Enter, Backspace, Tab and Ctrl+A act on the formula, not on the surrounding Editor.js blocks.
- The arrow keys at the edges of a formula move to the neighbouring block.
- Pasting `$$…$$` or `\[…\]` creates a formula block, and you can convert a formula block to or from a paragraph.
- Empty formulas are dropped on save, and read-only mode is supported.

**Config options:**

| Option | Values |
|---|---|
| `lang` | `'en'`, `'az'` or `'ru'` |
| `katex` | KaTeX instance |
| `toolbar` | `'focus'` (default), `true` or `false` |
| `sections` | Palette sections offered |
| `open` | Sections shown when editing starts (default `['basic']`) |
| `scale` | Formula size (default `1.5`) |
| `theme` | `'light'`, `'dark'` or `'auto'` |
| `keepEmpty` | `true` / `false` |

`FormulaTool.setLang('ru')` switches the language of every formula block on the page.

To show saved formulas on your site, use `formulaToHTML(block.data)` from `qutex/editorjs` and include `katex.min.css` on the page.

## Translations

QuTeX ships with `en`, `az` and `ru`, one file each in [`src/i18n/locales/`](src/i18n/locales). Keys a language doesn't define fall back to English. To add a language at runtime:

```js
import { addLocale } from 'qutex';
addLocale('tr', { view: { normal: 'Satır içi', display: 'Blok' }, sections: { basic: 'Temel' } });
```

To add one to the project itself, copy `en.js`, translate it and register it in `src/i18n/index.js`. A unit test checks that every language covers every key.

## Chemistry

When KaTeX's `mhchem` extension is loaded, you get the Chemistry section and `\ce{}` / `\pu{}` boxes. The section has keys for:

- **Reaction arrows**: `->`, `<=>`, `<=>>`, `<-->`, and arrows with text above or below (`->[Pd]`, `->[Δ]`, `->[hν]`)
- **Bonds**: single, double and triple (`-`, `=`, `#`, as in `H-C#C-H`), wavy, dotted and dative (`\bond{->}`)
- **Species**: charges, oxidation states (`Fe^{II}`), radicals, isotopes (`^{14}_{6}C`), electrons, neutrons, α and γ particles
- **Notation**: states (`(aq)`, `(s)`…), precipitate and gas arrows, hydrates (`*`), complexes (`[…]`), cell diagrams (`|`, `||`)
- **Units and symbols**: `\pu` units (°C, kJ mol⁻¹, mol L⁻¹…) and thermodynamic symbols (ΔH°, K_a, pH, `[\ce{X}]`). Formulas themselves you type, e.g. `CO2`, `H2SO4`.

KaTeX has no structural formulas (chemfig) or Lewis structures, so those aren't available.

mhchem reads its argument as a single block, so you can't edit a reaction symbol by symbol. While the caret is inside a chemistry box you edit its mhchem code (`2H2 + O2 -> 2H2O`), with a live preview underneath. When the caret leaves the box, the rendered reaction is shown.

## How it works

QuTeX keeps its own tree of the formula and re-renders it through KaTeX on every edit. Each node is emitted as `\mathord{\htmlData{nid=…}{…}}`. It uses `\mathbin`, `\mathrel` and so on where needed so KaTeX's spacing stays correct. The rendered HTML therefore carries `data-nid` attributes, and those map clicks and caret positions back to the tree.

`\htmlData` needs KaTeX's `trust: true`. QuTeX turns that on only for its own render calls.

## Project layout

```
src/
  index.js              public API (package "qutex")
  browser.js            entry for the script-tag build (window.QuTeX)
  core/                 no DOM needed
    model.js            formula tree: rows and nodes
    symbols.js          symbol / command / environment tables
    parser.js           LaTeX → tree (never throws)
    serializer.js       tree → clean LaTeX
    render.js           tree → tagged KaTeX source
    builders.js         node builders and conversions
    katex.js            KaTeX instance and probing
  editor/
    QuTeXEditor.js      the component: input, caret, selection, undo, views
    palette.js          palette sections and keys (declarative)
    template.js         editor DOM
    static.js           stylesheet injection, read-only rendering
    styles.css          scoped styles (qutex-* classes, --qutex-* variables)
  i18n/                 index.js + locales/{en,az,ru}.js
  editorjs/             Editor.js block tool (package "qutex/editorjs")
types/                  TypeScript definitions
dist/                   built files (committed, so the repo works without a build)
demo/                   demo page (published to GitHub Pages)
examples/               minimal script-tag and Editor.js pages
test/                   unit tests (node:test) and browser tests (Playwright + Chrome)
scripts/build.mjs       esbuild build
```

## Development

```bash
npm install
npm run build          # → dist/
npm test               # unit tests + browser tests (uses installed Chrome; set CHROME=/path/to/chrome if needed)
```

Open `demo/index.html` or `examples/*.html` straight from disk; they load `../dist/qutex.min.js`.

**GitHub setup:**

| Workflow | What it does |
|---|---|
| **CI** (`.github/workflows/ci.yml`) | Builds, checks that the committed `dist/` is up to date, and runs all tests on every push and pull request. |
| **Pages** (`pages.yml`) | Publishes the demo to `https://<owner>.github.io/<repo>/`. Turn it on once under Settings → Pages → Source: **GitHub Actions**. |
| **Release** (`release.yml`) | Publishing a GitHub release tagged `vX.Y.Z` publishes that version to npm with provenance. Add an `NPM_TOKEN` repository secret first; without it the job is skipped. |

## Releasing

1. Bump `version` in `package.json` and add an entry to `CHANGELOG.md`.
2. Run `npm run build`, then commit, including `dist/`.
3. Create a GitHub release with the tag `v<version>`, for example `v0.1.1`. The Release workflow publishes it to npm.

## License

[MIT](LICENSE)
