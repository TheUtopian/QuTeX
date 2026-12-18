/* qutex — UI strings: az. Keys missing here fall back to English (en.js). */
export default {
  name: 'Azərbaycanca',
  view: {normal: 'Sətirdaxili', display: 'Ayrı sətir', latex: 'LaTeX'},
  viewLabel: 'Görünüş',
  smaller: 'Kiçilt', larger: 'Böyüt',
  copy: 'LaTeX-i kopyala', copied: 'LaTeX kimi kopyalandı', copyFallback: 'Seçilmiş LaTeX-i kopyalamaq üçün Ctrl+C (⌘C) basın',
  nav: {left: 'Sola', right: 'Sağa', up: 'Yuxarı', down: 'Aşağı', next: 'Növbəti boş xana', del: 'Sil', edit: 'Seçilmiş hissəni LaTeX kimi redaktə et', undo: 'Geri qaytar', redo: 'Təkrarla', clear: 'Təmizlə'},
  clear: 'Təmizlə',
  tabs: {basic: 'Əsas', greek: 'Yunan hərfləri', relations: 'Münasibətlər', arrows: 'Oxlar', bigops: 'Operatorlar', functions: 'Funksiyalar', accents: 'Aksentlər', fonts: 'Şriftlər', chemistry: 'Kimya', matrix: 'Matris'},
  matrix: 'Matris', addRow: '+ sətir', addCol: '+ sütun', delRow: '− sətir', delCol: '− sütun',
  editTitle: 'Bu hissəni LaTeX kimi redaktə edin', insertTitle: 'LaTeX daxil edin', cancel: 'Ləğv et', apply: 'Tətbiq et',
  preview: 'Önizləmə', previewHint: 'formul yazın, məsələn, H2O',
  partial: 'Bu hissəni yalnız LaTeX görünüşündə redaktə etmək olar: ',
  inputLabel: 'Düstur girişi', codeLabel: 'LaTeX kodu', editorLabel: 'Düstur redaktoru',
  toolName: 'Düstur',
  help: [
    '<kbd>/</kbd> kursordan əvvəlki ifadədən kəsr düzəldir',
    '<kbd>^</kbd> yuxarı indeks, <kbd>_</kbd> aşağı indeks, <kbd>Boşluq</kbd> indeksdən çıxır',
    '<kbd>(</kbd> <kbd>[</kbd> <kbd>{</kbd> <kbd>|</kbd> məzmunla birlikdə böyüyən qoşa mötərizə əlavə edir',
    '<kbd>\\</kbd>, sonra ad, məsələn, <kbd>\\alpha</kbd> <kbd>\\sqrt</kbd> <kbd>\\pmatrix</kbd>, sonra <kbd>Boşluq</kbd>',
    '<b>sin, cos, log, lim…</b> yazılan kimi operatora çevrilir',
    '<kbd>&lt;=</kbd> <kbd>&gt;=</kbd> <kbd>!=</kbd> <kbd>-&gt;</kbd> ≤ ≥ ≠ → işarələrinə, <kbd>*</kbd> isə · işarəsinə çevrilir',
    '<kbd>Tab</kbd> növbəti boş xanaya keçir; ox düymələri strukturlara girib-çıxır',
    'Matrisdə: <kbd>&amp;</kbd> növbəti xana, <kbd>Enter</kbd> yeni sətir',
    'Seçmək üçün <kbd>Shift</kbd>+oxlar və ya siçanla dartın; əlavə edilən struktur seçimi öz içinə alır',
    'İstənilən hissəni LaTeX kimi redaktə etmək üçün onun üzərinə iki dəfə klikləyin və ya <b>{ }</b> düyməsini basın',
    '<b>Kimya</b> xanaları mhchem sintaksisindən istifadə edir, məsələn, <kbd>2H2 + O2 -&gt; 2H2O</kbd>. Xananın içində kodu, çıxanda isə hazır reaksiyanı görürsünüz',
    'Kopyalama və yapışdırma LaTeX ilə işləyir, ona görə istənilən yerdən düstur yapışdıra bilərsiniz',
    'KaTeX-in dəstəklədiyi, amma redaktorun ayrıca modelləşdirmədiyi hər şey redaktə edilə bilən LaTeX parçası kimi qalır'
  ]
};