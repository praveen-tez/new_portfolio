/* Interactive pieces used by case-study pages (persona carousel, before/after slider, looping clip, scroll-to-top).
   Every piece is guarded, so it is safe on pages that do not contain it. */
(function () {
  // persona / image carousel
  var carousel = document.querySelector('.carousel-container');
  var next = document.querySelector('.carousel-btn.next, .next');
  var prev = document.querySelector('.carousel-btn.prev, .prev');
  if (carousel && next && prev) {
    var total = document.querySelectorAll('.persona-card').length, idx = 0;
    next.addEventListener('click', function () { idx = (idx + 1) % total; carousel.style.transform = 'translateX(-' + idx * 100 + '%)'; });
    prev.addEventListener('click', function () { idx = (idx - 1 + total) % total; carousel.style.transform = 'translateX(-' + idx * 100 + '%)'; });
  }

  // before / after sliders (any number per page)
  document.querySelectorAll('.ia-slider .slider-wrapper').forEach(function (wrapper) {
    var input = wrapper.querySelector('.slider-input'), after = wrapper.querySelector('.ia-image.after');
    var line = wrapper.querySelector('.compare-line'), knob = wrapper.querySelector('.compare-knob');
    if (!input || !after || !line || !knob) return;
    function set(p) { p = Math.max(0, Math.min(100, p)); after.style.clipPath = 'inset(0 ' + (100 - p) + '% 0 0)'; line.style.left = p + '%'; knob.style.left = p + '%'; }
    set(+input.value || 50);
    input.addEventListener('input', function (e) { set(+e.target.value); });
    var dragging = false;
    function pos(e) { var r = wrapper.getBoundingClientRect(); var p = ((e.clientX - r.left) / r.width) * 100; set(p); input.value = p; }
    wrapper.addEventListener('pointerdown', function (e) { dragging = true; wrapper.setPointerCapture(e.pointerId); pos(e); });
    wrapper.addEventListener('pointermove', function (e) { if (dragging) pos(e); });
    wrapper.addEventListener('pointerup', function () { dragging = false; });
  });

  // looping muted video clip: <iframe id="ytclip" data-video="ID" data-start="6411" data-end="6442">
  var clip = document.getElementById('ytclip');
  if (clip && clip.dataset.video) {
    var s = +clip.dataset.start || 0, e = +clip.dataset.end || s + 30;
    var src = 'https://www.youtube.com/embed/' + clip.dataset.video + '?autoplay=1&mute=1&start=' + s + '&controls=0&modestbranding=1&rel=0';
    setInterval(function () { clip.src = src; }, Math.max(5, e - s) * 1000);
  }

  // scroll-to-top button, if the page has one
  var top = document.getElementById('scrollToTop');
  if (top) {
    window.addEventListener('scroll', function () { top.classList.toggle('show', window.pageYOffset > 300); }, { passive: true });
    top.addEventListener('click', function (ev) { ev.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }
})();
