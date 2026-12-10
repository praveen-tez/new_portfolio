/* hero3d.js — real-time 3D cartoon character for the home hero (Three.js).
   Standing pose, holding a tablet that shows an app UI. Falls back to the
   <img class="fx-character"> if WebGL or the CDN is unavailable. */
const stage = document.querySelector('.fx-stage');
if (stage) (async () => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let THREE;
  try { THREE = await import('https://esm.sh/three@0.160.0'); } catch { return; }
  const canvas = document.createElement('canvas');
  canvas.className = 'fx-canvas'; canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.appendChild(canvas);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  cam.position.set(0, 1.5, 8.4); cam.lookAt(0, 1.45, 0);

  // lights: warm key, teal rim, soft fill
  scene.add(new THREE.HemisphereLight(0xfff1de, 0x1a2a2e, 1.05));
  const key = new THREE.DirectionalLight(0xffe2c4, 2.3); key.position.set(3, 5, 6); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; scene.add(key);
  const rim = new THREE.DirectionalLight(0x3fd0c0, 1.6); rim.position.set(-5, 3, -4); scene.add(rim);
  const warm = new THREE.PointLight(0xff7a59, 12, 9); warm.position.set(2.5, 1.2, 2.5); scene.add(warm);

  const M = (c, r = 0.55, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0, ...extra });
  const skin = M(0xb87a4c, 0.6), hair = M(0x15110f, 0.4), shirt = M(0xf6dd6e, 0.7), tee = M(0x1b1b1e, 0.8),
        jeans = M(0x2a4766, 0.8), shoe = M(0xf5f5f2, 0.45), dark = M(0x1a120d, 0.5), glassM = M(0xcfd6da, 0.2, { metalness: 0.6 });
  const add = (parent, geo, mat, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); m.rotation.set(...r);
    m.castShadow = true; parent.add(m); return m;
  };
  const sph = (r) => new THREE.SphereGeometry(r, 40, 28);
  const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 12, 24);

  const hero = new THREE.Group(); scene.add(hero);
  const body = new THREE.Group(); hero.add(body);

  // legs + shoes
  for (const x of [-0.24, 0.24]) {
    add(body, cap(0.2, 0.78), jeans, [x, 0.62, 0], [1, 1, 1.02]);
    add(body, sph(0.24), shoe, [x, 0.14, 0.1], [1, 0.62, 1.55]);
  }
  add(body, cap(0.44, 0.1), jeans, [0, 1.12, 0], [1, 1, 0.68]);               // hips

  // torso: black tee + open yellow shirt panels
  const torso = new THREE.Group(); torso.position.y = 0; body.add(torso);
  add(torso, cap(0.43, 0.6), tee, [0, 1.62, 0], [1, 1, 0.66]);
  for (const x of [-0.33, 0.33]) add(torso, cap(0.2, 0.78), shirt, [x, 1.58, 0.1], [1.05, 1, 0.82], [0, 0, x < 0 ? -0.05 : 0.05]);
  add(torso, new THREE.TorusGeometry(0.2, 0.05, 12, 32, Math.PI), shirt, [0, 2.0, 0.08], [1.25, 0.8, 0.8], [0, 0, Math.PI]); // collar
  add(torso, cap(0.14, 0.12), skin, [0, 2.1, 0]);                             // neck

  // arms: shoulder -> elbow -> hand
  const arm = (side) => {
    const sh = new THREE.Group(); sh.position.set(side * 0.58, 1.9, 0); torso.add(sh);
    add(sh, sph(0.2), shirt);
    add(sh, cap(0.16, 0.34), shirt, [0, -0.3, 0]);
    const el = new THREE.Group(); el.position.y = -0.62; sh.add(el);
    add(el, sph(0.15), skin);
    add(el, cap(0.12, 0.3), skin, [0, -0.27, 0]);
    add(el, new THREE.CylinderGeometry(0.17, 0.16, 0.16, 28), shirt, [0, -0.04, 0]);   // rolled cuff
    const hand = add(el, sph(0.14), skin, [0, -0.55, 0], [1, 1.05, 0.8]);
    return { sh, el, hand };
  };
  const L = arm(-1), R = arm(1);                                              // L = screen-left
  L.sh.rotation.set(-0.15, 0, -0.32); L.el.rotation.set(-1.15, 0, 0.1);       // open, explaining gesture
  R.sh.rotation.set(-0.95, 0, -0.1);  R.el.rotation.set(-1.25, 0.35, -0.3);     // holds the tablet

  // tablet showing a tiny app UI (redrawn when the visitor changes the theme)
  const tc = document.createElement('canvas'); tc.width = 360; tc.height = 480; const g = tc.getContext('2d');
  const tex = new THREE.CanvasTexture(tc); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const drawUI = () => {
    const css = getComputedStyle(document.documentElement), v = n => css.getPropertyValue(n).trim() || '#888';
    const A = v('--fx-violet'), B = v('--fx-ice'), C = v('--fx-teal'), P = v('--fx-panel2'), ink = v('--fx-ink'), on = v('--fx-on'), tx = v('--fx-text');
    g.fillStyle = ink; g.fillRect(0, 0, 360, 480);
    const rr = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    rr(20, 22, 120, 14, 7, tx); rr(290, 18, 50, 22, 11, A);
    rr(20, 60, 320, 150, 18, A); rr(36, 84, 150, 16, 8, on); rr(36, 112, 210, 10, 5, on + '88'); rr(36, 160, 96, 30, 15, on);
    rr(20, 228, 152, 110, 16, P); rr(188, 228, 152, 110, 16, B); rr(20, 354, 152, 104, 16, C); rr(188, 354, 152, 104, 16, P);
    tex.needsUpdate = true;
  };
  drawUI(); addEventListener('fx-theme', drawUI);
  const tablet = new THREE.Group(); torso.add(tablet);
  tablet.position.set(0.78, 1.5, 0.72); tablet.rotation.set(0, -0.22, -0.06);
  add(tablet, new THREE.BoxGeometry(0.62, 0.84, 0.05), M(0x15191c, 0.35, { metalness: 0.5 }));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.78), new THREE.MeshBasicMaterial({ map: tex })); scr.position.z = 0.0275; tablet.add(scr);

  // head
  const head = new THREE.Group(); head.position.set(0, 2.5, 0); body.add(head);
  add(head, sph(0.46), skin, [0, 0, 0], [1, 1.05, 0.96]);
  for (const x of [-0.46, 0.46]) add(head, sph(0.09), skin, [x, -0.02, 0], [0.6, 1, 0.7]);                // ears
  add(head, sph(0.47), hair, [0, 0.2, -0.05], [1.02, 0.78, 1.0]);                                          // hair base
  add(head, sph(0.3), hair, [0.02, 0.5, 0.16], [1.0, 0.7, 0.9], [-0.35, 0, 0]);                           // quiff
  add(head, sph(0.18), hair, [0, 0.12, -0.38], [1.9, 1.1, 0.8]);
  for (const x of [-0.17, 0.17]) {
    add(head, new THREE.TorusGeometry(0.115, 0.014, 12, 40), glassM, [x, 0.04, 0.42], [1.15, 0.95, 1]);   // lenses
    add(head, sph(0.036), dark, [x, 0.04, 0.435], [1, 1.5, 0.4]);                                          // eyes
    add(head, new THREE.BoxGeometry(0.17, 0.028, 0.03), dark, [x, 0.19, 0.43], [1, 1, 1], [0, 0, x < 0 ? -0.1 : 0.1]); // brows
  }
  add(head, new THREE.BoxGeometry(0.07, 0.014, 0.014), glassM, [0, 0.07, 0.43]);                           // bridge
  add(head, sph(0.06), skin, [0, -0.06, 0.45], [1, 0.9, 0.9]);                                              // nose
  add(head, cap(0.035, 0.18), hair, [0, -0.17, 0.43], [1, 1, 0.7], [0, 0, Math.PI / 2]);                    // moustache
  add(head, new THREE.TorusGeometry(0.09, 0.012, 10, 28, Math.PI), M(0x5a1f1a, 0.5), [0, -0.19, 0.42], [1.1, 0.8, 1], [0, 0, Math.PI]); // smile
  add(head, sph(0.1), hair, [0, -0.36, 0.34], [1.2, 0.9, 0.7]);                                             // goatee

  // soft ground shadow
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sg = sc.getContext('2d');
  const grd = sg.createRadialGradient(64, 64, 4, 64, 64, 62); grd.addColorStop(0, 'rgba(0,0,0,.55)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
  sg.fillStyle = grd; sg.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.01; hero.add(shadow);

  hero.position.y = -0.15; hero.scale.setScalar(1.0);

  // sizing
  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(stage); resize();

  // pointer look
  const tgt = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => {
    tgt.x = (e.clientX / innerWidth - 0.5) * 2; tgt.y = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  const clock = new THREE.Clock(); let visible = true, raf = 0;
  const frame = () => {
    const t = clock.getElapsedTime();
    cur.x += (tgt.x - cur.x) * 0.06; cur.y += (tgt.y - cur.y) * 0.06;
    if (!reduce) {
      torso.scale.y = 1 + Math.sin(t * 1.6) * 0.008;
      body.position.y = Math.sin(t * 1.6) * 0.012;
      L.el.rotation.x = -1.15 + Math.sin(t * 1.3) * 0.12;                      // gesturing hand
      L.sh.rotation.z = -0.32 + Math.sin(t * 1.1) * 0.05;
      R.sh.rotation.x = -0.95 + Math.sin(t * 1.0 + 1) * 0.02;
    }
    head.rotation.y = cur.x * 0.45; head.rotation.x = cur.y * 0.22;
    hero.rotation.y = cur.x * 0.3 - 0.12;
    warm.position.x = 2.5 + cur.x * 1.5;
    renderer.render(scene, cam);
    if (!reduce && visible) raf = requestAnimationFrame(frame);
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !reduce) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } }).observe(stage);
  frame();
  stage.classList.add('fx-3d');
})();
