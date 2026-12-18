/* Type definitions for qutex */
export type View = 'normal' | 'display' | 'latex';
export type SectionKey = 'basic' | 'greek' | 'relations' | 'arrows' | 'bigops' | 'functions' | 'accents' | 'fonts' | 'chemistry' | 'matrix';

export interface QuTeXEditorOptions {
  /** Initial LaTeX. */
  latex?: string;
  /** Initial view. Default 'display'. */
  view?: View;
  /** UI language: 'en' | 'az' | 'ru' or any code added with addLocale(). Default 'en'. */
  lang?: string;
  /** true: always show tools; 'focus': only while editing; false: never. Default true. */
  toolbar?: boolean | 'focus';
  /** Show the Normal / Display / LaTeX switch. Default true. */
  viewSwitch?: boolean;
  /** 'light' | 'dark' | 'auto' (follows the OS). Default 'light'. */
  theme?: 'light' | 'dark' | 'auto';
  /** Palette sections offered as toggle buttons. Default: all (chemistry only when mhchem is loaded). */
  sections?: SectionKey[];
  /** Sections shown at start. Default ['basic']. Remembered with storageKey. */
  open?: SectionKey[];
  /** Formula size relative to the surrounding text. Default 1.9. */
  scale?: number;
  autofocus?: boolean;
  readOnly?: boolean;
  /** Inject the stylesheet automatically. Default true. */
  injectStyles?: boolean;
  /** Persist LaTeX and view in localStorage under this key. */
  storageKey?: string | null;
  /** KaTeX instance (otherwise window.katex). */
  katex?: unknown;
  onChange?: (latex: string, editor: QuTeXEditor) => void;
  /** Caret tried to leave the formula ('left'/'right' at the ends, 'up'/'down' with nothing above/below, Tab at the end). */
  onExit?: (direction: 'left' | 'right' | 'up' | 'down', editor: QuTeXEditor) => void;
  onFocus?: (editor: QuTeXEditor) => void;
  onBlur?: (editor: QuTeXEditor) => void;
}

export class QuTeXEditor {
  constructor(container: HTMLElement, options?: QuTeXEditorOptions);
  readonly element: HTMLElement;
  getLatex(): string;
  setLatex(latex: string, opts?: { silent?: boolean }): void;
  getView(): View;
  setView(view: View): void;
  /** true when the formula is shown in display style. */
  isDisplay(): boolean;
  setLang(lang: string): void;
  getLang(): string;
  getOpenSections(): SectionKey[];
  setOpenSections(sections: SectionKey[]): void;
  /** Show or hide one section (toggles when `on` is omitted). */
  toggleSection(section: SectionKey, on?: boolean): void;
  focus(): void;
  setCaret(where?: 'start' | 'end'): void;
  insertLatex(latex: string): void;
  undo(): void;
  redo(): void;
  destroy(): void;
}

export const SECTION_KEYS: SectionKey[];
/** @deprecated use SECTION_KEYS */
export const TAB_KEYS: SectionKey[];
export function renderStatic(el: HTMLElement, latex: string, opts?: { display?: boolean }): void;
/** LaTeX → KaTeX HTML string. */
export function toHTML(latex: string, opts?: { display?: boolean }): string;
export interface PaletteKey { label: string; run: (ops: unknown) => void; code: string; chem?: string; }
export const PALETTE: Record<SectionKey, PaletteKey[]>;
export function injectStyles(doc?: Document): void;
/** Parse LaTeX into the editor's model (never throws). */
export function parse(latex: string, mode?: 'math' | 'text'): unknown;
/** Model row → LaTeX. */
export function toLatex(row: unknown): string;
/** Parse and re-export LaTeX. */
export function normalize(latex: string): string;
export function setKatex(katex: unknown): void;
export function getKatex(): any;
export function hasMhchem(): boolean;
export const locales: Record<string, Record<string, unknown>>;
export function addLocale(code: string, strings: Record<string, unknown>): void;
export function strings(lang: string): Record<string, any>;
export const version: string;
