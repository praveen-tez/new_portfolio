/* Investigation report: stage scroll-spy and before/after compare. Every piece is guarded. */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('.rp-nav a[data-stage]'));
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (links.length) {
    var map = {};
    links.forEach(function (a) { map[a.dataset.stage] = a; });
    var secs = links.map(function (a) { return document.getElementById(a.dataset.stage); }).filter(Boolean);
    var navList = document.querySelector('.rp-nav ol');
    function setActive(id) {
      links.forEach(function (a) { var on = a.dataset.stage === id; a.classList.toggle('is-active', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      var a = map[id];
      if (a && navList && navList.scrollWidth > navList.clientWidth + 2) { // horizontal (mobile) bar: keep active chip in view
        navList.scrollTo({ left: a.parentNode.offsetLeft - 16, behavior: reduce ? 'auto' : 'smooth' });
      }
    }
    function spy() {
      var line = window.innerHeight * 0.3, cur = secs[0] && secs[0].id;
      secs.forEach(function (s) { if (s.getBoundingClientRect().top <= line) cur = s.id; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && secs.length) cur = secs[secs.length - 1].id;
      setActive(cur);
    }
    window.addEventListener('scroll', spy, { passive: true });
    window.addEventListener('resize', spy);
    spy();
  }

  document.querySelectorAll('.rp-compare').forEach(function (box) {
    var input = box.querySelector('.rp-range'), after = box.querySelector('.rp-after');
    var line = box.querySelector('.rp-line'), knob = box.querySelector('.rp-knob');
    if (!input || !after) return;
    function set(p) {
      p = Math.max(0, Math.min(100, p));
      after.style.clipPath = 'inset(0 ' + (100 - p) + '% 0 0)';
      line.style.left = knob.style.left = p + '%';
    }
    set(+input.value || 50);
    input.addEventListener('input', function () { set(+input.value); });
  });
})();
