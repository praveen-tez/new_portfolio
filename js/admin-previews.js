/* Admin detail pages: show every picture right under the field that holds it,
   whether it was uploaded, is about to be uploaded, or is given as a path or URL. */
(function () {
  var PICTURE = /\.(png|jpe?g|webp|gif|svg|avif|bmp|ico)(\?.*)?$/i;
  var PATH_FIELD = /(image\d*|photo|icon|logo)_url$/;   // card_image_url, image2_url, photo_url, icon_url ...
  var LIST_FIELD = /(^|-)(items|images)$/;         // one "path | caption" per line

  function address(value) {
    value = value.trim();
    if (!value) return '';
    return /^(https?:|blob:|data:|\/)/i.test(value) ? value : '/' + value;
  }

  function sourcesFor(field) {
    var value = field.value;
    if (field.type === 'file') {
      var file = field.files[0];
      if (file) return /^image\//.test(file.type) ? [{ src: URL.createObjectURL(file), note: 'Selected file, not saved yet' }] : [];
      var current = field.closest('.file-upload');
      var link = current && current.querySelector('a[href]');
      if (link) return PICTURE.test(link.getAttribute('href')) ? [{ src: link.getAttribute('href'), note: 'Saved upload' }] : [];
      // Nothing uploaded: if a path set in another part of the form supplies the picture, show that one.
      var path = field.form && field.form.elements[field.name + '_url'];
      if (path && path.value.trim() && path.closest('fieldset') !== field.closest('fieldset')) {
        return [{ src: address(path.value), note: 'In use now, set by a path under Optional overrides' }];
      }
      return [];
    }
    if (field.tagName === 'TEXTAREA') {
      if (!LIST_FIELD.test(field.name)) return [];
      return value.split('\n').map(function (line) { return line.split('|')[0].trim(); })
        .filter(function (path) { return PICTURE.test(path); })
        .map(function (path) { return { src: address(path) }; });
    }
    if (field.type !== 'text' && field.type !== 'url') return [];
    var v = value.trim();
    return v && (PATH_FIELD.test(field.name) || PICTURE.test(v)) ? [{ src: address(v), note: 'From this address' }] : [];
  }

  function picture(item) {
    var link = document.createElement('a'), img = document.createElement('img');
    link.href = item.src; link.target = '_blank'; link.rel = 'noopener'; link.title = 'Open full size';
    img.alt = 'Preview'; img.src = item.src;
    img.onerror = function () { link.className = 'is-missing'; link.textContent = 'No picture found at this address'; link.removeAttribute('href'); };
    link.appendChild(img);
    if (item.note) { var note = document.createElement('span'); note.textContent = item.note; link.appendChild(note); }
    return link;
  }

  function show(field) {
    if (!field.name || field.closest('.empty-form') || !field.closest('.form-row')) return;
    var box = field.studioPreview, items = sourcesFor(field);
    var key = items.map(function (i) { return i.src; }).join('\n');
    if (box && box.dataset.key === key) return;
    if (box) { box.remove(); field.studioPreview = null; }
    if (!items.length) return;
    box = field.studioPreview = document.createElement('div');
    box.className = 'studio-preview'; box.dataset.key = key;
    items.forEach(function (item) { box.appendChild(picture(item)); });
    (field.closest('.flex-container') || field).insertAdjacentElement('afterend', box);
  }

  function scan(root) {
    root.querySelectorAll('.change-form .form-row input, .change-form .form-row textarea').forEach(show);
  }

  var timers = new WeakMap();
  document.addEventListener('input', function (e) {
    var field = e.target;
    if (field.type === 'file') return;
    clearTimeout(timers.get(field));
    timers.set(field, setTimeout(function () {
      show(field);
      var upload = field.form && field.form.elements[field.name.replace(/_url$/, '')];
      if (upload && upload !== field && upload.type === 'file') show(upload);
    }, 400));
  });
  document.addEventListener('change', function (e) { if (e.target.type === 'file') show(e.target); });
  document.addEventListener('formset:added', function (e) { scan(e.target); });
  scan(document);
})();
