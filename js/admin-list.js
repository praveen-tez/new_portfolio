/* Puts every list page's controls in one toolbar: search on the left, filters and add on the right. */
(function () {
  var box = document.querySelector('#changelist .changelist-form-container');
  if (!box) return;
  var bar = document.getElementById('toolbar');
  var tools = document.querySelector('#content-main .object-tools');
  if (tools && tools.children.length) {
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'toolbar';
      box.insertBefore(bar, box.firstChild);
    }
    bar.appendChild(tools);
  }
  var search = document.getElementById('searchbar'), title = document.querySelector('#content h1');
  if (search && title) {
    var hint = 'Search ' + title.textContent.trim().toLowerCase() + '…';
    search.placeholder = hint;
    search.setAttribute('aria-label', hint);
  }
  var choose = document.querySelector('#changelist .actions select option[value=""]');
  if (choose) choose.textContent = 'Choose an action…';
  var go = document.querySelector('#changelist .actions button[name="index"]');
  if (go) go.textContent = 'Apply';

  var form = document.getElementById('changelist-form');
  if (!form) return;

  // the drag instructions become a small info button beside the page title
  var hint = form.querySelector(':scope > .studio-help');
  if (hint && title) {
    var info = document.createElement('span');
    info.className = 'list-info';
    info.tabIndex = 0;
    info.setAttribute('data-tip', 'Drag rows by their dots to reorder. It saves by itself.');
    info.setAttribute('aria-label', info.getAttribute('data-tip'));
    info.innerHTML = '<i class="icon-info" aria-hidden="true"></i>';
    title.appendChild(info);
    hint.remove();
  }

  // switches and other fields in the table save as soon as they change
  if (!form.querySelector('[name="_save"]')) return;
  form.classList.add('is-autosave');
  var note = document.createElement('p'), busy = false, again = false, timer;
  note.className = 'list-saved';
  note.setAttribute('role', 'status');
  document.body.appendChild(note);
  function say(text, bad) {
    clearTimeout(timer);
    note.textContent = text;
    note.classList.toggle('is-bad', !!bad);
    note.classList.add('is-shown');
    if (!bad) timer = setTimeout(function () { note.classList.remove('is-shown'); }, 2200);
  }
  function send() {
    if (busy) { again = true; return; } // a change made while saving goes in the next round
    busy = true;
    say('Saving…');
    var data = new FormData(form);
    data.append('_save', 'Save');
    fetch(window.location.href, { method: 'POST', body: data, credentials: 'same-origin' })
      .then(function (r) {
        // the admin redirects only when it saved; the same page back means it refused
        if (!r.ok || !r.redirected) throw new Error();
        say('Saved. Your website is updated.');
      })
      .catch(function () { say('Not saved. Reload the page and try again.', true); })
      .then(function () { busy = false; if (again) { again = false; send(); } });
  }
  form.addEventListener('change', function (e) {
    if (e.target.closest('#result_list tbody') && /^form-\d+-/.test(e.target.name)) send();
  });
  form.addEventListener('keydown', function (e) { // Enter in a number box saves instead of reloading
    if (e.key === 'Enter' && /^form-\d+-/.test(e.target.name)) { e.preventDefault(); send(); }
  });
})();
