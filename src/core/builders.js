/* qutex — node builders and conversions */
import {row, mk, sym, tch, raw, charNode} from './model.js';
import {SYM, CMDS, ENVS, TESC} from './symbols.js';
import {tryK} from './katex.js';
import {parse} from './parser.js';
import {exN} from './serializer.js';

export function makeCmd(name) {
  const sp = CMDS[name];
  const n = mk('cmd', {name, sargs: sp.s ? ['red'] : [], opt: null, args: []});
  for (let k = 0; k < sp.n; k++) n.args.push(row([], sp.text ? 'text' : sp.chem ? 'chem' : 'math'));
  return n;
}
export const makeEnv = (env, rows = 2, cols = 2) => mk('env', {env, arg: null, cells: Array.from({length: rows}, () => Array.from({length: cols}, () => row()))});
export function fromName(name) {
  const full = '\\' + name;
  if (CMDS[full]) return {struct: makeCmd(full)};
  if (name === 'nthroot' || name === 'root') { const n = makeCmd('\\sqrt'); n.opt = row(); return {struct: n}; }
  if (ENVS.includes(name)) return {struct: makeEnv(name)};
  if (name === 'left' || name === 'right') return {struct: mk('lr', {l: '(', r: ')', body: row(), sized: true})};
  if (SYM[full]) return {nodes: [sym(full, SYM[full])]};
  if (!name) return {nodes: []};
  let a = 0; for (let k = 0; k <= 3; k++) if (tryK(full + '{x}'.repeat(k))) { a = k; break; }
  if (a > 0) { CMDS[full] = {n: a}; return {struct: makeCmd(full)}; }
  return {nodes: [raw(full)]};
}
export function toText(nodes) { return nodes.map(n => n.t === 'tch' ? n : n.t === 'sym' && n.latex.length === 1 ? tch(n.latex) : raw('$' + exN(n) + '$')); }
export function toMath(nodes) {
  const o = [];
  for (const n of nodes) {
    if (n.t !== 'tch' && n.t !== 'raw') { o.push(n); continue; }
    if (n.t === 'raw') { const m = /^\$(.*)\$$/s.exec(n.latex); o.push(...(m ? parse(m[1]).nodes : [n])); continue; }
    if (n.ch !== ' ') o.push(n.ch in TESC ? sym(TESC[n.ch].replace('{}', ''), 'mord') : charNode(n.ch));
  }
  return o;
}

