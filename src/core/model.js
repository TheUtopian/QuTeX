/* qutex — formula model */
/*
 * Row  = {id, nodes:[Node], mode:'math'|'text'|'chem', parent:Node|null}
 * Node = sym | tch (text char) | raw (verbatim LaTeX) | entry (\\command being typed)
 *      | cmd {name, sargs:[str], opt:Row|null, args:[Row]} | scripts {sub, sup}
 *      | lr {l, r, body, sized} | group {body} | env {env, arg, cells:Row[][]}
 */
import {TALL, charCls} from './symbols.js';

let NID = 0;
export const row = (nodes = [], mode = 'math') => ({id: ++NID, nodes, mode, parent: null});
export const mk = (t, p) => Object.assign({id: ++NID, t, parent: null}, p);
export const sym = (latex, cls = 'mord') => mk('sym', {latex, cls});
export const tch = ch => mk('tch', {ch});
export const raw = (latex, cls) => mk('raw', {latex, cls});
export const charNode = c => sym(c, charCls(c));

export function kids(n) {
  switch (n.t) {
    case 'cmd': return n.name === '\\sqrt' ? (n.opt ? [n.opt, ...n.args] : n.args) : (n.opt ? [...n.args, n.opt] : n.args);
    case 'scripts': return [n.sub, n.sup].filter(Boolean);
    case 'lr': case 'group': return [n.body];
    case 'env': return n.cells.flat();
    default: return [];
  }
}
/** Set parent links; fills `byId` (Map id -> node) when given. */
export function link(r, parent, byId) {
  r.parent = parent;
  for (const n of r.nodes) { n.parent = r; if (byId) byId.set(n.id, n); for (const k of kids(n)) link(k, n, byId); }
}
export const tall = r => r.nodes.some(n => n.t === 'env' || (n.t === 'cmd' && TALL.has(n.name)) || (n.t === 'sym' && TALL.has(n.latex)) ||
  (n.t === 'lr' && (n.sized || tall(n.body))) || (n.t === 'group' && tall(n.body)) || (n.t === 'scripts' && [n.sub, n.sup].some(x => x && tall(x))));

