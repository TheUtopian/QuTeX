/*! qutex v0.1.0 | MIT License | KaTeX visual formula editor */
var QuTeX = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key2 of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key2) && key2 !== except)
          __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/browser.js
  var browser_exports = {};
  __export(browser_exports, {
    FormulaTool: () => FormulaTool,
    PALETTE: () => PALETTE,
    QuTeXEditor: () => QuTeXEditor,
    SECTION_KEYS: () => SECTION_KEYS,
    TAB_KEYS: () => TAB_KEYS,
    addLocale: () => addLocale,
    formulaToHTML: () => formulaToHTML,
    getKatex: () => getKatex,
    hasMhchem: () => hasMhchem,
    injectStyles: () => injectStyles,
    locales: () => locales,
    normalize: () => normalize,
    parse: () => parse,
    renderStatic: () => renderStatic,
    setKatex: () => setKatex,
    strings: () => strings,
    toHTML: () => toHTML,
    toLatex: () => ex,
    version: () => version
  });

  // src/core/symbols.js
  var W = (s) => s.trim().split(/\s+/);
  var SYM = {};
  var defs = (cls, l) => W(l).forEach((w) => SYM["\\" + w] = cls);
  defs("mord", `alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa lambda mu nu xi pi varpi rho varrho sigma varsigma tau upsilon phi varphi chi psi omega Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega varGamma varDelta varTheta varLambda varXi varPi varSigma varUpsilon varPhi varPsi varOmega infty partial nabla hbar hslash ell emptyset varnothing forall exists nexists neg lnot aleph beth gimel Re Im wp angle measuredangle triangle prime backprime top bot flat sharp natural ldots cdots vdots ddots dots dotsc dotsb imath jmath degree checkmark square blacksquare Box Diamond surd clubsuit diamondsuit heartsuit spadesuit backslash vert Vert mho complement eth quad qquad enspace thinspace medspace thickspace negthinspace`);
  defs("mbin", `pm mp times div cdot ast star circ bullet oplus ominus otimes oslash odot cap cup sqcap sqcup vee wedge land lor setminus smallsetminus wr amalg dagger ddagger diamond bigtriangleup bigtriangledown triangleleft triangleright uplus bmod centerdot dotplus ltimes rtimes`);
  defs("mrel", `le leq ge geq neq ne equiv approx approxeq cong sim simeq propto ll gg lll ggg subset supset subseteq supseteq subsetneq supsetneq nsubseteq nsupseteq in notin ni owns mid nmid parallel nparallel perp vdash dashv models doteq prec succ preceq succeq asymp bowtie smile frown to gets rightarrow leftarrow leftrightarrow Rightarrow Leftarrow Leftrightarrow implies impliedby iff mapsto longrightarrow longleftarrow longleftrightarrow Longrightarrow Longleftarrow Longleftrightarrow longmapsto uparrow downarrow updownarrow Uparrow Downarrow Updownarrow nearrow searrow swarrow nwarrow hookrightarrow hookleftarrow rightharpoonup rightharpoondown leftharpoonup leftharpoondown rightleftharpoons leftrightharpoons leadsto coloneqq eqqcolon coloneq lt gt leqslant geqslant lesssim gtrsim lessgtr ncong nsim nleq ngeq nless ngtr therefore because twoheadrightarrow rightrightarrows leftleftarrows curvearrowright circlearrowleft`);
  var LIMOPS = new Set(W("sum prod coprod bigcup bigcap bigvee bigwedge bigoplus bigotimes bigodot biguplus bigsqcup lim liminf limsup max min sup inf det gcd Pr injlim projlim").map((w) => "\\" + w));
  defs("mop", [...LIMOPS].map((s) => s.slice(1)).join(" ") + " int iint iiint oint oiint oiiint intop smallint sin cos tan cot sec csc arcsin arccos arctan sinh cosh tanh coth log ln lg exp ker dim deg arg hom");
  defs("mopen", "langle lceil lfloor lvert lVert lgroup ulcorner llcorner lbrace");
  defs("mclose", "rangle rceil rfloor rvert rVert rgroup urcorner lrcorner rbrace");
  defs("mpunct", "colon ldotp cdotp");
  Object.assign(SYM, { "\\{": "mopen", "\\}": "mclose", "\\|": "mord", "\\#": "mord", "\\$": "mord", "\\%": "mord", "\\&": "mord", "\\_": "mord", "\\,": "mord", "\\:": "mord", "\\;": "mord", "\\!": "mord", "\\ ": "mord" });
  var charCls = (c) => "+-*".includes(c) ? "mbin" : "=<>:".includes(c) ? "mrel" : ",;".includes(c) ? "mpunct" : "([".includes(c) ? "mopen" : ")]!?".includes(c) ? "mclose" : "mord";
  var CMDS = {};
  var defc = (l, spec) => W(l).forEach((w) => CMDS["\\" + w] = spec);
  defc("frac dfrac tfrac cfrac binom dbinom tbinom", { n: 2 });
  defc("sqrt", { n: 1, opt: 1 });
  defc("overset underset stackrel", { n: 2, cls: "base" });
  defc("hat widehat check widecheck tilde widetilde bar overline underline vec overrightarrow overleftarrow overleftrightarrow underrightarrow underleftarrow dot ddot dddot acute grave breve mathring boxed cancel bcancel xcancel overgroup undergroup utilde phantom hphantom vphantom pmod", { n: 1 });
  defc("overbrace underbrace", { n: 1, cls: "mop", limits: 1 });
  defc("mathbf mathbb mathcal mathscr mathfrak mathrm mathit mathsf mathtt boldsymbol bm mathnormal", { n: 1 });
  defc("operatorname", { n: 1, cls: "mop" });
  defc("text textrm textbf textit textsf texttt textnormal mbox", { n: 1, text: 1 });
  defc("textcolor", { s: 1, n: 1 });
  defc("ce pu", { n: 1, chem: 1 });
  defc("xrightarrow xleftarrow xRightarrow xLeftarrow xleftrightarrow xLeftrightarrow xmapsto xhookrightarrow xhookleftarrow xrightharpoonup xrightleftharpoons", { n: 1, opt: 1, cls: "mrel" });
  var ENVS = W("matrix pmatrix bmatrix Bmatrix vmatrix Vmatrix smallmatrix cases rcases dcases aligned gathered");
  var ARGENV = new Set(W("array darray alignedat subarray"));
  var AUTO = new Set(W("sin cos tan cot sec csc sinh cosh tanh coth arcsin arccos arctan log ln lg exp lim max min det gcd ker dim"));
  var TALL = new Set(W("frac dfrac cfrac binom dbinom sum prod int iint iiint oint coprod bigcup bigcap").map((w) => "\\" + w));
  var TESC = { "{": "\\{", "}": "\\}", "\\": "\\textbackslash{}", "$": "\\$", "&": "\\&", "#": "\\#", "%": "\\%", "_": "\\_", "^": "\\textasciicircum{}", "~": "\\textasciitilde{}" };
  var TUN = { "\\{": "{", "\\}": "}", "\\$": "$", "\\&": "&", "\\#": "#", "\\%": "%", "\\_": "_", "\\textbackslash": "\\", "\\textasciicircum": "^", "\\textasciitilde": "~", "\\ ": " " };

  // src/core/model.js
  var NID = 0;
  var row = (nodes = [], mode = "math") => ({ id: ++NID, nodes, mode, parent: null });
  var mk = (t, p) => Object.assign({ id: ++NID, t, parent: null }, p);
  var sym = (latex, cls = "mord") => mk("sym", { latex, cls });
  var tch = (ch) => mk("tch", { ch });
  var raw = (latex, cls) => mk("raw", { latex, cls });
  var charNode = (c) => sym(c, charCls(c));
  function kids(n) {
    switch (n.t) {
      case "cmd":
        return n.name === "\\sqrt" ? n.opt ? [n.opt, ...n.args] : n.args : n.opt ? [...n.args, n.opt] : n.args;
      case "scripts":
        return [n.sub, n.sup].filter(Boolean);
      case "lr":
      case "group":
        return [n.body];
      case "env":
        return n.cells.flat();
      default:
        return [];
    }
  }
  function link(r, parent, byId) {
    r.parent = parent;
    for (const n of r.nodes) {
      n.parent = r;
      if (byId) byId.set(n.id, n);
      for (const k of kids(n)) link(k, n, byId);
    }
  }
  var tall = (r) => r.nodes.some((n) => n.t === "env" || n.t === "cmd" && TALL.has(n.name) || n.t === "sym" && TALL.has(n.latex) || n.t === "lr" && (n.sized || tall(n.body)) || n.t === "group" && tall(n.body) || n.t === "scripts" && [n.sub, n.sup].some((x) => x && tall(x)));

  // src/core/katex.js
  var KATEX = null;
  function setKatex(k) {
    KATEX = k;
    okCache.clear();
    arityCache.clear();
  }
  function getKatex() {
    const k = KATEX || typeof globalThis !== "undefined" && globalThis.katex;
    if (!k) throw new Error("qutex: KaTeX not found. Load katex first or call setKatex(katex).");
    return k;
  }
  var KOPT = { trust: true, strict: false, output: "html", throwOnError: true };
  var tryK = (s) => {
    try {
      getKatex().renderToString(s, KOPT);
      return true;
    } catch (e) {
      return false;
    }
  };
  var arityCache = /* @__PURE__ */ new Map();
  function arity(name, mode = "math") {
    const key2 = mode + name;
    if (!arityCache.has(key2)) {
      const w = (s) => mode === "text" ? `\\text{${s}}` : s;
      let a = 0;
      for (let k = 0; k <= 3; k++) if (tryK(w(name + "{x}".repeat(k)))) {
        a = k;
        break;
      }
      arityCache.set(key2, a);
    }
    return arityCache.get(key2);
  }
  var okCache = /* @__PURE__ */ new Map();
  var rawOk = (l, mode) => {
    const k = mode + l;
    if (!okCache.has(k)) okCache.set(k, tryK(mode === "text" ? `\\text{${l}}` : l));
    return okCache.get(k);
  };
  var hasMhchem = () => tryK("\\ce{H2O}");

  // src/core/parser.js
  function tokenize(s) {
    const toks = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i], st = i;
      if (c === "\\") {
        let j = i + 1;
        if (/[a-zA-Z]/.test(s[j] || "")) {
          while (j < s.length && /[a-zA-Z]/.test(s[j])) j++;
          if (s[j] === "*" && /^\\(operatorname|tag)$/.test(s.slice(i, j))) j++;
          toks.push({ t: "cmd", v: s.slice(i, j), s: st, e: j });
          i = j;
        } else {
          toks.push({ t: "cmd", v: s.slice(i, i + 2), s: st, e: Math.min(i + 2, s.length) });
          i += 2;
        }
      } else if (/\s/.test(c)) {
        let j = i;
        while (j < s.length && /\s/.test(s[j])) j++;
        toks.push({ t: "ws", v: " ", s: st, e: j });
        i = j;
      } else if (c === "%") {
        while (i < s.length && s[i] !== "\n") i++;
      } else {
        const ch = String.fromCodePoint(s.codePointAt(i));
        toks.push({ t: "ch", v: ch, s: st, e: i + ch.length });
        i += ch.length;
      }
    }
    return toks;
  }
  var isCh = (t, v) => t && t.t === "ch" && t.v === v;
  var isCmd = (t, v) => t && t.t === "cmd" && t.v === v;
  var NEVER = () => false;
  function parse(src, mode = "math") {
    const P = { s: src, toks: tokenize(src), i: 0 };
    const r = row([], mode);
    for (; ; ) {
      parseInto(P, r, mode, NEVER);
      if (P.i >= P.toks.length) break;
      const t = P.toks[P.i++];
      r.nodes.push(mode === "text" ? tch(t.v) : raw(t.v));
    }
    return r;
  }
  function parseInto(P, r, mode, stop) {
    while (P.i < P.toks.length) {
      const t = P.toks[P.i];
      if (isCh(t, "}") || stop(t)) return;
      parseItem(P, r, mode);
    }
  }
  var skipWs = (P) => {
    while (P.toks[P.i] && P.toks[P.i].t === "ws") P.i++;
  };
  function rawArg(P) {
    skipWs(P);
    const t = P.toks[P.i];
    if (!t) return "";
    if (!isCh(t, "{")) {
      P.i++;
      return t.v;
    }
    let d = 0;
    const st = t.s;
    while (P.i < P.toks.length) {
      const u = P.toks[P.i++];
      if (isCh(u, "{")) d++;
      else if (isCh(u, "}") && --d === 0) return P.s.slice(st, u.e);
    }
    return P.s.slice(st);
  }
  var unbrace = (s) => s[0] === "{" && s.at(-1) === "}" ? s.slice(1, -1) : s;
  function parseArg(P, mode) {
    skipWs(P);
    const r = row([], mode);
    const t = P.toks[P.i];
    if (!t) return r;
    if (isCh(t, "{")) {
      P.i++;
      parseInto(P, r, mode, NEVER);
      if (isCh(P.toks[P.i], "}")) P.i++;
    } else parseItem(P, r, mode);
    return r;
  }
  function parseItem(P, r, mode) {
    const t = P.toks[P.i];
    if (t.t === "ws") {
      P.i++;
      if (mode === "text") r.nodes.push(tch(" "));
      return;
    }
    if (t.t === "ch") {
      if (t.v === "{") {
        P.i++;
        const g = row([], mode);
        parseInto(P, g, mode, NEVER);
        if (isCh(P.toks[P.i], "}")) P.i++;
        if (mode === "text" || g.nodes.length === 1 && g.nodes[0].t !== "scripts") r.nodes.push(...g.nodes);
        else if (g.nodes.length) r.nodes.push(mk("group", { body: g }));
        return;
      }
      if (mode === "math" && (t.v === "^" || t.v === "_")) {
        P.i++;
        const arg = parseArg(P, "math");
        const k = t.v === "^" ? "sup" : "sub";
        const last = r.nodes.at(-1);
        if (last && last.t === "scripts" && !last[k]) last[k] = arg;
        else r.nodes.push(mk("scripts", { sub: k === "sub" ? arg : null, sup: k === "sup" ? arg : null }));
        return;
      }
      P.i++;
      if (mode === "text") r.nodes.push(tch(t.v));
      else if (t.v === "&") r.nodes.push(raw("&"));
      else r.nodes.push(sym(t.v, t.v === "'" ? "mord" : charCls(t.v)));
      return;
    }
    const name = t.v;
    P.i++;
    if (mode === "text") {
      if (name in TUN) {
        r.nodes.push(tch(TUN[name]));
        if (name !== "\\ " && isCh(P.toks[P.i], "{") && isCh(P.toks[P.i + 1], "}")) P.i += 2;
        return;
      }
      r.nodes.push(raw(name + rawArgs(P, name, "text")));
      return;
    }
    if (name === "\\left") {
      const l = readDelim(P);
      const body = row();
      parseInto(P, body, "math", (u) => isCmd(u, "\\right"));
      let rd = ".";
      if (isCmd(P.toks[P.i], "\\right")) {
        P.i++;
        rd = readDelim(P);
      }
      r.nodes.push(mk("lr", { l, r: rd, body, sized: true }));
      return;
    }
    if (name === "\\begin") {
      r.nodes.push(parseEnv(P));
      return;
    }
    if (name === "\\limits" || name === "\\nolimits") {
      const last = r.nodes.at(-1);
      if (last && last.t === "sym" && last.cls === "mop") {
        last.lim = name.slice(1);
        return;
      }
      if (last && last.t === "raw") {
        last.latex += name;
        return;
      }
      r.nodes.push(raw(name));
      return;
    }
    if (name === "\\not") {
      skipWs(P);
      const u = P.toks[P.i];
      if (u) P.i++;
      r.nodes.push(raw("\\not" + (u ? u.v : ""), "mrel"));
      return;
    }
    if (CMDS[name]) {
      r.nodes.push(parseCmd(P, name));
      return;
    }
    if (SYM[name]) {
      r.nodes.push(sym(name, SYM[name]));
      return;
    }
    r.nodes.push(raw(name + rawArgs(P, name, "math")));
  }
  function readDelim(P) {
    skipWs(P);
    const t = P.toks[P.i];
    if (!t) return ".";
    P.i++;
    return t.v;
  }
  function parseCmd(P, name) {
    const sp = CMDS[name];
    const n = mk("cmd", { name, sargs: [], opt: null, args: [] });
    if (sp.opt) {
      skipWs(P);
      if (isCh(P.toks[P.i], "[")) {
        P.i++;
        n.opt = row();
        parseInto(P, n.opt, "math", (u) => isCh(u, "]"));
        if (isCh(P.toks[P.i], "]")) P.i++;
      }
    }
    for (let k = 0; k < (sp.s || 0); k++) n.sargs.push(unbrace(rawArg(P)));
    if (sp.chem) {
      n.args.push(row([...unbrace(rawArg(P))].map(tch), "chem"));
      return n;
    }
    for (let k = 0; k < sp.n; k++) n.args.push(parseArg(P, sp.text ? "text" : "math"));
    return n;
  }
  function parseEnv(P) {
    const env = unbrace(rawArg(P));
    const arg = ARGENV.has(env) ? unbrace(rawArg(P)) : null;
    const cells = [[]];
    for (; ; ) {
      const c = row();
      parseInto(P, c, "math", (u) => isCh(u, "&") || isCmd(u, "\\\\") || isCmd(u, "\\cr") || isCmd(u, "\\end"));
      cells.at(-1).push(c);
      const t = P.toks[P.i];
      if (!t || isCh(t, "}")) break;
      P.i++;
      if (isCh(t, "&")) continue;
      if (isCmd(t, "\\end")) {
        rawArg(P);
        break;
      }
      skipWs(P);
      if (isCh(P.toks[P.i], "[")) {
        while (P.i < P.toks.length && !isCh(P.toks[P.i++], "]")) ;
      }
      cells.push([]);
    }
    if (cells.length > 1 && cells.at(-1).length === 1 && !cells.at(-1)[0].nodes.length) cells.pop();
    return mk("env", { env, arg, cells });
  }
  function rawArgs(P, name, mode) {
    let s = "";
    for (let a = 0, n = arity(name, mode); a < n; a++) s += rawArg(P);
    return s;
  }

  // src/core/serializer.js
  var cat = (a, b) => /\\[a-zA-Z]+$/.test(a) && /^[a-zA-Z]/.test(b) ? a + " " + b : a + b;
  function ex(r) {
    let s = "", prev = null;
    for (const n of r.nodes) {
      s = r.mode === "chem" ? s + exN(n, prev, "chem") : cat(s, exN(n, prev));
      prev = n;
    }
    return s;
  }
  var br = (r) => {
    const s = ex(r);
    return /^[a-zA-Z0-9]$/.test(s) ? s : `{${s}}`;
  };
  function exN(n, prev, mode) {
    switch (n.t) {
      case "sym":
        return n.latex + (n.lim ? "\\" + n.lim : "");
      case "tch":
        return mode === "chem" ? n.ch : TESC[n.ch] || n.ch;
      case "raw":
        return n.latex;
      case "entry":
        return "\\" + n.name;
      case "cmd": {
        let s = n.name;
        if (n.opt && n.opt.nodes.length) s += `[${ex(n.opt)}]`;
        for (const a of n.sargs) s += `{${a}}`;
        for (const a of n.args) s += `{${ex(a)}}`;
        return s;
      }
      case "scripts":
        return (!prev || prev.t === "scripts" ? "{}" : "") + (n.sub ? "_" + br(n.sub) : "") + (n.sup ? "^" + br(n.sup) : "");
      case "lr": {
        const b = ex(n.body);
        if (n.sized || tall(n.body)) return cat(cat("\\left" + n.l, b), "\\right" + n.r);
        return cat(cat(n.l === "." ? "" : n.l, b), n.r === "." ? "" : n.r);
      }
      case "group":
        return `{${ex(n.body)}}`;
      case "env":
        return `\\begin{${n.env}}` + (n.arg != null ? `{${n.arg}}` : "") + n.cells.map((rw) => rw.map(ex).join(" & ")).join(" \\\\ ") + `\\end{${n.env}}`;
    }
    return "";
  }

  // src/core/render.js
  var CLS = { mord: "mathord", mbin: "mathbin", mrel: "mathrel", mopen: "mathopen", mclose: "mathclose", mpunct: "mathpunct", minner: "mathinner", mop: "mathop" };
  var bad = (l) => `\\textcolor{#e3120b}{\\texttt{${l.replace(/[\\{}$&#%_^~]/g, (c) => TESC[c])}}}`;
  function tagged(root, ctx) {
    const D = (n) => `\\htmlData{nid=${n.id}}`;
    const wrap = (cls, n, b) => `\\${CLS[cls] || "mathord"}{${D(n)}{${b}}}`;
    function rr(r) {
      if (!r.nodes.length) {
        const a = `\\htmlData{ph=${r.id}${r === ctx.active ? ",act=1" : ""}}{\\phantom{${r.mode !== "math" ? "0" : "\\square"}}}`;
        return r.mode !== "math" ? a : `\\mathord{${a}}`;
      }
      let s = "", prev = null;
      for (const n of r.nodes) {
        s = cat(s, rn(n, prev, r.mode));
        prev = n;
      }
      return s;
    }
    function rn(n, prev, mode) {
      switch (n.t) {
        case "sym": {
          const b = n.latex === "'" ? "{}^{\\prime}" : n.latex;
          if (n.cls === "mop") return `\\mathop{${D(n)}{${b}}}\\${n.lim || (ctx.display && LIMOPS.has(n.latex) ? "limits" : "nolimits")}`;
          return wrap(n.cls, n, b);
        }
        case "tch":
          return `${D(n)}{${n.ch === " " ? "~" : TESC[n.ch] || n.ch}}`;
        case "raw":
          if (mode === "text") return `${D(n)}{${rawOk(n.latex, "text") ? n.latex : bad(n.latex)}}`;
          return wrap(n.cls || "mord", n, rawOk(n.latex, "math") ? n.latex : bad(n.latex));
        case "entry":
          return wrap("mord", n, `\\textcolor{#2e6f8e}{\\texttt{\\textbackslash ${n.name}}}`);
        case "cmd": {
          const sp = CMDS[n.name] || {};
          if (sp.chem) {
            if (ctx.inside(n)) return wrap("mord", n, `\\htmlClass{kxe-chem}{\\text{\\texttt{${rr(n.args[0])}}}}`);
            const c = `${n.name}{${ex(n.args[0])}}`;
            return wrap("mord", n, !n.args[0].nodes.length ? `\\htmlClass{kxe-chem}{\\text{\\texttt{${n.name.slice(1)}}}}` : rawOk(c, "math") ? c : bad(c));
          }
          let b = n.name;
          if (n.opt) b += `[${rr(n.opt)}]`;
          for (const a of n.sargs) b += `{${a}}`;
          for (const a of n.args) b += `{${rr(a)}}`;
          if (sp.cls === "mop") return `\\mathop{${D(n)}{${b}}}\\${sp.limits ? "limits" : "nolimits"}`;
          let cls = sp.cls || "mord";
          if (cls === "base") {
            const bs = n.args.at(-1).nodes;
            cls = bs.length === 1 && bs[0].t === "sym" && bs[0].cls !== "mop" ? bs[0].cls : "mord";
          }
          return wrap(cls, n, b);
        }
        case "scripts":
          return (!prev || prev.t === "scripts" ? "{}" : "") + (n.sub ? `_{${rr(n.sub)}}` : "") + (n.sup ? `^{${rr(n.sup)}}` : "");
        case "lr":
          if (n.sized || tall(n.body)) return wrap("minner", n, `\\left${n.l} ${rr(n.body)} \\right${n.r}`);
          return wrap("mord", n, `\\mathopen{${n.l === "." ? "" : n.l}} ${rr(n.body)} \\mathclose{${n.r === "." ? "" : n.r}}`);
        case "group":
          return wrap("mord", n, rr(n.body));
        case "env":
          return wrap("mord", n, `\\begin{${n.env}}` + (n.arg != null ? `{${n.arg}}` : "") + n.cells.map((rw) => rw.map(rr).join(" & ")).join(" \\\\ ") + `\\end{${n.env}}`);
      }
      return "";
    }
    return rr(root);
  }

  // src/core/builders.js
  function makeCmd(name) {
    const sp = CMDS[name];
    const n = mk("cmd", { name, sargs: sp.s ? ["red"] : [], opt: null, args: [] });
    for (let k = 0; k < sp.n; k++) n.args.push(row([], sp.text ? "text" : sp.chem ? "chem" : "math"));
    return n;
  }
  var makeEnv = (env, rows = 2, cols = 2) => mk("env", { env, arg: null, cells: Array.from({ length: rows }, () => Array.from({ length: cols }, () => row())) });
  function fromName(name) {
    const full = "\\" + name;
    if (CMDS[full]) return { struct: makeCmd(full) };
    if (name === "nthroot" || name === "root") {
      const n = makeCmd("\\sqrt");
      n.opt = row();
      return { struct: n };
    }
    if (ENVS.includes(name)) return { struct: makeEnv(name) };
    if (name === "left" || name === "right") return { struct: mk("lr", { l: "(", r: ")", body: row(), sized: true }) };
    if (SYM[full]) return { nodes: [sym(full, SYM[full])] };
    if (!name) return { nodes: [] };
    let a = 0;
    for (let k = 0; k <= 3; k++) if (tryK(full + "{x}".repeat(k))) {
      a = k;
      break;
    }
    if (a > 0) {
      CMDS[full] = { n: a };
      return { struct: makeCmd(full) };
    }
    return { nodes: [raw(full)] };
  }
  function toText(nodes) {
    return nodes.map((n) => n.t === "tch" ? n : n.t === "sym" && n.latex.length === 1 ? tch(n.latex) : raw("$" + exN(n) + "$"));
  }
  function toMath(nodes) {
    const o = [];
    for (const n of nodes) {
      if (n.t !== "tch" && n.t !== "raw") {
        o.push(n);
        continue;
      }
      if (n.t === "raw") {
        const m = /^\$(.*)\$$/s.exec(n.latex);
        o.push(...m ? parse(m[1]).nodes : [n]);
        continue;
      }
      if (n.ch !== " ") o.push(n.ch in TESC ? sym(TESC[n.ch].replace("{}", ""), "mord") : charNode(n.ch));
    }
    return o;
  }

  // src/i18n/locales/en.js
  var en_default = {
    name: "English",
    view: { normal: "Normal", display: "Display", latex: "LaTeX" },
    viewLabel: "View",
    smaller: "Smaller",
    larger: "Larger",
    copied: "Copied as LaTeX",
    nav: { undo: "Undo", redo: "Redo", clear: "Clear" },
    clear: "Clear",
    sectionsLabel: "Sections",
    sections: { basic: "Basic", greek: "Greek", relations: "Relations", arrows: "Arrows", bigops: "Big ops", functions: "Functions", accents: "Accents", fonts: "Fonts", chemistry: "Chemistry", matrix: "Matrix" },
    matrix: "Matrix",
    addRow: "+ row",
    addCol: "+ column",
    delRow: "\u2212 row",
    delCol: "\u2212 column",
    editTitle: "Edit this part as LaTeX",
    insertTitle: "Insert LaTeX",
    cancel: "Cancel",
    apply: "Apply",
    preview: "Preview",
    previewHint: "type a formula, e.g. H2O",
    partial: "This part can only be edited in the LaTeX view: ",
    inputLabel: "Formula input",
    codeLabel: "LaTeX code",
    editorLabel: "Formula editor",
    toolName: "Formula",
    help: [
      "<kbd>/</kbd> makes a fraction from what\u2019s just before the caret",
      "<kbd>^</kbd> superscript, <kbd>_</kbd> subscript, <kbd>Space</kbd> leaves a script",
      "<kbd>(</kbd> <kbd>[</kbd> <kbd>{</kbd> <kbd>|</kbd> add a matching pair that grows with its content",
      "<kbd>\\</kbd> then a name, e.g. <kbd>\\alpha</kbd> <kbd>\\sqrt</kbd> <kbd>\\pmatrix</kbd>, then <kbd>Space</kbd>",
      "<b>sin, cos, log, lim\u2026</b> turn into operators as you type them",
      "<kbd>&lt;=</kbd> <kbd>&gt;=</kbd> <kbd>!=</kbd> <kbd>-&gt;</kbd> become \u2264 \u2265 \u2260 \u2192, and <kbd>*</kbd> becomes \xB7",
      "<kbd>Tab</kbd> jumps to the next empty box; arrow keys step in and out",
      "In a matrix: <kbd>&amp;</kbd> next cell, <kbd>Enter</kbd> new row",
      "<kbd>Shift</kbd>+arrows or drag to select; adding a structure wraps the selection",
      "Double-click any piece to edit that part as LaTeX",
      "<b>Chemistry</b> boxes use mhchem, e.g. <kbd>2H2 + O2 -&gt; 2H2O</kbd>; bonds are <kbd>-</kbd> <kbd>=</kbd> <kbd>#</kbd>, as in <kbd>H-C#C-H</kbd>. You see the code while inside the box and the rendered result when you leave",
      "Copy and paste use LaTeX, so you can paste formulas from anywhere",
      "Anything KaTeX supports but the editor doesn\u2019t model stays as an editable LaTeX chip"
    ]
  };

  // src/i18n/locales/az.js
  var az_default = {
    name: "Az\u0259rbaycanca",
    view: { normal: "S\u0259tirdaxili", display: "Ayr\u0131 s\u0259tir", latex: "LaTeX" },
    viewLabel: "G\xF6r\xFCn\xFC\u015F",
    smaller: "Ki\xE7ilt",
    larger: "B\xF6y\xFCt",
    copied: "LaTeX kimi kopyaland\u0131",
    nav: { undo: "Geri qaytar", redo: "T\u0259krarla", clear: "T\u0259mizl\u0259" },
    clear: "T\u0259mizl\u0259",
    sectionsLabel: "B\xF6lm\u0259l\u0259r",
    sections: { basic: "\u018Fsas", greek: "Yunan h\u0259rfl\u0259ri", relations: "M\xFCnasib\u0259tl\u0259r", arrows: "Oxlar", bigops: "Operatorlar", functions: "Funksiyalar", accents: "Aksentl\u0259r", fonts: "\u015Eriftl\u0259r", chemistry: "Kimya", matrix: "Matris" },
    matrix: "Matris",
    addRow: "+ s\u0259tir",
    addCol: "+ s\xFCtun",
    delRow: "\u2212 s\u0259tir",
    delCol: "\u2212 s\xFCtun",
    editTitle: "Bu hiss\u0259ni LaTeX kimi redakt\u0259 edin",
    insertTitle: "LaTeX daxil edin",
    cancel: "L\u0259\u011Fv et",
    apply: "T\u0259tbiq et",
    preview: "\xD6nizl\u0259m\u0259",
    previewHint: "formul yaz\u0131n, m\u0259s\u0259l\u0259n, H2O",
    partial: "Bu hiss\u0259ni yaln\u0131z LaTeX g\xF6r\xFCn\xFC\u015F\xFCnd\u0259 redakt\u0259 etm\u0259k olar: ",
    inputLabel: "D\xFCstur giri\u015Fi",
    codeLabel: "LaTeX kodu",
    editorLabel: "D\xFCstur redaktoru",
    toolName: "D\xFCstur",
    help: [
      "<kbd>/</kbd> kursordan \u0259vv\u0259lki ifad\u0259d\u0259n k\u0259sr d\xFCz\u0259ldir",
      "<kbd>^</kbd> yuxar\u0131 indeks, <kbd>_</kbd> a\u015Fa\u011F\u0131 indeks, <kbd>Bo\u015Fluq</kbd> indeksd\u0259n \xE7\u0131x\u0131r",
      "<kbd>(</kbd> <kbd>[</kbd> <kbd>{</kbd> <kbd>|</kbd> m\u0259zmunla birlikd\u0259 b\xF6y\xFCy\u0259n qo\u015Fa m\xF6t\u0259riz\u0259 \u0259lav\u0259 edir",
      "<kbd>\\</kbd>, sonra ad, m\u0259s\u0259l\u0259n, <kbd>\\alpha</kbd> <kbd>\\sqrt</kbd> <kbd>\\pmatrix</kbd>, sonra <kbd>Bo\u015Fluq</kbd>",
      "<b>sin, cos, log, lim\u2026</b> yaz\u0131lan kimi operatora \xE7evrilir",
      "<kbd>&lt;=</kbd> <kbd>&gt;=</kbd> <kbd>!=</kbd> <kbd>-&gt;</kbd> \u2264 \u2265 \u2260 \u2192 i\u015Far\u0259l\u0259rin\u0259, <kbd>*</kbd> is\u0259 \xB7 i\u015Far\u0259sin\u0259 \xE7evrilir",
      "<kbd>Tab</kbd> n\xF6vb\u0259ti bo\u015F xanaya ke\xE7ir; ox d\xFCym\u0259l\u0259ri strukturlara girib-\xE7\u0131x\u0131r",
      "Matrisd\u0259: <kbd>&amp;</kbd> n\xF6vb\u0259ti xana, <kbd>Enter</kbd> yeni s\u0259tir",
      "Se\xE7m\u0259k \xFC\xE7\xFCn <kbd>Shift</kbd>+oxlar v\u0259 ya si\xE7anla dart\u0131n; \u0259lav\u0259 edil\u0259n struktur se\xE7imi \xF6z i\xE7in\u0259 al\u0131r",
      "\u0130st\u0259nil\u0259n hiss\u0259ni LaTeX kimi redakt\u0259 etm\u0259k \xFC\xE7\xFCn onun \xFCz\u0259rin\u0259 iki d\u0259f\u0259 klikl\u0259yin",
      "<b>Kimya</b> xanalar\u0131 mhchem sintaksisind\u0259n istifad\u0259 edir, m\u0259s\u0259l\u0259n, <kbd>2H2 + O2 -&gt; 2H2O</kbd>; rabit\u0259l\u0259r <kbd>-</kbd> <kbd>=</kbd> <kbd>#</kbd> il\u0259 yaz\u0131l\u0131r, m\u0259s\u0259l\u0259n, <kbd>H-C#C-H</kbd>. Xanan\u0131n i\xE7ind\u0259 kodu, \xE7\u0131xanda is\u0259 haz\u0131r n\u0259tic\u0259ni g\xF6r\xFCrs\xFCn\xFCz",
      "Kopyalama v\u0259 yap\u0131\u015Fd\u0131rma LaTeX il\u0259 i\u015Fl\u0259yir, ona g\xF6r\u0259 ist\u0259nil\u0259n yerd\u0259n d\xFCstur yap\u0131\u015Fd\u0131ra bil\u0259rsiniz",
      "KaTeX-in d\u0259st\u0259kl\u0259diyi, amma redaktorun ayr\u0131ca modell\u0259\u015Fdirm\u0259diyi h\u0259r \u015Fey redakt\u0259 edil\u0259 bil\u0259n LaTeX par\xE7as\u0131 kimi qal\u0131r"
    ]
  };

  // src/i18n/locales/ru.js
  var ru_default = {
    name: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439",
    view: { normal: "\u0421\u0442\u0440\u043E\u0447\u043D\u0430\u044F", display: "\u0412\u044B\u043A\u043B\u044E\u0447\u043D\u0430\u044F", latex: "LaTeX" },
    viewLabel: "\u0412\u0438\u0434",
    smaller: "\u041C\u0435\u043D\u044C\u0448\u0435",
    larger: "\u0411\u043E\u043B\u044C\u0448\u0435",
    copied: "\u0421\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u043E \u043A\u0430\u043A LaTeX",
    nav: { undo: "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C", redo: "\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u044C", clear: "\u041E\u0447\u0438\u0441\u0442\u0438\u0442\u044C" },
    clear: "\u041E\u0447\u0438\u0441\u0442\u0438\u0442\u044C",
    sectionsLabel: "\u0420\u0430\u0437\u0434\u0435\u043B\u044B",
    sections: { basic: "\u041E\u0441\u043D\u043E\u0432\u043D\u044B\u0435", greek: "\u0413\u0440\u0435\u0447\u0435\u0441\u043A\u0438\u0435", relations: "\u041E\u0442\u043D\u043E\u0448\u0435\u043D\u0438\u044F", arrows: "\u0421\u0442\u0440\u0435\u043B\u043A\u0438", bigops: "\u041E\u043F\u0435\u0440\u0430\u0442\u043E\u0440\u044B", functions: "\u0424\u0443\u043D\u043A\u0446\u0438\u0438", accents: "\u0410\u043A\u0446\u0435\u043D\u0442\u044B", fonts: "\u0428\u0440\u0438\u0444\u0442\u044B", chemistry: "\u0425\u0438\u043C\u0438\u044F", matrix: "\u041C\u0430\u0442\u0440\u0438\u0446\u044B" },
    matrix: "\u041C\u0430\u0442\u0440\u0438\u0446\u0430",
    addRow: "+ \u0441\u0442\u0440\u043E\u043A\u0430",
    addCol: "+ \u0441\u0442\u043E\u043B\u0431\u0435\u0446",
    delRow: "\u2212 \u0441\u0442\u0440\u043E\u043A\u0430",
    delCol: "\u2212 \u0441\u0442\u043E\u043B\u0431\u0435\u0446",
    editTitle: "\u0420\u0435\u0434\u0430\u043A\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u044D\u0442\u0443 \u0447\u0430\u0441\u0442\u044C \u043A\u0430\u043A LaTeX",
    insertTitle: "\u0412\u0441\u0442\u0430\u0432\u0438\u0442\u044C LaTeX",
    cancel: "\u041E\u0442\u043C\u0435\u043D\u0430",
    apply: "\u041F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C",
    preview: "\u041F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440",
    previewHint: "\u0432\u0432\u0435\u0434\u0438\u0442\u0435 \u0444\u043E\u0440\u043C\u0443\u043B\u0443, \u043D\u0430\u043F\u0440\u0438\u043C\u0435\u0440 H2O",
    partial: "\u042D\u0442\u0443 \u0447\u0430\u0441\u0442\u044C \u043C\u043E\u0436\u043D\u043E \u0438\u0437\u043C\u0435\u043D\u0438\u0442\u044C \u0442\u043E\u043B\u044C\u043A\u043E \u0432 \u0440\u0435\u0436\u0438\u043C\u0435 LaTeX: ",
    inputLabel: "\u0412\u0432\u043E\u0434 \u0444\u043E\u0440\u043C\u0443\u043B\u044B",
    codeLabel: "\u041A\u043E\u0434 LaTeX",
    editorLabel: "\u0420\u0435\u0434\u0430\u043A\u0442\u043E\u0440 \u0444\u043E\u0440\u043C\u0443\u043B",
    toolName: "\u0424\u043E\u0440\u043C\u0443\u043B\u0430",
    help: [
      "<kbd>/</kbd> \u043F\u0440\u0435\u0432\u0440\u0430\u0449\u0430\u0435\u0442 \u0442\u043E, \u0447\u0442\u043E \u0441\u0442\u043E\u0438\u0442 \u043F\u0435\u0440\u0435\u0434 \u043A\u0443\u0440\u0441\u043E\u0440\u043E\u043C, \u0432 \u0434\u0440\u043E\u0431\u044C",
      "<kbd>^</kbd> \u0432\u0435\u0440\u0445\u043D\u0438\u0439 \u0438\u043D\u0434\u0435\u043A\u0441, <kbd>_</kbd> \u043D\u0438\u0436\u043D\u0438\u0439 \u0438\u043D\u0434\u0435\u043A\u0441, <kbd>\u041F\u0440\u043E\u0431\u0435\u043B</kbd> \u2014 \u0432\u044B\u0445\u043E\u0434 \u0438\u0437 \u0438\u043D\u0434\u0435\u043A\u0441\u0430",
      "<kbd>(</kbd> <kbd>[</kbd> <kbd>{</kbd> <kbd>|</kbd> \u0434\u043E\u0431\u0430\u0432\u043B\u044F\u044E\u0442 \u043F\u0430\u0440\u043D\u044B\u0435 \u0441\u043A\u043E\u0431\u043A\u0438, \u043A\u043E\u0442\u043E\u0440\u044B\u0435 \u0440\u0430\u0441\u0442\u0443\u0442 \u0432\u043C\u0435\u0441\u0442\u0435 \u0441 \u0441\u043E\u0434\u0435\u0440\u0436\u0438\u043C\u044B\u043C",
      "<kbd>\\</kbd>, \u0437\u0430\u0442\u0435\u043C \u0438\u043C\u044F, \u043D\u0430\u043F\u0440\u0438\u043C\u0435\u0440 <kbd>\\alpha</kbd> <kbd>\\sqrt</kbd> <kbd>\\pmatrix</kbd>, \u0437\u0430\u0442\u0435\u043C <kbd>\u041F\u0440\u043E\u0431\u0435\u043B</kbd>",
      "<b>sin, cos, log, lim\u2026</b> \u043F\u0440\u0435\u0432\u0440\u0430\u0449\u0430\u044E\u0442\u0441\u044F \u0432 \u043E\u043F\u0435\u0440\u0430\u0442\u043E\u0440\u044B \u043F\u0440\u044F\u043C\u043E \u043F\u0440\u0438 \u043D\u0430\u0431\u043E\u0440\u0435",
      "<kbd>&lt;=</kbd> <kbd>&gt;=</kbd> <kbd>!=</kbd> <kbd>-&gt;</kbd> \u0441\u0442\u0430\u043D\u043E\u0432\u044F\u0442\u0441\u044F \u2264 \u2265 \u2260 \u2192, \u0430 <kbd>*</kbd> \u2014 \xB7",
      "<kbd>Tab</kbd> \u043F\u0435\u0440\u0435\u0445\u043E\u0434\u0438\u0442 \u043A \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u043C\u0443 \u043F\u0443\u0441\u0442\u043E\u043C\u0443 \u043F\u043E\u043B\u044E; \u0441\u0442\u0440\u0435\u043B\u043A\u0438 \u0432\u0445\u043E\u0434\u044F\u0442 \u0432 \u0441\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u044B \u0438 \u0432\u044B\u0445\u043E\u0434\u044F\u0442 \u0438\u0437 \u043D\u0438\u0445",
      "\u0412 \u043C\u0430\u0442\u0440\u0438\u0446\u0435: <kbd>&amp;</kbd> \u2014 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0430\u044F \u044F\u0447\u0435\u0439\u043A\u0430, <kbd>Enter</kbd> \u2014 \u043D\u043E\u0432\u0430\u044F \u0441\u0442\u0440\u043E\u043A\u0430",
      "<kbd>Shift</kbd>+\u0441\u0442\u0440\u0435\u043B\u043A\u0438 \u0438\u043B\u0438 \u043F\u0435\u0440\u0435\u0442\u0430\u0441\u043A\u0438\u0432\u0430\u043D\u0438\u0435 \u043C\u044B\u0448\u044C\u044E \u0432\u044B\u0434\u0435\u043B\u044F\u044E\u0442; \u0434\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u043D\u0430\u044F \u0441\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u0430 \u043E\u0431\u043E\u0440\u0430\u0447\u0438\u0432\u0430\u0435\u0442 \u0432\u044B\u0434\u0435\u043B\u0435\u043D\u0438\u0435",
      "\u0414\u0432\u043E\u0439\u043D\u043E\u0439 \u0449\u0435\u043B\u0447\u043E\u043A \u043F\u043E \u043B\u044E\u0431\u043E\u0439 \u0447\u0430\u0441\u0442\u0438 \u2014 \u0440\u0435\u0434\u0430\u043A\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u044D\u0442\u0443 \u0447\u0430\u0441\u0442\u044C \u043A\u0430\u043A LaTeX",
      "\u041F\u043E\u043B\u044F <b>\u0445\u0438\u043C\u0438\u0438</b> \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u044E\u0442 \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441 mhchem, \u043D\u0430\u043F\u0440\u0438\u043C\u0435\u0440 <kbd>2H2 + O2 -&gt; 2H2O</kbd>; \u0441\u0432\u044F\u0437\u0438 \u043E\u0431\u043E\u0437\u043D\u0430\u0447\u0430\u044E\u0442\u0441\u044F <kbd>-</kbd> <kbd>=</kbd> <kbd>#</kbd>, \u043A\u0430\u043A \u0432 <kbd>H-C#C-H</kbd>. \u0412\u043D\u0443\u0442\u0440\u0438 \u043F\u043E\u043B\u044F \u0432\u0438\u0434\u0435\u043D \u043A\u043E\u0434, \u043F\u043E\u0441\u043B\u0435 \u0432\u044B\u0445\u043E\u0434\u0430 \u2014 \u0433\u043E\u0442\u043E\u0432\u044B\u0439 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442",
      "\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435 \u0438 \u0432\u0441\u0442\u0430\u0432\u043A\u0430 \u0440\u0430\u0431\u043E\u0442\u0430\u044E\u0442 \u0447\u0435\u0440\u0435\u0437 LaTeX, \u043F\u043E\u044D\u0442\u043E\u043C\u0443 \u0444\u043E\u0440\u043C\u0443\u043B\u044B \u043C\u043E\u0436\u043D\u043E \u0432\u0441\u0442\u0430\u0432\u043B\u044F\u0442\u044C \u043E\u0442\u043A\u0443\u0434\u0430 \u0443\u0433\u043E\u0434\u043D\u043E",
      "\u0412\u0441\u0451, \u0447\u0442\u043E \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u0442 KaTeX, \u043D\u043E \u0440\u0435\u0434\u0430\u043A\u0442\u043E\u0440 \u043D\u0435 \u043C\u043E\u0434\u0435\u043B\u0438\u0440\u0443\u0435\u0442 \u043E\u0442\u0434\u0435\u043B\u044C\u043D\u043E, \u043E\u0441\u0442\u0430\u0451\u0442\u0441\u044F \u0440\u0435\u0434\u0430\u043A\u0442\u0438\u0440\u0443\u0435\u043C\u044B\u043C \u0444\u0440\u0430\u0433\u043C\u0435\u043D\u0442\u043E\u043C LaTeX"
    ]
  };

  // src/i18n/index.js
  var locales = { en: en_default, az: az_default, ru: ru_default };
  function addLocale(code, strings2) {
    locales[code] = merge(locales[code] || {}, strings2);
  }
  function merge(a, b) {
    const o = { ...a };
    for (const k in b) o[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) ? merge(a[k] || {}, b[k]) : b[k];
    return o;
  }
  function strings(lang) {
    const code = String(lang || "en").toLowerCase();
    const l = locales[code] || locales[code.split("-")[0]] || {};
    return merge(en_default, l);
  }

  // src/editor/palette.js
  var W2 = (s) => s.trim().split(/\s+/);
  var key = (label, run, code, chem) => ({ label, run, code, chem });
  var ends = (l) => /[a-zA-Z]$/.test(l) ? l + " " : l;
  var symK = (l) => key(l, (o) => o.symbol(l), ends(l));
  var charK = (c) => key(c, (o) => o.char(c), c);
  var cmdK = (name, label = `${name}{\u25A1}`) => key(label, (o) => o.command(name), name + (CMDS[name].s ? "{red}" : "") + "{}".repeat(CMDS[name].n));
  var bigK = (l, sup) => key(`${l}_{\u25A1}${sup ? "^{\u25A1}" : ""}`, (o) => o.bigOp(l, sup), `${l}_{}` + (sup ? "^{}" : ""));
  var fnK = (l) => key(l, (o) => o.func(l), l + " ");
  var envK = (env) => key(`\\begin{${env}}\u25A1&\u25A1\\\\\u25A1&\u25A1\\end{${env}}`, (o) => o.env(env), `\\begin{${env}}{} & \\\\ & \\end{${env}}`);
  var chemBox = (name, label) => key(label, (o) => o.chemBox(name), name + "{}");
  var chemK = (frag, label = `\\ce{${frag.replace("\u2038", "")}}`, box = "\\ce") => key(label, (o) => o.chem(frag, box), `${box}{${frag}}`, frag);
  var unitK = (frag, label = `\\pu{${frag}}`) => chemK(frag, label, "\\pu");
  var latexK = (code, label = code) => key(label, (o) => o.latex(code), code);
  var PALETTE = {
    basic: [
      cmdK("\\frac", "\\frac{\u25A1}{\u25A1}"),
      cmdK("\\sqrt", "\\sqrt{\u25A1}"),
      key("\\sqrt[\u25A1]{\u25A1}", (o) => o.nthroot(), "\\sqrt[]{}"),
      key("\u25A1^{\u25A1}", (o) => o.script("sup"), "^{}"),
      key("\u25A1_{\u25A1}", (o) => o.script("sub"), "_{}"),
      key("(\u25A1)", (o) => o.paren("(", ")"), "\\left(\\right)"),
      key("[\u25A1]", (o) => o.paren("[", "]"), "\\left[\\right]"),
      key("\\{\u25A1\\}", (o) => o.paren("\\{", "\\}"), "\\left\\{\\right\\}"),
      key("|\u25A1|", (o) => o.paren("|", "|"), "\\left|\\right|"),
      bigK("\\sum", 1),
      bigK("\\int", 1),
      bigK("\\lim", 0),
      ...W2("pm times cdot div le ge neq approx infty pi partial to").map((w) => symK("\\" + w)),
      cmdK("\\text", "\\text{abc}")
    ],
    greek: W2("alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa lambda mu nu xi pi rho sigma tau upsilon phi varphi chi psi omega Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega").map((w) => symK("\\" + w)),
    relations: W2("= < > le ge neq approx equiv sim simeq cong propto in notin ni subset subseteq supset supseteq cup cap setminus forall exists neg land lor perp parallel mid ll gg").map((w) => /^[=<>]$/.test(w) ? charK(w) : symK("\\" + w)),
    arrows: [...W2("to gets leftrightarrow Rightarrow Leftarrow Leftrightarrow mapsto implies iff uparrow downarrow longrightarrow hookrightarrow rightleftharpoons").map((w) => symK("\\" + w)), cmdK("\\xrightarrow")],
    bigops: [...W2("sum prod coprod int iint iiint oint bigcup bigcap bigoplus bigotimes").map((w) => bigK("\\" + w, 1)), ...W2("lim max min sup inf").map((w) => bigK("\\" + w, 0))],
    functions: W2("sin cos tan cot sec csc arcsin arccos arctan sinh cosh tanh log ln exp det dim ker gcd arg deg").map((w) => fnK("\\" + w)),
    accents: [
      ...W2("hat bar vec dot ddot tilde widehat widetilde overline underline overrightarrow boxed cancel overbrace underbrace").map((w) => cmdK("\\" + w)),
      cmdK("\\overset", "\\overset{\u25A1}{\u25A1}"),
      cmdK("\\underset", "\\underset{\u25A1}{\u25A1}"),
      cmdK("\\binom", "\\binom{\u25A1}{\u25A1}"),
      cmdK("\\textcolor", "\\textcolor{#e3120b}{\u25A1}")
    ],
    fonts: [
      ...W2("mathbf mathbb mathcal mathfrak mathrm mathsf mathit boldsymbol").map((w) => cmdK("\\" + w, `\\${w}{R}`)),
      cmdK("\\operatorname", "\\operatorname{op}"),
      cmdK("\\text", "\\text{abc}"),
      cmdK("\\textbf", "\\textbf{abc}")
    ],
    chemistry: [
      // boxes
      chemBox("\\ce", "\\ce{H_2O}"),
      chemBox("\\pu", "\\pu{kJ/mol}"),
      // reaction arrows
      chemK(" -> ", "\\ce{->}"),
      chemK(" <- ", "\\ce{<-}"),
      chemK(" <=> ", "\\ce{<=>}"),
      chemK(" <=>> ", "\\ce{<=>>}"),
      chemK(" <<=> ", "\\ce{<<=>}"),
      chemK(" <-> ", "\\ce{<->}"),
      chemK(" <--> ", "\\ce{<-->}"),
      chemK(" ->[\u2038] ", "\\ce{->[$\u25A1$]}"),
      chemK(" ->[\u2038][] ", "\\ce{->[$\u25A1$][$\u25A1$]}"),
      chemK(" ->[\\Delta] ", "\\ce{->[\\Delta]}"),
      chemK(" ->[$h\\nu$] ", "\\ce{->[$h\\nu$]}"),
      chemK(" + ", "\\ce{A + B}"),
      // bonds
      chemK("-", "\\ce{C-C}"),
      chemK("=", "\\ce{C=C}"),
      chemK("#", "\\ce{C#C}"),
      chemK("\\bond{~}", "\\ce{A\\bond{~}B}"),
      chemK("\\bond{~-}", "\\ce{A\\bond{~-}B}"),
      chemK("\\bond{~=}", "\\ce{A\\bond{~=}B}"),
      chemK("\\bond{...}", "\\ce{A\\bond{...}B}"),
      chemK("\\bond{->}", "\\ce{A\\bond{->}B}"),
      chemK("\\bond{<-}", "\\ce{A\\bond{<-}B}"),
      // counts, charges, oxidation states, radicals, isotopes
      chemK("_\u2038", "\\ce{X_n}"),
      chemK("^+", "\\ce{X^+}"),
      chemK("^-", "\\ce{X^-}"),
      chemK("^{2+}", "\\ce{X^{2+}}"),
      chemK("^{3-}", "\\ce{X^{3-}}"),
      chemK("^{\u2038}", "\\ce{Fe^{II}}"),
      chemK("^{.}", "\\ce{X^{.}}"),
      chemK("^{\u2038}_{}", "\\ce{^{14}_{6}C}"),
      chemK("e-", "\\ce{e-}"),
      chemK("^{1}_{0}n", "\\ce{^{1}_{0}n}"),
      chemK("^{4}_{2}He", "\\ce{^{4}_{2}He}"),
      chemK("$\\gamma$", "\\ce{$\\gamma$}"),
      // states, precipitate and gas, hydrates, complexes, cells, fractions
      chemK("(s)"),
      chemK("(l)"),
      chemK("(g)"),
      chemK("(aq)"),
      chemK(" v", "\\ce{A v}"),
      chemK(" ^", "\\ce{A ^}"),
      chemK("*", "\\ce{CuSO4*5H2O}"),
      chemK("[\u2038]", "\\ce{[Cu(NH3)4]^2+}"),
      chemK(" | ", "\\ce{Zn | Zn^2+}"),
      chemK(" || ", "\\ce{A || B}"),
      chemK("1/2", "\\ce{1/2O2}"),
      // common formulas
      ...W2("H2O H2 O2 N2 CO2 NH3 CH4 H2SO4 NaCl H+ OH- H3O+").map((f) => chemK(f)),
      // units (\pu)
      unitK("\xB0C"),
      unitK("K"),
      unitK("kJ mol-1"),
      unitK("mol L-1"),
      unitK("kPa"),
      unitK("g mol-1"),
      // thermodynamics and equilibria (math, outside \ce)
      latexK("\\Delta H^\\circ"),
      latexK("\\Delta G^\\circ"),
      latexK("K_{eq}"),
      latexK("K_a"),
      latexK("\\mathrm{p}K_a"),
      latexK("\\mathrm{pH}"),
      latexK("[\\ce{\u2038}]", "[\\ce{X}]"),
      symK("\\rightleftharpoons"),
      cmdK("\\xrightarrow")
    ],
    matrix: W2("matrix pmatrix bmatrix vmatrix Bmatrix cases aligned").map(envK)
  };
  var SECTION_KEYS = Object.keys(PALETTE);
  var TAB_KEYS = SECTION_KEYS;

  // src/editor/template.js
  var VIEWS = ["normal", "display", "latex"];
  var template = () => `
  <div class="qutex-bar">
    <div class="qutex-seg" role="radiogroup">${VIEWS.map((v) => `<button type="button" role="radio" tabindex="-1" data-m="${v}"></button>`).join("")}</div>
    <span class="qutex-sp"></span>
    <span class="qutex-grp">
      <button type="button" tabindex="-1" class="qutex-k" data-a="undo">\u21B6</button>
      <button type="button" tabindex="-1" class="qutex-k" data-a="redo">\u21B7</button>
      <button type="button" tabindex="-1" class="qutex-k" data-a="clear"></button>
      <button type="button" tabindex="-1" class="qutex-k qutex-vis" data-a="zo">A\u2212</button>
      <button type="button" tabindex="-1" class="qutex-k qutex-vis" data-a="zi">A+</button>
    </span>
  </div>
  <div class="qutex-scroller"><div class="qutex-surface">
    <div class="qutex-out" aria-live="polite"></div>
    <div class="qutex-sel" hidden></div>
    <div class="qutex-caret"></div>
    <textarea class="qutex-ta" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"></textarea>
    <div class="qutex-pv" hidden></div>
  </div></div>
  <textarea class="qutex-code" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" hidden></textarea>
  <p class="qutex-msg"></p>
  <div class="qutex-tools">
    <div class="qutex-secbar" role="group"></div>
    <div class="qutex-panes"></div>
    <div class="qutex-envbar"><span></span></div>
  </div>
  <div class="qutex-dlg" role="dialog" aria-modal="true">
    <div class="qutex-box">
      <h3></h3>
      <textarea class="qutex-dta" spellcheck="false"></textarea>
      <div class="qutex-row"><button type="button" class="qutex-k" data-a="dcancel"></button><button type="button" class="qutex-k qutex-ok" data-a="dok"></button></div>
    </div>
  </div>`;

  // src/editor/styles.css
  var styles_default = "/* qutex \u2014 scoped styles. Theme with the --qutex-* variables. */\n.qutex{color-scheme:light;--qutex-bg:light-dark(#fff,#10191e);--qutex-ink:light-dark(#121212,#e7edf0);--qutex-mute:light-dark(#5b6670,#9aabb5);--qutex-accent:#e3120b;--qutex-slate:light-dark(#2e6f8e,#6fb0cf);--qutex-panel:light-dark(#e3ecf0,#1a2a33);--qutex-rule:light-dark(#d3dde3,#2b3d47);--qutex-key:light-dark(#fff,#14232b);--qutex-scale:1.9;\n  position:relative;display:flex;flex-direction:column;background:var(--qutex-panel);color:var(--qutex-ink);border-top:3px solid var(--qutex-ink);font-family:inherit;font-size:16px;line-height:1.5;text-align:left}\n.qutex[data-theme=dark]{color-scheme:dark}.qutex[data-theme=auto]{color-scheme:light dark}\n.qutex *{box-sizing:border-box;min-width:0}\n.qutex button{font:inherit;color:inherit}\n.qutex button:focus-visible,.qutex textarea:focus-visible{outline:2px solid var(--qutex-slate);outline-offset:2px}\n.qutex-bar{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;padding:10px 12px;border-bottom:1px solid var(--qutex-rule)}\n.qutex-sp{flex:1}\n.qutex-seg{display:inline-flex;border:1px solid var(--qutex-ink)}\n.qutex-seg button{min-height:42px;padding:0 14px;background:var(--qutex-key);border:0;border-left:1px solid var(--qutex-ink);cursor:pointer;font-size:15px}\n.qutex-seg button:first-child{border-left:0}\n.qutex-seg button.on{background:var(--qutex-ink);color:var(--qutex-bg);font-weight:600}\n.qutex-grp{display:flex;margin-left:auto}\n.qutex-k{position:relative;min-height:44px;min-width:44px;padding:0 10px;background:var(--qutex-key);border:1px solid var(--qutex-rule);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-size:15px;touch-action:manipulation;user-select:none;-webkit-user-select:none}\n.qutex-k:hover{border-color:var(--qutex-slate);z-index:1}\n.qutex-k:focus-visible{z-index:2}\n.qutex-k:active{background:var(--qutex-panel)}\n.qutex-k .katex{font-size:1.1em}\n.qutex-scroller{overflow-x:auto;background:var(--qutex-bg);border-bottom:1px solid var(--qutex-rule)}\n.qutex-surface{position:relative;display:inline-block;min-width:100%;padding:28px 24px;cursor:text;touch-action:pan-x pan-y}\n.qutex-out{min-height:70px;display:flex;align-items:center;justify-content:center}\n.qutex-out .katex-display{margin:0}\n.qutex-out .katex{font-size:calc(var(--qutex-scale)*1em)}\n.qutex-out [data-ph]{outline:1.5px dashed light-dark(#93a9b7,#557585);outline-offset:-1px;border-radius:2px;background:light-dark(rgba(46,111,142,.07),rgba(111,176,207,.1))}\n.qutex-out [data-act]{outline:1.5px solid var(--qutex-accent);background:rgba(227,18,11,.08)}\n.qutex-out .qutex-chem{background:light-dark(#eef3f6,#1d2f38);outline:1.5px solid var(--qutex-slate);border-radius:3px;padding:0 3px;color:var(--qutex-slate)}\n.qutex-caret{position:absolute;width:2px;background:var(--qutex-accent);pointer-events:none;animation:qutex-blink 1.1s steps(1) infinite}\n.qutex-surface:not(.focus) .qutex-caret{opacity:.25;animation:none}\n@keyframes qutex-blink{50%{opacity:0}}\n.qutex-sel{position:absolute;pointer-events:none;background:rgba(46,111,142,.22);border-radius:2px}\n.qutex-ta{position:absolute;width:2px;height:20px;opacity:0;border:0;padding:0;margin:0;resize:none;overflow:hidden;font-size:16px;color:transparent;background:transparent;caret-color:transparent;pointer-events:none}\n.qutex-pv{text-align:center;margin-top:14px;padding-top:10px;border-top:1px dashed var(--qutex-rule);font-size:14px;color:var(--qutex-mute)}\n.qutex-pv .katex{font-size:1.5em;color:var(--qutex-ink)}\n.qutex-code{display:block;width:100%;min-height:140px;border:0;border-bottom:1px solid var(--qutex-rule);background:var(--qutex-bg);color:var(--qutex-ink);font:17px/1.6 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;padding:18px;resize:vertical}\n.qutex [hidden]{display:none!important}\n.qutex-msg{margin:0;padding:0 12px;font-size:14px;color:var(--qutex-mute)}\n.qutex-msg:not(:empty){padding:8px 12px;border-bottom:1px solid var(--qutex-rule)}\n.qutex-msg.err{color:var(--qutex-accent)}\n.qutex-secbar{display:flex;flex-wrap:wrap;padding:8px 13px 9px 12px;border-bottom:1px solid var(--qutex-rule)}\n.qutex-secbar button{position:relative;min-height:40px;padding:0 12px;margin:0 -1px -1px 0;background:var(--qutex-key);border:1px solid var(--qutex-rule);cursor:pointer;color:var(--qutex-mute);font-size:14px;white-space:nowrap}\n.qutex-secbar button:hover{border-color:var(--qutex-slate);z-index:1}\n.qutex-secbar button.on{background:var(--qutex-ink);border-color:var(--qutex-ink);color:var(--qutex-bg);font-weight:600;z-index:1}\n.qutex-secbar button.on+button.on{box-shadow:inset 1px 0 0 color-mix(in srgb,var(--qutex-bg) 40%,transparent)}\n.qutex-pane{padding:10px 13px 11px 12px}\n.qutex-pane+.qutex-pane{border-top:1px solid var(--qutex-rule)}\n.qutex-cap{display:none;font-size:13px;color:var(--qutex-mute);margin:0 0 6px}\n.qutex-panes.multi .qutex-cap{display:block}\n.qutex-keys{display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr))}\n.qutex-keys .qutex-k{min-height:48px;padding:0 4px;overflow:hidden}\n/* toolbars: no gaps, neighbouring buttons share one border */\n.qutex-keys .qutex-k,.qutex-grp .qutex-k,.qutex-envbar .qutex-k{margin:0 -1px -1px 0}\n.qutex-envbar{display:none;flex-wrap:wrap;padding:0 13px 13px 12px}\n.qutex-envbar.show{display:flex}\n.qutex-envbar span{font-size:14px;color:var(--qutex-mute);align-self:center;margin-right:8px}\n.qutex.code .qutex-vis{display:none}\n.qutex-dlg{position:fixed;inset:0;background:rgba(0,0,0,.35);display:none;align-items:flex-start;justify-content:center;padding:12vh 16px 16px;z-index:1000}\n.qutex-dlg.show{display:flex}\n.qutex-box{background:var(--qutex-bg);border-top:3px solid var(--qutex-accent);width:min(560px,100%);padding:16px;display:grid;gap:10px;box-shadow:0 10px 40px rgba(0,0,0,.25)}\n.qutex-box h3{margin:0;font-size:19px;line-height:1.2}\n.qutex-dta{width:100%;min-height:90px;font:15px/1.5 ui-monospace,Menlo,Consolas,monospace;padding:10px;border:1px solid var(--qutex-rule);background:var(--qutex-bg);color:var(--qutex-ink)}\n.qutex-row{display:flex;gap:8px;justify-content:flex-end}\n.qutex-ok{background:var(--qutex-ink)!important;color:var(--qutex-bg)!important;border-color:var(--qutex-ink)!important}\n/* toolbar: 'focus' \u2014 tools appear only while the editor is active (used by the Editor.js tool) */\n.qutex[data-toolbar=focus]:not(.qutex-active){background:transparent;border-top-color:transparent}\n.qutex[data-toolbar=focus]:not(.qutex-active) .qutex-bar,.qutex[data-toolbar=focus]:not(.qutex-active) .qutex-tools,.qutex[data-toolbar=focus]:not(.qutex-active) .qutex-caret{display:none}\n.qutex[data-toolbar=focus]:not(.qutex-active) .qutex-scroller{background:transparent;border-bottom-color:transparent}\n.qutex[data-toolbar=focus] .qutex-bar{order:3;border-top:1px solid var(--qutex-rule)}\n.qutex[data-toolbar=focus] .qutex-tools{order:4}\n.qutex[data-toolbar=false] .qutex-tools{display:none}\n.qutex-static{overflow-x:auto;padding:6px 0}\n@media(max-width:520px){.qutex-seg button{padding:0 11px}.qutex-bar .qutex-sp{display:none}}\n@media (prefers-reduced-motion:reduce){.qutex-caret{animation:none}}\n";

  // src/editor/static.js
  function injectStyles(doc = document) {
    if (doc.getElementById("qutex-styles")) return;
    const s = doc.createElement("style");
    s.id = "qutex-styles";
    s.textContent = styles_default;
    doc.head.appendChild(s);
  }
  function renderStatic(el, latex, { display = true } = {}) {
    el.classList.add("qutex-static");
    getKatex().render(latex || "", el, { displayMode: display, throwOnError: false, trust: true, strict: false });
  }
  function toHTML(latex, { display = true } = {}) {
    return getKatex().renderToString(latex || "", { displayMode: display, throwOnError: false, trust: true, strict: false });
  }

  // src/editor/QuTeXEditor.js
  var DEFAULTS = {
    latex: "",
    view: "display",
    lang: "en",
    toolbar: true,
    viewSwitch: true,
    theme: "light",
    sections: SECTION_KEYS,
    open: ["basic"],
    scale: 1.9,
    autofocus: false,
    readOnly: false,
    injectStyles: true,
    storageKey: null,
    onChange: null,
    onExit: null,
    onFocus: null,
    onBlur: null
  };
  var QuTeXEditor = class {
    /**
     * @param {HTMLElement} el container
     * @param {object} options see README
     */
    constructor(el, options = {}) {
      const o = { ...DEFAULTS, ...options };
      if (o.katex) setKatex(o.katex);
      setup(this, el, o);
    }
  };
  function setup(api, host, o) {
    const K = getKatex();
    if (o.injectStyles && typeof document !== "undefined") injectStyles(host.ownerDocument);
    let T = strings(o.lang);
    let view = VIEWS.includes(o.view) ? o.view : "display";
    let display = view !== "normal";
    if (o.storageKey) {
      try {
        const s = localStorage.getItem(o.storageKey);
        if (s !== null) o.latex = s;
        const v = localStorage.getItem(o.storageKey + ":view");
        if (VIEWS.includes(v)) view = v;
      } catch (e) {
      }
    }
    const R = document.createElement("div");
    R.className = "qutex";
    R.dataset.toolbar = String(o.toolbar);
    R.dataset.theme = o.theme;
    R.style.setProperty("--qutex-scale", o.scale);
    R.innerHTML = template();
    host.appendChild(R);
    const q = (s) => R.querySelector(s);
    const out = q(".qutex-out"), surf = q(".qutex-surface"), caretEl = q(".qutex-caret"), selEl = q(".qutex-sel"), ta = q(".qutex-ta"), code = q(".qutex-code"), msg = q(".qutex-msg"), scroller = q(".qutex-scroller"), pv = q(".qutex-pv"), envbar = q(".qutex-envbar"), dlg = q(".qutex-dlg"), dta = q(".qutex-dta"), panes = q(".qutex-panes"), secbar = q(".qutex-secbar");
    if (!o.viewSwitch) q(".qutex-seg").hidden = true;
    let root = row();
    let caret = { row: root, i: 0 };
    let anchor = null;
    let interactive = true;
    const byId = /* @__PURE__ */ new Map();
    const L = () => {
      byId.clear();
      link(root, null, byId);
    };
    const hasSel = () => anchor !== null && anchor !== caret.i;
    const selRange = () => [Math.min(anchor, caret.i), Math.max(anchor, caret.i)];
    function takeSel() {
      if (!hasSel()) {
        anchor = null;
        return [];
      }
      const [a, b] = selRange();
      const t = caret.row.nodes.splice(a, b - a);
      caret.i = a;
      anchor = null;
      return t;
    }
    function ins(...nodes) {
      takeSel();
      caret.row.nodes.splice(caret.i, 0, ...nodes);
      caret.i += nodes.length;
      L();
    }
    const idxOf = (n) => n.parent.nodes.indexOf(n);
    function moveOut() {
      const n = caret.row.parent;
      if (!n) return;
      caret = { row: n.parent, i: idxOf(n) + 1 };
      anchor = null;
    }
    function ensureMath() {
      while (caret.row.mode !== "math") moveOut();
    }
    function inside(n) {
      let r = caret.row;
      while (r) {
        if (r.parent === n) return true;
        r = r.parent ? r.parent.parent : null;
      }
      return false;
    }
    function insertStruct(n, sel) {
      if (n.t !== "cmd" || !CMDS[n.name].text) ensureMath();
      sel = sel && sel.length ? sel : takeSel();
      const ks = kids(n);
      const target = n.t === "cmd" ? n.args[0] : ks[0];
      if (sel.length && target && target.mode !== "chem") target.nodes.push(...target.mode === "text" ? toText(sel) : sel);
      caret.row.nodes.splice(caret.i, 0, n);
      L();
      const empty = ks.find((r) => !r.nodes.length);
      caret = empty ? { row: empty, i: 0 } : { row: caret.row, i: caret.i + 1 };
    }
    function commitEntry() {
      const N = caret.row.nodes, e = N[caret.i - 1];
      if (!e || e.t !== "entry") return false;
      N.splice(caret.i - 1, 1);
      caret.i--;
      anchor = null;
      const m = fromName(e.name);
      if (m.struct) insertStruct(m.struct, e.sel);
      else {
        if (e.sel && e.sel.length) N.splice(caret.i, 0, ...e.sel);
        ins(...m.nodes);
      }
      L();
      return true;
    }
    function commitAllEntries() {
      (function walk(r) {
        for (let k = 0; k < r.nodes.length; k++) {
          const n = r.nodes[k];
          if (n.t === "entry") {
            const m = fromName(n.name);
            const rep = m.struct ? [m.struct] : m.nodes;
            r.nodes.splice(k, 1, ...rep);
            if (r === caret.row && k < caret.i) caret.i += rep.length - 1;
          } else kids(n).forEach(walk);
        }
      })(root);
      L();
    }
    const hasEntry = () => {
      let f = false;
      (function w(r) {
        for (const n of r.nodes) {
          if (n.t === "entry") f = true;
          kids(n).forEach(w);
        }
      })(root);
      return f;
    };
    function grabOperand() {
      const N = caret.row.nodes;
      let j = caret.i;
      while (j > 0) {
        const p = N[j - 1];
        if ((p.t === "sym" || p.t === "raw") && ["mbin", "mrel", "mpunct", "mopen", "mop"].includes(p.cls)) break;
        if (p.t === "entry") break;
        j--;
      }
      const g = N.splice(j, caret.i - j);
      caret.i = j;
      return g;
    }
    function fraction() {
      const num = hasSel() ? takeSel() : grabOperand();
      const n = makeCmd("\\frac");
      n.args[0].nodes.push(...num);
      caret.row.nodes.splice(caret.i, 0, n);
      L();
      caret = { row: num.length ? n.args[1] : n.args[0], i: 0 };
    }
    function script(k) {
      ensureMath();
      const N = caret.row.nodes;
      let s = null;
      if (!hasSel() && caret.i > 0 && N[caret.i - 1].t === "scripts") s = N[caret.i - 1];
      else if (!hasSel() && caret.i < N.length && N[caret.i].t === "scripts") s = N[caret.i];
      const sel = takeSel();
      if (!s) {
        s = mk("scripts", { sub: null, sup: null });
        N.splice(caret.i, 0, s);
      }
      if (!s[k]) s[k] = row(sel);
      else s[k].nodes.push(...sel);
      L();
      caret = { row: s[k], i: s[k].nodes.length };
    }
    function openParen(l, r) {
      ensureMath();
      const sel = takeSel();
      const n = mk("lr", { l, r, body: row(sel), sized: false });
      caret.row.nodes.splice(caret.i, 0, n);
      L();
      caret = { row: n.body, i: sel.length };
    }
    function closeParen(rd) {
      const p = caret.row.parent;
      if (p && p.t === "lr" && p.r === rd && caret.i === caret.row.nodes.length && !hasSel()) {
        moveOut();
        return true;
      }
      return false;
    }
    function autoOp() {
      const N = caret.row.nodes;
      let j = caret.i, s = "";
      while (j > 0 && N[j - 1].t === "sym" && /^[a-zA-Z]$/.test(N[j - 1].latex)) {
        j--;
        s = N[j].latex + s;
      }
      for (let len = s.length; len >= 2; len--) {
        const w = s.slice(-len);
        if (AUTO.has(w)) {
          const st = caret.i - len;
          N.splice(st, len, Object.assign(sym("\\" + w, "mop"), { auto: 1 }));
          caret.i = st + 1;
          return;
        }
      }
      const p = N[j - 1];
      if (p && p.auto && s && AUTO.has(p.latex.slice(1) + s)) {
        N.splice(j - 1, s.length + 1, Object.assign(sym(p.latex + s, "mop"), { auto: 1 }));
        caret.i = j;
      }
    }
    function typeChar(c) {
      const N = caret.row.nodes;
      const pe = !hasSel() && caret.i > 0 ? N[caret.i - 1] : null;
      if (pe && pe.t === "entry") {
        if (/[a-zA-Z]/.test(c)) {
          pe.name += c;
          return;
        }
        if (!pe.name && c !== " ") {
          N.splice(caret.i - 1, 1);
          caret.i--;
          if (c === "{") return openParen("\\{", "\\}");
          const s = "\\" + c;
          return ins(SYM[s] ? sym(s, SYM[s]) : raw(s));
        }
        commitEntry();
        if (c === " " || c === "\n") return;
      }
      if (caret.row.mode !== "math") return ins(tch(c));
      if (c === " ") {
        if (caret.row.parent && caret.row.parent.t === "scripts") moveOut();
        return;
      }
      if (c === "\n") return enter();
      if (c === "\\") {
        const sel = takeSel();
        return ins(mk("entry", { name: "", sel }));
      }
      if (c === "^" || c === "_") return script(c === "^" ? "sup" : "sub");
      if (c === "/") return fraction();
      if (c === "(") return openParen("(", ")");
      if (c === "[") return openParen("[", "]");
      if (c === "{") return openParen("\\{", "\\}");
      if (c === "|") return closeParen("|") || openParen("|", "|");
      if (c === ")" || c === "]" || c === "}") {
        const rd = c === "}" ? "\\}" : c;
        if (closeParen(rd)) return;
        return ins(sym(rd, "mclose"));
      }
      if (c === "&" && envCtx()) return nextCell();
      const pv2 = caret.i > 0 && !hasSel() ? N[caret.i - 1] : null;
      const combo = pv2 && pv2.t === "sym" && { "<=": "\\le", ">=": "\\ge", "!=": "\\neq", "->": "\\to", "=>": "\\Rightarrow" }[pv2.latex + c];
      if (combo) {
        N.splice(caret.i - 1, 1, sym(combo, "mrel"));
        L();
        return;
      }
      if (c === "*") return ins(sym("\\cdot", "mbin"));
      const esc = { "#": "\\#", "$": "\\$", "%": "\\%", "&": "\\&", "~": "~", '"': "''" }[c];
      if (esc) return ins(sym(esc, "mord"));
      if (/\s/.test(c)) return;
      ins(charNode(c));
      if (/[a-zA-Z]/.test(c)) autoOp();
    }
    function backspace() {
      if (hasSel()) {
        takeSel();
        return;
      }
      anchor = null;
      const r = caret.row, N = r.nodes, i = caret.i;
      if (i > 0) {
        const p = N[i - 1];
        if (p.t === "entry") {
          if (p.name) p.name = p.name.slice(0, -1);
          else {
            N.splice(i - 1, 1);
            caret.i--;
          }
          return;
        }
        const ks2 = kids(p);
        if (!ks2.length || ks2.every((k2) => !k2.nodes.length)) {
          N.splice(i - 1, 1);
          caret.i--;
          return;
        }
        const last = ks2.at(-1);
        caret = { row: last, i: last.nodes.length };
        return;
      }
      const n = r.parent;
      if (!n) return;
      const pr = n.parent, idx = idxOf(n), ks = kids(n), k = ks.indexOf(r);
      if (ks.every((x) => !x.nodes.length)) {
        pr.nodes.splice(idx, 1);
        caret = { row: pr, i: idx };
        return;
      }
      if (n.t === "scripts") {
        n[n.sub === r ? "sub" : "sup"] = null;
        let at2 = idx + 1;
        if (!n.sub && !n.sup) {
          pr.nodes.splice(idx, 1);
          at2 = idx;
        }
        pr.nodes.splice(at2, 0, ...r.nodes);
        caret = { row: pr, i: at2 };
        return;
      }
      if (k > 0) {
        const pk = ks[k - 1];
        caret = { row: pk, i: pk.nodes.length };
        return;
      }
      if (n.t === "env" || r.mode === "chem") return;
      const flat = [];
      let at = idx;
      ks.forEach((x, j) => {
        if (j === k) at = idx + flat.length;
        flat.push(...x.mode === "text" && pr.mode === "math" ? toMath(x.nodes) : x.nodes);
      });
      pr.nodes.splice(idx, 1, ...flat);
      caret = { row: pr, i: at };
    }
    function del() {
      if (hasSel()) {
        takeSel();
        return;
      }
      anchor = null;
      const r = caret.row, N = r.nodes, i = caret.i;
      if (i < N.length) {
        const p = N[i], ks2 = kids(p);
        if (!ks2.length || ks2.every((k2) => !k2.nodes.length)) {
          N.splice(i, 1);
          return;
        }
        caret = { row: ks2[0], i: 0 };
        return;
      }
      const n = r.parent;
      if (!n) return;
      const pr = n.parent, idx = idxOf(n), ks = kids(n);
      if (ks.every((x) => !x.nodes.length)) {
        pr.nodes.splice(idx, 1);
        caret = { row: pr, i: idx };
        return;
      }
      const k = ks.indexOf(r);
      caret = k < ks.length - 1 ? { row: ks[k + 1], i: 0 } : { row: pr, i: idx + 1 };
    }
    function positions() {
      const res = [];
      (function walk(r, d) {
        for (let i = 0; i <= r.nodes.length; i++) {
          res.push({ row: r, i, d });
          if (i < r.nodes.length) kids(r.nodes[i]).forEach((k) => walk(k, d + 1));
        }
      })(root, 0);
      return res;
    }
    let exitDir = null;
    function step(d, shift) {
      if (commitEntry() && d > 0) return;
      if (shift) {
        if (anchor === null) anchor = caret.i;
        const ni = caret.i + d;
        if (ni >= 0 && ni <= caret.row.nodes.length) {
          caret.i = ni;
          return;
        }
        const n = caret.row.parent;
        if (!n) return;
        const pr = n.parent, idx = idxOf(n);
        caret = { row: pr, i: d > 0 ? idx + 1 : idx };
        anchor = d > 0 ? idx : idx + 1;
        return;
      }
      if (hasSel()) {
        const [a, b] = selRange();
        caret.i = d > 0 ? b : a;
        anchor = null;
        return;
      }
      anchor = null;
      const P = positions();
      const j = P.findIndex((p) => p.row === caret.row && p.i === caret.i);
      const nx = P[j + d];
      if (nx) caret = { row: nx.row, i: nx.i };
      else exitDir = d > 0 ? "right" : "left";
    }
    function tab(back) {
      commitEntry();
      anchor = null;
      const P = positions();
      const j = P.findIndex((p) => p.row === caret.row && p.i === caret.i);
      const range = back ? P.slice(0, j).reverse() : P.slice(j + 1);
      const nx = range.find((p) => !p.row.nodes.length && p.row !== caret.row);
      if (nx) {
        caret = { row: nx.row, i: 0 };
        return true;
      }
      if (!back) {
        if (caret.row.parent) {
          moveOut();
          return true;
        }
      }
      return false;
    }
    function home(end) {
      anchor = null;
      caret.i = end ? caret.row.nodes.length : 0;
    }
    function enter() {
      if (commitEntry()) return;
      if (caret.row.mode !== "math") return moveOut();
      const c = envCtx();
      if (!c) return;
      const nx = c.e.cells[c.ri + 1];
      if (nx && nx.every((r) => !r.nodes.length)) {
        caret = { row: nx[0], i: 0 };
        anchor = null;
      } else envOp("row+");
    }
    function envCtx() {
      let r = caret.row;
      while (r.parent) {
        if (r.parent.t === "env") {
          const e = r.parent;
          for (let a = 0; a < e.cells.length; a++) {
            const b = e.cells[a].indexOf(r);
            if (b >= 0) return { e, ri: a, ci: b };
          }
        }
        r = r.parent.parent;
      }
      return null;
    }
    function envOp(op) {
      const c = envCtx();
      if (!c) return;
      const { e, ri, ci } = c;
      const cols = Math.max(...e.cells.map((x) => x.length));
      if (op === "row+") {
        e.cells.splice(ri + 1, 0, Array.from({ length: cols }, () => row()));
        L();
        caret = { row: e.cells[ri + 1][0], i: 0 };
      }
      if (op === "col+") {
        e.cells.forEach((x) => x.splice(Math.min(ci + 1, x.length), 0, row()));
        if (e.env === "array" && e.arg != null) e.arg += "c";
        L();
        caret = { row: e.cells[ri][ci + 1], i: 0 };
      }
      if (op === "row-" && e.cells.length > 1) {
        e.cells.splice(ri, 1);
        L();
        const r2 = e.cells[Math.min(ri, e.cells.length - 1)];
        caret = { row: r2[Math.min(ci, r2.length - 1)], i: 0 };
      }
      if (op === "col-" && cols > 1) {
        e.cells.forEach((x) => {
          if (x.length > ci) x.splice(ci, 1);
          if (!x.length) x.push(row());
        });
        if (e.env === "array" && e.arg) e.arg = e.arg.slice(0, -1);
        L();
        const r2 = e.cells[ri];
        caret = { row: r2[Math.min(Math.max(ci - 1, 0), r2.length - 1)], i: 0 };
      }
      anchor = null;
    }
    function nextCell() {
      const c = envCtx();
      const rw = c.e.cells[c.ri];
      if (c.ci + 1 < rw.length) caret = { row: rw[c.ci + 1], i: 0 };
      else envOp("col+");
    }
    const mcache = /* @__PURE__ */ new Map(), elMap = /* @__PURE__ */ new Map(), phMap = /* @__PURE__ */ new Map();
    let S0 = null;
    const rng = document.createRange();
    const LINE = ["frac-line", "overline-line", "underline-line", "hline", "hdashline", "rule"];
    const uni = (a, b) => !a ? b : !b ? a : { l: Math.min(a.l, b.l), r: Math.max(a.r, b.r), t: Math.min(a.t, b.t), b: Math.max(a.b, b.b) };
    function meas(e) {
      if (mcache.has(e)) return mcache.get(e);
      const S = S0 || (S0 = surf.getBoundingClientRect());
      let Rc = null;
      const add = (b) => {
        if (b.width || b.height) Rc = uni(Rc, { l: b.left, r: b.right, t: b.top, b: b.bottom });
      };
      const w = document.createTreeWalker(e, 5);
      let x;
      while (x = w.nextNode()) {
        if (x.nodeType === 3) {
          if (x.data.length) {
            rng.selectNodeContents(x);
            for (const b of rng.getClientRects()) add(b);
          }
        } else if (x.tagName === "svg" || LINE.some((c) => x.classList.contains(c))) add(x.getBoundingClientRect());
      }
      if (!Rc) {
        const b = e.getBoundingClientRect();
        Rc = { l: b.left, r: b.right, t: b.top, b: b.bottom };
      }
      Rc = { l: Rc.l - S.left, r: Rc.r - S.left, t: Rc.t - S.top, b: Rc.b - S.top };
      mcache.set(e, Rc);
      return Rc;
    }
    function nodeRect(n) {
      const e = elMap.get(n.id);
      if (e) return meas(e);
      let Rc = null;
      for (const k of kids(n)) Rc = uni(Rc, rowRect(k));
      return Rc;
    }
    function rowRect(r) {
      if (!r.nodes.length) {
        const e = phMap.get(r.id);
        return e ? meas(e) : null;
      }
      let Rc = null;
      for (const n of r.nodes) Rc = uni(Rc, nodeRect(n));
      return Rc;
    }
    function caretBox(r, i) {
      const N = r.nodes;
      if (!N.length) {
        const Rc = rowRect(r);
        return Rc && { x: (Rc.l + Rc.r) / 2, t: Rc.t, b: Rc.b };
      }
      if (i > 0) {
        const P = nodeRect(N[i - 1]);
        if (!P) return null;
        let H = P;
        if (N[i - 1].t === "scripts") H = i >= 2 && nodeRect(N[i - 2]) || i < N.length && nodeRect(N[i]) || P;
        return { x: P.r, t: H.t, b: H.b };
      }
      const Q = nodeRect(N[0]);
      return Q && { x: Q.l, t: Q.t, b: Q.b };
    }
    function posAt(ev) {
      S0 = null;
      const S = surf.getBoundingClientRect();
      S0 = S;
      const px = ev.clientX - S.left, py = ev.clientY - S.top;
      let best = null, bs = Infinity;
      for (const p of positions()) {
        const c = caretBox(p.row, p.i);
        if (!c) continue;
        const dy = py < c.t ? c.t - py : py > c.b ? py - c.b : 0;
        const sc = Math.abs(px - c.x) + dy * 2 + p.d * 0.75;
        if (sc < bs) {
          bs = sc;
          best = { row: p.row, i: p.i };
        }
      }
      return best;
    }
    function vertical(d) {
      commitEntry();
      anchor = null;
      S0 = null;
      const cur = caretBox(caret.row, caret.i);
      if (!cur) return;
      let r = caret.row;
      while (r.parent) {
        const n = r.parent, Rr = rowRect(r);
        if (Rr) {
          const mid = (v) => (v.t + v.b) / 2, m0 = mid(Rr);
          const c = kids(n).filter((k) => k !== r).map((k) => ({ k, R: rowRect(k) })).filter((v) => v.R && (d > 0 ? mid(v.R) > m0 + 2 : mid(v.R) < m0 - 2));
          if (c.length) {
            const dist = (v) => Math.abs(mid(v.R) - m0);
            const mn = Math.min(...c.map(dist));
            let best = null, bs = Infinity;
            for (const v of c.filter((v2) => dist(v2) < mn + 4)) for (let i = 0; i <= v.k.nodes.length; i++) {
              const b = caretBox(v.k, i);
              if (!b) continue;
              const s = Math.abs(b.x - cur.x);
              if (s < bs) {
                bs = s;
                best = { row: v.k, i };
              }
            }
            if (best) {
              caret = best;
              return;
            }
          }
        }
        r = n.parent;
      }
      exitDir = d > 0 ? "down" : "up";
    }
    function selectBetween(A, B) {
      const chain = (r) => {
        const c = [];
        while (r) {
          c.unshift(r);
          r = r.parent ? r.parent.parent : null;
        }
        return c;
      };
      const ca = chain(A.row), cb = chain(B.row);
      let k = 0;
      while (k < ca.length && k < cb.length && ca[k] === cb[k]) k++;
      const common = ca[k - 1];
      const span = (P, ch) => {
        if (P.row === common) return [P.i, P.i];
        const x = common.nodes.indexOf(ch[k].parent);
        return [x, x + 1];
      };
      const sa = span(A, ca), sb = span(B, cb);
      const fwd = sa[0] < sb[0] || sa[0] === sb[0] && sa[1] <= sb[1];
      caret = { row: common, i: fwd ? Math.max(sa[1], sb[1]) : Math.min(sa[0], sb[0]) };
      anchor = fwd ? Math.min(sa[0], sb[0]) : Math.max(sa[1], sb[1]);
      if (anchor === caret.i) anchor = null;
    }
    function setMsg(t, err) {
      msg.textContent = t || "";
      msg.className = "qutex-msg" + (err ? " err" : "");
    }
    function render() {
      const opt = { ...KOPT, displayMode: display };
      try {
        K.render(tagged(root, { display, active: caret.row, inside }), out, opt);
        interactive = true;
        if (msg.classList.contains("err")) setMsg("");
      } catch (e) {
        interactive = false;
        try {
          K.render(ex(root), out, { ...opt, throwOnError: false });
          setMsg(T.partial + e.message, 1);
        } catch (e2) {
          out.textContent = "";
          setMsg(e2.message, 1);
        }
      }
      elMap.clear();
      phMap.clear();
      mcache.clear();
      S0 = null;
      out.querySelectorAll("[data-nid]").forEach((e) => elMap.set(+e.dataset.nid, e));
      out.querySelectorAll("[data-ph]").forEach((e) => phMap.set(+e.dataset.ph, e));
    }
    function draw() {
      mcache.clear();
      S0 = null;
      if (!interactive || view === "latex" || o.readOnly) {
        caretEl.style.display = "none";
        selEl.hidden = true;
        return;
      }
      const c = caretBox(caret.row, caret.i) || { x: 30, t: 30, b: 60 };
      let t = c.t, b = c.b;
      if (b - t < 14) {
        const m = (t + b) / 2;
        t = m - 9;
        b = m + 9;
      }
      caretEl.style.cssText = `display:block;left:${c.x}px;top:${t}px;height:${b - t}px`;
      caretEl.style.animation = "none";
      void caretEl.offsetWidth;
      caretEl.style.animation = "";
      ta.style.left = c.x + "px";
      ta.style.top = t + "px";
      if (hasSel()) {
        const [a, z] = selRange();
        let Rc = null;
        for (const n of caret.row.nodes.slice(a, z)) Rc = uni(Rc, nodeRect(n));
        if (Rc) {
          selEl.hidden = false;
          Object.assign(selEl.style, { left: Rc.l - 1 + "px", top: Rc.t + "px", width: Rc.r - Rc.l + 2 + "px", height: Rc.b - Rc.t + "px" });
        } else selEl.hidden = true;
      } else selEl.hidden = true;
      if (c.x - scroller.scrollLeft > scroller.clientWidth - 30) scroller.scrollLeft = c.x - scroller.clientWidth + 60;
      else if (c.x - scroller.scrollLeft < 30) scroller.scrollLeft = Math.max(0, c.x - 60);
      envbar.classList.toggle("show", !!envCtx());
      const cr = caret.row.mode === "chem" ? caret.row : null;
      pv.hidden = !cr;
      if (cr) {
        pv.innerHTML = "";
        pv.append(T.preview + "\xA0 ");
        const sp = document.createElement("span");
        pv.append(sp);
        if (cr.nodes.length) K.render(`${cr.parent.name}{${ex(cr)}}`, sp, { throwOnError: false });
        else {
          sp.style.fontStyle = "italic";
          sp.textContent = T.previewHint;
        }
      }
    }
    let lastTex = null;
    function refresh(fromCode) {
      L();
      if (caret.i > caret.row.nodes.length) caret.i = caret.row.nodes.length;
      render();
      draw();
      const tex = ex(root);
      if (!fromCode && code.value !== tex) code.value = tex;
      if (tex !== lastTex) {
        const first = lastTex === null;
        lastTex = tex;
        if (o.storageKey) {
          try {
            localStorage.setItem(o.storageKey, tex);
          } catch (e) {
          }
        }
        if (!first && o.onChange) o.onChange(tex, api);
      }
      if (exitDir) {
        const d = exitDir;
        exitDir = null;
        if (o.onExit) o.onExit(d, api);
      }
    }
    const U = [], RD = [];
    let lastKind = "", lastT = 0;
    function pathOf() {
      const p = [];
      let r = caret.row;
      while (r.parent) {
        const n = r.parent, pr = n.parent;
        p.unshift([pr.nodes.indexOf(n), kids(n).indexOf(r)]);
        r = pr;
      }
      return { p, i: caret.i };
    }
    function walkPath(rt, P) {
      let r = rt;
      for (const [ni, ki] of P.p) {
        const n = r.nodes[ni], k = n && kids(n)[ki];
        if (!k) return { row: rt, i: rt.nodes.length };
        r = k;
      }
      return { row: r, i: Math.min(P.i, r.nodes.length) };
    }
    const snap = () => {
      L();
      return { root: structuredClone(root), path: pathOf() };
    };
    function pushUndo(kind) {
      const now = Date.now();
      if (!(kind === lastKind && (kind === "type" || kind === "src") && now - lastT < 900)) {
        U.push(snap());
        if (U.length > 300) U.shift();
        RD.length = 0;
      }
      lastKind = kind;
      lastT = now;
    }
    function restore(s) {
      root = s.root;
      L();
      caret = walkPath(root, s.path);
      anchor = null;
      lastKind = "";
    }
    function undo() {
      if (!U.length) return;
      RD.push(snap());
      restore(U.pop());
    }
    function redo() {
      if (!RD.length) return;
      U.push(snap());
      restore(RD.pop());
    }
    function act(fn, kind = "edit") {
      if (o.readOnly) return;
      if (kind !== "nav") pushUndo(kind);
      fn();
      refresh();
    }
    function load(tex) {
      root = parse(tex || "");
      L();
      caret = { row: root, i: root.nodes.length };
      anchor = null;
    }
    const selLatex = () => hasSel() ? ex({ nodes: caret.row.nodes.slice(...selRange()), mode: caret.row.mode }) : ex(root);
    function insertLatex(t) {
      const r = caret.row.mode === "chem" ? { nodes: [...t].map(tch) } : parse(t, caret.row.mode);
      ins(...r.nodes);
    }
    const SENT = "\u200B\u200B";
    let composing = false, pending = "";
    const resetTA = () => {
      ta.value = SENT;
      ta.setSelectionRange(SENT.length, SENT.length);
      pending = "";
    };
    const on = (el, ev, fn, opt) => {
      el.addEventListener(ev, fn, opt);
      cleanups.push(() => el.removeEventListener(ev, fn, opt));
    };
    const cleanups = [];
    on(ta, "focus", () => {
      surf.classList.add("focus");
      resetTA();
    });
    on(ta, "blur", () => surf.classList.remove("focus"));
    on(ta, "compositionstart", () => composing = true);
    on(ta, "compositionend", () => {
      composing = false;
      resetTA();
    });
    on(ta, "input", (e) => {
      e.stopPropagation();
      const v = ta.value, sentLeft = (v.match(/\u200b/g) || []).length, txt = v.replace(/\u200b/g, "");
      let p = 0;
      while (p < pending.length && p < txt.length && pending[p] === txt[p]) p++;
      const dels = SENT.length - sentLeft + (pending.length - p), add = txt.slice(p);
      if (dels || add) act(() => {
        for (let k = 0; k < dels; k++) backspace();
        for (const ch of add) typeChar(ch);
      }, dels && !add ? "del" : "type");
      pending = txt;
      if (!composing) resetTA();
    });
    on(ta, "keydown", (e) => {
      e.stopPropagation();
      if (composing || e.isComposing) return;
      const mod = e.ctrlKey || e.metaKey, k = e.key;
      if (mod) {
        const lk = k.toLowerCase();
        if (lk === "z") {
          e.preventDefault();
          act(e.shiftKey ? redo : undo, "nav");
        } else if (lk === "y") {
          e.preventDefault();
          act(redo, "nav");
        } else if (lk === "a") {
          e.preventDefault();
          act(() => {
            commitEntry();
            caret = { row: root, i: root.nodes.length };
            anchor = 0;
          }, "nav");
        } else if (lk === "c" || lk === "x") {
          ta.value = selLatex() || " ";
          ta.select();
        }
        return;
      }
      const map = {
        ArrowLeft: [() => step(-1, e.shiftKey), "nav"],
        ArrowRight: [() => step(1, e.shiftKey), "nav"],
        ArrowUp: [() => vertical(-1), "nav"],
        ArrowDown: [() => vertical(1), "nav"],
        Home: [() => home(false), "nav"],
        End: [() => home(true), "nav"],
        Backspace: [backspace, "del"],
        Delete: [del, "del"],
        Tab: [() => {
          if (!tab(e.shiftKey)) exitDir = e.shiftKey ? "left" : "right";
        }, "nav"],
        Enter: [enter, "edit"],
        Escape: [() => {
          anchor = null;
          commitEntry();
        }, "nav"]
      }[k];
      if (!map) return;
      e.preventDefault();
      act(map[0], map[1]);
    });
    on(ta, "copy", (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.clipboardData.setData("text/plain", selLatex());
      setTimeout(resetTA);
      setMsg(T.copied);
    });
    on(ta, "cut", (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.clipboardData.setData("text/plain", selLatex());
      setTimeout(resetTA);
      act(() => {
        if (hasSel()) takeSel();
      }, "del");
    });
    on(ta, "paste", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const t = e.clipboardData.getData("text/plain");
      if (t) act(() => insertLatex(t.replace(/^\s*\$+|\$+\s*$/g, "").replace(/^\\\[|\\\]$/g, "")));
    });
    let dragFrom = null, raf = 0, lastDown = { t: 0, x: 0, y: 0 };
    on(surf, "pointerdown", (e) => {
      if (e.button || o.readOnly) return;
      e.preventDefault();
      const pre = interactive ? posAt(e) : null;
      ta.focus({ preventScroll: true });
      if (!interactive) return;
      const now = Date.now();
      if (now - lastDown.t < 400 && Math.hypot(e.clientX - lastDown.x, e.clientY - lastDown.y) < 8) {
        lastDown = { t: 0, x: 0, y: 0 };
        dragFrom = null;
        return dbl(e);
      }
      lastDown = { t: now, x: e.clientX, y: e.clientY };
      const entry = hasEntry();
      if (entry) act(commitAllEntries, "nav");
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      for (let el = hit && hit.closest && hit.closest("[data-nid]"); el && R.contains(el); el = el.parentElement && el.parentElement.closest("[data-nid]")) {
        const n = byId.get(+el.dataset.nid);
        if (n && n.t === "cmd" && CMDS[n.name] && CMDS[n.name].chem && !inside(n)) {
          act(() => {
            caret = { row: n.args[0], i: n.args[0].nodes.length };
            anchor = null;
          }, "nav");
          return;
        }
      }
      const p = entry || !pre ? posAt(e) : pre;
      if (!p) return;
      act(() => {
        if (e.shiftKey) selectBetween({ row: caret.row, i: anchor ?? caret.i }, p);
        else {
          caret = p;
          anchor = null;
        }
      }, "nav");
      if (e.pointerType === "mouse") {
        dragFrom = e.shiftKey ? { row: caret.row, i: anchor ?? caret.i } : p;
        surf.setPointerCapture(e.pointerId);
      }
    });
    on(surf, "pointermove", (e) => {
      if (!dragFrom || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const p = posAt(e);
        if (p && dragFrom) {
          selectBetween(dragFrom, p);
          draw();
        }
      });
    });
    on(surf, "pointerup", () => {
      if (dragFrom) {
        dragFrom = null;
        refresh();
      }
    });
    on(surf, "click", () => {
      if (!o.readOnly) ta.focus({ preventScroll: true });
    });
    function dbl(e) {
      const t = document.elementFromPoint(e.clientX, e.clientY);
      const el = t && t.closest && t.closest("[data-nid]");
      if (!el) return;
      const n = byId.get(+el.dataset.nid);
      if (!n || !n.parent) return;
      act(() => {
        caret = { row: n.parent, i: idxOf(n) + 1 };
        anchor = idxOf(n);
      }, "nav");
      openEdit();
    }
    const isField = (el) => el === ta || el === code || el === dta;
    const guard = (e) => {
      if (isField(e.target)) {
        e.stopPropagation();
        return;
      }
      if (e.target.closest && e.target.closest(".qutex-dlg") && e.target !== dlg) return;
      if (!surf.contains(e.target)) e.preventDefault();
      e.stopPropagation();
    };
    on(R, "mousedown", guard);
    on(R, "pointerdown", (e) => {
      if (!isField(e.target) && !surf.contains(e.target) && !(e.target.closest && e.target.closest(".qutex-box"))) e.preventDefault();
    });
    on(R, "focusin", () => {
      if (!R.classList.contains("qutex-active")) {
        R.classList.add("qutex-active");
        requestAnimationFrame(() => {
          draw();
          fitKeys();
        });
        o.onFocus && o.onFocus(api);
      }
    });
    on(R, "focusout", () => setTimeout(() => {
      if (!R.contains(document.activeElement) && !dlg.classList.contains("show")) {
        R.classList.remove("qutex-active");
        if (hasEntry()) act(commitAllEntries, "nav");
        o.onBlur && o.onBlur(api);
      }
    }));
    function openEdit() {
      commitEntry();
      L();
      if (!hasSel() && caret.i > 0) anchor = caret.i - 1;
      draw();
      q(".qutex-box h3").textContent = hasSel() ? T.editTitle : T.insertTitle;
      dta.value = hasSel() ? selLatex() : "";
      dlg.classList.add("show");
      dta.focus();
      dta.select();
    }
    const closeEdit = () => {
      dlg.classList.remove("show");
      ta.focus({ preventScroll: true });
    };
    on(dta, "keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        applyEdit();
      }
      if (e.key === "Escape") closeEdit();
    });
    const applyEdit = () => {
      const t = dta.value;
      act(() => {
        takeSel();
        insertLatex(t);
      });
      closeEdit();
    };
    on(dlg, "click", (e) => {
      if (e.target === dlg) closeEdit();
      const a = e.target.closest("[data-a]");
      if (!a) return;
      if (a.dataset.a === "dok") applyEdit();
      if (a.dataset.a === "dcancel") closeEdit();
    });
    ["input", "paste", "copy", "cut"].forEach((ev) => on(dta, ev, (e) => e.stopPropagation()));
    let srcT = 0;
    const syncCode = () => {
      clearTimeout(srcT);
      srcT = 0;
      pushUndo("src");
      load(code.value);
      refresh(true);
    };
    on(code, "input", (e) => {
      e.stopPropagation();
      clearTimeout(srcT);
      srcT = setTimeout(syncCode, 250);
    });
    ["keydown", "paste", "copy", "cut"].forEach((ev) => on(code, ev, (e) => e.stopPropagation()));
    function insideCe(t) {
      const m = [...t.matchAll(/\\(ce|pu)\{/g)].at(-1);
      if (!m) return false;
      let d = 0;
      for (let k = m.index + m[0].length - 1; k < t.length; k++) {
        if (t[k] === "{") d++;
        else if (t[k] === "}" && --d === 0) return false;
      }
      return true;
    }
    function codeInsert(snip, chemFrag) {
      if (document.activeElement !== code) {
        code.focus();
        code.setSelectionRange(code.value.length, code.value.length);
      }
      const a = code.selectionStart, b = code.selectionEnd, before = code.value.slice(0, a);
      if (chemFrag != null && insideCe(before)) snip = chemFrag;
      if (/^[a-zA-Z]/.test(snip) && /\\[a-zA-Z]+$/.test(before)) snip = " " + snip;
      const mark = snip.indexOf("\u2038");
      snip = snip.replace("\u2038", "");
      code.setRangeText(snip, a, b, "end");
      const hole = mark >= 0 ? mark : snip.search(/\{\}|\[\]/) + 1;
      if (hole > 0 || mark === 0) {
        const p = a + hole;
        code.setSelectionRange(p, p);
      }
      syncCode();
    }
    function setView(v, silent) {
      if (!VIEWS.includes(v)) return;
      if (view === "latex" && v !== "latex" && srcT) syncCode();
      if (v === "latex" && view !== "latex") {
        act(commitAllEntries, "nav");
        code.value = ex(root);
      }
      view = v;
      R.querySelectorAll(".qutex-seg button").forEach((b) => {
        b.classList.toggle("on", b.dataset.m === v);
        b.setAttribute("aria-checked", b.dataset.m === v);
      });
      R.classList.toggle("code", v === "latex");
      scroller.hidden = v === "latex";
      code.hidden = v !== "latex";
      envbar.hidden = v === "latex";
      if (v !== "latex") {
        display = v === "display";
        refresh();
        if (!silent) ta.focus({ preventScroll: true });
      } else {
        code.style.height = "auto";
        code.style.height = Math.max(140, code.scrollHeight + 4) + "px";
        if (!silent) code.focus();
      }
      if (o.storageKey) {
        try {
          localStorage.setItem(o.storageKey + ":view", v);
        } catch (e) {
        }
      }
    }
    R.querySelectorAll(".qutex-seg button").forEach((b) => {
      on(b, "pointerdown", (e) => e.preventDefault());
      on(b, "click", () => setView(b.dataset.m));
    });
    on(q(".qutex-grp"), "click", (e) => {
      const a = e.target.closest("[data-a]");
      if (!a) return;
      if (a.dataset.a === "undo") act(undo, "nav");
      if (a.dataset.a === "redo") act(redo, "nav");
      if (a.dataset.a === "clear") {
        act(() => load(""));
        if (view === "latex") code.value = "";
      }
      if (a.dataset.a === "zo" || a.dataset.a === "zi") {
        o.scale = Math.min(3.2, Math.max(1, o.scale + (a.dataset.a === "zi" ? 0.2 : -0.2)));
        R.style.setProperty("--qutex-scale", o.scale);
        refresh();
      }
    });
    q(".qutex-grp").querySelectorAll("button").forEach((b) => on(b, "pointerdown", (e) => e.preventDefault()));
    function chemChars(frag) {
      const at = frag.indexOf("\u2038"), chars = [...frag.replace("\u2038", "")];
      ins(...chars.map(tch));
      if (at >= 0) caret.i -= chars.length - [...frag.slice(0, at)].length;
    }
    function newChem(name, frag) {
      ensureMath();
      takeSel();
      const n = makeCmd(name);
      caret.row.nodes.splice(caret.i, 0, n);
      L();
      caret = { row: n.args[0], i: 0 };
      chemChars(frag);
    }
    const beforeSel = () => {
      if (hasSel()) {
        caret.i = selRange()[0];
        anchor = null;
      }
    };
    const ops = {
      symbol: (l) => {
        if (caret.row.mode !== "math") ins(raw("$" + l + "$"));
        else ins(sym(l, SYM[l] || "mord"));
      },
      char: (c) => ins(charNode(c)),
      command: (name) => insertStruct(makeCmd(name)),
      nthroot: () => {
        const n = makeCmd("\\sqrt");
        n.opt = row();
        insertStruct(n);
      },
      script,
      paren: openParen,
      bigOp(l, sup) {
        ensureMath();
        beforeSel();
        const sc = mk("scripts", { sub: row(), sup: sup ? row() : null });
        caret.row.nodes.splice(caret.i, 0, sym(l, "mop"), sc);
        L();
        caret = { row: sc.sub, i: 0 };
      },
      func: (l) => {
        ensureMath();
        beforeSel();
        ins(sym(l, "mop"));
      },
      env: (name) => insertStruct(makeEnv(name)),
      chemBox: (name) => {
        if (caret.row.mode === "chem") moveOut();
        newChem(name, "");
      },
      chem: (frag, box2 = "\\ce") => {
        if (caret.row.mode === "chem") chemChars(frag);
        else newChem(box2, frag);
      },
      latex: (code2) => {
        ensureMath();
        const at = code2.indexOf("\u2038"), nodes = parse(code2.replace("\u2038", "")).nodes;
        ins(...nodes);
        if (at >= 0) {
          const n = nodes.find((x) => x.t === "cmd");
          const r = n && n.args[0];
          if (r) caret = { row: r, i: 0 };
        }
      }
    };
    const PAL = PALETTE;
    const box = "\\textcolor{#8aa3b3}{\\square}";
    const lab = (s) => s.replaceAll("\u25A1", box);
    const chemOk = hasMhchem();
    const secList = (o.sections || o.tabs || SECTION_KEYS).filter((t) => PAL[t] && (t !== "chemistry" || chemOk));
    const mkKey = (html, fn, aria) => {
      const b = document.createElement("button");
      b.type = "button";
      b.tabIndex = -1;
      b.className = "qutex-k";
      b.innerHTML = html;
      if (aria) {
        b.title = aria;
        b.setAttribute("aria-label", aria);
      }
      b.addEventListener("pointerdown", (e) => e.preventDefault());
      b.addEventListener("click", fn);
      return b;
    };
    const labelCache = /* @__PURE__ */ new Map();
    const klabel = (l) => {
      if (!labelCache.has(l)) labelCache.set(l, K.renderToString((l.includes("\\begin") ? "\\footnotesize " : "\\displaystyle ") + lab(l), { throwOnError: false, trust: true }));
      return labelCache.get(l);
    };
    let open = new Set(o.open || ["basic"]);
    const paneCache = /* @__PURE__ */ new Map();
    function pane(t) {
      if (!paneCache.has(t)) {
        const p = document.createElement("div");
        p.className = "qutex-pane";
        p.dataset.s = t;
        const cap = document.createElement("div");
        cap.className = "qutex-cap";
        const grid = document.createElement("div");
        grid.className = "qutex-keys";
        grid.append(...PAL[t].map((k) => mkKey(klabel(k.label), () => view === "latex" ? codeInsert(k.code ?? k.label.replaceAll("\u25A1", ""), k.chem) : act(() => {
          commitEntry();
          k.run(ops);
        }), k.label.replace(/[\\{}□]/g, " ").trim())));
        p.append(cap, grid);
        paneCache.set(t, p);
      }
      return paneCache.get(t);
    }
    function showSections() {
      const list = secList.filter((t) => open.has(t));
      [...secbar.children].forEach((b) => {
        const on2 = open.has(b.dataset.s);
        b.classList.toggle("on", on2);
        b.setAttribute("aria-pressed", on2);
      });
      panes.replaceChildren(...list.map(pane));
      panes.classList.toggle("multi", list.length > 1);
      requestAnimationFrame(fitKeys);
      panes.querySelectorAll(".qutex-pane").forEach((p) => p.firstChild.textContent = T.sections[p.dataset.s]);
    }
    function fitKeys() {
      panes.querySelectorAll(".qutex-keys .qutex-k:not([data-fit])").forEach((b) => {
        if (!b.clientWidth) return;
        b.dataset.fit = "1";
        for (let n = 2; n <= 4 && b.scrollWidth > b.clientWidth + 1; n++) b.style.gridColumn = `span ${n}`;
      });
    }
    function toggleSection(t, force) {
      const on2 = force ?? !open.has(t);
      if (on2) open.add(t);
      else open.delete(t);
      showSections();
    }
    secList.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.tabIndex = -1;
      b.dataset.s = t;
      b.addEventListener("pointerdown", (e) => e.preventDefault());
      b.onclick = () => toggleSection(t);
      secbar.append(b);
    });
    [["addRow", "row+"], ["addCol", "col+"], ["delRow", "row-"], ["delCol", "col-"]].forEach(([k, op]) => {
      const b = mkKey("", () => act(() => envOp(op)));
      b.dataset.k = k;
      envbar.append(b);
    });
    function applyLang() {
      R.setAttribute("aria-label", T.editorLabel);
      R.querySelectorAll(".qutex-seg button").forEach((b) => b.textContent = T.view[b.dataset.m]);
      q(".qutex-seg").setAttribute("aria-label", T.viewLabel);
      const zo = q("[data-a=zo]"), zi = q("[data-a=zi]");
      zo.title = T.smaller;
      zo.setAttribute("aria-label", T.smaller);
      zi.title = T.larger;
      zi.setAttribute("aria-label", T.larger);
      ta.setAttribute("aria-label", T.inputLabel);
      code.setAttribute("aria-label", T.codeLabel);
      ["undo", "redo", "clear"].forEach((k) => {
        const b = q(`[data-a=${k}]`);
        b.title = T.nav[k];
        b.setAttribute("aria-label", T.nav[k]);
        if (k === "clear") b.textContent = T.clear;
      });
      secbar.setAttribute("aria-label", T.sectionsLabel);
      [...secbar.children].forEach((b) => b.textContent = T.sections[b.dataset.s]);
      panes.querySelectorAll(".qutex-pane").forEach((p) => p.firstChild.textContent = T.sections[p.dataset.s]);
      envbar.querySelector("span").textContent = T.matrix;
      envbar.querySelectorAll("[data-k]").forEach((b) => b.textContent = T[b.dataset.k]);
      q("[data-a=dcancel]").textContent = T.cancel;
      q("[data-a=dok]").textContent = T.apply;
      if (!pv.hidden) draw();
    }
    const onResize = () => draw();
    window.addEventListener("resize", onResize);
    cleanups.push(() => window.removeEventListener("resize", onResize));
    if (document.fonts) document.fonts.ready.then(() => {
      if (R.isConnected) {
        render();
        draw();
      }
    });
    Object.assign(api, {
      element: R,
      /** Current LaTeX. */
      getLatex: () => ex(root),
      /** Replace the formula. */
      setLatex(t, { silent } = {}) {
        pushUndo("edit");
        load(t);
        if (silent) lastTex = ex(root);
        refresh();
      },
      getView: () => view,
      setView: (v) => setView(v, true),
      /** true when shown in display style (Display view, or LaTeX view coming from Display). */
      isDisplay: () => display,
      setLang(l) {
        o.lang = l;
        T = strings(l);
        applyLang();
      },
      getLang: () => o.lang,
      /** Palette sections currently shown. */
      getOpenSections: () => secList.filter((t) => open.has(t)),
      /** Show exactly these palette sections. */
      setOpenSections(list) {
        open = new Set(list);
        showSections();
      },
      /** Show or hide one palette section (toggles when `on` is omitted). */
      toggleSection,
      focus() {
        if (view === "latex") code.focus();
        else {
          ta.focus({ preventScroll: true });
          draw();
        }
      },
      /** Put the caret at the start or end. */
      setCaret(where = "end") {
        caret = { row: root, i: where === "start" ? 0 : root.nodes.length };
        anchor = null;
        draw();
      },
      undo: () => act(undo, "nav"),
      redo: () => act(redo, "nav"),
      insertLatex: (t) => act(() => insertLatex(t)),
      destroy() {
        cleanups.forEach((f) => f());
        R.remove();
      }
    });
    load(o.latex);
    if (o.readOnly) {
      R.dataset.toolbar = "false";
      q(".qutex-bar").hidden = true;
    }
    applyLang();
    showSections();
    refresh();
    setView(view, true);
    if (o.autofocus) api.focus();
  }

  // src/index.js
  var normalize = (latex) => ex(parse(latex));
  var version = "0.1.0";

  // src/editorjs/FormulaTool.js
  var ICON = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 5H6l6 7-6 7h12"/></svg>';
  var live = /* @__PURE__ */ new Set();
  var textOf = (html) => {
    const d = document.createElement("div");
    d.innerHTML = html;
    return d.textContent || "";
  };
  var unwrap = (t) => t.trim().replace(/^\$\$([\s\S]*)\$\$$/, "$1").replace(/^\\\[([\s\S]*)\\\]$/, "$1").replace(/^\$([\s\S]*)\$$/, "$1").trim();
  var FormulaTool = class {
    static get toolbox() {
      return { title: "Formula", icon: ICON };
    }
    static get isReadOnlySupported() {
      return true;
    }
    /** Let Enter reach the formula editor instead of creating a new block. */
    static get enableLineBreaks() {
      return true;
    }
    /** Convert to/from text blocks (e.g. Paragraph). */
    static get conversionConfig() {
      return { export: (data) => data.latex || "", import: (html) => ({ latex: unwrap(textOf(html)), display: true }) };
    }
    /** Pasting $$…$$ or \[…\] on its own creates a formula block. */
    static get pasteConfig() {
      return { patterns: { latex: /^\s*(\$\$[\s\S]+\$\$|\\\[[\s\S]+\\\])\s*$/ } };
    }
    /** Change the UI language of every live formula block. */
    static setLang(lang) {
      live.forEach((t) => {
        t.config.lang = lang;
        t._ed && t._ed.setLang(lang);
      });
    }
    /** Localised toolbox title, for Editor.js i18n: messages.toolNames[...] */
    static toolName(lang) {
      return strings(lang).toolName;
    }
    constructor({ data, config, api, readOnly, block }) {
      this.api = api;
      this.block = block;
      this.readOnly = readOnly;
      this.config = config || {};
      if (this.config.katex) setKatex(this.config.katex);
      this.data = { latex: data && data.latex || "", display: !data || data.display !== false };
    }
    render() {
      const w = document.createElement("div");
      w.className = "qutex-ejs";
      w.dataset.mutationFree = "true";
      this._wrap = w;
      if (this.readOnly) {
        injectStyles();
        renderStatic(w, this.data.latex, { display: this.data.display });
        return w;
      }
      this._ed = new QuTeXEditor(w, {
        latex: this.data.latex,
        view: this.data.display ? "display" : "normal",
        lang: this.config.lang || "en",
        toolbar: this.config.toolbar ?? "focus",
        sections: this.config.sections || this.config.tabs,
        open: this.config.open || ["basic"],
        scale: this.config.scale || 1.5,
        theme: this.config.theme || "light",
        onChange: () => {
          if (this.block && this.block.dispatchChange) this.block.dispatchChange();
        },
        onExit: (dir) => this._exit(dir)
      });
      live.add(this);
      return w;
    }
    rendered() {
      if (!this.data.latex && !this.readOnly) requestAnimationFrame(() => this._ed && this._ed.focus());
    }
    _exit(dir) {
      const b = this.api.blocks;
      const idx = this.block && b.getBlockIndex ? b.getBlockIndex(this.block.id) : b.getCurrentBlockIndex();
      if (dir === "left" || dir === "up") {
        if (idx > 0) this.api.caret.setToBlock(idx - 1, "end");
        return;
      }
      if (idx < b.getBlocksCount() - 1) this.api.caret.setToBlock(idx + 1, "start");
      else {
        b.insert(void 0, void 0, void 0, idx + 1, true);
        this.api.caret.setToBlock(idx + 1, "start");
      }
    }
    onPaste(event) {
      if (event.type !== "pattern") return;
      const latex = unwrap(event.detail.data);
      this.data = { latex, display: true };
      if (this._ed) this._ed.setLatex(latex, { silent: true });
    }
    save() {
      if (this._ed) this.data = { latex: this._ed.getLatex(), display: this._ed.isDisplay() };
      return { ...this.data };
    }
    validate(data) {
      return this.config.keepEmpty ? true : !!(data.latex && data.latex.trim());
    }
    destroy() {
      if (this._ed) this._ed.destroy();
      live.delete(this);
    }
  };
  var formulaToHTML = (data) => toHTML(data.latex, { display: data.display !== false });
  return __toCommonJS(browser_exports);
})();
