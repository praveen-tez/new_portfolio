/* Intro: a small iris reader checks you in. Greyscale like a near-infrared scanner, with the two boundary circles
   and the bit code that iris recognition really uses. Decorative: no camera, only the pointer is read. */
(function () {
  var el = document.getElementById('loader'), seen = false, force = /[?&]intro/.test(location.search);
  if (!el) return;
  try { seen = sessionStorage.getItem('intro-seen'); } catch (e) {}
  var canvas = el.querySelector('canvas'), ctx = canvas.getContext && canvas.getContext('2d');
  if (!ctx || (!force && (location.pathname !== '/' || location.hash || seen || /[?&]static/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches))) { el.remove(); return; }

  var msg = el.querySelector('.ld-msg'), words = {
    looking: el.dataset.looking, scanning: el.dataset.scanning, found: el.dataset.found
  };
  var W, H, R, cx, cy, iris, start = null, done = false;
  var look = { x: 0, y: 0 }, aim = { x: 0, y: 0 };
  var LINE = '214,224,230', RED = '232,72,80', GREEN = '92,201,140', INK = '#0a0b0d';
  var LOOK = .06, SCAN = .22, FOUND = .82, OPEN = 1.02, END = 1.2;   /* seconds */
  var bits = [], lastStage = null, audioCtx = null, scanBuffer = null, scanNodes = [];
  for (var n = 0; n < 192; n++) bits.push(Math.random() < .5);

  /* scanner sound: "Data scaner" from mixkit.co (free licence); the chime is generated */
  function getAudio() {
    if (audioCtx) return audioCtx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { audioCtx = new AC(); } catch (e) { return null; }
    return audioCtx;
  }
  /* browsers keep sound off until the visitor does something; tell them a tap or key press turns it on */
  var hint = null;
  function showHint() {
    if (hint || done) return;
    hint = document.createElement('p'); hint.className = 'ld-hint'; hint.setAttribute('aria-hidden', 'true');
    hint.textContent = 'Tap or press any key for sound';
    el.appendChild(hint);
  }
  function hideHint() { if (hint) { hint.remove(); hint = null; } }
  function unlockAudio() {
    var ac = getAudio();
    if (!ac) return;
    if (ac.state === 'running') { hideHint(); return; }
    ac.resume().then(function () {
      hideHint();
      if (!done && el.dataset.stage === 'scanning') { stopScanSound(); playScanSound(); }
    }).catch(function () {});
  }
  function stopScanSound() {
    scanNodes.forEach(function (n) { try { n.stop(); } catch (e) {} });
    scanNodes = [];
  }
  function playScanSound() {
    if (!force) return;
    var ac = getAudio();
    if (!ac || !scanBuffer) return;
    if (ac.state === 'suspended') ac.resume().catch(function () {});
    stopScanSound();
    var src = ac.createBufferSource(), gain = ac.createGain(), end = ac.currentTime + FOUND - SCAN;
    gain.gain.value = .35;
    gain.gain.setValueAtTime(.35, end - .15);
    gain.gain.linearRampToValueAtTime(0, end);
    src.buffer = scanBuffer; src.connect(gain); gain.connect(ac.destination);
    src.start(); src.stop(end);
    scanNodes.push(src);
  }
  /* fetched up front so it is ready by the time the scan starts */
  function loadScanSound() {
    var ac = getAudio();
    if (!ac) return;
    fetch('/assets/sounds/eye-scan.mp3')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(function (bytes) { return new Promise(function (ok, no) { ac.decodeAudioData(bytes, ok, no); }); })
      .then(function (buffer) {
        scanBuffer = buffer;
        if (!done && el.dataset.stage === 'scanning') playScanSound();
      }).catch(function () {});   /* no sound is fine, the eye still loads */
  }
  function playFoundSound() {
    if (!force) return;
    stopScanSound();
    var ac = getAudio();
    if (!ac) return;
    if (ac.state === 'suspended') ac.resume().catch(function () {});
    var now = ac.currentTime;
    [784, 1046.5].forEach(function (freq, idx) {
      var osc = ac.createOscillator(), gain = ac.createGain();
      var t0 = now + idx * 0.085;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.06, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t0); osc.stop(t0 + 0.25);
    });
  }

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(x) { x = clamp(x); return 1 - Math.pow(1 - x, 3); }
  function rgba(c, a) { return 'rgba(' + c + ',' + a.toFixed(3) + ')'; }
  function ring(r, a0, a1) { ctx.beginPath(); ctx.arc(cx, cy, r, a0 || 0, a1 === undefined ? 6.2832 : a1); ctx.stroke(); }

  /* smooth value noise that wraps around the circle */
  var grid = [];
  for (n = 0; n < 4096; n++) grid.push(Math.random());
  function noise(x, y, period) {
    var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    function at(i, j) { return grid[(((i % period) + period) % period * 57 + j * 131) & 4095]; }
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var top = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx, low = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx;
    return top + (low - top) * fy;
  }

  /* the iris texture is computed pixel by pixel once: radial fibres, collarette, crypts, soft outer edge */
  function drawIris(r, d) {
    var side = Math.ceil(r * 2.4 * d), c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = c.height = side;
    var img = g.createImageData(side, side), out = img.data, mid = side / 2, full = r * d;
    for (var y = 0; y < side; y++) {
      for (var x = 0; x < side; x++) {
        var dx = x - mid, dy = y - mid, q = Math.sqrt(dx * dx + dy * dy) / full, i = (y * side + x) * 4, v, a = 1;
        if (q > 1.18) continue;
        if (q > 1) { v = 38 - (q - 1) * 120; a = clamp((1.18 - q) / .18) * .8; }   /* dim white of the eye */
        else {
          var turn = (Math.atan2(dy, dx) / 6.2832 + .5) + (noise((Math.atan2(dy, dx) / 6.2832 + .5) * 14, q * 4, 14) - .5) * .012;
          var coarse = noise(turn * 28, q * 3, 28), fine = noise(turn * 96, q * 3.5, 96), hair = noise(turn * 220, q * 7, 220);
          v = 104 + (coarse - .5) * 78 + (fine - .5) * 104 + (hair - .5) * 66;
          var band = (q - .52 - (coarse - .5) * .13) / .045;
          v += 54 * Math.exp(-band * band);                                          /* collarette */
          var pit = noise(turn * 36, q * 9, 36);
          if (pit < .34 && q > .55 && q < .82) v -= (.34 - pit) * 170;                /* crypts */
          if (q < .48) v -= (.48 - q) * 90;
          v *= 1 - clamp((q - .82) / .18) * .62;                                      /* limbal ring */
          if (q > .965) v = v + (38 - v) * (q - .965) / .035;
        }
        v = v < 6 ? 6 : v > 235 ? 235 : v;
        out[i] = v * .93; out[i + 1] = v * .98; out[i + 2] = v; out[i + 3] = a * 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  function size() {
    var d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    R = Math.round(Math.max(64, Math.min(96, W * .21, H * .13)));
    cx = W / 2; cy = H * .43;
    iris = drawIris(R, d);
    msg.style.top = Math.round(cy + R * 1.72 + 22) + 'px';
  }

  function stageAt(t) { return t < LOOK ? 'waking' : t < SCAN ? 'looking' : t < FOUND ? 'scanning' : 'found'; }

  function frame(now) {
    if (done) return;
    if (start === null) start = now;
    var t = (now - start) / 1000, stage = stageAt(t), scan = clamp((t - SCAN) / (FOUND - .1 - SCAN)), ok = stage === 'found';
    if (el.dataset.stage !== stage) {
      el.dataset.stage = stage;
      if (words[stage]) msg.textContent = words[stage];
      if (stage === 'scanning') playScanSound();
      else if (stage === 'found') playFoundSound();
    }
    if (stage === 'scanning') msg.textContent = words.scanning + ' ' + Math.min(99, Math.max(1, Math.round(scan * 100))) + '%';

    var shown = ease(t / .6), locked = ease((t - SCAN) / .45), tone = ok ? GREEN : RED;
    if (stage === 'scanning' || ok) { aim.x = aim.y = 0; }
    look.x += (aim.x - look.x) * .08; look.y += (aim.y - look.y) * .08;
    var ix = cx + look.x * R * .11, iy = cy + look.y * R * .08;
    var pupil = R * (.37 - .07 * locked + Math.sin(t * 3.1) * .006);

    ctx.globalAlpha = 1; ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H);

    /* the eye */
    ctx.save();
    ctx.globalAlpha = shown;
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.18, 0, 6.2832); ctx.clip();
    ctx.drawImage(iris, ix - R * 1.2, iy - R * 1.2, R * 2.4, R * 2.4);
    var hole = ctx.createRadialGradient(ix, iy, pupil * .9, ix, iy, pupil * 1.08);
    hole.addColorStop(0, '#030304'); hole.addColorStop(1, 'rgba(3,3,4,0)');
    ctx.fillStyle = hole; ctx.beginPath(); ctx.arc(ix, iy, pupil * 1.08, 0, 6.2832); ctx.fill();
    ctx.fillStyle = 'rgba(236,240,244,.92)'; ctx.beginPath(); ctx.arc(ix - pupil * .42, iy - pupil * .38, R * .028, 0, 6.2832); ctx.fill();
    if (stage === 'scanning') {                          /* the reading line, over the eye only */
      var pass = scan < .5 ? scan * 2 : 2 - scan * 2, sy = cy - R * 1.1 + R * 2.2 * pass, dir = scan < .5 ? -1 : 1;
      var trail = ctx.createLinearGradient(0, sy, 0, sy + dir * R * .5);
      trail.addColorStop(0, rgba(RED, .3)); trail.addColorStop(1, rgba(RED, 0));
      ctx.fillStyle = trail; ctx.fillRect(cx - R * 1.2, Math.min(sy, sy + dir * R * .5), R * 2.4, R * .5);
      ctx.fillStyle = rgba(RED, 1); ctx.fillRect(cx - R * 1.2, sy - .75, R * 2.4, 1.5);
    }
    ctx.restore();

    /* the two boundaries the reader has found */
    if (t > SCAN) {
      ctx.setLineDash([3, 5]); ctx.lineDashOffset = -t * 14; ctx.lineWidth = 1; ctx.strokeStyle = rgba(tone, .95 * locked);
      ctx.beginPath(); ctx.arc(ix, iy, pupil * 1.03, 0, 6.2832); ctx.stroke();
      ctx.beginPath(); ctx.arc(ix, iy, R * .985, 0, 6.2832); ctx.stroke();
      ctx.setLineDash([]);
    }

    /* instrument: a graduated ring, two turning arcs and four sighting marks */
    ctx.lineWidth = 1; ctx.strokeStyle = rgba(LINE, .28 * shown); ring(R * 1.3);
    for (var i = 0; i < 72; i++) {
      var a = i / 72 * 6.2832, long = i % 6 ? .035 : .08;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R * 1.3, cy + Math.sin(a) * R * 1.3); ctx.lineTo(cx + Math.cos(a) * R * (1.3 + long), cy + Math.sin(a) * R * (1.3 + long)); ctx.stroke();
    }
    var spin = ok ? 0 : t * .9, grip = R * (1.55 - .06 * locked + (1 - shown) * .35);
    ctx.lineWidth = 1.5; ctx.strokeStyle = ok ? rgba(GREEN, .9) : rgba(LINE, .6 * shown);
    ring(grip, spin, spin + 1.1); ring(grip, spin + 3.1416, spin + 4.2416);
    ctx.strokeStyle = rgba(LINE, .5 * shown); ctx.lineWidth = 1;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (s) {
      ctx.beginPath(); ctx.moveTo(cx + s[0] * R * 1.62, cy + s[1] * R * 1.62); ctx.lineTo(cx + s[0] * R * 1.76, cy + s[1] * R * 1.76); ctx.stroke();
    });
    if (t > SCAN) {
      ctx.lineWidth = 2.5; ctx.strokeStyle = rgba(tone, 1);
      ring(R * 1.3, -1.5708, -1.5708 + 6.2832 * (ok ? 1 : scan));
    }

    /* the iris code being written, bit by bit */
    var cols = 48, cell = Math.min(5, W * .8 / cols), left = cx - cols * cell / 2, top = cy + R * 1.72 + 62;
    var filled = ok ? cols : Math.floor(scan * cols);
    for (var c = 0; c < cols; c++) {
      for (var row = 0; row < 4; row++) {
        ctx.fillStyle = c < filled ? rgba(ok ? GREEN : LINE, bits[c * 4 + row] ? .85 : .16) : rgba(LINE, .07 * shown);
        ctx.fillRect(left + c * cell, top + row * cell, cell - 1.5, cell - 1.5);
      }
    }

    if (t > OPEN) el.style.opacity = 1 - ease((t - OPEN) / (END - OPEN));
    if (t > END) { finish(); return; }
    requestAnimationFrame(frame);
  }

  function follow(e) { pointed(e.clientX, e.clientY); }
  function pointed(x, y) { aim.x = (x / W - .5) * 2; aim.y = (y / H - .5) * 2; }
  function finish() {
    if (done) return;
    done = true; stopScanSound(); el.style.opacity = ''; el.classList.add('is-done'); document.documentElement.style.overflow = '';
    removeEventListener('pointermove', follow); ['pointerdown', 'pointerup', 'click', 'touchend', 'keydown'].forEach(function (ev) { removeEventListener(ev, unlockAudio); }); removeEventListener('resize', size); removeEventListener('keydown', skipKey);
    setTimeout(function () { el.remove(); }, 400);
  }

  el.hidden = false; document.documentElement.style.overflow = 'hidden';
  /* a visitor in a hurry can leave the intro at any time: the Skip button, or the Escape / Enter / Space keys */
  var skip = document.createElement('button');
  skip.type = 'button'; skip.className = 'ld-skip'; skip.textContent = 'Skip intro';
  skip.style.cssText = 'position:absolute;right:20px;bottom:20px;z-index:2;padding:9px 16px;border:1px solid rgba(214,224,230,.28);border-radius:999px;background:rgba(10,11,13,.55);color:rgba(214,224,230,.85);font:500 12px/1 "IBM Plex Mono",ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;cursor:pointer';
  skip.addEventListener('click', function () { finish(); });
  el.appendChild(skip);
  function skipKey(e) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finish(); } }
  addEventListener('keydown', skipKey);
  try { sessionStorage.setItem('intro-seen', '1'); } catch (e) {}
  if (force) { unlockAudio(); loadScanSound(); }
  size();
  addEventListener('resize', size); addEventListener('pointermove', follow); if (force) ['pointerdown', 'pointerup', 'click', 'touchend', 'keydown'].forEach(function (ev) { addEventListener(ev, unlockAudio); });
  requestAnimationFrame(frame);
  setTimeout(finish, 1800); /* safety: never trap the page */
})();
