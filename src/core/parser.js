/* qutex — LaTeX → model (never throws; unknown commands become verbatim `raw` nodes) */
import {row, mk, sym, tch, raw} from './model.js';
import {SYM, CMDS, ARGENV, TUN, charCls} from './symbols.js';
import {arity} from './katex.js';

function tokenize(s) {
  const toks = []; let i = 0;
  while (i < s.length) {
    const c = s[i], st = i;
    if (c === '\\') {
      let j = i + 1;
      if (/[a-zA-Z]/.test(s[j] || '')) {
        while (j < s.length && /[a-zA-Z]/.test(s[j])) j++;
        if (s[j] === '*' && /^\\(operatorname|tag)$/.test(s.slice(i, j))) j++;
        toks.push({t: 'cmd', v: s.slice(i, j), s: st, e: j}); i = j;
      } else { toks.push({t: 'cmd', v: s.slice(i, i + 2), s: st, e: Math.min(i + 2, s.length)}); i += 2; }
    } else if (/\s/.test(c)) {
      let j = i; while (j < s.length && /\s/.test(s[j])) j++;
      toks.push({t: 'ws', v: ' ', s: st, e: j}); i = j;
    } else if (c === '%') { while (i < s.length && s[i] !== '\n') i++; }
    else { const ch = String.fromCodePoint(s.codePointAt(i)); toks.push({t: 'ch', v: ch, s: st, e: i + ch.length}); i += ch.length; }
  }
  return toks;
}
const isCh = (t, v) => t && t.t === 'ch' && t.v === v;
const isCmd = (t, v) => t && t.t === 'cmd' && t.v === v;
const NEVER = () => false;

