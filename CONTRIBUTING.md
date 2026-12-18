# Contributing

## Setup

```bash
npm install
npm run build
npm test
```

The browser tests drive an installed Chrome through Playwright. They look for Chrome at `/usr/bin/google-chrome`; set `CHROME=/path/to/chrome` if yours is elsewhere. CDN requests are served from `node_modules`, so the tests run offline.

## Guidelines

- Source lives in `src/`. `dist/` is generated, but it is committed so the repository works without a build. Run `npm run build` and commit `dist/` together with your change; CI fails if they don't match.
- **New palette keys:** edit `src/editor/palette.js`.
- **New commands the editor should model:** edit `src/core/symbols.js`.
- **New or changed interface text:** add it to `src/i18n/locales/en.js` and to every other language file. A unit test fails if a language is missing a key.
- Keep the core (`src/core/`) free of DOM access.
- Add a test for every bug fix: a unit test in `test/unit/` for parsing or serialization, otherwise a browser test in `test/browser.test.cjs`.

## Translations

Native-speaker review of `az.js` and `ru.js` is very welcome, especially the view names and the help text.
