/* Runs in <head> before first paint: marks JS as available and picks the language
   so non-English visitors do not see a flash of English copy. */
(function () {
  var LANGS = ['en', 'de', 'uk']; // add 'ru', 'pl' here + i18n/ru.json, i18n/pl.json
  var root = document.documentElement;
  root.classList.add('js');
  var lang = null;
  try { lang = new URLSearchParams(location.search).get('lang'); } catch (e) {}
  if (LANGS.indexOf(lang) === -1) {
    try { lang = localStorage.getItem('bb-lang'); } catch (e) { lang = null; }
  }
  if (LANGS.indexOf(lang) === -1) lang = 'en';
  window.BB_LANG = lang;
  window.BB_LANGS = LANGS;
  // language pages (?lang=de / ?lang=uk) point their canonical to themselves, matching the hreflang tags
  try {
    var urlLang = new URLSearchParams(location.search).get('lang');
    if (urlLang && urlLang !== 'en' && LANGS.indexOf(urlLang) !== -1) {
      var c = document.querySelector('link[rel="canonical"]');
      var href = location.origin + location.pathname + '?lang=' + urlLang;
      if (c) { c.href = href; }
    }
  } catch (e) {}
  if (lang !== 'en') {
    root.classList.add('i18n-pending');
    root.lang = lang;
    setTimeout(function () { root.classList.remove('i18n-pending'); }, 1500); // safety net
  }
})();
