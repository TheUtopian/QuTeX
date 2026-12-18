/* qutex — the symbol palette.
 * Each key is {label, run, code, chem}:
 *   label  KaTeX shown on the key (□ marks an empty box)
 *   run    (ops) => …   action in the visual views; `ops` is provided by the editor
 *   code   LaTeX inserted at the cursor in the LaTeX view
 *   chem   fragment inserted instead of `code` when the cursor is already inside \ce{…}
 * Add a section: add a key to PALETTE and a matching name under `sections` in each locale. */
import {CMDS} from '../core/symbols.js';

const W = s => s.trim().split(/\s+/);
const key = (label, run, code, chem) => ({label, run, code, chem});
const ends = l => /[a-zA-Z]$/.test(l) ? l + ' ' : l;

const symK = l => key(l, o => o.symbol(l), ends(l));
const charK = c => key(c, o => o.char(c), c);
const cmdK = (name, label = `${name}{□}`) => key(label, o => o.command(name), name + (CMDS[name].s ? '{red}' : '') + '{}'.repeat(CMDS[name].n));
const bigK = (l, sup) => key(`${l}_{□}${sup ? '^{□}' : ''}`, o => o.bigOp(l, sup), `${l}_{}` + (sup ? '^{}' : ''));
const fnK = l => key(l, o => o.func(l), l + ' ');
const envK = env => key(`\\begin{${env}}□&□\\\\□&□\\end{${env}}`, o => o.env(env), `\\begin{${env}}{} & \\\\ & \\end{${env}}`);
const chemBox = (name, label) => key(label, o => o.chemBox(name), name + '{}');
const chemK = (frag, label = `\\ce{${frag}}`) => key(label, o => o.chem(frag), `\\ce{${frag}}`, frag);

export const PALETTE = {
  basic: [
    cmdK('\\frac', '\\frac{□}{□}'), cmdK('\\sqrt', '\\sqrt{□}'),
    key('\\sqrt[□]{□}', o => o.nthroot(), '\\sqrt[]{}'),
    key('□^{□}', o => o.script('sup'), '^{}'), key('□_{□}', o => o.script('sub'), '_{}'),
    key('(□)', o => o.paren('(', ')'), '\\left(\\right)'), key('[□]', o => o.paren('[', ']'), '\\left[\\right]'),
    key('\\{□\\}', o => o.paren('\\{', '\\}'), '\\left\\{\\right\\}'), key('|□|', o => o.paren('|', '|'), '\\left|\\right|'),
    bigK('\\sum', 1), bigK('\\int', 1), bigK('\\lim', 0),
    ...W('pm times cdot div le ge neq approx infty pi partial to').map(w => symK('\\' + w)),
    cmdK('\\text', '\\text{abc}')
  ],
  greek: W('alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa lambda mu nu xi pi rho sigma tau upsilon phi varphi chi psi omega Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega').map(w => symK('\\' + w)),
  relations: W('= < > le ge neq approx equiv sim simeq cong propto in notin ni subset subseteq supset supseteq cup cap setminus forall exists neg land lor perp parallel mid ll gg')
    .map(w => /^[=<>]$/.test(w) ? charK(w) : symK('\\' + w)),
  arrows: [...W('to gets leftrightarrow Rightarrow Leftarrow Leftrightarrow mapsto implies iff uparrow downarrow longrightarrow hookrightarrow rightleftharpoons').map(w => symK('\\' + w)), cmdK('\\xrightarrow')],
  bigops: [...W('sum prod coprod int iint iiint oint bigcup bigcap bigoplus bigotimes').map(w => bigK('\\' + w, 1)), ...W('lim max min sup inf').map(w => bigK('\\' + w, 0))],
  functions: W('sin cos tan cot sec csc arcsin arccos arctan sinh cosh tanh log ln exp det dim ker gcd arg deg').map(w => fnK('\\' + w)),
  accents: [...W('hat bar vec dot ddot tilde widehat widetilde overline underline overrightarrow boxed cancel overbrace underbrace').map(w => cmdK('\\' + w)),
    cmdK('\\overset', '\\overset{□}{□}'), cmdK('\\underset', '\\underset{□}{□}'), cmdK('\\binom', '\\binom{□}{□}'), cmdK('\\textcolor', '\\textcolor{#e3120b}{□}')],
  fonts: [...W('mathbf mathbb mathcal mathfrak mathrm mathsf mathit boldsymbol').map(w => cmdK('\\' + w, `\\${w}{R}`)),
    cmdK('\\operatorname', '\\operatorname{op}'), cmdK('\\text', '\\text{abc}'), cmdK('\\textbf', '\\textbf{abc}')],
  chemistry: [
    chemBox('\\ce', '\\ce{H_2O}'), chemBox('\\pu', '\\pu{kJ/mol}'),
    chemK(' -> ', '\\ce{->}'), chemK(' <=> ', '\\ce{<=>}'), chemK(' <- ', '\\ce{<-}'), chemK(' <-> ', '\\ce{<->}'), chemK(' <=>> ', '\\ce{<=>>}'),
    chemK(' ->[\\Delta] ', '\\ce{->[\\Delta]}'), chemK(' + ', '\\ce{A + B}'),
    chemK('_2', '\\ce{X_2}'), chemK('^{2+}', '\\ce{X^{2+}}'), chemK('^-', '\\ce{X^-}'), chemK('e-'), chemK('(aq)'), chemK('(s)'), chemK('(l)'), chemK('(g)'),
    chemK(' v', '\\ce{A v}'), chemK(' ^', '\\ce{A ^}'), chemK('*', '\\ce{CuSO4*5H2O}'), chemK('$\\Delta H$', '\\Delta H'),
    chemK('H2O'), chemK('CO2'), chemK('H+'), chemK('OH-'), chemK('NaCl'),
    symK('\\rightleftharpoons'), cmdK('\\xrightarrow')
  ],
  matrix: W('matrix pmatrix bmatrix vmatrix Bmatrix cases aligned').map(envK)
};

export const SECTION_KEYS = Object.keys(PALETTE);
/** @deprecated use SECTION_KEYS */
export const TAB_KEYS = SECTION_KEYS;
