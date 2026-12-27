/* Highlights the thread and case a visitor points at or focuses. */
(function () {
  var board = document.getElementById('board');
  if (board && window.matchMedia('(hover:hover)').matches) {
    var xh = document.createElement('div'); xh.className = 'hq-xh'; xh.setAttribute('aria-hidden','true');
    xh.innerHTML = '<i></i><i></i><b></b>'; board.appendChild(xh);
    board.addEventListener('pointermove', function (e) {
      var r = board.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      xh.style.setProperty('--x', x + 'px'); xh.style.setProperty('--y', y + 'px');
      xh.lastChild.textContent = 'X ' + Math.round(x / r.width * 1000) + '  Y ' + Math.round(y / r.height * 1000);
    });
  }
  if (!board) return;
  var panels = document.querySelectorAll('.hq-fp');
  var show = function (n) { panels.forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-fp') === String(n)); }); };
  var set = function (n) { if (n) show(n); if (n) board.setAttribute('data-active', n); else board.removeAttribute('data-active'); };
  board.querySelectorAll('.hq-case').forEach(function (a) {
    var n = a.getAttribute('data-c');
    a.addEventListener('mouseenter', function () { set(n); });
    a.addEventListener('focus', function () { set(n); });
    a.addEventListener('mouseleave', function () { set(null); });
    a.addEventListener('blur', function () { set(null); });
  });
})();
