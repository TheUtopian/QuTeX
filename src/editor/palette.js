/* qutex — the symbol palette.
 * Each key is {label, run, code, chem}:
 *   label  KaTeX shown on the key (□ marks an empty box)
 *   run    (ops) => …   action in the visual views; `ops` is provided by the editor
 *   code   LaTeX inserted at the cursor in the LaTeX view
 *   chem   fragment inserted instead of `code` when the cursor is already inside \ce{…} / \pu{…}
 * In `code` and chem fragments, ‸ marks where the cursor goes after inserting.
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
const chemK = (frag, label = `\\ce{${frag.replace('‸', '')}}`, box = '\\ce') => key(label, o => o.chem(frag, box), `${box}{${frag}}`, frag);
const unitK = (frag, label = `\\pu{${frag}}`) => chemK(frag, label, '\\pu');
const latexK = (code, label = code) => key(label, o => o.latex(code), code);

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
    // boxes
    chemBox('\\ce', '\\ce{H_2O}'), chemBox('\\pu', '\\pu{kJ/mol}'),
    // reaction arrows
    chemK(' -> ', '\\ce{->}'), chemK(' <- ', '\\ce{<-}'), chemK(' <=> ', '\\ce{<=>}'), chemK(' <=>> ', '\\ce{<=>>}'), chemK(' <<=> ', '\\ce{<<=>}'),
    chemK(' <-> ', '\\ce{<->}'), chemK(' <--> ', '\\ce{<-->}'),
    chemK(' ->[‸] ', '\\ce{->[$□$]}'), chemK(' ->[‸][] ', '\\ce{->[$□$][$□$]}'),
    chemK(' ->[\\Delta] ', '\\ce{->[\\Delta]}'), chemK(' ->[$h\\nu$] ', '\\ce{->[$h\\nu$]}'), chemK(' + ', '\\ce{A + B}'),
    // bonds
    chemK('-', '\\ce{C-C}'), chemK('=', '\\ce{C=C}'), chemK('#', '\\ce{C#C}'),
    chemK('\\bond{~}', '\\ce{A\\bond{~}B}'), chemK('\\bond{~-}', '\\ce{A\\bond{~-}B}'), chemK('\\bond{~=}', '\\ce{A\\bond{~=}B}'),
    chemK('\\bond{...}', '\\ce{A\\bond{...}B}'), chemK('\\bond{->}', '\\ce{A\\bond{->}B}'), chemK('\\bond{<-}', '\\ce{A\\bond{<-}B}'),
    // counts, charges, oxidation states, radicals, isotopes
    chemK('_‸', '\\ce{X_n}'), chemK('^+', '\\ce{X^+}'), chemK('^-', '\\ce{X^-}'), chemK('^{2+}', '\\ce{X^{2+}}'), chemK('^{3-}', '\\ce{X^{3-}}'),
    chemK('^{‸}', '\\ce{Fe^{II}}'), chemK('^{.}', '\\ce{X^{.}}'), chemK('^{‸}_{}', '\\ce{^{14}_{6}C}'),
    chemK('e-', '\\ce{e-}'), chemK('^{1}_{0}n', '\\ce{^{1}_{0}n}'), chemK('^{4}_{2}He', '\\ce{^{4}_{2}He}'), chemK('$\\gamma$', '\\ce{$\\gamma$}'),
    // states, precipitate and gas, hydrates, complexes, cells, fractions
    chemK('(s)'), chemK('(l)'), chemK('(g)'), chemK('(aq)'), chemK(' v', '\\ce{A v}'), chemK(' ^', '\\ce{A ^}'),
    chemK('*', '\\ce{CuSO4*5H2O}'), chemK('[‸]', '\\ce{[Cu(NH3)4]^2+}'), chemK(' | ', '\\ce{Zn | Zn^2+}'), chemK(' || ', '\\ce{A || B}'), chemK('1/2', '\\ce{1/2O2}'),
    // common formulas
    ...W('H2O H2 O2 N2 CO2 NH3 CH4 H2SO4 NaCl H+ OH- H3O+').map(f => chemK(f)),
    // units (\pu)
    unitK('°C'), unitK('K'), unitK('kJ mol-1'), unitK('mol L-1'), unitK('kPa'), unitK('g mol-1'),
    // thermodynamics and equilibria (math, outside \ce)
    latexK('\\Delta H^\\circ'), latexK('\\Delta G^\\circ'), latexK('K_{eq}'), latexK('K_a'), latexK('\\mathrm{p}K_a'), latexK('\\mathrm{pH}'), latexK('[\\ce{‸}]', '[\\ce{X}]'),
    symK('\\rightleftharpoons'), cmdK('\\xrightarrow')
  ],
  matrix: W('matrix pmatrix bmatrix vmatrix Bmatrix cases aligned').map(envK)
};

export const SECTION_KEYS = Object.keys(PALETTE);
/** @deprecated use SECTION_KEYS */
export const TAB_KEYS = SECTION_KEYS;
