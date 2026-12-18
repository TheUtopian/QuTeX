/* qutex — editor DOM. Text is filled in by applyLang(), so this stays language-neutral. */
export const VIEWS = ['normal', 'display', 'latex'];

export const template = () => `
  <div class="qutex-bar">
    <div class="qutex-seg" role="radiogroup">${VIEWS.map(v => `<button type="button" role="radio" data-m="${v}"></button>`).join('')}</div>
    <span class="qutex-sp"></span>
    <span class="qutex-grp">
      <button type="button" class="qutex-k qutex-vis" data-a="zo">A−</button>
      <button type="button" class="qutex-k qutex-vis" data-a="zi">A+</button>
      <button type="button" class="qutex-k" data-a="copy"></button>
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
    <div class="qutex-nav"></div>
    <div class="qutex-tabs" role="tablist"></div>
    <div class="qutex-keys"></div>
    <div class="qutex-envbar"><span></span></div>
  </div>
  <div class="qutex-dlg" role="dialog" aria-modal="true">
    <div class="qutex-box">
      <h3></h3>
      <textarea class="qutex-dta" spellcheck="false"></textarea>
      <div class="qutex-row"><button type="button" class="qutex-k" data-a="dcancel"></button><button type="button" class="qutex-k qutex-ok" data-a="dok"></button></div>
    </div>
  </div>`;
