/* Admin shell and add/edit pages: menu memory, account menu, and the two-column editing layout. */
(function () {
  function store(kind, key, value) {            // storage can be blocked; never let that break the page
    try {
      if (value === undefined) return window[kind].getItem(key);
      window[kind].setItem(key, value);
    } catch (e) { return null; }
  }
  function make(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  }

  /* ---------- menu: remember scroll position and folded groups ---------- */
  var links = document.querySelector('.studio-links');
  if (links) {
    var saved = store('localStorage', 'studio-folded');
    var folded = saved === null ? ['More tools'] : saved.split('|').filter(Boolean);
    links.querySelectorAll('section').forEach(function (section) {
      var button = section.querySelector('h2 button'), name = button.textContent.trim();
      function paint(closed) {
        section.classList.toggle('is-folded', closed);
        button.setAttribute('aria-expanded', !closed);
      }
      paint(folded.indexOf(name) >= 0 && !section.querySelector('[aria-current="page"]'));
      button.addEventListener('click', function () {
        var closed = !section.classList.contains('is-folded');
        paint(closed);
        folded = folded.filter(function (n) { return n !== name; }).concat(closed ? [name] : []);
        store('localStorage', 'studio-folded', folded.join('|'));
      });
    });
    links.scrollTop = +store('sessionStorage', 'studio-menu-scroll') || 0;
    var current = links.querySelector('[aria-current="page"]');
    if (current) {
      var box = links.getBoundingClientRect(), at = current.getBoundingClientRect();
      if (at.top < box.top || at.bottom > box.bottom) links.scrollTop += at.top - box.top - box.height / 2;
    }
    links.addEventListener('scroll', function () { store('sessionStorage', 'studio-menu-scroll', links.scrollTop); }, { passive: true });
  }

  var account = document.querySelector('details.studio-user');
  if (account) {
    document.addEventListener('click', function (e) { if (!account.contains(e.target)) account.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') account.open = false; });
  }

  /* ---------- add / edit pages ---------- */
  /* ---------- lists with an "order" column: drag a row, the order is saved ---------- */
  var form = document.getElementById('changelist-form');
  if (form) {
    var rows = [].slice.call(form.querySelectorAll('#result_list tbody tr')).filter(function (r) { return r.querySelector('input[name$="-order"]'); });
    if (rows.length > 1) {
      var drag = null;
      rows.forEach(function (row) {
        var grip = make('td', 'row-grip', '\u22EE\u22EE');
        grip.title = 'Drag to reorder';
        row.insertBefore(grip, row.firstChild);
        row.draggable = true;
        row.addEventListener('dragstart', function (e) { drag = row; row.classList.add('is-dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); });
        row.addEventListener('dragover', function (e) {
          if (!drag || drag === row) return; e.preventDefault();
          var r = row.getBoundingClientRect();
          row.parentNode.insertBefore(drag, e.clientY < r.top + r.height / 2 ? row : row.nextSibling);
        });
        row.addEventListener('dragend', function () {
          row.classList.remove('is-dragging'); drag = null;
          [].slice.call(row.parentNode.querySelectorAll('tr')).forEach(function (r, i) {
            var box = r.querySelector('input[name$="-order"]'); if (box) box.value = (i + 1) * 10;
          });
          var save = form.querySelector('[name="_save"]'); if (save) save.click();
        });
      });
      var th = form.querySelector('#result_list thead tr'); if (th) th.insertBefore(make('th'), th.firstChild);
      var hint = make('p', 'studio-help', 'Drag a row by its dots to change the order. It saves by itself.');
      form.insertBefore(hint, form.firstChild);
    }
  }

  var body = document.body;
  if (!body.classList.contains('change-form') || body.classList.contains('popup')) return;
  var form = document.querySelector('#content-main > form');
  if (!form) return;

  form.querySelectorAll('.form-row label').forEach(function (label) {
    var last = label.lastChild;
    if (last && last.nodeType === 3) last.textContent = last.textContent.replace(/:\s*$/, '');
  });

  var holder = form.querySelector('.submit-row').parentNode;
  var blocks = [].filter.call(holder.children, function (el) { return el.matches('fieldset, .inline-group'); });
  var layout = make('div', 'studio-detail'), main = make('div', 'studio-main'), rail = make('aside', 'studio-rail');
  holder.insertBefore(layout, blocks[0] || holder.firstChild);
  layout.appendChild(main); layout.appendChild(rail);
  blocks.forEach(function (el) { main.appendChild(el); });

  /* one bar that stays in view: title, unsaved marker, and a single Save button */
  var bar = make('div', 'studio-actions'), heading = document.querySelector('#content h1');
  var state = make('p', 'studio-state'), tools = make('div', 'studio-tools');
  var more = make('details', 'studio-more'), summary = make('summary'), menu = make('div', 'studio-more-menu');
  summary.setAttribute('aria-label', 'More actions');
  summary.title = 'More actions';
  summary.appendChild(make('i', 'icon-ellipsis'));
  more.appendChild(summary);
  more.appendChild(menu);
  var row = holder.querySelector('.submit-row');
  var close = row.querySelector('input[name=_save]'), again = row.querySelector('input[name=_addanother]');
  var stay = row.querySelector('input[name=_continue]'), copy = row.querySelector('input[name=_saveasnew]');
  var primary = stay || close, adding = heading && /^Add /.test(heading.textContent);
  if (primary) {
    primary.value = adding ? 'Add ' + heading.textContent.replace(/^Add /, '') : 'Save changes';
    primary.className = 'default';
    state.textContent = adding ? 'Not saved yet' : 'No unsaved changes';
    if (adding) state.classList.add('is-new');
  }
  if (stay && close) { close.value = 'Save and close'; close.className = ''; menu.appendChild(close); }
  if (again) menu.appendChild(again);
  if (copy) menu.appendChild(copy);
  var history = document.querySelector('#content-main .historylink'), view = document.querySelector('#content-main .viewsitelink');
  if (history) menu.appendChild(history);
  var remove = row.querySelector('.deletelink');
  if (remove) menu.appendChild(remove);
  if (view) tools.appendChild(view);
  var back = row.querySelector('.closelink');
  if (back) tools.appendChild(back);
  if (menu.children.length) tools.appendChild(more);
  // first submit button in the page is the one the Enter key presses, so it is the primary one
  if (primary) tools.appendChild(primary);
  if (heading) bar.appendChild(heading);
  bar.appendChild(state);
  bar.appendChild(tools);
  holder.insertBefore(bar, holder.firstChild);
  holder.querySelectorAll('.submit-row').forEach(function (r) { r.remove(); });
  document.querySelectorAll('#content-main .object-tools').forEach(function (list) { list.remove(); });
  document.addEventListener('click', function (e) { if (!more.contains(e.target)) more.open = false; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') more.open = false; });

  // Visibility and position belong beside the Save button, not among the content.
  var SETTINGS = ['is_published', 'enabled', 'is_active', 'order', 'location', 'open_in_new_tab', 'featured', 'status', 'is_read'];
  var visibility = main.querySelector('#id_is_published');
  visibility = visibility && visibility.closest('fieldset');
  if (visibility && visibility.querySelector('#id_show_on_board')) {
    visibility.classList.add('studio-card');
    rail.appendChild(visibility);
  } else {
    var card = make('fieldset', 'module aligned studio-card');
    card.appendChild(make('h2', '', 'Settings'));
    SETTINGS.forEach(function (name) {
      var field = main.querySelector('fieldset #id_' + name);
      var row = field && !field.closest('.inline-group') && field.closest('.form-row');
      if (row && row.parentNode !== card && !row.querySelector('textarea')) card.appendChild(row);
    });
    if (card.querySelector('.form-row')) rail.appendChild(card);
    main.querySelectorAll(':scope > fieldset').forEach(function (set) { if (!set.querySelector('.form-row')) set.remove(); });
  }

  // Long text, groups of fields and titles take the full width; short fields pair up.
  main.querySelectorAll('.form-row').forEach(function (row) {
    if (row.querySelector('textarea, .form-multiline, #id_title, #id_heading, .readonly')) row.classList.add('is-wide');
  });

  /* content blocks fold to one line each */
  function foldable(block, open) {
    if (block.classList.contains('empty-form') || block.dataset.studio) return;
    block.dataset.studio = '1';
    var head = block.querySelector(':scope > h3');
    if (!head) return;
    function paint(closed) { block.classList.toggle('is-closed', closed); head.setAttribute('aria-expanded', !closed); }
    head.tabIndex = 0;
    paint(!open && !block.querySelector('.errorlist'));
    function toggle(e) {
      if (e.target.closest('a, input, label')) return;
      e.preventDefault();
      paint(!block.classList.contains('is-closed'));
    }
    head.addEventListener('click', toggle);
    head.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') toggle(e); });
  }
  main.querySelectorAll('.inline-group').forEach(function (group) {
    var items = group.querySelectorAll('.inline-related');
    items.forEach(function (block) { foldable(block, !block.classList.contains('has_original')); });
    var title = group.querySelector('h2');
    if (title && group.querySelector('.inline-related.has_original > h3')) {
      var all = make('button', 'studio-all', 'Open all');
      all.type = 'button';
      all.addEventListener('click', function () {
        var open = all.textContent === 'Open all';
        group.querySelectorAll('.inline-related:not(.empty-form)').forEach(function (b) { b.classList.toggle('is-closed', !open); });
        all.textContent = open ? 'Close all' : 'Open all';
      });
      title.appendChild(all);
    }
  });
  document.addEventListener('formset:added', function (e) { foldable(e.target, true); });

  /* jump links for long forms */
  var sections = [].map.call(main.children, function (el) {
    var h = el.querySelector('h2');
    var name = h && h.childNodes[0] && h.childNodes[0].textContent.trim();
    return name ? { el: el, name: name.replace(/\s*\(.*$/, '') } : null;
  }).filter(Boolean);
  if (sections.length >= 3) {
    var jump = make('nav', 'studio-jump');
    jump.setAttribute('aria-label', 'Sections of this form');
    sections.forEach(function (s) {
      var button = make('button', '', s.name);
      button.type = 'button';
      button.addEventListener('click', function () {
        var folded = s.el.matches('.collapsed') && s.el.querySelector('.collapse-toggle');
        if (folded) folded.click();
        s.el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      jump.appendChild(button);
    });
    rail.insertBefore(jump, rail.firstChild);
  }
  if (!rail.children.length) { layout.classList.add('is-single'); rail.remove(); }

  /* unsaved changes, and Cmd/Ctrl+S */
  window.studioDirty = false;
  function dirty(e) {
    window.studioDirty = true;
    state.textContent = 'Unsaved changes';
    state.classList.add('is-dirty');
  }
  form.addEventListener('input', dirty);
  form.addEventListener('change', dirty);
  form.addEventListener('submit', function () { window.studioDirty = false; });
  window.addEventListener('beforeunload', function (e) { if (window.studioDirty) { e.preventDefault(); e.returnValue = ''; } });
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      var button = form.querySelector('input[name=_continue]') || form.querySelector('input[name=_save]');
      if (button) { e.preventDefault(); button.click(); }
    }
  });
})();

/* Adding or saving website content asks first, and says what will happen to the website. */
(function () {
  var body = document.body, form = document.querySelector('#content-main > form');
  var heading = document.querySelector('#content h1');
  if (!form || !heading || !body.classList.contains('change-form') || body.classList.contains('popup')) return;
  // only website content: users and library files do not show up on the site by themselves
  var adding = /^Add /.test(heading.textContent), editing = /^Edit /.test(heading.textContent);
  if (!(adding || editing) || !body.classList.contains('app-portfolio') || body.classList.contains('model-mediaasset') || body.classList.contains('model-contactmessage')) return;
  var kind = heading.textContent.replace(/^(Add|Edit) /, ''), agreed = false;

  function value(id) { var el = document.getElementById(id); return el ? el : null; }

  form.addEventListener('submit', function (e) {
    if (agreed) { agreed = false; return; }
    e.preventDefault();
    e.stopImmediatePropagation();
    var submitter = e.submitter;
    var named = value('id_title') || value('id_name') || value('id_label') || value('id_heading') || value('id_text');
    var shown = value('id_is_published') || value('id_enabled') || value('id_is_active');
    var dialog = document.createElement('dialog');
    dialog.className = 'studio-confirm';
    dialog.innerHTML = '<h2></h2><p class="what"></p><p class="where"></p>' +
      '<div><button type="button" data-no>Go back</button><button type="button" data-yes></button></div>';
    var hidden = shown && !shown.checked;
    dialog.querySelector('h2').textContent = adding ? 'Add this ' + kind + '?' : 'Save your changes?';
    dialog.querySelector('.what').textContent = named && named.value ? named.value.slice(0, 80) : '';
    dialog.querySelector('.where').textContent = hidden
      ? 'It will be saved but stay hidden on your website until you switch it on.'
      : adding ? 'It will appear on your website as soon as you confirm.' : 'The changes go live on your website as soon as you confirm.';
    dialog.querySelector('[data-yes]').textContent = hidden ? 'Save as hidden' : adding ? 'Yes, add it' : 'Yes, save';
    function close() { dialog.close(); dialog.remove(); }
    dialog.querySelector('[data-no]').addEventListener('click', close);
    dialog.addEventListener('cancel', function () { dialog.remove(); });
    dialog.querySelector('[data-yes]').addEventListener('click', function () {
      close();
      agreed = true;
      window.studioDirty = false;
      form.requestSubmit(submitter);
    });
    document.body.appendChild(dialog);
    dialog.showModal();
  }, true);

})();
