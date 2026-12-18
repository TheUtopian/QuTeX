/* qutex — KaTeX access and probing */

let KATEX = null;
/** Use a specific KaTeX instance (otherwise window.katex / globalThis.katex). */
export function setKatex(k) { KATEX = k; okCache.clear(); arityCache.clear(); }
export function getKatex() {
  const k = KATEX || (typeof globalThis !== 'undefined' && globalThis.katex);
  if (!k) throw new Error('qutex: KaTeX not found. Load katex first or call setKatex(katex).');
  return k;
}

export const KOPT = {trust: true, strict: false, output: 'html', throwOnError: true};
/** true when KaTeX renders `s` without error. */
export const tryK = s => { try { getKatex().renderToString(s, KOPT); return true; } catch (e) { return false; } };

const arityCache = new Map();
/** Number of {…} arguments an unknown command needs (0–3), found by test-rendering it. */
export function arity(name, mode = 'math') {
  const key = mode + name;
  if (!arityCache.has(key)) {
    const w = s => mode === 'text' ? `\\text{${s}}` : s;
    let a = 0; for (let k = 0; k <= 3; k++) if (tryK(w(name + '{x}'.repeat(k)))) { a = k; break; }
    arityCache.set(key, a);
  }
  return arityCache.get(key);
}

const okCache = new Map();
/** Can this verbatim LaTeX be rendered on its own? (cached) */
export const rawOk = (l, mode) => { const k = mode + l; if (!okCache.has(k)) okCache.set(k, tryK(mode === 'text' ? `\\text{${l}}` : l)); return okCache.get(k); };
/** Is KaTeX's mhchem extension loaded? */
export const hasMhchem = () => tryK('\\ce{H2O}');
