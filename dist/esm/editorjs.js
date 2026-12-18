/*! qutex v0.1.0 | MIT License | KaTeX visual formula editor */
import {
  QuTeXEditor,
  injectStyles,
  renderStatic,
  setKatex,
  strings,
  toHTML
} from "./chunks/chunk-ERWJACV4.js";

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
export {
  FormulaTool,
  FormulaTool as default,
  formulaToHTML
};
