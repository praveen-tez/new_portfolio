/* Particle iris intro. Points gather into an eye, the iris tracks the pointer, locks, and the pupil opens onto the page. */
(function () {
  var el = document.getElementById('loader'), seen = false, force = /[?&]intro/.test(location.search);
  if (!el) return;
  try { seen = sessionStorage.getItem('intro-seen'); } catch (e) {}
  var canvas = el.querySelector('canvas'), ctx = canvas.getContext && canvas.getContext('2d');
  if (!ctx || (!force && (seen || /[?&]static/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches))) { el.remove(); return; }

  var msg = el.querySelector('.ld-msg'), W, H, R, cx, cy, parts = [], start = null, done = false, locked = false;
  var look = { x: 0, y: 0 }, aim = { x: 0, y: 0 }, pointed = false;
  var CREAM = '233,225,207', GOLD = '217,184,74', RED = '208,58,64';

  function size() {
    var d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    R = Math.min(W * .2, H * .19, 150); cx = W / 2; cy = H * .44;
    build();
  }
  function add(kind, tx, ty, color, s) {
    var a = Math.random() * 6.283, far = Math.max(W, H) * (.3 + Math.random() * .6);
    parts.push({ k: kind, tx: tx, ty: ty, sx: Math.cos(a) * far, sy: Math.sin(a) * far, c: color, s: s, d: Math.random() * .35, p: Math.random() * 6.283 });
  }
  function build() {
    parts = [];
    var i, a, r, n = W < 700 ? .55 : 1;
    for (i = 0; i < 1500 * n; i++) {               /* iris fibres */
      a = Math.floor(Math.random() * 120) / 120 * 6.283 + (Math.random() - .5) * .02;
      r = R * (.34 + Math.pow(Math.random(), .8) * .62);
      add('fibre', Math.cos(a) * r, Math.sin(a) * r, r < R * .5 ? RED : (Math.random() < .75 ? GOLD : CREAM), .8 + Math.random() * 1.1);
    }
    for (i = 0; i < 260 * n; i++) { a = i / (260 * n) * 6.283; add('iris', Math.cos(a) * R, Math.sin(a) * R, CREAM, 2); }
    for (i = 0; i <= 420 * n; i++) {               /* eyelids */
      var u = i / (420 * n) * 2 - 1, y = Math.pow(1 - u * u, .85) * R * 1.28;
      add('lid', u * R * 2.35, -y + (Math.random() - .5) * 3, CREAM, 1.9);
      add('lid', u * R * 2.35, y + (Math.random() - .5) * 3, CREAM, 1.9);
    }
  }
  function ease(x) { return x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3); }

  function frame(now) {
    if (done) return;
    if (start === null) start = now;
    var t = (now - start) / 1000;
    if (!pointed && !locked) {                      /* look around on its own */
      aim.x = t < 1.05 ? -.5 : t < 1.4 ? .55 : t < 1.7 ? .1 : 0;
      aim.y = t < 1.05 ? -.1 : t < 1.4 ? .15 : t < 1.7 ? -.35 : 0;
    }
    if (t > 1.9 && !locked) { locked = true; aim.x = 0; aim.y = 0; msg.textContent = 'There you are'; el.classList.add('is-locked'); }
    look.x += (aim.x - look.x) * .14; look.y += (aim.y - look.y) * .14;
    var open = t < 2.45 ? 0 : Math.pow((t - 2.45) / .75, 3);   /* the pupil opens onto the page */
    var blink = 1 - Math.max(0, 1 - Math.abs(t - 1.5) / .11) * .96;
    var zoom = 1 + open * 7, ix = cx + look.x * R * .55, iy = cy + look.y * R * .4;

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#0b0c0e'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    var glow = ctx.createRadialGradient(ix, iy, R * .2, ix, iy, R * 1.9), lit = ease((t - .4) / .8) * blink;
    glow.addColorStop(0, 'rgba(' + RED + ',' + (.26 * lit) + ')'); glow.addColorStop(.35, 'rgba(' + GOLD + ',' + (.14 * lit) + ')'); glow.addColorStop(1, 'rgba(' + GOLD + ',0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], g = ease((t - p.d) / .8), iris = p.k !== 'lid';
      var ox = iris ? ix : cx, oy = iris ? iy : cy, spin = iris && locked ? Math.sin(t * 3 + p.p) * .012 : 0;
      var tx = p.tx * Math.cos(spin) - p.ty * Math.sin(spin), ty = p.tx * Math.sin(spin) + p.ty * Math.cos(spin);
      var x = (tx + (p.sx - tx) * (1 - g)) * (iris ? zoom : 1 + open * 2.4);
      var y = (ty + (p.sy - ty) * (1 - g)) * blink * (iris ? zoom : 1 + open * 2.4);
      var al = (.25 + .75 * g) * (.7 + .3 * Math.sin(t * 5 + p.p)) * (1 - Math.min(1, open * 1.1));
      if (p.k === 'fibre') {                        /* short strands pointing at the pupil */
        ctx.strokeStyle = 'rgba(' + p.c + ',' + al.toFixed(3) + ')'; ctx.lineWidth = p.s;
        ctx.beginPath(); ctx.moveTo(ox + x, oy + y); ctx.lineTo(ox + x * 1.12, oy + y * 1.12); ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(' + p.c + ',' + al.toFixed(3) + ')';
        ctx.fillRect(ox + x, oy + y, p.s, p.s);
      }
    }
    if (locked && !open) {                          /* a single ring closes on the pupil */
      var k = ease((t - 1.9) / .45);
      ctx.strokeStyle = 'rgba(' + CREAM + ',' + (1 - k * .55) + ')'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(ix, iy, R * (2 - k * 1.7), 0, 6.283); ctx.stroke();
    }
    if (open > 0) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(ix, iy, R * .3 + open * Math.hypot(W, H), 0, 6.283); ctx.fill();
      el.classList.add('is-opening');
    }
    if (t > 3.2) { finish(); return; }
    requestAnimationFrame(frame);
  }
  function follow(e) { if (locked) return; pointed = true; aim.x = (e.clientX / W - .5) * 2; aim.y = (e.clientY / H - .5) * 1.6; }
  function finish() {
    if (done) return;
    done = true; el.classList.add('is-done'); document.documentElement.style.overflow = '';
    removeEventListener('pointermove', follow); removeEventListener('keydown', finish); removeEventListener('resize', size);
    setTimeout(function () { el.remove(); }, 400);
  }

  el.hidden = false; document.documentElement.style.overflow = 'hidden';
  try { sessionStorage.setItem('intro-seen', '1'); } catch (e) {}
  size();
  addEventListener('resize', size); addEventListener('pointermove', follow); addEventListener('keydown', finish);
  el.addEventListener('click', finish);
  requestAnimationFrame(frame);
  setTimeout(finish, 4500); /* safety: never trap the page */
})();
