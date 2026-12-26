// "Back to top" button: shown after two screens of scrolling.
(function () {
  var b = document.querySelector('[data-to-top]'); if (!b) return;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches, on = false;
  function check() { var v = (window.scrollY || 0) > innerHeight * 2; if (v !== on) { on = v; b.hidden = !v; } }
  addEventListener('scroll', check, { passive: true }); check();
  b.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
    var logo = document.querySelector('.site-header .logo'); if (logo) logo.focus({ preventScroll: true });
  });
})();
