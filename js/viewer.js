/* Full-screen viewer: puts an expand button on every content picture. */
(function () {
  if (!window.HTMLDialogElement || !window.ResizeObserver) return;
  var main = document.getElementById('main');
  if (!main) return;

  var icon = function (d) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var box = document.createElement('dialog');
  box.className = 'iv';
  box.setAttribute('aria-label', 'Full screen picture');
  box.innerHTML = '<button type="button" class="iv-close" aria-label="Close">' + icon('M5 5l14 14M19 5L5 19') + '</button>' +
    '<button type="button" class="iv-nav iv-prev" aria-label="Previous picture">' + icon('M15 5l-7 7 7 7') + '</button>' +
    '<button type="button" class="iv-nav iv-next" aria-label="Next picture">' + icon('M9 5l7 7-7 7') + '</button>' +
    '<div class="iv-stage"><img alt=""></div><p class="iv-count" aria-live="polite"></p>';
  document.body.appendChild(box);
  var big = box.querySelector('img'), stage = box.querySelector('.iv-stage');

  var count = box.querySelector('.iv-count'), arrows = box.querySelectorAll('.iv-nav');
  var all = [], list = [], at = 0; // every picture with a button, in page order

  function show(i) {
    at = (i + list.length) % list.length;
    big.src = list[at].currentSrc || list[at].src;
    big.alt = list[at].alt;
    count.textContent = list.length > 1 ? (at + 1) + ' / ' + list.length : '';
    box.classList.remove('is-zoomed');
    stage.scrollTo(0, 0);
  }
  function open(img) {
    var seen = {};
    list = all.filter(function (x) {
      // skip thumbnails (but keep ones still loading) and repeats of the same file
      if (x.img !== img && ((x.button.hidden && x.img.complete) || seen[x.img.src] || x.img.src === img.src)) return false;
      return (seen[x.img.src] = true);
    }).map(function (x) { return x.img; });
    arrows.forEach(function (a) { a.hidden = list.length < 2; });
    show(list.indexOf(img));
    box.showModal();
    document.documentElement.style.overflow = 'hidden';
  }
  box.addEventListener('keydown', function (e) {
    if (list.length < 2 || box.classList.contains('is-zoomed')) return; // zoomed: arrows scroll
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
  var startX = null; // swipe on touch screens
  stage.addEventListener('touchstart', function (e) { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (startX === null || list.length < 2 || box.classList.contains('is-zoomed')) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
  }, { passive: true });
  box.addEventListener('close', function () { document.documentElement.style.overflow = ''; });
  box.addEventListener('click', function (e) {
    var arrow = e.target.closest('.iv-nav');
    if (arrow) return show(at + (arrow.classList.contains('iv-next') ? 1 : -1));
    if (e.target === big) box.classList.toggle('is-zoomed'); // actual size, for long screens
    else box.close();
  });

  main.querySelectorAll('img').forEach(function (img) {
    // links, decorative scenes and the footer keep their own click behaviour
    if (img.closest('a, button, label, footer, [aria-hidden="true"]') || img.draggable === false) return;
    var host = img.parentNode, b = document.createElement('button');
    b.type = 'button';
    b.className = 'iv-open';
    b.setAttribute('aria-label', 'View full screen' + (img.alt ? ': ' + img.alt : ''));
    b.innerHTML = icon('M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7');
    b.hidden = true;
    all.push({ img: img, button: b });
    b.addEventListener('click', function (e) { e.stopPropagation(); open(img); });
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.insertBefore(b, img.nextSibling);

    function place() {
      var w = img.offsetWidth;
      b.hidden = w < 140 || img.offsetHeight < 100; // logos and thumbnails get no button
      b.style.top = img.offsetTop + 8 + 'px';
      // the two halves of a before/after slider need separate corners
      b.style.left = img.offsetLeft + (img.classList.contains('rp-before') ? 8 : w - 44) + 'px';
    }
    var watch = new ResizeObserver(place);
    watch.observe(img);
    watch.observe(host);
    img.addEventListener('load', place);
  });
})();
