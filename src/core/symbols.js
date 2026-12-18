/* qutex — symbol and command tables */

const W = s => s.trim().split(/\s+/);

export const SYM = {};
const defs = (cls, l) => W(l).forEach(w => SYM['\\' + w] = cls);
defs('mord', `alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa lambda mu nu xi pi varpi rho varrho sigma varsigma tau upsilon phi varphi chi psi omega Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega varGamma varDelta varTheta varLambda varXi varPi varSigma varUpsilon varPhi varPsi varOmega infty partial nabla hbar hslash ell emptyset varnothing forall exists nexists neg lnot aleph beth gimel Re Im wp angle measuredangle triangle prime backprime top bot flat sharp natural ldots cdots vdots ddots dots dotsc dotsb imath jmath degree checkmark square blacksquare Box Diamond surd clubsuit diamondsuit heartsuit spadesuit backslash vert Vert mho complement eth quad qquad enspace thinspace medspace thickspace negthinspace`);
defs('mbin', `pm mp times div cdot ast star circ bullet oplus ominus otimes oslash odot cap cup sqcap sqcup vee wedge land lor setminus smallsetminus wr amalg dagger ddagger diamond bigtriangleup bigtriangledown triangleleft triangleright uplus bmod centerdot dotplus ltimes rtimes`);
defs('mrel', `le leq ge geq neq ne equiv approx approxeq cong sim simeq propto ll gg lll ggg subset supset subseteq supseteq subsetneq supsetneq nsubseteq nsupseteq in notin ni owns mid nmid parallel nparallel perp vdash dashv models doteq prec succ preceq succeq asymp bowtie smile frown to gets rightarrow leftarrow leftrightarrow Rightarrow Leftarrow Leftrightarrow implies impliedby iff mapsto longrightarrow longleftarrow longleftrightarrow Longrightarrow Longleftarrow Longleftrightarrow longmapsto uparrow downarrow updownarrow Uparrow Downarrow Updownarrow nearrow searrow swarrow nwarrow hookrightarrow hookleftarrow rightharpoonup rightharpoondown leftharpoonup leftharpoondown rightleftharpoons leftrightharpoons leadsto coloneqq eqqcolon coloneq lt gt leqslant geqslant lesssim gtrsim lessgtr ncong nsim nleq ngeq nless ngtr therefore because twoheadrightarrow rightrightarrows leftleftarrows curvearrowright circlearrowleft`);
export const LIMOPS = new Set(W('sum prod coprod bigcup bigcap bigvee bigwedge bigoplus bigotimes bigodot biguplus bigsqcup lim liminf limsup max min sup inf det gcd Pr injlim projlim').map(w => '\\' + w));
defs('mop', [...LIMOPS].map(s => s.slice(1)).join(' ') + ' int iint iiint oint oiint oiiint intop smallint sin cos tan cot sec csc arcsin arccos arctan sinh cosh tanh coth log ln lg exp ker dim deg arg hom');
defs('mopen', 'langle lceil lfloor lvert lVert lgroup ulcorner llcorner lbrace');
defs('mclose', 'rangle rceil rfloor rvert rVert rgroup urcorner lrcorner rbrace');
defs('mpunct', 'colon ldotp cdotp');
Object.assign(SYM, {'\\{': 'mopen', '\\}': 'mclose', '\\|': 'mord', '\\#': 'mord', '\\$': 'mord', '\\%': 'mord', '\\&': 'mord', '\\_': 'mord', '\\,': 'mord', '\\:': 'mord', '\\;': 'mord', '\\!': 'mord', '\\ ': 'mord'});
export const charCls = c => '+-*'.includes(c) ? 'mbin' : '=<>:'.includes(c) ? 'mrel' : ',;'.includes(c) ? 'mpunct' : '(['.includes(c) ? 'mopen' : ')]!?'.includes(c) ? 'mclose' : 'mord';

// Structured commands: n = math args, s = string args, opt = optional [..] row, text = text-mode arg, chem = mhchem arg
export const CMDS = {};
const defc = (l, spec) => W(l).forEach(w => CMDS['\\' + w] = spec);
defc('frac dfrac tfrac cfrac binom dbinom tbinom', {n: 2});
defc('sqrt', {n: 1, opt: 1});
defc('overset underset stackrel', {n: 2, cls: 'base'});
defc('hat widehat check widecheck tilde widetilde bar overline underline vec overrightarrow overleftarrow overleftrightarrow underrightarrow underleftarrow dot ddot dddot acute grave breve mathring boxed cancel bcancel xcancel overgroup undergroup utilde phantom hphantom vphantom pmod', {n: 1});
defc('overbrace underbrace', {n: 1, cls: 'mop', limits: 1});
defc('mathbf mathbb mathcal mathscr mathfrak mathrm mathit mathsf mathtt boldsymbol bm mathnormal', {n: 1});
defc('operatorname', {n: 1, cls: 'mop'});
defc('text textrm textbf textit textsf texttt textnormal mbox', {n: 1, text: 1});
defc('textcolor', {s: 1, n: 1});
defc('ce pu', {n: 1, chem: 1});
defc('xrightarrow xleftarrow xRightarrow xLeftarrow xleftrightarrow xLeftrightarrow xmapsto xhookrightarrow xhookleftarrow xrightharpoonup xrightleftharpoons', {n: 1, opt: 1, cls: 'mrel'});
export const ENVS = W('matrix pmatrix bmatrix Bmatrix vmatrix Vmatrix smallmatrix cases rcases dcases aligned gathered');
export const ARGENV = new Set(W('array darray alignedat subarray'));
export const AUTO = new Set(W('sin cos tan cot sec csc sinh cosh tanh coth arcsin arccos arctan log ln lg exp lim max min det gcd ker dim'));
export const TALL = new Set(W('frac dfrac cfrac binom dbinom sum prod int iint iiint oint coprod bigcup bigcap').map(w => '\\' + w));


/* Text-mode escapes */
export const TESC = {'{': '\\{', '}': '\\}', '\\': '\\textbackslash{}', '$': '\\$', '&': '\\&', '#': '\\#', '%': '\\%', '_': '\\_', '^': '\\textasciicircum{}', '~': '\\textasciitilde{}'};
export const TUN = {'\\{': '{', '\\}': '}', '\\$': '$', '\\&': '&', '\\#': '#', '\\%': '%', '\\_': '_', '\\textbackslash': '\\', '\\textasciicircum': '^', '\\textasciitilde': '~', '\\ ': ' '};
