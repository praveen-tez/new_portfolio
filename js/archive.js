/* archive.js — industry filter for the case archive. Works without JS (all entries visible). */
(function () {
  var chips = document.querySelectorAll('.arch-chip');
  var entries = document.querySelectorAll('.arch-entry');
  if (!chips.length) return;
  var shown = document.querySelector('[data-shown]');
  var empty = document.querySelector('.arch-empty');

  function apply(filter) {
    var n = 0;
    entries.forEach(function (li) {
      var ok = filter === 'all' || li.dataset.category === filter;
      li.hidden = !ok; if (ok) n++;
    });
    chips.forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.filter === filter ? 'true' : 'false'); });
    if (shown) shown.textContent = n;
    if (empty) empty.hidden = n !== 0;
    try { history.replaceState(null, '', filter === 'all' ? location.pathname : '#' + filter); } catch (e) {}
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { apply(c.dataset.filter); }); });
  var h = decodeURIComponent(location.hash.slice(1));
  if (h && Array.prototype.some.call(chips, function (c) { return c.dataset.filter === h; })) apply(h);
})();
