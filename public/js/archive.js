(function () {
  const form = document.querySelector('.arch-bar');
  if (!form) return;
  const search = form.querySelector('input');
  const industry = form.querySelector('select');
  const clear = form.querySelector('[type=reset]');
  const count = form.querySelector('[data-shown]');
  const empty = document.querySelector('.arch-empty');
  const entries = [...document.querySelectorAll('.arch-entry')];
  const archive = document.querySelector('#archive');
  const views = form.querySelectorAll('[data-layout]');
  const normalize = value => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const keywords = entries.map(entry => normalize(entry.dataset.keywords + ' ' + entry.innerText));
  function apply() {
    const query = search.value.trim().toLowerCase();
    const filter = industry.value;
    const terms = normalize(query).split(' ');
    let shown = 0;
    for (const [index, entry] of entries.entries()) {
      entry.hidden = (filter !== 'all' && entry.dataset.category !== filter) ||
        !terms.every(term => keywords[index].includes(term));
      if (!entry.hidden) shown++;
    }
    count.textContent = shown;
    empty.hidden = shown !== 0;
    clear.hidden = !search.value && filter === 'all';
    const url = new URL(location.href);
    url.hash = filter === 'all' ? '' : filter;
    if (archive.dataset.layout === 'list') url.searchParams.set('view', 'list');
    else url.searchParams.delete('view');
    if (query) url.searchParams.set('q', search.value);
    else url.searchParams.delete('q');
    history.replaceState(history.state, '', url);
  }
  function layout(mode) {
    archive.dataset.layout = mode;
    views.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.layout === mode)));
  }
  views.forEach(button => button.addEventListener('click', () => {
    layout(button.dataset.layout);
    apply();
  }));
  function load() {
    layout(new URLSearchParams(location.search).get('view') === 'list' ? 'list' : 'files');
    search.value = new URLSearchParams(location.search).get('q') || '';
    industry.value = location.hash.slice(1);
    if (!industry.value) industry.value = 'all';
    apply();
  }
  form.hidden = false;
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('input', apply);
  form.addEventListener('reset', () => { search.focus(); requestAnimationFrame(apply); });
  window.addEventListener('pageshow', load);
  window.addEventListener('hashchange', load);
  load();
})();
