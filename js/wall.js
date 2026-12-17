/* Investigation wall: draws the links and opens the file of the case you point at. */
(function () {
  var wall = document.getElementById('wall');
  if (!wall) return;
  var grid = wall.querySelector('.wl-grid'), svg = wall.querySelector('.wl-links'), core = wall.querySelector('.wl-core');
  var nodes = [].slice.call(wall.querySelectorAll('.wl-node')), files = [].slice.call(wall.querySelectorAll('.wl-file'));
  var NS = 'http://www.w3.org/2000/svg', paths = {}, sector = '';
  var current = files.length ? files[0].getAttribute('data-file') : null;

  function draw() {
    svg.textContent = ''; paths = {};
    var g = grid.getBoundingClientRect(), c = core.getBoundingClientRect();
    nodes.forEach(function (n) {
      var r = n.getBoundingClientRect(), left = r.left < c.left;
      var x1 = (left ? c.left : c.right) - g.left, y1 = c.top + c.height / 2 - g.top;
      var x2 = (left ? r.right : r.left) - g.left, y2 = r.top + r.height / 2 - g.top, mx = (x1 + x2) / 2;
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', 'M' + x1 + ',' + y1 + ' C' + mx + ',' + y1 + ' ' + mx + ',' + y2 + ' ' + x2 + ',' + y2);
      var dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('cx', x2); dot.setAttribute('cy', y2); dot.setAttribute('r', 3);
      svg.appendChild(p); svg.appendChild(dot); paths[n.getAttribute('data-node')] = p;
    });
    paint();
  }
  function paint() {
    nodes.forEach(function (n) {
      var id = n.getAttribute('data-node'), s = n.getAttribute('data-sector'), on = id === current;
      n.classList.toggle('is-on', on);
      n.classList.toggle('is-dim', !!sector && s !== sector);
      if (paths[id]) paths[id].setAttribute('class', on ? 'is-on' : (sector && s === sector ? 'is-sector' : ''));
    });
  }
  function open(id) {
    if (id === current) return;
    current = id;
    files.forEach(function (f) { f.classList.toggle('is-on', f.getAttribute('data-file') === id); });
    paint();
  }
  nodes.forEach(function (n) {
    ['mouseenter', 'focus', 'click'].forEach(function (ev) { n.addEventListener(ev, function () { open(n.getAttribute('data-node')); }); });
  });
  wall.querySelectorAll('.wl-filters button').forEach(function (b) {
    b.addEventListener('click', function () {
      sector = b.getAttribute('data-sector');
      wall.querySelectorAll('.wl-filters button').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      var first = nodes.filter(function (n) { return !sector || n.getAttribute('data-sector') === sector; })[0];
      if (first) open(first.getAttribute('data-node'));
      paint();
    });
  });
  if (window.ResizeObserver) new ResizeObserver(draw).observe(grid); else window.addEventListener('resize', draw);
  window.addEventListener('load', draw);
  draw();
})();
