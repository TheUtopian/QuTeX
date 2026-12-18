/* qutex — the QuTeXEditor component: a KaTeX-rendered formula you can click into and type. */
import {getKatex, setKatex, KOPT, hasMhchem} from '../core/katex.js';
import {SYM, CMDS, AUTO} from '../core/symbols.js';
import {row, mk, sym, tch, raw, charNode, kids, link} from '../core/model.js';
import {ex} from '../core/serializer.js';
import {parse} from '../core/parser.js';
import {tagged} from '../core/render.js';
import {makeCmd, makeEnv, fromName, toText, toMath} from '../core/builders.js';
import {strings} from '../i18n/index.js';
import {PALETTE, SECTION_KEYS} from './palette.js';
import {template, VIEWS} from './template.js';
import {injectStyles} from './static.js';


const DEFAULTS = {
  latex: '', view: 'display', lang: 'en', toolbar: true, viewSwitch: true, theme: 'light',
  sections: SECTION_KEYS, open: ['basic'], scale: 1.9, autofocus: false, readOnly: false, injectStyles: true, storageKey: null,
  onChange: null, onExit: null, onFocus: null, onBlur: null
};

export class QuTeXEditor {
  /**
   * @param {HTMLElement} el container
   * @param {object} options see README
   */
  constructor(el, options = {}) {
    const o = {...DEFAULTS, ...options};
    if (o.katex) setKatex(o.katex);
    setup(this, el, o);
  }
}

