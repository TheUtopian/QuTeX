// Unit tests for the parser, serializer, renderer and translations (node --test).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import 'katex/contrib/mhchem';
import {setKatex} from '../../src/core/katex.js';
import {parse} from '../../src/core/parser.js';
import {ex} from '../../src/core/serializer.js';
import {tagged} from '../../src/core/render.js';
import {link} from '../../src/core/model.js';
import {locales, strings, addLocale} from '../../src/i18n/index.js';
import {PALETTE, SECTION_KEYS} from '../../src/editor/palette.js';

setKatex(katex);

const ROUND_TRIP = [
  'x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}',
  'e^{i\\pi}+1=0',
  '\\int_{-\\infty}^{\\infty}e^{-x^2}\\,dx=\\sqrt{\\pi}',
  '\\sum_{n=1}^{\\infty}\\frac{1}{n^2}=\\frac{\\pi^2}{6}',
  '\\lim_{x\\to 0}\\frac{\\sin x}{x}=1',
  'A^{-1}=\\frac{1}{ad-bc}\\begin{pmatrix}d & -b \\\\ -c & a\\end{pmatrix}',
  '|x|=\\begin{cases}x & x\\ge 0 \\\\ -x & x<0\\end{cases}',
  'f(x)=x^2\\quad\\text{for all }x\\in\\mathbb{R}',
  '\\left(\\frac{a}{b}\\right)^2\\xrightarrow[u]{o}\\overset{def}{=}',
  '\\ce{Fe^{2+} <=> Fe^{3+} + e-}\\quad\\pu{123 kJ/mol}',
  '\\sqrt[3]{x}+\\hat{y}+\\mathring{a}+\\textcolor{red}{z}',
];

test('LaTeX round-trips through the model unchanged (up to spaces)', () => {
  for (const t of ROUND_TRIP) assert.equal(ex(parse(t)).replace(/\s+/g, ''), t.replace(/\s+/g, ''), t);
});

test('normalising braces single-token arguments', () => {
  assert.equal(ex(parse('\\frac12')), '\\frac{1}{2}');
  assert.equal(ex(parse('x^{2}')), 'x^2');
});

test('parser never throws on malformed input', () => {
  for (const t of ['}', '\\left(', '\\begin{pmatrix}a&', '{{{', '\\frac', '^^', '\\unknowncommand{x}', '&&\\\\']) {
    assert.doesNotThrow(() => ex(parse(t)), t);
  }
});

test('tagged source renders with KaTeX and carries node ids', () => {
  for (const t of ROUND_TRIP) {
    const root = parse(t); link(root, null);
    const html = katex.renderToString(tagged(root, {display: true, active: null, inside: () => false}), {trust: true, strict: false, displayMode: true});
    assert.match(html, /data-nid="\d+"/, t);
  }
});

test('every locale translates every English key', () => {
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' && !Array.isArray(v) ? keys(v, p + k + '.') : [p + k]);
  const want = keys(locales.en);
  for (const code of Object.keys(locales)) {
    const have = new Set(keys(locales[code]));
    assert.deepEqual(want.filter(k => !have.has(k)), [], `missing in ${code}`);
    assert.equal(locales[code].help.length, locales.en.help.length, `help items in ${code}`);
  }
});

test('every palette section has a name in every locale', () => {
  for (const code of Object.keys(locales)) for (const t of SECTION_KEYS) assert.ok(locales[code].sections[t], `${code}.sections.${t}`);
});

test('palette LaTeX snippets parse', () => {
  for (const t of SECTION_KEYS) for (const k of PALETTE[t]) assert.doesNotThrow(() => parse(k.code), `${t}: ${k.code}`);
});

test('strings() falls back to English and handles region codes', () => {
  assert.equal(strings('ru-RU').copied, locales.ru.copied);
  assert.equal(strings('xx').copied, locales.en.copied);
  addLocale('tr', {copied: 'LaTeX olarak kopyalandı'});
  assert.equal(strings('tr').copied, 'LaTeX olarak kopyalandı');
  assert.equal(strings('tr').apply, locales.en.apply);
});

test('every palette label and LaTeX snippet renders with KaTeX (+ mhchem)', () => {
  const box = '\\textcolor{#8aa3b3}{\\square}';
  const bad = [];
  for (const t of SECTION_KEYS) for (const k of PALETTE[t]) {
    for (const [what, src] of [['label', k.label.replaceAll('□', box)], ['code', k.code.replace('‸', '')]]) {
      try { katex.renderToString(src, {throwOnError: true, trust: true, strict: false}); } catch (e) { bad.push(`${t} ${what}: ${src} — ${e.message.slice(0, 60)}`); }
    }
  }
  assert.deepEqual(bad, []);
});

test('chemistry section covers bonds, arrows, isotopes and units', () => {
  const codes = PALETTE.chemistry.map(k => k.code);
  for (const want of ['\\ce{-}', '\\ce{=}', '\\ce{#}', '\\ce{\\bond{~}}', '\\ce{\\bond{->}}', '\\ce{ <=> }', '\\ce{ <-> }', '\\ce{^{4}_{2}He}', '\\pu{kJ mol-1}'])
    assert.ok(codes.includes(want), want);
});

test('chemistry section has no keys that duplicate other keys or are typed more easily', () => {
  const codes = PALETTE.chemistry.map(k => k.code);
  const gone = ['\\ce{(s)}', '\\ce{(l)}', '\\ce{(g)}', '\\ce{(aq)}', '\\ce{^{2+}}', '\\ce{^{3-}}', '\\ce{^{‸}_{}}', '\\ce{^{1}_{0}n}', '[\\ce{‸}]', '\\rightleftharpoons ', '\\xrightarrow{}'];
  for (const code of gone) assert.ok(!codes.includes(code), 'should be removed: ' + code);
  // the arrows live in the Arrows section
  const arrows = PALETTE.arrows.map(k => k.code);
  assert.ok(arrows.includes('\\rightleftharpoons ') && arrows.includes('\\xrightarrow{}'), 'Arrows keeps rightleftharpoons and xrightarrow');
});
