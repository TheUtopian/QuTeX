/* qutex — model → tagged KaTeX source (every node carries data-nid in the rendered DOM) */
import {CMDS, LIMOPS, TESC} from './symbols.js';
import {tall} from './model.js';
import {cat, ex} from './serializer.js';
import {rawOk} from './katex.js';

const CLS = {mord: 'mathord', mbin: 'mathbin', mrel: 'mathrel', mopen: 'mathopen', mclose: 'mathclose', mpunct: 'mathpunct', minner: 'mathinner', mop: 'mathop'};
const bad = l => `\\textcolor{#e3120b}{\\texttt{${l.replace(/[\\{}$&#%_^~]/g, c => TESC[c])}}}`;
/** ctx: {display:boolean, active:Row|null, inside(node):boolean} */
export function tagged(root, ctx) {
  const D = n => `\\htmlData{nid=${n.id}}`;
  const wrap = (cls, n, b) => `\\${CLS[cls] || 'mathord'}{${D(n)}{${b}}}`;
  function rr(r) {
    if (!r.nodes.length) {
      const a = `\\htmlData{ph=${r.id}${r === ctx.active ? ',act=1' : ''}}{\\phantom{${r.mode !== 'math' ? '0' : '\\square'}}}`;
      return r.mode !== 'math' ? a : `\\mathord{${a}}`;
    }
    let s = '', prev = null;
    for (const n of r.nodes) { s = cat(s, rn(n, prev, r.mode)); prev = n; }
    return s;
  }
  function rn(n, prev, mode) {
    switch (n.t) {
      case 'sym': {
        const b = n.latex === "'" ? '{}^{\\prime}' : n.latex;
        if (n.cls === 'mop') return `\\mathop{${D(n)}{${b}}}\\${n.lim || (ctx.display && LIMOPS.has(n.latex) ? 'limits' : 'nolimits')}`;
        return wrap(n.cls, n, b);
      }
      case 'tch': return `${D(n)}{${n.ch === ' ' ? '~' : TESC[n.ch] || n.ch}}`;
      case 'raw':
        if (mode === 'text') return `${D(n)}{${rawOk(n.latex, 'text') ? n.latex : bad(n.latex)}}`;
        return wrap(n.cls || 'mord', n, rawOk(n.latex, 'math') ? n.latex : bad(n.latex));
      case 'entry': return wrap('mord', n, `\\textcolor{#2e6f8e}{\\texttt{\\textbackslash ${n.name}}}`);
      case 'cmd': {
        const sp = CMDS[n.name] || {};
        if (sp.chem) {
          if (ctx.inside(n)) return wrap('mord', n, `\\htmlClass{kxe-chem}{\\text{\\texttt{${rr(n.args[0])}}}}`);
          const c = `${n.name}{${ex(n.args[0])}}`;
          return wrap('mord', n, !n.args[0].nodes.length ? `\\htmlClass{kxe-chem}{\\text{\\texttt{${n.name.slice(1)}}}}` : rawOk(c, 'math') ? c : bad(c));
        }
        let b = n.name;
        if (n.opt) b += `[${rr(n.opt)}]`;
        for (const a of n.sargs) b += `{${a}}`;
        for (const a of n.args) b += `{${rr(a)}}`;
        if (sp.cls === 'mop') return `\\mathop{${D(n)}{${b}}}\\${sp.limits ? 'limits' : 'nolimits'}`;
        let cls = sp.cls || 'mord';
        if (cls === 'base') { const bs = n.args.at(-1).nodes; cls = bs.length === 1 && bs[0].t === 'sym' && bs[0].cls !== 'mop' ? bs[0].cls : 'mord'; }
        return wrap(cls, n, b);
      }
      case 'scripts': return (!prev || prev.t === 'scripts' ? '{}' : '') + (n.sub ? `_{${rr(n.sub)}}` : '') + (n.sup ? `^{${rr(n.sup)}}` : '');
      case 'lr':
        if (n.sized || tall(n.body)) return wrap('minner', n, `\\left${n.l} ${rr(n.body)} \\right${n.r}`);
        return wrap('mord', n, `\\mathopen{${n.l === '.' ? '' : n.l}} ${rr(n.body)} \\mathclose{${n.r === '.' ? '' : n.r}}`);
      case 'group': return wrap('mord', n, rr(n.body));
      case 'env': return wrap('mord', n, `\\begin{${n.env}}` + (n.arg != null ? `{${n.arg}}` : '') + n.cells.map(rw => rw.map(rr).join(' & ')).join(' \\\\ ') + `\\end{${n.env}}`);
    }
    return '';
  }
  return rr(root);
}

