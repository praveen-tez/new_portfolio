/* Witness statements: choose a person or step through with the arrows. */
(function () {
  var room = document.getElementById('witness');
  if (!room) return;
  var people = room.querySelectorAll('[data-w]'), says = room.querySelectorAll('[data-s]'), now = 0;
  function show(i) {
    now = (i + says.length) % says.length;
    for (var k = 0; k < says.length; k++) {
      says[k].classList.toggle('is-on', k === now);
      if (people[k]) people[k].setAttribute('aria-pressed', k === now ? 'true' : 'false');
    }
  }
  [].forEach.call(people, function (b, i) {
    b.setAttribute('aria-label', b.textContent.replace(/\s+/g, ' ').trim());
    b.addEventListener('click', function () { show(i); });
  });
  [].forEach.call(room.querySelectorAll('[data-step]'), function (b) {
    b.addEventListener('click', function () { show(now + Number(b.getAttribute('data-step'))); });
  });
})();
