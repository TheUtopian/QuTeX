/* Type definitions for qutex/editorjs */
import type { SectionKey } from './index';

export interface FormulaData { latex: string; display: boolean; }
export interface FormulaConfig {
  /** UI language: 'en' | 'az' | 'ru' or a code added with addLocale(). */
  lang?: string;
  /** KaTeX instance (otherwise window.katex). */
  katex?: unknown;
  /** Default 'focus': tools appear only while a formula is being edited. */
  toolbar?: boolean | 'focus';
  /** Palette sections offered. Default: all. */
  sections?: SectionKey[];
  /** Sections shown when editing starts. Default ['basic']. */
  open?: SectionKey[];
  /** Default 1.5. */
  scale?: number;
  theme?: 'light' | 'dark' | 'auto';
  /** Keep empty formula blocks on save. Default false. */
  keepEmpty?: boolean;
}

/** Editor.js block tool. Saved data: { latex, display }. */
export default class FormulaTool {
  static readonly toolbox: { title: string; icon: string };
  static readonly isReadOnlySupported: boolean;
  static readonly enableLineBreaks: boolean;
  static setLang(lang: string): void;
  static toolName(lang: string): string;
  constructor(opts: { data?: Partial<FormulaData>; config?: FormulaConfig; api: any; readOnly?: boolean; block?: any });
  render(): HTMLElement;
  save(): FormulaData;
  validate(data: FormulaData): boolean;
  destroy(): void;
}
export { FormulaTool };
/** Render saved block data to HTML (KaTeX markup). */
export function formulaToHTML(data: FormulaData): string;
