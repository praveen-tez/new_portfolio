/* studio.js — lab-bar clock, and the floating screenshot on the project index. */
(function () {
  var clock = document.querySelector('[data-clock]');
  if (clock) {
    var f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });
    var tick = function () { clock.textContent = 'IST ' + f.format(new Date()); };
    tick(); setInterval(tick, 20000);
  }

  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var list = document.querySelector('.st-index');
  if (list && fine && !reduce) {
    var px = 0, py = 0, cur = null;
    list.addEventListener('pointermove', function (e) {
      px = e.clientX; py = e.clientY;
      if (cur) { cur.style.setProperty('--ix', px + 'px'); cur.style.setProperty('--iy', py + 'px'); }
    }, { passive: true });
    list.querySelectorAll('.st-case').forEach(function (row) {
      row.addEventListener('pointerenter', function () { cur = row; row.style.setProperty('--ix', px + 'px'); row.style.setProperty('--iy', py + 'px'); row.classList.add('is-hot'); });
      row.addEventListener('pointerleave', function () { row.classList.remove('is-hot'); if (cur === row) cur = null; });
    });
  }
})();