/** LaTeX string -> model row. Never throws: anything unknown becomes a verbatim `raw` node. */
export function parse(src, mode = 'math') {
  const P = {s: src, toks: tokenize(src), i: 0};
  const r = row([], mode);
  for (;;) {
    parseInto(P, r, mode, NEVER);
    if (P.i >= P.toks.length) break;
    const t = P.toks[P.i++];
    r.nodes.push(mode === 'text' ? tch(t.v) : raw(t.v));
  }
  return r;
}
function parseInto(P, r, mode, stop) {
  while (P.i < P.toks.length) {
    const t = P.toks[P.i];
    if (isCh(t, '}') || stop(t)) return;
    parseItem(P, r, mode);
  }
}
const skipWs = P => { while (P.toks[P.i] && P.toks[P.i].t === 'ws') P.i++; };
function rawArg(P) {
  skipWs(P); const t = P.toks[P.i]; if (!t) return '';
  if (!isCh(t, '{')) { P.i++; return t.v; }
  let d = 0; const st = t.s;
  while (P.i < P.toks.length) { const u = P.toks[P.i++]; if (isCh(u, '{')) d++; else if (isCh(u, '}') && --d === 0) return P.s.slice(st, u.e); }
  return P.s.slice(st);
}
const unbrace = s => s[0] === '{' && s.at(-1) === '}' ? s.slice(1, -1) : s;
function parseArg(P, mode) {
  skipWs(P); const r = row([], mode); const t = P.toks[P.i]; if (!t) return r;
  if (isCh(t, '{')) { P.i++; parseInto(P, r, mode, NEVER); if (isCh(P.toks[P.i], '}')) P.i++; }
  else parseItem(P, r, mode);
  return r;
}
function parseItem(P, r, mode) {
  const t = P.toks[P.i];
  if (t.t === 'ws') { P.i++; if (mode === 'text') r.nodes.push(tch(' ')); return; }
  if (t.t === 'ch') {
    if (t.v === '{') {
      P.i++; const g = row([], mode); parseInto(P, g, mode, NEVER); if (isCh(P.toks[P.i], '}')) P.i++;
      if (mode === 'text' || (g.nodes.length === 1 && g.nodes[0].t !== 'scripts')) r.nodes.push(...g.nodes);
      else if (g.nodes.length) r.nodes.push(mk('group', {body: g}));
      return;
    }
    if (mode === 'math' && (t.v === '^' || t.v === '_')) {
      P.i++; const arg = parseArg(P, 'math'); const k = t.v === '^' ? 'sup' : 'sub'; const last = r.nodes.at(-1);
      if (last && last.t === 'scripts' && !last[k]) last[k] = arg;
      else r.nodes.push(mk('scripts', {sub: k === 'sub' ? arg : null, sup: k === 'sup' ? arg : null}));
      return;
    }
    P.i++;
    if (mode === 'text') r.nodes.push(tch(t.v));
    else if (t.v === '&') r.nodes.push(raw('&'));
    else r.nodes.push(sym(t.v, t.v === "'" ? 'mord' : charCls(t.v)));
    return;
  }
  const name = t.v; P.i++;
  if (mode === 'text') {
    if (name in TUN) { r.nodes.push(tch(TUN[name])); if (name !== '\\ ' && isCh(P.toks[P.i], '{') && isCh(P.toks[P.i + 1], '}')) P.i += 2; return; }
    r.nodes.push(raw(name + rawArgs(P, name, 'text'))); return;
  }
  if (name === '\\left') {
    const l = readDelim(P); const body = row(); parseInto(P, body, 'math', u => isCmd(u, '\\right'));
    let rd = '.'; if (isCmd(P.toks[P.i], '\\right')) { P.i++; rd = readDelim(P); }
    r.nodes.push(mk('lr', {l, r: rd, body, sized: true})); return;
  }
  if (name === '\\begin') { r.nodes.push(parseEnv(P)); return; }
  if (name === '\\limits' || name === '\\nolimits') {
    const last = r.nodes.at(-1);
    if (last && last.t === 'sym' && last.cls === 'mop') { last.lim = name.slice(1); return; }
    if (last && last.t === 'raw') { last.latex += name; return; }
    r.nodes.push(raw(name)); return;
  }
  if (name === '\\not') { skipWs(P); const u = P.toks[P.i]; if (u) P.i++; r.nodes.push(raw('\\not' + (u ? u.v : ''), 'mrel')); return; }
  if (CMDS[name]) { r.nodes.push(parseCmd(P, name)); return; }
  if (SYM[name]) { r.nodes.push(sym(name, SYM[name])); return; }
  r.nodes.push(raw(name + rawArgs(P, name, 'math')));
}
function readDelim(P) { skipWs(P); const t = P.toks[P.i]; if (!t) return '.'; P.i++; return t.v; }
function parseCmd(P, name) {
  const sp = CMDS[name]; const n = mk('cmd', {name, sargs: [], opt: null, args: []});
  if (sp.opt) { skipWs(P); if (isCh(P.toks[P.i], '[')) { P.i++; n.opt = row(); parseInto(P, n.opt, 'math', u => isCh(u, ']')); if (isCh(P.toks[P.i], ']')) P.i++; } }
  for (let k = 0; k < (sp.s || 0); k++) n.sargs.push(unbrace(rawArg(P)));
  if (sp.chem) { n.args.push(row([...unbrace(rawArg(P))].map(tch), 'chem')); return n; }
  for (let k = 0; k < sp.n; k++) n.args.push(parseArg(P, sp.text ? 'text' : 'math'));
  return n;
}
function parseEnv(P) {
  const env = unbrace(rawArg(P)); const arg = ARGENV.has(env) ? unbrace(rawArg(P)) : null;
  const cells = [[]];
  for (;;) {
    const c = row(); parseInto(P, c, 'math', u => isCh(u, '&') || isCmd(u, '\\\\') || isCmd(u, '\\cr') || isCmd(u, '\\end'));
    cells.at(-1).push(c);
    const t = P.toks[P.i]; if (!t || isCh(t, '}')) break;
    P.i++;
    if (isCh(t, '&')) continue;
    if (isCmd(t, '\\end')) { rawArg(P); break; }
    skipWs(P); if (isCh(P.toks[P.i], '[')) { while (P.i < P.toks.length && !isCh(P.toks[P.i++], ']')); }
    cells.push([]);
  }
  if (cells.length > 1 && cells.at(-1).length === 1 && !cells.at(-1)[0].nodes.length) cells.pop();
  return mk('env', {env, arg, cells});
}

function rawArgs(P, name, mode) {
  let s = ''; for (let a = 0, n = arity(name, mode); a < n; a++) s += rawArg(P);
  return s;
}
