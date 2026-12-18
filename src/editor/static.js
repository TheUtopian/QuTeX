/* qutex — stylesheet injection and read-only rendering. */
import {getKatex} from '../core/katex.js';
import CSS from './styles.css';

/** Inject the stylesheet once per document. Skip it (injectStyles:false) if you ship dist/qutex.css yourself. */
export function injectStyles(doc = document) {
  if (doc.getElementById('qutex-styles')) return;
  const s = doc.createElement('style');
  s.id = 'qutex-styles';
  s.textContent = CSS;
  doc.head.appendChild(s);
}

/** Render LaTeX read-only, with the same KaTeX options as the editor. */
export function renderStatic(el, latex, {display = true} = {}) {
  el.classList.add('qutex-static');
  getKatex().render(latex || '', el, {displayMode: display, throwOnError: false, trust: true, strict: false});
}

/** LaTeX → KaTeX HTML string (for servers or static pages; include katex.min.css). */
export function toHTML(latex, {display = true} = {}) {
  return getKatex().renderToString(latex || '', {displayMode: display, throwOnError: false, trust: true, strict: false});
}
