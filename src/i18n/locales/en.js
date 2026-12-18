/* qutex — UI strings: en. Keys missing here fall back to English (en.js). */
export default {
  name: 'English',
  view: {normal: 'Normal', display: 'Display', latex: 'LaTeX'},
  viewLabel: 'View',
  smaller: 'Smaller', larger: 'Larger',
  copy: 'Copy LaTeX', copied: 'Copied as LaTeX', copyFallback: 'Press Ctrl+C (⌘C) to copy the selected LaTeX',
  nav: {left: 'Move left', right: 'Move right', up: 'Move up', down: 'Move down', next: 'Next empty box', del: 'Delete', edit: 'Edit selection as LaTeX', undo: 'Undo', redo: 'Redo', clear: 'Clear'},
  clear: 'Clear',
  tabs: {basic: 'Basic', greek: 'Greek', relations: 'Relations', arrows: 'Arrows', bigops: 'Big ops', functions: 'Functions', accents: 'Accents', fonts: 'Fonts', chemistry: 'Chemistry', matrix: 'Matrix'},
  matrix: 'Matrix', addRow: '+ row', addCol: '+ column', delRow: '− row', delCol: '− column',
  editTitle: 'Edit this part as LaTeX', insertTitle: 'Insert LaTeX', cancel: 'Cancel', apply: 'Apply',
  preview: 'Preview', previewHint: 'type a formula, e.g. H2O',
  partial: 'This part can only be edited in the LaTeX view: ',
  inputLabel: 'Formula input', codeLabel: 'LaTeX code', editorLabel: 'Formula editor',
  toolName: 'Formula',
  help: [
    '<kbd>/</kbd> makes a fraction from what’s just before the caret',
    '<kbd>^</kbd> superscript, <kbd>_</kbd> subscript, <kbd>Space</kbd> leaves a script',
    '<kbd>(</kbd> <kbd>[</kbd> <kbd>{</kbd> <kbd>|</kbd> add a matching pair that grows with its content',
    '<kbd>\\</kbd> then a name, e.g. <kbd>\\alpha</kbd> <kbd>\\sqrt</kbd> <kbd>\\pmatrix</kbd>, then <kbd>Space</kbd>',
    '<b>sin, cos, log, lim…</b> turn into operators as you type them',
    '<kbd>&lt;=</kbd> <kbd>&gt;=</kbd> <kbd>!=</kbd> <kbd>-&gt;</kbd> become ≤ ≥ ≠ →, and <kbd>*</kbd> becomes ·',
    '<kbd>Tab</kbd> jumps to the next empty box; arrow keys step in and out',
    'In a matrix: <kbd>&amp;</kbd> next cell, <kbd>Enter</kbd> new row',
    '<kbd>Shift</kbd>+arrows or drag to select; adding a structure wraps the selection',
    'Double-click any piece, or press <b>{ }</b>, to edit that part as LaTeX',
    '<b>Chemistry</b> boxes use mhchem, e.g. <kbd>2H2 + O2 -&gt; 2H2O</kbd>. You see the code while inside the box and the rendered reaction when you leave',
    'Copy and paste use LaTeX, so you can paste formulas from anywhere',
    'Anything KaTeX supports but the editor doesn’t model stays as an editable LaTeX chip'
  ]
};