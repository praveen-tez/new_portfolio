/* customizer.js — visitor-facing theme customiser (colours + fonts).
   Part 1 runs immediately (no flash); part 2 builds the floating button + panel. */
(function () {
  var KEY = 'fx-theme-v1', root = document.documentElement;
  var PRESETS = {
    sapphire: { n: 'Sapphire', ink: '#060912', panel: '#0c1220', panel2: '#121a2b', text: '#eef2fb', mute: '#93a0b8', a: '#4f8cff', b: '#22d3ee', c: '#7c5cff' },
    ember:    { n: 'Ember',    ink: '#07090b', panel: '#0e1316', panel2: '#141b1f', text: '#f4f0e8', mute: '#98a1a4', a: '#ff7a59', b: '#ffc15e', c: '#3fd0c0' },
    orchid:   { n: 'Orchid',   ink: '#0a0710', panel: '#130d1c', panel2: '#1a1226', text: '#f3eefb', mute: '#a395b8', a: '#b36bff', b: '#ff7bd5', c: '#5b7bff' },
    emerald:  { n: 'Emerald',  ink: '#050c0a', panel: '#0a1512', panel2: '#10201b', text: '#eef7f2', mute: '#8fa89d', a: '#2ee59d', b: '#e8f26b', c: '#14b8a6' },
    mono:     { n: 'Mono',     ink: '#0a0a0a', panel: '#131313', panel2: '#1b1b1b', text: '#f4f4f4', mute: '#9a9a9a', a: '#f2f2f2', b: '#a8adb3', c: '#6b7078' }
  };
  var FONTS = {
    grotesk:  { n: 'Space Grotesk + DM Sans',  d: "'Space Grotesk'", b: "'DM Sans'",           q: 'Space+Grotesk:wght@400;500;600;700&family=DM+Sans:wght@400;500;600' },
    sora:     { n: 'Sora + Instrument Sans',   d: "'Sora'",          b: "'Instrument Sans'",   q: 'Sora:wght@400;600;700&family=Instrument+Sans:wght@400;500;600' },
    outfit:   { n: 'Outfit + Manrope',         d: "'Outfit'",        b: "'Manrope'",           q: 'Outfit:wght@400;500;600;700&family=Manrope:wght@400;500;600' },
    serif:    { n: 'Playfair Display + Inter', d: "'Playfair Display'", b: "'Inter'",          q: 'Playfair+Display:wght@500;600;700&family=Inter:wght@400;500;600' },
    unbound:  { n: 'Unbounded + Inter',        d: "'Unbounded'",     b: "'Inter'",             q: 'Unbounded:wght@400;500;600&family=Inter:wght@400;500;600' },
    syne:     { n: 'Syne + Poppins (original)', d: "'Syne'",         b: "'Poppins'",           q: 'Syne:wght@500;600;700&family=Poppins:wght@400;500;600' }
  };
  var state = { preset: 'sapphire', font: 'grotesk', a: null, b: null };
  try { var saved = JSON.parse(localStorage.getItem(KEY)); if (saved) for (var k in saved) state[k] = saved[k]; } catch (e) {}

  function rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function lum(h) { var c = rgb(h).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
  function shade(h, f) { return '#' + rgb(h).map(function (v) { return ('0' + Math.max(0, Math.min(255, Math.round(v * f))).toString(16)).slice(-2); }).join(''); }
  function loadFont(f) {
    if (f.q && !document.querySelector('link[data-fx-font="' + f.q + '"]')) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.setAttribute('data-fx-font', f.q);
      l.href = 'https://fonts.googleapis.com/css2?family=' + f.q + '&display=swap'; document.head.appendChild(l);
    }
  }
  function apply() {
    var p = PRESETS[state.preset] || PRESETS.sapphire, f = FONTS[state.font] || FONTS.grotesk, s = root.style;
    var a = state.a || p.a, b = state.b || p.b;
    s.setProperty('--fx-ink', p.ink); s.setProperty('--fx-panel', p.panel); s.setProperty('--fx-panel2', p.panel2);
    s.setProperty('--fx-text', p.text); s.setProperty('--fx-mute', p.mute);
    s.setProperty('--fx-violet', a); s.setProperty('--fx-ice', b); s.setProperty('--fx-amber', b); s.setProperty('--fx-teal', p.c);
    s.setProperty('--fx-a', rgb(a).join(',')); s.setProperty('--fx-b', rgb(b).join(',')); s.setProperty('--fx-c', rgb(p.c).join(','));
    s.setProperty('--fx-bgl', rgb(shade(p.panel, 1.05)).join(','));
    s.setProperty('--fx-on', lum(a) > .35 ? '#04101c' : '#ffffff');
    s.setProperty('--fx-display', f.d + ',system-ui,sans-serif'); s.setProperty('--fx-body', f.b + ',system-ui,sans-serif');
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = p.ink;
    loadFont(f); window.dispatchEvent(new Event('fx-theme'));
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  var fresh = !localStorage.getItem(KEY);
  if (!fresh) apply();                       // default look comes straight from CSS

  document.addEventListener('DOMContentLoaded', function () {
    var css = document.createElement('style');
    css.textContent =
      '.fxc-fab{position:fixed;right:20px;bottom:20px;z-index:9998;width:52px;height:52px;border-radius:50%;border:1px solid var(--fx-line2);cursor:pointer;display:grid;place-items:center;color:var(--fx-on);background:linear-gradient(135deg,var(--fx-violet),var(--fx-ice));box-shadow:0 14px 34px -10px rgba(var(--fx-a),.8);transition:transform .3s cubic-bezier(.16,1,.3,1)}' +
      '.fxc-fab:hover{transform:scale(1.08) rotate(-8deg)}.fxc-fab svg{width:24px;height:24px}' +
      '.fxc-panel{position:fixed;right:20px;bottom:84px;z-index:9998;width:min(320px,calc(100vw - 32px));max-height:min(78vh,620px);overflow:auto;padding:18px;border-radius:22px;background:rgba(var(--fx-bgl),.92);border:1px solid var(--fx-line2);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);box-shadow:0 30px 80px -20px rgba(0,0,0,.85);color:var(--fx-text);font:14px var(--fx-body);opacity:0;pointer-events:none;transform:translateY(12px) scale(.98);transition:opacity .25s,transform .3s cubic-bezier(.16,1,.3,1)}' +
      '.fxc-panel.open{opacity:1;pointer-events:auto;transform:none}.fxc-panel h3{margin:0 0 4px;font:600 16px var(--fx-display)}.fxc-panel p{margin:0 0 14px;color:var(--fx-mute);font-size:12.5px}' +
      '.fxc-row{margin:14px 0 6px;font-size:12px;color:var(--fx-mute)}.fxc-sw{display:flex;flex-wrap:wrap;gap:8px}' +
      '.fxc-sw button{width:44px;height:44px;border-radius:14px;border:2px solid transparent;cursor:pointer;padding:0;background:var(--g);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)}' +
      '.fxc-sw button[aria-pressed=true]{border-color:var(--fx-text)}' +
      '.fxc-pick{display:flex;gap:10px}.fxc-pick label{flex:1;font-size:12px;color:var(--fx-mute);display:flex;flex-direction:column;gap:6px}.fxc-pick input{width:100%;height:38px;padding:0;border:1px solid var(--fx-line2);border-radius:10px;background:none;cursor:pointer}' +
      '.fxc-panel select{width:100%;padding:10px 12px;border-radius:12px;background:var(--fx-panel2);color:var(--fx-text);border:1px solid var(--fx-line2);font:inherit}' +
      '.fxc-reset{margin-top:16px;width:100%;padding:10px;border-radius:12px;border:1px solid var(--fx-line2);background:transparent;color:var(--fx-text);cursor:pointer;font:inherit}.fxc-reset:hover{background:rgba(255,255,255,.07)}' +
      '@media(max-width:768px){.fxc-fab{bottom:88px;right:14px}.fxc-panel{bottom:150px;right:14px}}@media(prefers-reduced-motion:reduce){.fxc-fab,.fxc-panel{transition:none}}';
    document.head.appendChild(css);

    var fab = document.createElement('button'); fab.className = 'fxc-fab'; fab.type = 'button';
    fab.setAttribute('aria-label', 'Customise colours and fonts'); fab.setAttribute('aria-expanded', 'false');
    fab.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-.9-.6-1.3-.6-2.1 0-.9.7-1.5 1.6-1.5H17a4 4 0 0 0 4-4C21 7 17 3 12 3z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="15.5" cy="8" r="1"/></svg>';
    var panel = document.createElement('div'); panel.className = 'fxc-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Theme customiser');
    var sw = Object.keys(PRESETS).map(function (k) {
      var p = PRESETS[k]; return '<button type="button" data-p="' + k + '" aria-label="' + p.n + '" title="' + p.n + '" style="--g:linear-gradient(135deg,' + p.a + ',' + p.b + ')"></button>';
    }).join('');
    var opts = Object.keys(FONTS).map(function (k) { return '<option value="' + k + '">' + FONTS[k].n + '</option>'; }).join('');
    panel.innerHTML = '<h3>Make it yours</h3><p>Pick a palette, tweak the accents, change the fonts. Saved on this device.</p>' +
      '<div class="fxc-row">Palette</div><div class="fxc-sw">' + sw + '</div>' +
      '<div class="fxc-row">Accent colours</div><div class="fxc-pick"><label>Main<input type="color" id="fxc-a"></label><label>Second<input type="color" id="fxc-b"></label></div>' +
      '<div class="fxc-row">Fonts</div><select id="fxc-font" aria-label="Font pairing">' + opts + '</select>' +
      '<button type="button" class="fxc-reset">Reset to default</button>';
    document.body.appendChild(panel); document.body.appendChild(fab);

    var inA = panel.querySelector('#fxc-a'), inB = panel.querySelector('#fxc-b'), sel = panel.querySelector('#fxc-font');
    function sync() {
      var p = PRESETS[state.preset] || PRESETS.sapphire;
      inA.value = state.a || p.a; inB.value = state.b || p.b; sel.value = state.font;
      panel.querySelectorAll('.fxc-sw button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.p === state.preset && !state.a && !state.b)); });
    }
    function commit() { apply(); save(); sync(); }
    panel.querySelectorAll('.fxc-sw button').forEach(function (b) { b.addEventListener('click', function () { state.preset = b.dataset.p; state.a = state.b = null; commit(); }); });
    inA.addEventListener('input', function () { state.a = inA.value; commit(); });
    inB.addEventListener('input', function () { state.b = inB.value; commit(); });
    sel.addEventListener('change', function () { state.font = sel.value; commit(); });
    panel.querySelector('.fxc-reset').addEventListener('click', function () {
      state = { preset: 'sapphire', font: 'grotesk', a: null, b: null }; try { localStorage.removeItem(KEY); } catch (e) {}
      ['--fx-ink', '--fx-panel', '--fx-panel2', '--fx-text', '--fx-mute', '--fx-violet', '--fx-ice', '--fx-amber', '--fx-teal', '--fx-a', '--fx-b', '--fx-c', '--fx-bgl', '--fx-on', '--fx-display', '--fx-body'].forEach(function (v) { root.style.removeProperty(v); });
      window.dispatchEvent(new Event('fx-theme')); sync();
    });
    function toggle(open) { panel.classList.toggle('open', open); fab.setAttribute('aria-expanded', String(open)); }
    fab.addEventListener('click', function () { toggle(!panel.classList.contains('open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
    document.addEventListener('click', function (e) { if (!panel.contains(e.target) && !fab.contains(e.target)) toggle(false); });
    sync();
  });
})();