function setup(api, host, o) {
  const K = getKatex();
  if (o.injectStyles && typeof document !== 'undefined') injectStyles(host.ownerDocument);
  let T = strings(o.lang);
  let view = VIEWS.includes(o.view) ? o.view : 'display';
  let display = view !== 'normal';
  if (o.storageKey) {
    try { const s = localStorage.getItem(o.storageKey); if (s !== null) o.latex = s; const v = localStorage.getItem(o.storageKey + ':view'); if (VIEWS.includes(v)) view = v; } catch (e) {}
  }

  /* ---------- DOM ---------- */
  const R = document.createElement('div');
  R.className = 'qutex'; R.dataset.toolbar = String(o.toolbar); R.dataset.theme = o.theme;
  R.style.setProperty('--qutex-scale', o.scale);
  R.innerHTML = template();
  host.appendChild(R);
  const q = s => R.querySelector(s);
  const out = q('.qutex-out'), surf = q('.qutex-surface'), caretEl = q('.qutex-caret'), selEl = q('.qutex-sel'), ta = q('.qutex-ta'),
    code = q('.qutex-code'), msg = q('.qutex-msg'), scroller = q('.qutex-scroller'), pv = q('.qutex-pv'), envbar = q('.qutex-envbar'),
    dlg = q('.qutex-dlg'), dta = q('.qutex-dta'), panes = q('.qutex-panes'), secbar = q('.qutex-secbar');
  if (!o.viewSwitch) q('.qutex-seg').hidden = true;

  /* ---------- state ---------- */
  let root = row();
  let caret = {row: root, i: 0};
  let anchor = null;
  let interactive = true;
  const byId = new Map();
  const L = () => { byId.clear(); link(root, null, byId); };
  const hasSel = () => anchor !== null && anchor !== caret.i;
  const selRange = () => [Math.min(anchor, caret.i), Math.max(anchor, caret.i)];
  function takeSel() { if (!hasSel()) { anchor = null; return []; } const [a, b] = selRange(); const t = caret.row.nodes.splice(a, b - a); caret.i = a; anchor = null; return t; }
  function ins(...nodes) { takeSel(); caret.row.nodes.splice(caret.i, 0, ...nodes); caret.i += nodes.length; L(); }
  const idxOf = n => n.parent.nodes.indexOf(n);
  function moveOut() { const n = caret.row.parent; if (!n) return; caret = {row: n.parent, i: idxOf(n) + 1}; anchor = null; }
  function ensureMath() { while (caret.row.mode !== 'math') moveOut(); }
  function inside(n) { let r = caret.row; while (r) { if (r.parent === n) return true; r = r.parent ? r.parent.parent : null; } return false; }

  /* ---------- structures ---------- */
  function insertStruct(n, sel) {
    if (n.t !== 'cmd' || !CMDS[n.name].text) ensureMath();
    sel = sel && sel.length ? sel : takeSel();
    const ks = kids(n);
    const target = n.t === 'cmd' ? n.args[0] : ks[0];
    if (sel.length && target && target.mode !== 'chem') target.nodes.push(...(target.mode === 'text' ? toText(sel) : sel));
    caret.row.nodes.splice(caret.i, 0, n); L();
    const empty = ks.find(r => !r.nodes.length);
    caret = empty ? {row: empty, i: 0} : {row: caret.row, i: caret.i + 1};
  }
  function commitEntry() {
    const N = caret.row.nodes, e = N[caret.i - 1];
    if (!e || e.t !== 'entry') return false;
    N.splice(caret.i - 1, 1); caret.i--; anchor = null;
    const m = fromName(e.name);
    if (m.struct) insertStruct(m.struct, e.sel); else { if (e.sel && e.sel.length) N.splice(caret.i, 0, ...e.sel); ins(...m.nodes); }
    L(); return true;
  }
  function commitAllEntries() {
    (function walk(r) {
      for (let k = 0; k < r.nodes.length; k++) {
        const n = r.nodes[k];
        if (n.t === 'entry') {
          const m = fromName(n.name); const rep = m.struct ? [m.struct] : m.nodes;
          r.nodes.splice(k, 1, ...rep);
          if (r === caret.row && k < caret.i) caret.i += rep.length - 1;
        } else kids(n).forEach(walk);
      }
    })(root);
    L();
  }
  const hasEntry = () => { let f = false; (function w(r) { for (const n of r.nodes) { if (n.t === 'entry') f = true; kids(n).forEach(w); } })(root); return f; };

  /* ---------- typing ---------- */
  function grabOperand() {
    const N = caret.row.nodes; let j = caret.i;
    while (j > 0) { const p = N[j - 1]; if ((p.t === 'sym' || p.t === 'raw') && ['mbin', 'mrel', 'mpunct', 'mopen', 'mop'].includes(p.cls)) break; if (p.t === 'entry') break; j--; }
    const g = N.splice(j, caret.i - j); caret.i = j; return g;
  }
  function fraction() {
    const num = hasSel() ? takeSel() : grabOperand();
    const n = makeCmd('\\frac'); n.args[0].nodes.push(...num);
    caret.row.nodes.splice(caret.i, 0, n); L();
    caret = {row: num.length ? n.args[1] : n.args[0], i: 0};
  }
  function script(k) {
    ensureMath();
    const N = caret.row.nodes; let s = null;
    if (!hasSel() && caret.i > 0 && N[caret.i - 1].t === 'scripts') s = N[caret.i - 1];
    else if (!hasSel() && caret.i < N.length && N[caret.i].t === 'scripts') s = N[caret.i];
    const sel = takeSel();
    if (!s) { s = mk('scripts', {sub: null, sup: null}); N.splice(caret.i, 0, s); }
    if (!s[k]) s[k] = row(sel); else s[k].nodes.push(...sel);
    L(); caret = {row: s[k], i: s[k].nodes.length};
  }
  function openParen(l, r) {
    ensureMath();
    const sel = takeSel(); const n = mk('lr', {l, r, body: row(sel), sized: false});
    caret.row.nodes.splice(caret.i, 0, n); L(); caret = {row: n.body, i: sel.length};
  }
  function closeParen(rd) {
    const p = caret.row.parent;
    if (p && p.t === 'lr' && p.r === rd && caret.i === caret.row.nodes.length && !hasSel()) { moveOut(); return true; }
    return false;
  }
  function autoOp() {
    const N = caret.row.nodes; let j = caret.i, s = '';
    while (j > 0 && N[j - 1].t === 'sym' && /^[a-zA-Z]$/.test(N[j - 1].latex)) { j--; s = N[j].latex + s; }
    for (let len = s.length; len >= 2; len--) {
      const w = s.slice(-len);
      if (AUTO.has(w)) { const st = caret.i - len; N.splice(st, len, Object.assign(sym('\\' + w, 'mop'), {auto: 1})); caret.i = st + 1; return; }
    }
    const p = N[j - 1];
    if (p && p.auto && s && AUTO.has(p.latex.slice(1) + s)) { N.splice(j - 1, s.length + 1, Object.assign(sym(p.latex + s, 'mop'), {auto: 1})); caret.i = j; }
  }
  function typeChar(c) {
    const N = caret.row.nodes;
    const pe = !hasSel() && caret.i > 0 ? N[caret.i - 1] : null;
    if (pe && pe.t === 'entry') {
      if (/[a-zA-Z]/.test(c)) { pe.name += c; return; }
      if (!pe.name && c !== ' ') {
        N.splice(caret.i - 1, 1); caret.i--;
        if (c === '{') return openParen('\\{', '\\}');
        const s = '\\' + c; return ins(SYM[s] ? sym(s, SYM[s]) : raw(s));
      }
      commitEntry();
      if (c === ' ' || c === '\n') return;
    }
    if (caret.row.mode !== 'math') return ins(tch(c));
    if (c === ' ') { if (caret.row.parent && caret.row.parent.t === 'scripts') moveOut(); return; }
    if (c === '\n') return enter();
    if (c === '\\') { const sel = takeSel(); return ins(mk('entry', {name: '', sel})); }
    if (c === '^' || c === '_') return script(c === '^' ? 'sup' : 'sub');
    if (c === '/') return fraction();
    if (c === '(') return openParen('(', ')');
    if (c === '[') return openParen('[', ']');
    if (c === '{') return openParen('\\{', '\\}');
    if (c === '|') return closeParen('|') || openParen('|', '|');
    if (c === ')' || c === ']' || c === '}') { const rd = c === '}' ? '\\}' : c; if (closeParen(rd)) return; return ins(sym(rd, 'mclose')); }
    if (c === '&' && envCtx()) return nextCell();
    const pv = caret.i > 0 && !hasSel() ? N[caret.i - 1] : null;
    const combo = pv && pv.t === 'sym' && {'<=': '\\le', '>=': '\\ge', '!=': '\\neq', '->': '\\to', '=>': '\\Rightarrow'}[pv.latex + c];
    if (combo) { N.splice(caret.i - 1, 1, sym(combo, 'mrel')); L(); return; }
    if (c === '*') return ins(sym('\\cdot', 'mbin'));
    const esc = {'#': '\\#', '$': '\\$', '%': '\\%', '&': '\\&', '~': '~', '"': "''"}[c];
    if (esc) return ins(sym(esc, 'mord'));
    if (/\s/.test(c)) return;
    ins(charNode(c));
    if (/[a-zA-Z]/.test(c)) autoOp();
  }

  /* ---------- deleting ---------- */
  function backspace() {
    if (hasSel()) { takeSel(); return; }
    anchor = null;
    const r = caret.row, N = r.nodes, i = caret.i;
    if (i > 0) {
      const p = N[i - 1];
      if (p.t === 'entry') { if (p.name) p.name = p.name.slice(0, -1); else { N.splice(i - 1, 1); caret.i--; } return; }
      const ks = kids(p);
      if (!ks.length || ks.every(k => !k.nodes.length)) { N.splice(i - 1, 1); caret.i--; return; }
      const last = ks.at(-1); caret = {row: last, i: last.nodes.length}; return;
    }
    const n = r.parent; if (!n) return;
    const pr = n.parent, idx = idxOf(n), ks = kids(n), k = ks.indexOf(r);
    if (ks.every(x => !x.nodes.length)) { pr.nodes.splice(idx, 1); caret = {row: pr, i: idx}; return; }
    if (n.t === 'scripts') {
      n[n.sub === r ? 'sub' : 'sup'] = null; let at = idx + 1;
      if (!n.sub && !n.sup) { pr.nodes.splice(idx, 1); at = idx; }
      pr.nodes.splice(at, 0, ...r.nodes); caret = {row: pr, i: at}; return;
    }
    if (k > 0) { const pk = ks[k - 1]; caret = {row: pk, i: pk.nodes.length}; return; }
    if (n.t === 'env' || r.mode === 'chem') return;
    const flat = []; let at = idx;
    ks.forEach((x, j) => { if (j === k) at = idx + flat.length; flat.push(...(x.mode === 'text' && pr.mode === 'math' ? toMath(x.nodes) : x.nodes)); });
    pr.nodes.splice(idx, 1, ...flat); caret = {row: pr, i: at};
  }
  function del() {
    if (hasSel()) { takeSel(); return; }
    anchor = null;
    const r = caret.row, N = r.nodes, i = caret.i;
    if (i < N.length) {
      const p = N[i], ks = kids(p);
      if (!ks.length || ks.every(k => !k.nodes.length)) { N.splice(i, 1); return; }
      caret = {row: ks[0], i: 0}; return;
    }
    const n = r.parent; if (!n) return;
    const pr = n.parent, idx = idxOf(n), ks = kids(n);
    if (ks.every(x => !x.nodes.length)) { pr.nodes.splice(idx, 1); caret = {row: pr, i: idx}; return; }
    const k = ks.indexOf(r);
    caret = k < ks.length - 1 ? {row: ks[k + 1], i: 0} : {row: pr, i: idx + 1};
  }

  /* ---------- navigation ---------- */
  function positions() {
    const res = [];
    (function walk(r, d) { for (let i = 0; i <= r.nodes.length; i++) { res.push({row: r, i, d}); if (i < r.nodes.length) kids(r.nodes[i]).forEach(k => walk(k, d + 1)); } })(root, 0);
    return res;
  }
  let exitDir = null;
  function step(d, shift) {
    if (commitEntry() && d > 0) return;
    if (shift) {
      if (anchor === null) anchor = caret.i;
      const ni = caret.i + d;
      if (ni >= 0 && ni <= caret.row.nodes.length) { caret.i = ni; return; }
      const n = caret.row.parent; if (!n) return;
      const pr = n.parent, idx = idxOf(n);
      caret = {row: pr, i: d > 0 ? idx + 1 : idx}; anchor = d > 0 ? idx : idx + 1; return;
    }
    if (hasSel()) { const [a, b] = selRange(); caret.i = d > 0 ? b : a; anchor = null; return; }
    anchor = null;
    const P = positions(); const j = P.findIndex(p => p.row === caret.row && p.i === caret.i); const nx = P[j + d];
    if (nx) caret = {row: nx.row, i: nx.i}; else exitDir = d > 0 ? 'right' : 'left';
  }
  function tab(back) {
    commitEntry(); anchor = null;
    const P = positions(); const j = P.findIndex(p => p.row === caret.row && p.i === caret.i);
    const range = back ? P.slice(0, j).reverse() : P.slice(j + 1);
    const nx = range.find(p => !p.row.nodes.length && p.row !== caret.row);
    if (nx) { caret = {row: nx.row, i: 0}; return true; }
    if (!back) { if (caret.row.parent) { moveOut(); return true; } }
    return false;
  }
  function home(end) { anchor = null; caret.i = end ? caret.row.nodes.length : 0; }
  function enter() {
    if (commitEntry()) return;
    if (caret.row.mode !== 'math') return moveOut();
    const c = envCtx(); if (!c) return;
    const nx = c.e.cells[c.ri + 1];
    if (nx && nx.every(r => !r.nodes.length)) { caret = {row: nx[0], i: 0}; anchor = null; } else envOp('row+');
  }

  /* ---------- matrices ---------- */
  function envCtx() {
    let r = caret.row;
    while (r.parent) {
      if (r.parent.t === 'env') { const e = r.parent; for (let a = 0; a < e.cells.length; a++) { const b = e.cells[a].indexOf(r); if (b >= 0) return {e, ri: a, ci: b}; } }
      r = r.parent.parent;
    }
    return null;
  }
  function envOp(op) {
    const c = envCtx(); if (!c) return;
    const {e, ri, ci} = c; const cols = Math.max(...e.cells.map(x => x.length));
    if (op === 'row+') { e.cells.splice(ri + 1, 0, Array.from({length: cols}, () => row())); L(); caret = {row: e.cells[ri + 1][0], i: 0}; }
    if (op === 'col+') { e.cells.forEach(x => x.splice(Math.min(ci + 1, x.length), 0, row())); if (e.env === 'array' && e.arg != null) e.arg += 'c'; L(); caret = {row: e.cells[ri][ci + 1], i: 0}; }
    if (op === 'row-' && e.cells.length > 1) { e.cells.splice(ri, 1); L(); const r2 = e.cells[Math.min(ri, e.cells.length - 1)]; caret = {row: r2[Math.min(ci, r2.length - 1)], i: 0}; }
    if (op === 'col-' && cols > 1) { e.cells.forEach(x => { if (x.length > ci) x.splice(ci, 1); if (!x.length) x.push(row()); }); if (e.env === 'array' && e.arg) e.arg = e.arg.slice(0, -1); L(); const r2 = e.cells[ri]; caret = {row: r2[Math.min(Math.max(ci - 1, 0), r2.length - 1)], i: 0}; }
    anchor = null;
  }
  function nextCell() { const c = envCtx(); const rw = c.e.cells[c.ri]; if (c.ci + 1 < rw.length) caret = {row: rw[c.ci + 1], i: 0}; else envOp('col+'); }

  /* ---------- geometry ---------- */
  const mcache = new Map(), elMap = new Map(), phMap = new Map(); let S0 = null;
  const rng = document.createRange();
  const LINE = ['frac-line', 'overline-line', 'underline-line', 'hline', 'hdashline', 'rule'];
  const uni = (a, b) => !a ? b : !b ? a : {l: Math.min(a.l, b.l), r: Math.max(a.r, b.r), t: Math.min(a.t, b.t), b: Math.max(a.b, b.b)};
  function meas(e) {
    if (mcache.has(e)) return mcache.get(e);
    const S = S0 || (S0 = surf.getBoundingClientRect());
    let Rc = null;
    const add = b => { if (b.width || b.height) Rc = uni(Rc, {l: b.left, r: b.right, t: b.top, b: b.bottom}); };
    const w = document.createTreeWalker(e, 5); let x;
    while ((x = w.nextNode())) {
      if (x.nodeType === 3) { if (x.data.length) { rng.selectNodeContents(x); for (const b of rng.getClientRects()) add(b); } }
      else if (x.tagName === 'svg' || LINE.some(c => x.classList.contains(c))) add(x.getBoundingClientRect());
    }
    if (!Rc) { const b = e.getBoundingClientRect(); Rc = {l: b.left, r: b.right, t: b.top, b: b.bottom}; }
    Rc = {l: Rc.l - S.left, r: Rc.r - S.left, t: Rc.t - S.top, b: Rc.b - S.top};
    mcache.set(e, Rc); return Rc;
  }
  function nodeRect(n) { const e = elMap.get(n.id); if (e) return meas(e); let Rc = null; for (const k of kids(n)) Rc = uni(Rc, rowRect(k)); return Rc; }
  function rowRect(r) { if (!r.nodes.length) { const e = phMap.get(r.id); return e ? meas(e) : null; } let Rc = null; for (const n of r.nodes) Rc = uni(Rc, nodeRect(n)); return Rc; }
  function caretBox(r, i) {
    const N = r.nodes;
    if (!N.length) { const Rc = rowRect(r); return Rc && {x: (Rc.l + Rc.r) / 2, t: Rc.t, b: Rc.b}; }
    if (i > 0) {
      const P = nodeRect(N[i - 1]); if (!P) return null;
      let H = P;
      if (N[i - 1].t === 'scripts') H = (i >= 2 && nodeRect(N[i - 2])) || (i < N.length && nodeRect(N[i])) || P;
      return {x: P.r, t: H.t, b: H.b};
    }
    const Q = nodeRect(N[0]); return Q && {x: Q.l, t: Q.t, b: Q.b};
  }
  function posAt(ev) {
    S0 = null; const S = surf.getBoundingClientRect(); S0 = S;
    const px = ev.clientX - S.left, py = ev.clientY - S.top;
    let best = null, bs = Infinity;
    for (const p of positions()) {
      const c = caretBox(p.row, p.i); if (!c) continue;
      const dy = py < c.t ? c.t - py : py > c.b ? py - c.b : 0;
      const sc = Math.abs(px - c.x) + dy * 2 + p.d * 0.75;
      if (sc < bs) { bs = sc; best = {row: p.row, i: p.i}; }
    }
    return best;
  }
  function vertical(d) {
    commitEntry(); anchor = null; S0 = null;
    const cur = caretBox(caret.row, caret.i); if (!cur) return;
    let r = caret.row;
    while (r.parent) {
      const n = r.parent, Rr = rowRect(r);
      if (Rr) {
        const mid = v => (v.t + v.b) / 2, m0 = mid(Rr);
        const c = kids(n).filter(k => k !== r).map(k => ({k, R: rowRect(k)})).filter(v => v.R && (d > 0 ? mid(v.R) > m0 + 2 : mid(v.R) < m0 - 2));
        if (c.length) {
          const dist = v => Math.abs(mid(v.R) - m0); const mn = Math.min(...c.map(dist));
          let best = null, bs = Infinity;
          for (const v of c.filter(v => dist(v) < mn + 4)) for (let i = 0; i <= v.k.nodes.length; i++) {
            const b = caretBox(v.k, i); if (!b) continue; const s = Math.abs(b.x - cur.x); if (s < bs) { bs = s; best = {row: v.k, i}; }
          }
          if (best) { caret = best; return; }
        }
      }
      r = n.parent;
    }
    exitDir = d > 0 ? 'down' : 'up';
  }
  function selectBetween(A, B) {
    const chain = r => { const c = []; while (r) { c.unshift(r); r = r.parent ? r.parent.parent : null; } return c; };
    const ca = chain(A.row), cb = chain(B.row); let k = 0;
    while (k < ca.length && k < cb.length && ca[k] === cb[k]) k++;
    const common = ca[k - 1];
    const span = (P, ch) => { if (P.row === common) return [P.i, P.i]; const x = common.nodes.indexOf(ch[k].parent); return [x, x + 1]; };
    const sa = span(A, ca), sb = span(B, cb);
    const fwd = sa[0] < sb[0] || (sa[0] === sb[0] && sa[1] <= sb[1]);
    caret = {row: common, i: fwd ? Math.max(sa[1], sb[1]) : Math.min(sa[0], sb[0])};
    anchor = fwd ? Math.min(sa[0], sb[0]) : Math.max(sa[1], sb[1]);
    if (anchor === caret.i) anchor = null;
  }

  /* ---------- render + draw ---------- */
  function setMsg(t, err) { msg.textContent = t || ''; msg.className = 'qutex-msg' + (err ? ' err' : ''); }
  function render() {
    const opt = {...KOPT, displayMode: display};
    try { K.render(tagged(root, {display, active: caret.row, inside}), out, opt); interactive = true; if (msg.classList.contains('err')) setMsg(''); }
    catch (e) {
      interactive = false;
      try { K.render(ex(root), out, {...opt, throwOnError: false}); setMsg(T.partial + e.message, 1); }
      catch (e2) { out.textContent = ''; setMsg(e2.message, 1); }
    }
    elMap.clear(); phMap.clear(); mcache.clear(); S0 = null;
    out.querySelectorAll('[data-nid]').forEach(e => elMap.set(+e.dataset.nid, e));
    out.querySelectorAll('[data-ph]').forEach(e => phMap.set(+e.dataset.ph, e));
  }
  function draw() {
    mcache.clear(); S0 = null;
    if (!interactive || view === 'latex' || o.readOnly) { caretEl.style.display = 'none'; selEl.hidden = true; return; }
    const c = caretBox(caret.row, caret.i) || {x: 30, t: 30, b: 60};
    let t = c.t, b = c.b; if (b - t < 14) { const m = (t + b) / 2; t = m - 9; b = m + 9; }
    caretEl.style.cssText = `display:block;left:${c.x}px;top:${t}px;height:${b - t}px`;
    caretEl.style.animation = 'none'; void caretEl.offsetWidth; caretEl.style.animation = '';
    ta.style.left = c.x + 'px'; ta.style.top = t + 'px';
    if (hasSel()) {
      const [a, z] = selRange(); let Rc = null;
      for (const n of caret.row.nodes.slice(a, z)) Rc = uni(Rc, nodeRect(n));
      if (Rc) { selEl.hidden = false; Object.assign(selEl.style, {left: Rc.l - 1 + 'px', top: Rc.t + 'px', width: Rc.r - Rc.l + 2 + 'px', height: Rc.b - Rc.t + 'px'}); }
      else selEl.hidden = true;
    } else selEl.hidden = true;
    if (c.x - scroller.scrollLeft > scroller.clientWidth - 30) scroller.scrollLeft = c.x - scroller.clientWidth + 60;
    else if (c.x - scroller.scrollLeft < 30) scroller.scrollLeft = Math.max(0, c.x - 60);
    envbar.classList.toggle('show', !!envCtx());
    const cr = caret.row.mode === 'chem' ? caret.row : null;
    pv.hidden = !cr;
    if (cr) { pv.innerHTML = ''; pv.append(T.preview + '\u00a0 '); const sp = document.createElement('span'); pv.append(sp);
      if (cr.nodes.length) K.render(`${cr.parent.name}{${ex(cr)}}`, sp, {throwOnError: false}); else { sp.style.fontStyle = 'italic'; sp.textContent = T.previewHint; } }
  }
  let lastTex = null;
  function refresh(fromCode) {
    L();
    if (caret.i > caret.row.nodes.length) caret.i = caret.row.nodes.length;
    render(); draw();
    const tex = ex(root);
    if (!fromCode && code.value !== tex) code.value = tex;
    if (tex !== lastTex) {
      const first = lastTex === null; lastTex = tex;
      if (o.storageKey) { try { localStorage.setItem(o.storageKey, tex); } catch (e) {} }
      if (!first && o.onChange) o.onChange(tex, api);
    }
    if (exitDir) { const d = exitDir; exitDir = null; if (o.onExit) o.onExit(d, api); }
  }

  /* ---------- undo ---------- */
  const U = [], RD = []; let lastKind = '', lastT = 0;
  function pathOf() { const p = []; let r = caret.row; while (r.parent) { const n = r.parent, pr = n.parent; p.unshift([pr.nodes.indexOf(n), kids(n).indexOf(r)]); r = pr; } return {p, i: caret.i}; }
  function walkPath(rt, P) { let r = rt; for (const [ni, ki] of P.p) { const n = r.nodes[ni], k = n && kids(n)[ki]; if (!k) return {row: rt, i: rt.nodes.length}; r = k; } return {row: r, i: Math.min(P.i, r.nodes.length)}; }
  const snap = () => { L(); return {root: structuredClone(root), path: pathOf()}; };
  function pushUndo(kind) {
    const now = Date.now();
    if (!(kind === lastKind && (kind === 'type' || kind === 'src') && now - lastT < 900)) { U.push(snap()); if (U.length > 300) U.shift(); RD.length = 0; }
    lastKind = kind; lastT = now;
  }
  function restore(s) { root = s.root; L(); caret = walkPath(root, s.path); anchor = null; lastKind = ''; }
  function undo() { if (!U.length) return; RD.push(snap()); restore(U.pop()); }
  function redo() { if (!RD.length) return; U.push(snap()); restore(RD.pop()); }
  function act(fn, kind = 'edit') { if (o.readOnly) return; if (kind !== 'nav') pushUndo(kind); fn(); refresh(); }
  function load(tex) { root = parse(tex || ''); L(); caret = {row: root, i: root.nodes.length}; anchor = null; }
  const selLatex = () => hasSel() ? ex({nodes: caret.row.nodes.slice(...selRange()), mode: caret.row.mode}) : ex(root);
  function insertLatex(t) { const r = caret.row.mode === 'chem' ? {nodes: [...t].map(tch)} : parse(t, caret.row.mode); ins(...r.nodes); }

  /* ---------- input ---------- */
  const SENT = '\u200b\u200b';
  let composing = false, pending = '';
  const resetTA = () => { ta.value = SENT; ta.setSelectionRange(SENT.length, SENT.length); pending = ''; };
  const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); cleanups.push(() => el.removeEventListener(ev, fn, opt)); };
  const cleanups = [];
  on(ta, 'focus', () => { surf.classList.add('focus'); resetTA(); });
  on(ta, 'blur', () => surf.classList.remove('focus'));
  on(ta, 'compositionstart', () => composing = true);
  on(ta, 'compositionend', () => { composing = false; resetTA(); });
  on(ta, 'input', e => {
    e.stopPropagation();
    const v = ta.value, sentLeft = (v.match(/\u200b/g) || []).length, txt = v.replace(/\u200b/g, '');
    let p = 0; while (p < pending.length && p < txt.length && pending[p] === txt[p]) p++;
    const dels = (SENT.length - sentLeft) + (pending.length - p), add = txt.slice(p);
    if (dels || add) act(() => { for (let k = 0; k < dels; k++) backspace(); for (const ch of add) typeChar(ch); }, dels && !add ? 'del' : 'type');
    pending = txt;
    if (!composing) resetTA();
  });
  on(ta, 'keydown', e => {
    e.stopPropagation();     // keep host editors (e.g. Editor.js) from acting on our keys
    if (composing || e.isComposing) return;
    const mod = e.ctrlKey || e.metaKey, k = e.key;
    if (mod) {
      const lk = k.toLowerCase();
      if (lk === 'z') { e.preventDefault(); act(e.shiftKey ? redo : undo, 'nav'); }
      else if (lk === 'y') { e.preventDefault(); act(redo, 'nav'); }
      else if (lk === 'a') { e.preventDefault(); act(() => { commitEntry(); caret = {row: root, i: root.nodes.length}; anchor = 0; }, 'nav'); }
      else if (lk === 'c' || lk === 'x') { ta.value = selLatex() || ' '; ta.select(); }
      return;
    }
    const map = {
      ArrowLeft: [() => step(-1, e.shiftKey), 'nav'], ArrowRight: [() => step(1, e.shiftKey), 'nav'],
      ArrowUp: [() => vertical(-1), 'nav'], ArrowDown: [() => vertical(1), 'nav'],
      Home: [() => home(false), 'nav'], End: [() => home(true), 'nav'],
      Backspace: [backspace, 'del'], Delete: [del, 'del'], Tab: [() => { if (!tab(e.shiftKey)) exitDir = e.shiftKey ? 'left' : 'right'; }, 'nav'],
      Enter: [enter, 'edit'], Escape: [() => { anchor = null; commitEntry(); }, 'nav']
    }[k];
    if (!map) return;
    e.preventDefault(); act(map[0], map[1]);
  });
  on(ta, 'copy', e => { e.preventDefault(); e.stopPropagation(); e.clipboardData.setData('text/plain', selLatex()); setTimeout(resetTA); setMsg(T.copied); });
  on(ta, 'cut', e => { e.preventDefault(); e.stopPropagation(); e.clipboardData.setData('text/plain', selLatex()); setTimeout(resetTA); act(() => { if (hasSel()) takeSel(); }, 'del'); });
  on(ta, 'paste', e => { e.preventDefault(); e.stopPropagation(); const t = e.clipboardData.getData('text/plain'); if (t) act(() => insertLatex(t.replace(/^\s*\$+|\$+\s*$/g, '').replace(/^\\\[|\\\]$/g, ''))); });

  let dragFrom = null, raf = 0, lastDown = {t: 0, x: 0, y: 0};
  on(surf, 'pointerdown', e => {
    if (e.button || o.readOnly) return;
    e.preventDefault();
    const pre = interactive ? posAt(e) : null;   // measure before focus can change layout
    ta.focus({preventScroll: true});
    if (!interactive) return;
    const now = Date.now();
    if (now - lastDown.t < 400 && Math.hypot(e.clientX - lastDown.x, e.clientY - lastDown.y) < 8) { lastDown = {t: 0, x: 0, y: 0}; dragFrom = null; return dbl(e); }
    lastDown = {t: now, x: e.clientX, y: e.clientY};
    const entry = hasEntry(); if (entry) act(commitAllEntries, 'nav');
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    for (let el = hit && hit.closest && hit.closest('[data-nid]'); el && R.contains(el); el = el.parentElement && el.parentElement.closest('[data-nid]')) {
      const n = byId.get(+el.dataset.nid);
      if (n && n.t === 'cmd' && CMDS[n.name] && CMDS[n.name].chem && !inside(n)) { act(() => { caret = {row: n.args[0], i: n.args[0].nodes.length}; anchor = null; }, 'nav'); return; }
    }
    const p = entry || !pre ? posAt(e) : pre; if (!p) return;
    act(() => { if (e.shiftKey) selectBetween({row: caret.row, i: anchor ?? caret.i}, p); else { caret = p; anchor = null; } }, 'nav');
    if (e.pointerType === 'mouse') { dragFrom = e.shiftKey ? {row: caret.row, i: anchor ?? caret.i} : p; surf.setPointerCapture(e.pointerId); }
  });
  on(surf, 'pointermove', e => {
    if (!dragFrom || raf) return;
    raf = requestAnimationFrame(() => { raf = 0; const p = posAt(e); if (p && dragFrom) { selectBetween(dragFrom, p); draw(); } });
  });
  on(surf, 'pointerup', () => { if (dragFrom) { dragFrom = null; refresh(); } });
  on(surf, 'click', () => { if (!o.readOnly) ta.focus({preventScroll: true}); });
  function dbl(e) {
    const t = document.elementFromPoint(e.clientX, e.clientY);
    const el = t && t.closest && t.closest('[data-nid]'); if (!el) return;
    const n = byId.get(+el.dataset.nid); if (!n || !n.parent) return;
    act(() => { caret = {row: n.parent, i: idxOf(n) + 1}; anchor = idxOf(n); }, 'nav');
    openEdit();
  }

  /* The toolbar never takes focus: only the formula input, the LaTeX code box and the dialog field can.
     So clicking any button or empty toolbar space keeps the editor active (Editor.js keeps its block focused). */
  const isField = el => el === ta || el === code || el === dta;
  const guard = e => {
    if (isField(e.target)) { e.stopPropagation(); return; }
    if (e.target.closest && e.target.closest('.qutex-dlg') && e.target !== dlg) return;   // dialog buttons
    if (!surf.contains(e.target)) e.preventDefault();
    e.stopPropagation();
  };
  on(R, 'mousedown', guard);
  on(R, 'pointerdown', e => { if (!isField(e.target) && !surf.contains(e.target) && !(e.target.closest && e.target.closest('.qutex-box'))) e.preventDefault(); });

  /* active state (toolbar: 'focus') */
  on(R, 'focusin', () => { if (!R.classList.contains('qutex-active')) { R.classList.add('qutex-active'); requestAnimationFrame(() => { draw(); fitKeys(); }); o.onFocus && o.onFocus(api); } });
  on(R, 'focusout', () => setTimeout(() => {
    if (!R.contains(document.activeElement) && !dlg.classList.contains('show')) { R.classList.remove('qutex-active'); if (hasEntry()) act(commitAllEntries, 'nav'); o.onBlur && o.onBlur(api); }
  }));

  /* ---------- LaTeX dialog ---------- */
  function openEdit() {
    commitEntry(); L();
    if (!hasSel() && caret.i > 0) anchor = caret.i - 1;
    draw();
    q('.qutex-box h3').textContent = hasSel() ? T.editTitle : T.insertTitle;
    dta.value = hasSel() ? selLatex() : '';
    dlg.classList.add('show'); dta.focus(); dta.select();
  }
  const closeEdit = () => { dlg.classList.remove('show'); ta.focus({preventScroll: true}); };
  on(dta, 'keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); applyEdit(); } if (e.key === 'Escape') closeEdit(); });
  const applyEdit = () => { const t = dta.value; act(() => { takeSel(); insertLatex(t); }); closeEdit(); };
  on(dlg, 'click', e => { if (e.target === dlg) closeEdit(); const a = e.target.closest('[data-a]'); if (!a) return; if (a.dataset.a === 'dok') applyEdit(); if (a.dataset.a === 'dcancel') closeEdit(); });
  ['input', 'paste', 'copy', 'cut'].forEach(ev => on(dta, ev, e => e.stopPropagation()));

  /* ---------- LaTeX view ---------- */
  let srcT = 0;
  const syncCode = () => { clearTimeout(srcT); srcT = 0; pushUndo('src'); load(code.value); refresh(true); };
  on(code, 'input', e => { e.stopPropagation(); clearTimeout(srcT); srcT = setTimeout(syncCode, 250); });
  ['keydown', 'paste', 'copy', 'cut'].forEach(ev => on(code, ev, e => e.stopPropagation()));
  function insideCe(t) { const m = [...t.matchAll(/\\(ce|pu)\{/g)].at(-1); if (!m) return false; let d = 0; for (let k = m.index + m[0].length - 1; k < t.length; k++) { if (t[k] === '{') d++; else if (t[k] === '}' && --d === 0) return false; } return true; }
  function codeInsert(snip, chemFrag) {
    if (document.activeElement !== code) { code.focus(); code.setSelectionRange(code.value.length, code.value.length); }
    const a = code.selectionStart, b = code.selectionEnd, before = code.value.slice(0, a);
    if (chemFrag != null && insideCe(before)) snip = chemFrag;
    if (/^[a-zA-Z]/.test(snip) && /\\[a-zA-Z]+$/.test(before)) snip = ' ' + snip;
    const mark = snip.indexOf('‸'); snip = snip.replace('‸', '');
    code.setRangeText(snip, a, b, 'end');
    const hole = mark >= 0 ? mark : snip.search(/\{\}|\[\]/) + 1;
    if (hole > 0 || mark === 0) { const p = a + hole; code.setSelectionRange(p, p); }
    syncCode();
  }
  function setView(v, silent) {
    if (!VIEWS.includes(v)) return;
    if (view === 'latex' && v !== 'latex' && srcT) syncCode();
    if (v === 'latex' && view !== 'latex') { act(commitAllEntries, 'nav'); code.value = ex(root); }
    view = v;
    R.querySelectorAll('.qutex-seg button').forEach(b => { b.classList.toggle('on', b.dataset.m === v); b.setAttribute('aria-checked', b.dataset.m === v); });
    R.classList.toggle('code', v === 'latex');
    scroller.hidden = v === 'latex'; code.hidden = v !== 'latex'; envbar.hidden = v === 'latex';
    if (v !== 'latex') { display = v === 'display'; refresh(); if (!silent) ta.focus({preventScroll: true}); }
    else { code.style.height = 'auto'; code.style.height = Math.max(140, code.scrollHeight + 4) + 'px'; if (!silent) code.focus(); }
    if (o.storageKey) { try { localStorage.setItem(o.storageKey + ':view', v); } catch (e) {} }
  }
  R.querySelectorAll('.qutex-seg button').forEach(b => { on(b, 'pointerdown', e => e.preventDefault()); on(b, 'click', () => setView(b.dataset.m)); });
  on(q('.qutex-grp'), 'click', e => {
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'undo') act(undo, 'nav');
    if (a.dataset.a === 'redo') act(redo, 'nav');
    if (a.dataset.a === 'clear') { act(() => load('')); if (view === 'latex') code.value = ''; }
    if (a.dataset.a === 'zo' || a.dataset.a === 'zi') { o.scale = Math.min(3.2, Math.max(1, o.scale + (a.dataset.a === 'zi' ? .2 : -.2))); R.style.setProperty('--qutex-scale', o.scale); refresh(); }
  });
  q('.qutex-grp').querySelectorAll('button').forEach(b => on(b, 'pointerdown', e => e.preventDefault()));

  /* ---------- palette actions (see palette.js) ---------- */
  // insert chem characters at the caret; ‸ in `frag` marks where the caret ends up
  function chemChars(frag) {
    const at = frag.indexOf('‸'), chars = [...frag.replace('‸', '')];
    ins(...chars.map(tch));
    if (at >= 0) caret.i -= chars.length - [...frag.slice(0, at)].length;
  }
  function newChem(name, frag) {
    ensureMath(); takeSel();
    const n = makeCmd(name);
    caret.row.nodes.splice(caret.i, 0, n); L(); caret = {row: n.args[0], i: 0};
    chemChars(frag);
  }
  const beforeSel = () => { if (hasSel()) { caret.i = selRange()[0]; anchor = null; } };
  const ops = {
    symbol: l => { if (caret.row.mode !== 'math') ins(raw('$' + l + '$')); else ins(sym(l, SYM[l] || 'mord')); },
    char: c => ins(charNode(c)),
    command: name => insertStruct(makeCmd(name)),
    nthroot: () => { const n = makeCmd('\\sqrt'); n.opt = row(); insertStruct(n); },
    script, paren: openParen,
    bigOp(l, sup) {
      ensureMath(); beforeSel();
      const sc = mk('scripts', {sub: row(), sup: sup ? row() : null});
      caret.row.nodes.splice(caret.i, 0, sym(l, 'mop'), sc); L(); caret = {row: sc.sub, i: 0};
    },
    func: l => { ensureMath(); beforeSel(); ins(sym(l, 'mop')); },
    env: name => insertStruct(makeEnv(name)),
    chemBox: name => { if (caret.row.mode === 'chem') moveOut(); newChem(name, ''); },
    chem: (frag, box = '\\ce') => { if (caret.row.mode === 'chem') chemChars(frag); else newChem(box, frag); },
    latex: code => {
      ensureMath();
      const at = code.indexOf('‸'), nodes = parse(code.replace('‸', '')).nodes;
      ins(...nodes);
      if (at >= 0) {   // put the caret inside the first chemistry box or empty slot of what was inserted
        const n = nodes.find(x => x.t === 'cmd'); const r = n && n.args[0];
        if (r) caret = {row: r, i: 0};
      }
    }
  };
  const PAL = PALETTE;
  const box = '\\textcolor{#8aa3b3}{\\square}';
  const lab = s => s.replaceAll('□', box);
  const chemOk = hasMhchem();
  const secList = (o.sections || o.tabs || SECTION_KEYS).filter(t => PAL[t] && (t !== 'chemistry' || chemOk));
  const mkKey = (html, fn, aria) => {
    const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = 'qutex-k'; b.innerHTML = html;
    if (aria) { b.title = aria; b.setAttribute('aria-label', aria); }
    b.addEventListener('pointerdown', e => e.preventDefault()); b.addEventListener('click', fn); return b;
  };
  const labelCache = new Map();
  const klabel = l => { if (!labelCache.has(l)) labelCache.set(l, K.renderToString((l.includes('\\begin') ? '\\footnotesize ' : '\\displaystyle ') + lab(l), {throwOnError: false, trust: true})); return labelCache.get(l); };
  /* sections: toggle buttons; every open section shows its keys, in palette order */
  let open = new Set(o.open || ['basic']);
  const paneCache = new Map();
  function pane(t) {
    if (!paneCache.has(t)) {
      const p = document.createElement('div'); p.className = 'qutex-pane'; p.dataset.s = t;
      const cap = document.createElement('div'); cap.className = 'qutex-cap';
      const grid = document.createElement('div'); grid.className = 'qutex-keys';
      grid.append(...PAL[t].map(k => mkKey(klabel(k.label), () => view === 'latex' ? codeInsert(k.code ?? k.label.replaceAll('□', ''), k.chem) : act(() => { commitEntry(); k.run(ops); }), k.label.replace(/[\\{}□]/g, ' ').trim())));
      p.append(cap, grid); paneCache.set(t, p);
    }
    return paneCache.get(t);
  }
  function showSections() {
    const list = secList.filter(t => open.has(t));
    [...secbar.children].forEach(b => { const on = open.has(b.dataset.s); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    panes.replaceChildren(...list.map(pane));
    panes.classList.toggle('multi', list.length > 1);
    requestAnimationFrame(fitKeys);
    panes.querySelectorAll('.qutex-pane').forEach(p => p.firstChild.textContent = T.sections[p.dataset.s]);
  }
  // keys whose label doesn't fit take two or more columns (measured once each, when visible)
  function fitKeys() {
    panes.querySelectorAll('.qutex-keys .qutex-k:not([data-fit])').forEach(b => {
      if (!b.clientWidth) return;
      b.dataset.fit = '1';
      for (let n = 2; n <= 4 && b.scrollWidth > b.clientWidth + 1; n++) b.style.gridColumn = `span ${n}`;
    });
  }
  function toggleSection(t, force) { const on = force ?? !open.has(t); if (on) open.add(t); else open.delete(t); showSections(); }
  secList.forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.dataset.s = t; b.addEventListener('pointerdown', e => e.preventDefault()); b.onclick = () => toggleSection(t); secbar.append(b); });
  [['addRow', 'row+'], ['addCol', 'col+'], ['delRow', 'row-'], ['delCol', 'col-']].forEach(([k, op]) => { const b = mkKey('', () => act(() => envOp(op))); b.dataset.k = k; envbar.append(b); });

  function applyLang() {
    R.setAttribute('aria-label', T.editorLabel);
    R.querySelectorAll('.qutex-seg button').forEach(b => b.textContent = T.view[b.dataset.m]);
    q('.qutex-seg').setAttribute('aria-label', T.viewLabel);
    const zo = q('[data-a=zo]'), zi = q('[data-a=zi]'); zo.title = T.smaller; zo.setAttribute('aria-label', T.smaller); zi.title = T.larger; zi.setAttribute('aria-label', T.larger);
    ta.setAttribute('aria-label', T.inputLabel); code.setAttribute('aria-label', T.codeLabel);
    ['undo', 'redo', 'clear'].forEach(k => { const b = q(`[data-a=${k}]`); b.title = T.nav[k]; b.setAttribute('aria-label', T.nav[k]); if (k === 'clear') b.textContent = T.clear; });
    secbar.setAttribute('aria-label', T.sectionsLabel);
    [...secbar.children].forEach(b => b.textContent = T.sections[b.dataset.s]);
    panes.querySelectorAll('.qutex-pane').forEach(p => p.firstChild.textContent = T.sections[p.dataset.s]);
    envbar.querySelector('span').textContent = T.matrix;
    envbar.querySelectorAll('[data-k]').forEach(b => b.textContent = T[b.dataset.k]);
    q('[data-a=dcancel]').textContent = T.cancel; q('[data-a=dok]').textContent = T.apply;
    if (!pv.hidden) draw();
  }

  const onResize = () => draw();
  window.addEventListener('resize', onResize); cleanups.push(() => window.removeEventListener('resize', onResize));
  if (document.fonts) document.fonts.ready.then(() => { if (R.isConnected) { render(); draw(); } });

  /* ---------- public API ---------- */
  Object.assign(api, {
    element: R,
    /** Current LaTeX. */
    getLatex: () => ex(root),
    /** Replace the formula. */
    setLatex(t, {silent} = {}) { pushUndo('edit'); load(t); if (silent) lastTex = ex(root); refresh(); },
    getView: () => view,
    setView: v => setView(v, true),
    /** true when shown in display style (Display view, or LaTeX view coming from Display). */
    isDisplay: () => display,
    setLang(l) { o.lang = l; T = strings(l); applyLang(); },
    getLang: () => o.lang,
    /** Palette sections currently shown. */
    getOpenSections: () => secList.filter(t => open.has(t)),
    /** Show exactly these palette sections. */
    setOpenSections(list) { open = new Set(list); showSections(); },
    /** Show or hide one palette section (toggles when `on` is omitted). */
    toggleSection,
    focus() { if (view === 'latex') code.focus(); else { ta.focus({preventScroll: true}); draw(); } },
    /** Put the caret at the start or end. */
    setCaret(where = 'end') { caret = {row: root, i: where === 'start' ? 0 : root.nodes.length}; anchor = null; draw(); },
    undo: () => act(undo, 'nav'), redo: () => act(redo, 'nav'),
    insertLatex: t => act(() => insertLatex(t)),
    destroy() { cleanups.forEach(f => f()); R.remove(); }
  });

  /* ---------- boot ---------- */
  load(o.latex);
  if (o.readOnly) { R.dataset.toolbar = 'false'; q('.qutex-bar').hidden = true; }
  applyLang();
  showSections();
  refresh();
  setView(view, true);
  if (o.autofocus) api.focus();
}
