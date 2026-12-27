/* The room is optional. Keep links to the thread board and Works until the first frame. */
const root = document.querySelector('[data-inv-canvas]');
const dataEl = document.getElementById('inv-data');
const stage = root?.closest('.inv-stage');
function fallback() {
  stage.classList.remove('ready');
  stage.querySelector('.inv-loading p').textContent = 'The 3D room is unavailable on this device.';
}
if (root && dataEl) (async () => {
  const cases = JSON.parse(dataEl.textContent || '[]');
  const panel = document.querySelector('[data-inv-panel]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- the case file (side panel) ---- */
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const hint = stage.querySelector('[data-inv-hint]');
  const prompt = hint.textContent;
  let focusIdx = -1;
  if (!cases.length) return fallback();
  function closePanel() {
    panel.hidden = true;
    focusIdx = -1;
    hint.textContent = prompt;
    root.focus({preventScroll:true});
  }
  function showPanel(c) {
    panel.replaceChildren();
    const close = el('button', 'p-close', 'Close'); close.type = 'button'; close.addEventListener('click', closePanel);
    panel.append(close, el('p', 'p-no', 'Case ' + c.no + ' · ' + c.category), el('h2', '', c.title));
    if (c.tagline) panel.append(el('p', 'p-lead', c.tagline));
    const role = c.facts.find(([key]) => key === 'Role');
    if (role) panel.append(el('p', 'p-role', role[1]));
    const act = el('div', 'p-actions');
    if (c.link) { const a = el('a', 'is-main', 'Read case file →'); a.href = c.link; act.append(a); }
    if (c.external) { const a = el('a', '', 'Live site'); a.href = c.external; a.target = '_blank'; a.rel = 'noopener'; act.append(a); }
    panel.append(act); panel.hidden = false; panel.scrollTop = 0;
  }

  let THREE;
  try { THREE = await import('/vendor/three/three.module.js'); } catch { return fallback(); }
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); } catch { return fallback(); }
  renderer.domElement.addEventListener('webglcontextlost', () => {renderer.setAnimationLoop(null); fallback();});
  try {
    await Promise.race([
      Promise.all(['600 40px Syne', '500 22px Inter'].map((f) => document.fonts.load(f))),
      new Promise((r) => setTimeout(r, 1500)),
    ]);
  } catch {}

  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  root.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070a);
  scene.fog = new THREE.FogExp2(0x05070a, 0.018);
  const cam = new THREE.PerspectiveCamera(56, 1, 0.1, 60);

  const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();   /* the same room every visit */
  function mkTex(w, h, draw, repeat) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    return t;
  }
  const box = (w, h, d, mat, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); (parent || scene).add(m); return m; };
  const std = (color, r = 0.8, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: r, ...extra });

  /* ---- the room: an interrogation room (block walls, steel table, tube lights) with the evidence wall at the back ---- */
  const FLOOR = -3.2, CEIL = 6.8, BACK = -6.2, LEFT = -9, RIGHT = 9, FRONT = 5;
  const blocks = mkTex(512, 512, (g, w, h) => {
    g.fillStyle = '#5c6a76'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) for (let c = -1; c < 5; c++) {
      const x = c * 128 + (r % 2 ? 64 : 0), s = 108 + Math.floor(rnd() * 22);
      g.fillStyle = 'rgb(' + (s - 14) + ',' + (s - 2) + ',' + (s + 12) + ')'; g.fillRect(x + 3, r * 64 + 3, 122, 58);
      for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(0,0,0,' + rnd() * 0.12 + ')'; g.fillRect(x + 3 + rnd() * 120, r * 64 + 3 + rnd() * 56, 2 + rnd() * 6, 2); }
    }
  }, [4, 3]);
  const tiles = mkTex(512, 512, (g, w, h) => {
    g.fillStyle = '#3d4852'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const s = 52 + rnd() * 10; g.fillStyle = 'rgb(' + s + ',' + (s + 8) + ',' + (s + 16) + ')'; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); }
    for (let k = 0; k < 600; k++) { g.fillStyle = 'rgba(255,255,255,' + rnd() * 0.04 + ')'; g.fillRect(rnd() * w, rnd() * h, 3, 3); }
  }, [5, 4]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(RIGHT - LEFT, FRONT - BACK), new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.38, metalness: 0.15 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, FLOOR, (FRONT + BACK) / 2); scene.add(floor);
  const blockMat = () => new THREE.MeshStandardMaterial({ map: blocks, roughness: 0.9 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(RIGHT - LEFT, CEIL - FLOOR), blockMat()); back.position.set(0, (CEIL + FLOOR) / 2, BACK); scene.add(back);
  const left = new THREE.Mesh(new THREE.PlaneGeometry(FRONT - BACK, CEIL - FLOOR), blockMat()); left.rotation.y = Math.PI / 2; left.position.set(LEFT, (CEIL + FLOOR) / 2, (FRONT + BACK) / 2); scene.add(left);
  const right = new THREE.Mesh(new THREE.PlaneGeometry(FRONT - BACK, CEIL - FLOOR), blockMat()); right.rotation.y = -Math.PI / 2; right.position.set(RIGHT, (CEIL + FLOOR) / 2, (FRONT + BACK) / 2); scene.add(right);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(RIGHT - LEFT, FRONT - BACK), std(0x20282e, 1)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, CEIL, (FRONT + BACK) / 2); scene.add(ceil);
  /* tube-light panels in the ceiling */
  const panelMat = new THREE.MeshBasicMaterial({ color: 0xe6f0ff });
  [[-4, -4], [4, -4], [-4, 0.5], [4, 0.5], [0, -1.8]].forEach(([x, z]) => box(2.6, 0.06, 1.1, panelMat, x, CEIL - 0.03, z));
  const tube1 = new THREE.PointLight(0xcfe0ff, 24, 0, 1.7); tube1.position.set(-4, CEIL - 0.6, -2); scene.add(tube1);
  const tube2 = new THREE.PointLight(0xcfe0ff, 24, 0, 1.7); tube2.position.set(4, CEIL - 0.6, -2); scene.add(tube2);
  /* one-way mirror in the right-hand wall */
  const mirrorGlass = mkTex(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#26384a'); gr.addColorStop(0.5, '#0f1822'); gr.addColorStop(1, '#2b3f52'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const mirror = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.4), new THREE.MeshStandardMaterial({ map: mirrorGlass, roughness: 0.1, metalness: 0.8 })); mirror.rotation.y = -Math.PI / 2; mirror.position.set(RIGHT - 0.03, 1.6, 0.4); scene.add(mirror);
  const mf = std(0x14181b, 0.5);
  box(0.12, 0.18, 4.6, mf, RIGHT - 0.06, 2.85, 0.4); box(0.12, 0.18, 4.6, mf, RIGHT - 0.06, 0.35, 0.4); box(0.12, 2.6, 0.18, mf, RIGHT - 0.06, 1.6, -1.8); box(0.12, 2.6, 0.18, mf, RIGHT - 0.06, 1.6, 2.6);

  /* ---- the evidence wall on the back wall: dark grid paper ---- */
  const BZ = BACK + 0.06, BW = 16.2, BH = 8.6, BY = 2.05;
  const gridWall = mkTex(512, 512, (g, w, h) => {
    g.fillStyle = '#1c2325'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { g.fillStyle = 'rgba(' + (rnd() < 0.5 ? '0,0,0,' : '120,140,150,') + rnd() * 0.07 + ')'; g.fillRect(rnd() * w, rnd() * h, 3 + rnd() * 24, 3 + rnd() * 10); }
    g.strokeStyle = 'rgba(214,228,236,0.30)'; g.lineWidth = 1.5;
    for (let i = 0; i <= w; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  }, [BW / 4, BH / 4]);
  const boardM = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshStandardMaterial({ map: gridWall, roughness: 1 })); boardM.position.set(0, BY, BZ); scene.add(boardM);
  const wood = std(0x2a1a0e, 0.55);
  box(BW + 0.3, 0.2, 0.2, wood, 0, BY + BH / 2 + 0.1, BZ + 0.08); box(0.2, BH + 0.2, 0.2, wood, -BW / 2 - 0.1, BY, BZ + 0.08); box(0.2, BH + 0.2, 0.2, wood, BW / 2 + 0.1, BY, BZ + 0.08);

  /* the big map in the middle, lit by the hanging lamp */
  const mapTex = mkTex(1024, 704, (g, w, h) => {
    g.fillStyle = '#ece6d6'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(160,150,125,0.4)'; g.lineWidth = 1;
    for (let i = 0; i <= w; i += 52) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); }
    for (let j = 0; j <= h; j += 52) { g.beginPath(); g.moveTo(0, j); g.lineTo(w, j); g.stroke(); }
    for (let i = 0; i < 60; i++) {
      let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < 4; s++) { const nx = x + (rnd() - 0.5) * 380, ny = y + (rnd() - 0.5) * 280; g.quadraticCurveTo((x + nx) / 2 + (rnd() - 0.5) * 110, (y + ny) / 2 + (rnd() - 0.5) * 110, nx, ny); x = nx; y = ny; }
      g.strokeStyle = 'rgba(122,92,48,' + (0.4 + rnd() * 0.4) + ')'; g.lineWidth = 1 + rnd() * 2; g.stroke();
    }
    g.fillStyle = '#222323'; g.fillRect(180, 212, 664, 270);
    g.textAlign = 'center';
    g.fillStyle = '#f2e7ce'; g.font = '700 82px Syne, sans-serif'; g.fillText('Agent TEZ', 512, 345);
    g.fillStyle = '#efd076'; g.font = '600 32px Inter, sans-serif'; g.fillText('CASE MAP   /   ' + cases.length + ' FILES', 512, 418);
  });
  const mapMat = new THREE.MeshStandardMaterial({ map: mapTex, roughness: 0.9 }); mapMat.emissive = new THREE.Color(0xffffff); mapMat.emissiveMap = mapTex; mapMat.emissiveIntensity = 0.18;
  const mapMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 3.37), mapMat); mapMesh.position.set(0, 1.95, BZ + 0.04); mapMesh.rotation.z = -0.012; scene.add(mapMesh);

  /* the hanging lamp and its beam */
  const lampPos = new THREE.Vector3(0, 5.25, BZ + 1.6);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, CEIL - lampPos.y, 6), new THREE.MeshBasicMaterial({ color: 0xcfd6dc })); cord.position.set(lampPos.x, (CEIL + lampPos.y) / 2, lampPos.z); scene.add(cord);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.42, 32, 1, true), std(0x1d2a28, 0.4, { side: THREE.DoubleSide, metalness: 0.3 })); shade.position.copy(lampPos).add(new THREE.Vector3(0, 0.1, 0)); scene.add(shade);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.46, 28), new THREE.MeshBasicMaterial({ color: 0xf4f8ff })); glow.rotation.x = Math.PI / 2; glow.position.copy(lampPos).add(new THREE.Vector3(0, -0.1, 0)); scene.add(glow);
  const beam = new THREE.SpotLight(0xdbe8ff, 22, 0, 0.62, 0.65, 2); beam.position.copy(lampPos).add(new THREE.Vector3(0, -0.2, 0));
  const beamT = new THREE.Object3D(); beamT.position.set(0, 1.9, BZ); scene.add(beamT); beam.target = beamT; scene.add(beam);

  /* the desk along the wall: laptop, lamp, mug, books, paper stacks (a warm pool of light on the left) */
  const DY = -1.95, DZ = BZ + 0.75;
  box(15.4, 0.16, 1.3, std(0x3a2616, 0.5), 0, DY, DZ); box(15.4, DY - FLOOR, 0.1, std(0x120d08, 0.8), 0, (DY + FLOOR) / 2, DZ + 0.55);
  const laptop = box(1.2, 0.05, 0.85, std(0x15171a, 0.4, { metalness: 0.6 }), -4.6, DY + 0.11, DZ + 0.1); const screen = box(1.2, 0.8, 0.04, std(0x0b0d10, 0.3), -4.6, DY + 0.52, DZ - 0.3); screen.rotation.x = -0.18;
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.3, 20), std(0x23262b, 0.4)); mug.position.set(-3.1, DY + 0.23, DZ + 0.2); scene.add(mug);
  [[-6.2, 0.1, 0xd9c48d, 0.2], [-6.15, 0.18, 0xcdb67a, -0.1], [3.6, 0.1, 0xe8e2d2, 0.1], [3.7, 0.19, 0xdcd5c2, -0.08], [4.4, 0.1, 0xe8e2d2, 0.2]].forEach(([x, dy, col, ry]) => { const b = box(1.1, 0.09, 0.8, std(col, 0.9), x, DY + dy, DZ); b.rotation.y = ry; });
  const dlBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.07, 18), std(0x15171a, 0.4, { metalness: 0.5 })); dlBase.position.set(-7.2, DY + 0.11, DZ); scene.add(dlBase);
  box(0.04, 0.9, 0.04, std(0x15171a, 0.4, { metalness: 0.5 }), -7.2, DY + 0.55, DZ).rotation.z = 0.15;
  const dlShade = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.32, 24, 1, true), std(0x15221f, 0.4, { side: THREE.DoubleSide })); dlShade.position.set(-7.12, DY + 1.05, DZ + 0.05); dlShade.rotation.x = Math.PI; scene.add(dlShade);
  const deskLamp = new THREE.PointLight(0xffb870, 12, 0, 1.6); deskLamp.position.set(-7.05, DY + 0.95, DZ + 0.2); scene.add(deskLamp);
  const dlBulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe2b8 })); dlBulb.position.copy(deskLamp.position); scene.add(dlBulb);

  /* ---- the interrogation table and two chairs, in front ---- */
  const steel = std(0x2b3036, 0.35, { metalness: 0.7 });
  const TY = -2.05, TZ = 0.4;
  box(3.4, 0.1, 1.7, steel, 0, TY, TZ);
  [[-1.55, -0.7], [1.55, -0.7], [-1.55, 0.7], [1.55, 0.7]].forEach(([x, z]) => box(0.09, TY - FLOOR, 0.09, steel, x, (TY + FLOOR) / 2, TZ + z));
  const chairM = std(0xaab4bd, 0.3, { metalness: 0.85 });
  function chair(x, ry) {
    const c = new THREE.Group(); c.position.set(x, FLOOR, TZ); c.rotation.y = ry;
    box(0.95, 0.07, 0.95, chairM, 0, 1.0, 0, c); box(0.95, 0.9, 0.06, chairM, 0, 1.55, -0.45, c);
    [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].forEach(([lx, lz]) => box(0.06, 1.0, 0.06, chairM, lx, 0.5, lz, c));
    scene.add(c);
  }
  chair(-2.6, Math.PI / 2); chair(2.6, -Math.PI / 2);

  /* ---- light ---- */
  scene.add(new THREE.AmbientLight(0x8a9cb4, 0.85));
  const dustN = 380, dp = new Float32Array(dustN * 3);
  for (let i = 0; i < dustN; i++) { dp[i * 3] = -6 + rnd() * 12; dp[i * 3 + 1] = FLOOR + rnd() * 9; dp[i * 3 + 2] = BACK + 1 + rnd() * 9; }
  const dustG = new THREE.BufferGeometry(); dustG.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dustG, new THREE.PointsMaterial({ color: 0xdbe8ff, size: 0.03, transparent: true, opacity: 0.4, depthWrite: false })); scene.add(dust);

  /* ---- the evidence: photographs, tape or pins, drop shadows, sticky notes ---- */
  const N = cases.length, CW = 1.75, CH = 2.2;
  const SLOTS = [];
  [4.35, 1.95, -0.45].forEach((sy, r) => [-6.25, -3.75, -1.25, 1.25, 3.75, 6.25].forEach((sx) => { if (r === 1 && Math.abs(sx) < 3) return; SLOTS.push([sx, sy]); }));
  SLOTS.sort((p, q) => (Math.abs(p[0]) + Math.abs(p[1] - 1.9) * 0.6) - (Math.abs(q[0]) + Math.abs(q[1] - 1.9) * 0.6) + (rnd() - 0.5) * 0.01);
  const hues = { fintech: '#5cc98c', healthcare: '#4fb7e8', govtech: '#e8b84f', agritech: '#9bd14f', 'e-commerce': '#e87a4f', travel: '#b48cf0' };
  const accent = (c) => hues[String(c.group || '').toLowerCase()] || '#8a8f96';
  function wrapText(g, text, x, y, maxW, lh, maxLines) {
    const words = String(text).split(' '); let line = '', n = 0;
    for (let i = 0; i < words.length; i++) {
      const t = line ? line + ' ' + words[i] : words[i];
      if (g.measureText(t).width > maxW && line) { n++; if (n >= maxLines) { g.fillText(line + '…', x, y); return; } g.fillText(line, x, y); y += lh; line = words[i]; } else line = t;
    }
    g.fillText(line, x, y);
  }
  function photo(c, img) {
    return mkTex(512, 640, (g) => {
      g.fillStyle = '#f2eee3'; g.fillRect(0, 0, 512, 640);
      g.fillStyle = '#16181c'; g.fillRect(26, 26, 460, 360);
      if (img) {
        const s = Math.min(460 / img.width, 360 / img.height), w = img.width * s, h = img.height * s;
        g.save(); g.beginPath(); g.rect(26, 26, 460, 360); g.clip(); try { g.filter = 'grayscale(0.25) contrast(1.05)'; } catch (e) {} g.drawImage(img, 26 + (460 - w) / 2, 26 + (360 - h) / 2, w, h); g.restore();
      } else { g.fillStyle = accent(c); g.globalAlpha = 0.35; g.fillRect(26, 26, 460, 360); g.globalAlpha = 1; }
      g.fillStyle = '#b3282f'; g.font = '500 22px Inter, sans-serif'; g.fillText('CASE ' + c.no, 30, 424);
      g.fillStyle = '#17191d'; g.font = '600 40px Syne, sans-serif'; wrapText(g, c.title, 28, 484, 456, 52, 2);
      g.fillStyle = accent(c); g.fillRect(28, 598, 36, 4);
      g.fillStyle = '#585d64'; g.font = '500 20px Inter, sans-serif'; g.fillText(String(c.category || '').toUpperCase(), 76, 606);
    });
  }
  function note(c) {
    return mkTex(256, 256, (g, w, h) => {
      g.fillStyle = '#f3dc6b'; g.fillRect(0, 0, w, h);
      const grad = g.createLinearGradient(0, 0, 0, h); grad.addColorStop(0, 'rgba(255,255,255,0.25)'); grad.addColorStop(1, 'rgba(120,90,0,0.18)'); g.fillStyle = grad; g.fillRect(0, 0, w, h);
      g.fillStyle = '#2a2208'; g.font = '500 26px Inter, sans-serif'; wrapText(g, c.tagline || c.title, 20, 52, 216, 34, 6);
    });
  }
  const shadowTex = mkTex(64, 64, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(0,0,0,0.7)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  const shadowMat = (o) => new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: o });
  const pinMat = std(0xc8323a, 0.3, { metalness: 0.1 }), tapeMat = new THREE.MeshBasicMaterial({ color: 0xe9dfb8, transparent: true, opacity: 0.8 });


  const cards = [], pins = [];
  cases.forEach((c, i) => {
    const slot = SLOTS[i % SLOTS.length];
    const x = slot[0] + (rnd() - 0.5) * 0.3, y = slot[1] + (rnd() - 0.5) * 0.22, tilt = (rnd() - 0.5) * 0.16;
    const g = new THREE.Group(); g.position.set(x, y, BZ + 0.06); g.rotation.z = tilt;
    const mat = new THREE.MeshStandardMaterial({ map: photo(c, null), roughness: 0.9 });
    mat.emissive = new THREE.Color(0xffffff); mat.emissiveMap = mat.map; mat.emissiveIntensity = 0.3;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), mat); g.add(face);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(CW * 1.25, CH * 1.22), shadowMat(0.8)); sh.position.set(0.1, -0.12, -0.04); g.add(sh);
    if (i % 2) { const tp = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.18), tapeMat); tp.position.set(0, CH / 2 - 0.02, 0.01); tp.rotation.z = (rnd() - 0.5) * 0.3; g.add(tp); }
    else { const pin = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), pinMat); pin.position.set(0, CH / 2 - 0.18, 0.06); g.add(pin); }
    scene.add(g);
    if (c.tagline && i % 3 === 0) {
      const ng = new THREE.Group(), side = i % 2 ? 1 : -1;
      ng.position.set(x + side * (CW / 2 + 0.05), y - CH / 2 + 0.25 + (rnd() - 0.5) * 0.3, BZ + 0.1); ng.rotation.z = (rnd() - 0.5) * 0.35;
      const nm = new THREE.MeshStandardMaterial({ map: note(c), roughness: 0.95 }); nm.emissive = new THREE.Color(0xffffff); nm.emissiveMap = nm.map; nm.emissiveIntensity = 0.24;
      ng.add(new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), nm));
      const nsh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat(0.7)); nsh.position.set(0.04, -0.06, -0.02); ng.add(nsh);
      const np = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), std(0x2f6fd0, 0.3)); np.position.set(0, 0.34, 0.05); ng.add(np);
      scene.add(ng);
    }
    g.userData = { i, x, y, face, k: 0 }; face.userData = { i };
    cards.push(g); pins.push(new THREE.Vector3(x + Math.sin(tilt) * -(CH / 2 - 0.18), y + (CH / 2 - 0.18), BZ + 0.2));
    if (c.image) { const im = new Image(); im.onload = () => { mat.map.dispose(); mat.map = photo(c, im); mat.emissiveMap = mat.map; mat.needsUpdate = true; }; im.src = c.image; }
  });

  /* ---- red string between photos of the same industry ---- */
  const stringMat = std(0xb8222b, 0.55);
  const groups = {};
  cases.forEach((c, i) => { (groups[String(c.group || 'x')] = groups[String(c.group || 'x')] || []).push(i); });
  Object.values(groups).forEach((ids) => {
    for (let k = 0; k < ids.length - 1; k++) {
      const A = pins[ids[k]], B = pins[ids[k + 1]], mid = A.clone().add(B).multiplyScalar(0.5);
      mid.y -= 0.12 + A.distanceTo(B) * 0.07; mid.z += 0.04;
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, mid, B), 40, 0.013, 5), stringMat));
    }
  });

  /* ---- the camera: stands at the desk; steps up to a photo when one is selected ---- */
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(0, 0), look = new THREE.Vector3(0, 0.8, BZ), pos = new THREE.Vector3(0, 0.9, 4);
  let panX = 0, drag = null, moved = 0, hover = null, ptrIn = false;
  const faces = cards.map((g) => g.userData.face), SPEED = reduce ? 100 : 3.2;

  function size() {
    const w = root.clientWidth, h = root.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < 640 ? 72 : 58; cam.updateProjectionMatrix();
  }
  new ResizeObserver(size).observe(root); size();
  const maxPan = () => { const half = Math.tan((cam.fov * Math.PI) / 360) * cam.aspect * 10.2; return Math.max(0, BW / 2 - half + 0.6); };

  function focusCase(index, focusPreview = false) {
    focusIdx = (index + cases.length) % cases.length;
    const current = cases[focusIdx];
    showPanel(current);
    hint.textContent = current.no + ' · ' + current.title;
    if (focusPreview) panel.querySelector('button').focus({preventScroll:true});
  }
  function step(by) {
    focusCase(focusIdx < 0 ? (by < 0 ? cases.length - 1 : 0) : focusIdx + by);
  }
  stage.querySelector('[data-prev]').addEventListener('click', () => step(-1));
  stage.querySelector('[data-next]').addEventListener('click', () => step(1));
  function point(e) {
    const r = root.getBoundingClientRect();
    ptr.set(2 * (e.clientX - r.left) / r.width - 1, 1 - 2 * (e.clientY - r.top) / r.height);
    ptrIn = true;
  }
  root.addEventListener('pointerdown', e => {
    point(e);
    drag = { x: e.clientX, y: e.clientY, pan: panX };
    moved = 0;
    root.classList.add('is-drag');
    root.setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointermove', e => {
    point(e);
    if (!drag) return;
    const dx = e.clientX - drag.x;
    moved = Math.max(moved, Math.hypot(dx, e.clientY - drag.y));
    if (focusIdx < 0) { const m = maxPan(); panX = Math.max(-m, Math.min(m, drag.pan - dx * 0.012)); }
  });
  function endDrag() { drag = null; root.classList.remove('is-drag'); }
  root.addEventListener('pointercancel', endDrag);
  root.addEventListener('pointerup', e => {
    if (!drag) return;
    endDrag();
    if (moved >= 6) return;
    if (focusIdx >= 0) return closePanel();
    point(e);
    ray.setFromCamera(ptr, cam);
    const hit = ray.intersectObjects(faces, false)[0];
    if (hit) focusCase(hit.object.userData.i, true);
  });
  root.addEventListener('pointerleave', () => { ptrIn = false; });
  root.tabIndex = 0;
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', 'Investigation room. Enter opens the first case. Arrow keys browse cases. Escape returns to the room.');
  stage.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const inPanel = panel.contains(document.activeElement);
      step(e.key === 'ArrowLeft' ? -1 : 1);
      if (inPanel) panel.querySelector('button').focus({preventScroll:true});
    } else if (e.key === 'Escape' && focusIdx >= 0) closePanel();
    else if (e.key === 'Enter' && e.target === root) focusCase(Math.max(focusIdx, 0), true);
  });

  let vis = true; new IntersectionObserver((en) => { vis = en[0].isIntersecting; }).observe(root);
  let t0 = performance.now(), idle = 0;
  const tp = new THREE.Vector3(), tl = new THREE.Vector3();
  renderer.setAnimationLoop((now) => {
    if (!vis || document.hidden) return;
    const dt = Math.min((now - t0) / 1000, 0.05); t0 = now; idle += dt;
    const px = ptrIn && !reduce ? ptr.x : 0, py = ptrIn && !reduce ? ptr.y : 0;
    if (focusIdx >= 0) {
      const u = cards[focusIdx].userData, narrow = matchMedia("(max-width:768px)").matches;
      tp.set(u.x + (narrow ? 0 : 1.45), u.y + (narrow ? -1.08 : 0.05), BZ + 3.5); tl.set(tp.x, u.y + (narrow ? -1.08 : 0.05), BZ);
    } else {
      const sway = reduce ? 0 : Math.sin(idle * 0.35) * 0.25;
      tp.set(panX + px * 0.7 + sway, 0.9 + py * 0.25, 4); tl.set(panX + px * 1.5, 1.7 + py * 0.7, BZ);
    }
    const k = reduce ? 1 : Math.min(1, dt * SPEED); pos.lerp(tp, k); look.lerp(tl, k); cam.position.copy(pos); cam.lookAt(look);

    ray.setFromCamera(ptr, cam);
    const hit = drag || !ptrIn ? [] : ray.intersectObjects(faces, false);
    hover = hit.length ? hit[0].object.userData.i : null;
    root.style.cursor = hover != null ? 'pointer' : '';
    cards.forEach((g, i) => {
      const u = g.userData, want = (hover === i && focusIdx < 0) ? 1 : 0;
      u.k += (want - u.k) * Math.min(1, dt * 9);
      g.position.z = BZ + 0.06 + 0.18 * u.k; g.scale.setScalar(1 + 0.06 * u.k);
    });
    if (!reduce) {
      deskLamp.intensity = 12 + Math.sin(now / 1500) * 0.2;
      dust.rotation.y += dt * 0.004; dust.position.y = Math.sin(now / 4000) * 0.15;
    }
    renderer.render(scene, cam);
    if (!stage.classList.contains('ready')) stage.classList.add('ready');
  });
})().catch(fallback);
