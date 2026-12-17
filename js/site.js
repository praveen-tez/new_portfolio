(function () {
  var root = document.documentElement;
  var nav = document.getElementById('sx-nav');

  // Theme toggle (persisted)
  var themeBtn = document.getElementById('sx-theme');
  function paintTheme() {
    var dark = root.getAttribute('data-theme') === 'dark';
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(dark));
      themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0d0f13' : '#fafafb');
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var dark = root.getAttribute('data-theme') === 'dark';
      if (dark) root.removeAttribute('data-theme'); else root.setAttribute('data-theme', 'dark');
      try { localStorage.setItem('sx-theme', dark ? 'light' : 'dark'); } catch (e) {}
      paintTheme();
    });
  }
  paintTheme();

  // Mobile menu
  var burger = document.getElementById('sx-burger');
  function setMenu(open) {
    if (!nav || !burger) return;
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('sx-lock', open);
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    nav.querySelectorAll('.sx-links a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  }

  // Elevate nav after scrolling
  var onScroll = function () { if (nav) nav.classList.toggle('is-stuck', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
