// Build → dist/   (node scripts/build.mjs)
//   dist/esm/          ES modules: index.js, editorjs.js (+ shared chunk)
//   dist/qutex.cjs     CommonJS        dist/qutex-editorjs.cjs
//   dist/qutex.js      browser build, global `QuTeX` (includes the Editor.js tool)
//   dist/qutex.min.js  minified browser build
//   dist/qutex.css     stylesheet (also injected automatically by default)
import {build} from 'esbuild';
import {readFileSync, mkdirSync, copyFileSync, rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const banner = `/*! qutex v${pkg.version} | ${pkg.license} License | KaTeX visual formula editor */`;
const version = {name: 'version', setup(b) {
  b.onLoad({filter: /src[\\/]index\.js$/}, a => ({contents: readFileSync(a.path, 'utf8').replace('__VERSION__', pkg.version), loader: 'js'}));
}};
const common = {bundle: true, loader: {'.css': 'text'}, banner: {js: banner}, target: 'es2020', legalComments: 'none', logLevel: 'warning', plugins: [version]};

rmSync('dist', {recursive: true, force: true});
mkdirSync('dist', {recursive: true});
await build({...common, entryPoints: {index: 'src/index.js', editorjs: 'src/editorjs/index.js'}, format: 'esm', splitting: true, outdir: 'dist/esm', chunkNames: 'chunks/[name]-[hash]'});
await build({...common, entryPoints: ['src/index.js'], format: 'cjs', outfile: 'dist/qutex.cjs'});
await build({...common, entryPoints: ['src/editorjs/index.js'], format: 'cjs', outfile: 'dist/qutex-editorjs.cjs'});
await build({...common, entryPoints: ['src/browser.js'], format: 'iife', globalName: 'QuTeX', outfile: 'dist/qutex.js'});
await build({...common, entryPoints: ['src/browser.js'], format: 'iife', globalName: 'QuTeX', minify: true, outfile: 'dist/qutex.min.js'});
copyFileSync('src/editor/styles.css', 'dist/qutex.css');
console.log(`qutex ${pkg.version} built → dist/`);
