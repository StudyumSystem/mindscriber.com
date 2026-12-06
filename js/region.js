// Footer region row on Apple's model (Igar, 6 Dec 2026): shows the visitor's region from their device settings,
// e.g. "Germany (English)". English is the only language until a second one is built; then this row also switches it.
(function () {
  var el = document.querySelector('[data-region]');
  if (!el) return;
  var code = '';
  var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
  for (var i = 0; i < langs.length && !code; i++) {
    var m = /[-_]([A-Za-z]{2})(?:$|[-_])/.exec(langs[i] || '');
    if (m) code = m[1].toUpperCase();
  }
  if (!code) return;
  try {
    var name = new Intl.DisplayNames(['en'], { type: 'region' }).of(code);
    if (name && name !== code) el.textContent = name;
  } catch (e) { /* older browsers keep "United States" */ }
})();
