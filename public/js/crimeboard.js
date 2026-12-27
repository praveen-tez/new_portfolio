/* Crime board: scales the canvas, ties threads between linked items, traces on hover, drags, opens case files. */
(function () {
  var board = document.getElementById('xboard');
  if (!board) return;
  var view = board.querySelector('.xb-view'), canvas = board.querySelector('.xb-canvas'), svg = board.querySelector('.xb-threads');
  var drawer = board.querySelector('.xb-drawer'), NS = 'http://www.w3.org/2000/svg';
  var items = {}, links = [], scale = 1, wide = window.matchMedia('(min-width:1001px)');
  [].forEach.call(board.querySelectorAll('.xb-item'), function (el) { items[el.dataset.id] = el; });

  function el(name, attrs) { var n = document.createElementNS(NS, name); for (var k in attrs) n.setAttribute(k, attrs[k]); return n; }
  Object.keys(items).forEach(function (id) {
    var from = items[id].dataset.from;
    if (!from || !items[from]) return;
    var type = from === 'me' ? 't-lead' : (id.charAt(0) === 'e' ? 't-proof' : 't-case');
    var path = el('path', { 'class': type }), pin = el('circle', { r: 4 });
    svg.appendChild(path); svg.appendChild(pin);
    links.push({ from: from, to: id, path: path, pin: pin });
  });
  function point(id) { var s = items[id].style; return [+s.getPropertyValue('--x'), +s.getPropertyValue('--y')]; }
  function draw() {
    links.forEach(function (l) {
      var a = point(l.from), b = point(l.to), mx = (a[0] + b[0]) / 2, sag = Math.min(40, Math.hypot(b[0] - a[0], b[1] - a[1]) * .12);
      l.path.setAttribute('d', 'M' + a + ' Q' + mx + ',' + ((a[1] + b[1]) / 2 + sag) + ' ' + b);
      l.pin.setAttribute('cx', b[0]); l.pin.setAttribute('cy', b[1] - items[l.to].offsetHeight / 2);
      l.pin.style.display = l.to.charAt(0) === 'l' ? 'none' : '';
    });
  }
  function fit() { scale = view.clientWidth / 1440; board.style.setProperty('--s', scale); draw(); }

  /* trace: the chain back to the investigator, plus everything hanging off the item */
  function trace(id) {
    var hot = {}; hot[id] = 1;
    (function down(x) { links.forEach(function (l) { if (l.from === x) { hot[l.to] = 1; if (x !== 'me') down(l.to); } }); })(id);
    var up = id; while (items[up] && items[up].dataset.from) { up = items[up].dataset.from; hot[up] = 1; }
    board.classList.add('is-tracing');
    Object.keys(items).forEach(function (k) { items[k].classList.toggle('is-hot', !!hot[k]); });
    links.forEach(function (l) { l.path.classList.toggle('is-hot', !!(hot[l.from] && hot[l.to])); });
  }
  function clear() { board.classList.remove('is-tracing'); }

  var dragged = false;
  Object.keys(items).forEach(function (id) {
    var node = items[id];
    node.addEventListener('mouseenter', function () { if (wide.matches && id !== 'me') trace(id); });
    node.addEventListener('mouseleave', clear);
    node.addEventListener('focusin', function () { if (wide.matches) trace(id); });
    node.addEventListener('focusout', clear);
    node.addEventListener('pointerdown', function (e) {
      if (!wide.matches || e.button) return;
      var start = point(id), sx = e.clientX, sy = e.clientY; dragged = false;
      function move(ev) {
        var dx = (ev.clientX - sx) / scale, dy = (ev.clientY - sy) / scale;
        if (!dragged && Math.abs(dx) + Math.abs(dy) < 6) return;
        dragged = true; node.classList.add('is-drag');
        node.style.setProperty('--x', Math.max(60, Math.min(1380, start[0] + dx)));
        node.style.setProperty('--y', Math.max(60, Math.min((+board.dataset.h || 1180) - 60, start[1] + dy)));
        draw();
      }
      function end() { node.classList.remove('is-drag'); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); }
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', end);
    });
  });

  var lastOpener;
  board.addEventListener('click', function (e) {
    if (e.target.closest('.xb-close')) { drawer.hidden = true; if (lastOpener) lastOpener.focus(); return; }
    var a = e.target.closest('[data-open]');
    if (!a) return;
    if (dragged) { e.preventDefault(); dragged = false; return; }
    if (!wide.matches || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); lastOpener = a; drawer.hidden = false;
    [].forEach.call(drawer.querySelectorAll('article'), function (f) { f.hidden = f.dataset.file !== a.dataset.open; });
    drawer.scrollTop = 0; drawer.querySelector('.xb-close').focus({ preventScroll: true });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) { drawer.hidden = true; if (lastOpener) lastOpener.focus(); } });

  const panel = board.closest('details');
  if (panel) {
    panel.addEventListener('toggle', function () {
      if (panel.open) fit();
      else drawer.hidden = true;
    });
    const reveal = () => {
      if (location.hash === '#xboard') {
        panel.open = true;
        fit();
      }
    };
    window.addEventListener('hashchange', reveal);
    reveal();
  }
  window.addEventListener('resize', fit);
  window.addEventListener('load', fit);
  fit();
})();
