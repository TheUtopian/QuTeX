/* qutex — model → clean LaTeX */
import {TESC} from './symbols.js';
import {tall} from './model.js';

export const cat = (a, b) => (/\\[a-zA-Z]+$/.test(a) && /^[a-zA-Z]/.test(b)) ? a + ' ' + b : a + b;
/** Model row -> LaTeX string. */
export function ex(r) { let s = '', prev = null; for (const n of r.nodes) { s = r.mode === 'chem' ? s + exN(n, prev, 'chem') : cat(s, exN(n, prev)); prev = n; } return s; }
const br = r => { const s = ex(r); return /^[a-zA-Z0-9]$/.test(s) ? s : `{${s}}`; };
export function exN(n, prev, mode) {
  switch (n.t) {
    case 'sym': return n.latex + (n.lim ? '\\' + n.lim : '');
    case 'tch': return mode === 'chem' ? n.ch : TESC[n.ch] || n.ch;
    case 'raw': return n.latex;
    case 'entry': return '\\' + n.name;
    case 'cmd': {
      let s = n.name;
      if (n.opt && n.opt.nodes.length) s += `[${ex(n.opt)}]`;
      for (const a of n.sargs) s += `{${a}}`;
      for (const a of n.args) s += `{${ex(a)}}`;
      return s;
    }
    case 'scripts': return (!prev || prev.t === 'scripts' ? '{}' : '') + (n.sub ? '_' + br(n.sub) : '') + (n.sup ? '^' + br(n.sup) : '');
    case 'lr': {
      const b = ex(n.body);
      if (n.sized || tall(n.body)) return cat(cat('\\left' + n.l, b), '\\right' + n.r);
      return cat(cat(n.l === '.' ? '' : n.l, b), n.r === '.' ? '' : n.r);
    }
    case 'group': return `{${ex(n.body)}}`;
    case 'env': return `\\begin{${n.env}}` + (n.arg != null ? `{${n.arg}}` : '') + n.cells.map(rw => rw.map(ex).join(' & ')).join(' \\\\ ') + `\\end{${n.env}}`;
  }
  return '';
}

