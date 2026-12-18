// Browser tests: node test/browser.test.cjs
// Uses an installed Chrome (CHROME env, default /usr/bin/google-chrome — present on GitHub's ubuntu runners).
// CDN requests are served from node_modules, so no network is needed.
const {chromium} = require('playwright-core'); const fs = require('fs'), path = require('path');
const NM = path.join(__dirname, '..', 'node_modules'), ROOT = path.join(__dirname, '..');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox']});
  const pg = await b.newPage({viewport: {width: 1100, height: 1000}});
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.route('**/*', r => {
    const u = r.request().url(); let f = null;
    if (u.includes('/KaTeX/0.16.11/')) f = path.join(NM, 'katex/dist', u.split('/0.16.11/')[1]);
    else if (u.includes('/npm/katex@')) f = path.join(NM, 'katex', u.split(/\/npm\/katex@[^/]+\//)[1]);
    else if (u.includes('@editorjs/editorjs@')) f = path.join(NM, '@editorjs/editorjs/dist/editorjs.umd.js');
    else if (u.includes('@editorjs/header@')) f = path.join(NM, '@editorjs/header/dist/header.umd.js');
    else if (u.startsWith('file:')) return r.continue();
    return f && fs.existsSync(f) ? r.fulfill({path: f}) : r.abort();
  });
  await pg.addInitScript(() => localStorage.clear());
  await pg.goto('file://' + path.join(ROOT, 'demo/index.html')); await pg.waitForTimeout(1200);
  const main = '#main .qutex';
  // ---- main editor
  ok(await pg.locator(main).count() === 1, 'main editor mounted');
  await pg.evaluate(() => { window.ED = null; });
  await pg.click(main + ' .qutex-surface');
  await pg.keyboard.press('Control+a'); await pg.keyboard.press('Backspace');
  await pg.keyboard.type('x^2 +sin\\alpha /2');
  const tex1 = await pg.evaluate(() => document.querySelector('#main .qutex-code').value);
  ok(tex1 === 'x^2+\\sin\\frac{\\alpha}{2}', 'typing → ' + tex1);
  // language
  await pg.click('.langs [data-l=az]'); await pg.waitForTimeout(500);
  const az = await pg.evaluate(() => [...document.querySelectorAll('#main .qutex-secbar button')].map(b => b.textContent).slice(0, 3).join('|') + ' / ' + [...document.querySelectorAll('#main .qutex-seg button')].map(b => b.textContent).join('|'));
  ok(az.startsWith('Əsas|Yunan hərfləri') && az.includes('Sətirdaxili'), 'Azerbaijani UI: ' + az);
  ok(await pg.locator('#main [data-a=copy]').count() === 0, 'no Copy LaTeX button');
  // section toggles: open several at once, close again
  const panes = () => pg.evaluate(() => [...document.querySelectorAll('#main .qutex-pane')].map(p => p.dataset.s).join(','));
  ok(await panes() === 'basic', 'only Basic open by default');
  ok(await pg.evaluate(() => [...document.querySelectorAll('#ejs .qutex-pane')].every(p => p.dataset.s === 'basic')), 'Editor.js formulas open Basic by default');
  await pg.click('#main .qutex-secbar [data-s=greek]'); await pg.click('#main .qutex-secbar [data-s=chemistry]');
  ok(await panes() === 'basic,greek,chemistry', 'several sections open together: ' + await panes());
  ok(await pg.evaluate(() => getComputedStyle(document.querySelector('#main .qutex-pane .qutex-cap')).display) === 'block', 'section captions shown when several are open');
  await pg.click('#main .qutex-secbar [data-s=basic]'); await pg.click('#main .qutex-secbar [data-s=chemistry]');
  ok(await panes() === 'greek', 'toggling hides a section: ' + await panes());
  await pg.click('#main .qutex-secbar [data-s=basic]'); await pg.click('#main .qutex-secbar [data-s=greek]');
  const gap = await pg.evaluate(() => { const k = document.querySelectorAll('#main .qutex-keys .qutex-k'); const a = k[0].getBoundingClientRect(), b = k[1].getBoundingClientRect(); return Math.round(b.left - a.right); });
  ok(gap === -1, 'neighbouring keys share a border (gap ' + gap + 'px)');
  await pg.screenshot({path: 'test/az.png', clip: {x: 0, y: 0, width: 1100, height: 820}});
  await pg.click('.langs [data-l=ru]'); await pg.waitForTimeout(500);
  const ru = await pg.evaluate(() => [...document.querySelectorAll('#main .qutex-seg button')].map(b => b.textContent).join('|'));
  ok(ru === 'Строчная|Выключная|LaTeX', 'Russian UI: ' + ru);
  // ---- Editor.js
  ok(await pg.evaluate(() => document.querySelectorAll('#ejs .codex-editor').length) === 1, 'one Editor.js instance after language switches');
  ok(await pg.evaluate(() => document.querySelector('#ejs h2').textContent) === 'Энергия и реакции', 'sample document follows language');
  const nBlocks = () => pg.evaluate(() => document.querySelectorAll('#ejs .ce-block').length);
  const n0 = await nBlocks();
  ok(n0 === 5, 'Editor.js loaded with 5 blocks: ' + n0);
  ok(await pg.locator('#ejs .qutex').count() === 2, 'two formula blocks rendered');
  // click the first formula and type
  const f1 = pg.locator('#ejs .qutex').first();
  await f1.scrollIntoViewIfNeeded(); await pg.waitForTimeout(100);
  const bb = await f1.locator('.qutex-out').boundingBox();
  await pg.mouse.click(bb.x + bb.width - 2, bb.y + bb.height / 2);
  await pg.waitForTimeout(150);
  ok(await f1.evaluate(e => e.classList.contains('qutex-active')), 'formula block shows toolbar when active');
  // toolbar clicks must not take focus or close the toolbar (Editor.js 'focus' mode)
  const stillActive = () => f1.evaluate(e => e.classList.contains('qutex-active') && e.contains(document.activeElement));
  await f1.locator('.qutex-secbar [data-s=greek]').click(); ok(await stillActive(), 'section toggle keeps the formula active');
  await f1.locator('.qutex-secbar [data-s=greek]').click();
  await f1.locator('[data-a=zi]').click(); await f1.locator('[data-a=zo]').click(); ok(await stillActive(), 'size buttons keep the formula active');
  const pad = await f1.locator('.qutex-secbar').boundingBox(); await pg.mouse.click(pad.x + pad.width - 3, pad.y + 3);
  ok(await stillActive(), 'clicking empty toolbar space keeps the formula active');
  await f1.locator('.qutex-keys .qutex-k').nth(16).click(); await f1.locator('[data-a=undo]').click();
  ok(await stillActive(), 'palette key and undo keep the formula active');
  await f1.locator('.qutex-seg [data-m=latex]').click(); await f1.locator('.qutex-seg [data-m=display]').click();
  ok(await stillActive(), 'view switch keeps the formula active');
  ok(await f1.evaluate(e => [...e.querySelectorAll('button')].filter(b => !b.closest('.qutex-dlg')).every(b => b.tabIndex === -1)), 'toolbar buttons are not focusable');
  ok(await f1.evaluate(e => !e.querySelector('.qutex-nav') && !!e.querySelector('.qutex-bar [data-a=undo]') && !!e.querySelector('.qutex-bar [data-a=clear]')), 'undo/redo/clear sit in the top bar; move/delete row removed');
  await pg.keyboard.type('+mgh');
  await pg.keyboard.press('Enter'); await pg.keyboard.press('Backspace'); await pg.keyboard.type('h');
  ok(await nBlocks() === n0, 'Enter/Backspace inside formula do not touch Editor.js blocks');
  await pg.screenshot({path: 'test/ejs.png'});
  let saved = await pg.evaluate(async () => { const fr = document.querySelector('#ejs'); return null; });
  // save via button
  await pg.click('#saveBtn'); await pg.waitForTimeout(300);
  saved = JSON.parse(await pg.evaluate(() => document.getElementById('saved').textContent));
  const forms = saved.filter(b => b.type === 'formula').map(b => b.data);
  ok(forms[0] && forms[0].latex === 'E_k=\\frac{1}{2}mv^2+mgh' && forms[0].display === true, 'saved data: ' + JSON.stringify(forms[0]));
  ok(forms[1] && forms[1].latex === '\\ce{CH4 + 2O2 -> CO2 + 2H2O}', 'chem block saved: ' + forms[1].latex);
  // sanitizer must not mangle < >
  const refocus = async () => { await f1.scrollIntoViewIfNeeded(); const q = await f1.locator('.qutex-out').boundingBox(); await pg.mouse.click(q.x + q.width - 2, q.y + q.height / 2); await pg.waitForTimeout(100); };
  await refocus();
  await pg.keyboard.type('<b>c');
  await pg.click('#saveBtn'); await pg.click('#saveBtn'); await pg.waitForTimeout(300);
  saved = JSON.parse(await pg.evaluate(() => document.getElementById('saved').textContent));
  ok(saved.filter(b => b.type === 'formula')[0].data.latex.endsWith('+mgh<b>c'), 'LaTeX with < > survives save: ' + saved.filter(b => b.type === 'formula')[0].data.latex);
  // exit right → next block
  await refocus(); await pg.keyboard.press('End'); await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(150);
  const where = await pg.evaluate(() => document.activeElement.closest('.ce-block') && document.activeElement.closest('.ce-block').innerText.slice(0, 30));
  ok(/Горение/.test(where || ''), 'ArrowRight at end moves to next block: ' + where);
  // insert a new formula block through the API and type into it
  await pg.evaluate(() => { const ejsEl = document.querySelector('#ejs'); });
  // readOnly rendering
  const ro = await pg.evaluate(async () => {
    const h = document.createElement('div'); h.id = 'ro'; document.body.append(h);
    const ed = new EditorJS({holder: 'ro', readOnly: true, tools: {formula: QuTeX.FormulaTool}, data: {blocks: [{type: 'formula', data: {latex: '\\sqrt{2}', display: true}}]}});
    await ed.isReady; return {kx: !!h.querySelector('.katex'), editor: !!h.querySelector('.qutex')};
  });
  ok(ro.kx && !ro.editor, 'read-only mode renders static KaTeX');
  // new formula block via API: focus + type + save
  const nb = await pg.evaluate(async () => {
    const h = document.createElement('div'); h.id = 'nb'; document.body.append(h);
    window.__chg = 0; const ed = new EditorJS({holder: 'nb', onChange: () => window.__chg++, tools: {formula: {class: QuTeX.FormulaTool, config: {lang: 'az'}}}, data: {blocks: [{type: 'paragraph', data: {text: 'x'}}]}});
    await ed.isReady; ed.blocks.insert('formula', {}, {}, 1, true); await new Promise(r => setTimeout(r, 300));
    window.__nb = ed; return document.activeElement && document.activeElement.className;
  });
  ok(nb === 'qutex-ta', 'new formula block takes focus: ' + nb);
  await pg.keyboard.type('a/b');
  await pg.waitForTimeout(1500); ok(await pg.evaluate(() => window.__chg) > 0, 'Editor.js onChange fires for formula edits');
  const nbs = await pg.evaluate(async () => (await window.__nb.save()).blocks);
  ok(nbs[1] && nbs[1].type === 'formula' && nbs[1].data.latex === '\\frac{a}{b}', 'typed into new block: ' + JSON.stringify(nbs[1] && nbs[1].data));
  // empty formula blocks are dropped on save (validate)
  const emp = await pg.evaluate(async () => { window.__nb.blocks.insert('formula', {}, {}, 2, false); await new Promise(r => setTimeout(r, 100)); return (await window.__nb.save()).blocks.length; });
  ok(emp === 2, 'empty formula block not saved');
  // paste $$..$$ creates formula
  // mobile
  await pg.setViewportSize({width: 390, height: 844}); await pg.waitForTimeout(300);
  await pg.screenshot({path: 'test/mobile.png', fullPage: false});
  // chemistry: build H-C#C-H with the bond keys, and a templated arrow
  await pg.setViewportSize({width: 1100, height: 1000});
  await pg.goto('file://' + path.join(ROOT, 'demo/index.html')); await pg.waitForTimeout(800);
  const M = '#main .qutex';
  await pg.click(M + ' .qutex-surface'); await pg.keyboard.press('Control+a'); await pg.keyboard.press('Backspace');
  await pg.click(M + ' .qutex-secbar [data-s=chemistry]');
  const chemKey = t => pg.click(`${M} .qutex-pane[data-s=chemistry] .qutex-k[title="${t}"]`);
  await pg.click(`${M} .qutex-pane[data-s=chemistry] .qutex-k >> nth=0`);
  await pg.keyboard.type('H'); await chemKey('ce C-C'); await pg.keyboard.type('C'); await chemKey('ce C#C'); await pg.keyboard.type('C'); await chemKey('ce C-C'); await pg.keyboard.type('H');
  await chemKey('ce ->[$ $][$ $]'); await pg.keyboard.type('Pd');
  const chemTex = await pg.evaluate(() => document.querySelector('#main .qutex-code').value);
  const clipped = await pg.evaluate(() => [...document.querySelectorAll('#main .qutex-pane[data-s=chemistry] .qutex-k')].filter(b => b.scrollWidth > b.clientWidth + 1).length);
  ok(clipped === 0, 'no clipped chemistry key labels (' + clipped + ')');
  ok(chemTex === '\\ce{H-C#C-H ->[Pd][] }', 'bond keys and arrow template: ' + chemTex);
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  // example pages
  for (const [file, sel] of [['examples/basic.html', '.qutex'], ['examples/editorjs.html', '#editor .qutex']]) {
    const before = errs.length;
    await pg.goto('file://' + path.join(ROOT, file)); await pg.waitForTimeout(800);
    ok(await pg.locator(sel).count() > 0 && errs.length === before, file + ' loads and mounts');
  }
  await b.close();
  console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
})();
