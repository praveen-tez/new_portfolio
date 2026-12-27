/* Investigation report: stage scroll-spy and before/after compare. Every piece is guarded. */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('.rp-nav a[data-stage]'));
  if (links.length) {
    const jump = document.createElement('select');
    jump.className = 'stage-jump';
    jump.setAttribute('aria-label', 'Jump to case study section');
    links.forEach(a => jump.add(new Option(a.querySelector('i').textContent + ' · ' + a.querySelector('span').textContent, a.dataset.stage)));
    jump.addEventListener('change', () => {
      const target = document.getElementById(jump.value);
      if (!target) return;
      history.replaceState(history.state, '', '#' + target.id);
      target.scrollIntoView({behavior: 'instant'});
      target.tabIndex = -1;
      target.focus({preventScroll: true});
    });
    document.querySelector('.rp-nav').append(jump);
    var secs = links.map(function (a) { return document.getElementById(a.dataset.stage); }).filter(Boolean);
    let active;
    function setActive(id) {
      if (id === active) return;
      active = id;
      jump.value = id;
      links.forEach(function (a) { var on = a.dataset.stage === id; a.classList.toggle('is-active', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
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

// The same profiles are readable in document order without JavaScript.
document.querySelectorAll('.rp-flow').forEach(function (flow, index) {
  const entries = [...flow.querySelectorAll('.persona-group .persona-file')];
  if (entries.length < 2) return;
  const selector = document.createElement('div');
  selector.className = 'persona-selector';
  selector.innerHTML = `<div class="persona-options" role="group" aria-label="User roles"></div>
    <div class="persona-picker">
      <button type="button" aria-label="Previous persona">←</button>
      <select aria-label="Choose a user role"></select>
      <button type="button" aria-label="Next persona">→</button>
    </div><div class="persona-pane" aria-live="polite"></div>`;
  const list = selector.querySelector('.persona-options');
  const picker = selector.querySelector('select');
  const pane = selector.querySelector('.persona-pane');
  let group;
  const radios = entries.map((entry, i) => {
    if (!entry.previousElementSibling) {
      const heading = entry.parentElement.previousElementSibling;
      group = picker;
      if (heading?.matches('h3')) {
        list.append(heading.cloneNode(true));
        heading.classList.add('persona-heading');
        group = document.createElement('optgroup');
        group.label = heading.textContent;
        picker.append(group);
      }
    }
    const role = entry.querySelector('h4').textContent;
    group.append(new Option(role, i));
    const label = document.createElement('label');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'profile-' + index;
    label.append(radio, role);
    list.append(label);
    radio.addEventListener('change', () => show(i));
    return radio;
  });
  function show(i) {
    radios[i].checked = true;
    picker.selectedIndex = i;
    pane.replaceChildren(entries[i].cloneNode(true));
  }
  picker.addEventListener('change', () => show(picker.selectedIndex));
  selector.querySelectorAll('button').forEach((button, i) => {
    button.addEventListener('click', () => show((picker.selectedIndex + (i ? 1 : -1) + entries.length) % entries.length));
  });
  flow.append(selector);
  show(0);
  flow.classList.add('has-selector');
});
