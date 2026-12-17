/* futuristic.js — site-wide motion (Motion library, the vanilla Framer Motion).
   Skips .pm-values (flip cards) and .agent-dossier-banner (marquee). */
(async () => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  // scroll progress bar
  const bar = document.createElement('div'); bar.className = 'fx-progress'; document.body.appendChild(bar);
  const upd = () => { const h = document.documentElement; bar.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`; };
  addEventListener('scroll', upd, { passive: true }); upd();

  // cursor spotlight on work cards (pure CSS vars, no library needed)
  if (fine && !reduce) {
    document.addEventListener('pointermove', e => {
      const c = e.target.closest && e.target.closest('.project-card, .fx-card');
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }
  if (reduce || /[?&]static\b/.test(location.search)) return;

  // hero: gentle depth parallax on the character stage
  const stage = document.querySelector('.fx-stage');
  if (stage && fine) {
    const layers = [...stage.querySelectorAll('[data-depth]')];
    const hero = stage.closest('.pm-hero') || stage;
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
      layers.forEach(l => { const d = +l.dataset.depth; l.style.transform = `translate3d(${-nx * d}px,${-ny * d}px,0)`; });
    }, { passive: true });
    hero.addEventListener('pointerleave', () => layers.forEach(l => { l.style.transform = ''; }));
  }

  let m;
  try { m = await import('https://esm.sh/motion@11.18.0'); } catch { return; }
  const { animate, inView, stagger } = m;
  const ease = [0.16, 1, 0.3, 1];
  const skip = el => el.closest('.pm-values, .agent-dossier-banner, .modal');

  // reveal on scroll: headings blocks, grids, about content, forms
  const targets = [...document.querySelectorAll(
    '.align-left, .project-card, .fx-card, .fx-work-head, .contact-form, .contact-info, .text-content, .image-card, .quote, .hobbies .activity, .cta-banner, .stat'
  )].filter(el => !skip(el));
  targets.forEach(el => { el.style.opacity = 0; });
  // failsafe: never leave in-view content hidden
  setTimeout(() => targets.forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight && el.style.opacity === '0') el.style.opacity = 1; }), 2500);
  inView(targets, el => {
    const siblings = [...el.parentElement.children].filter(c => targets.includes(c));
    const i = Math.max(0, siblings.indexOf(el));
    animate(el, { opacity: [0, 1], y: [28, 0] }, { duration: .9, delay: Math.min(i, 5) * .06, ease });
  }, { margin: '0px 0px -10% 0px' });

  // magnetic buttons
  if (fine) document.querySelectorAll('.pm-btn, .global-button, .global-button2, .global-button3, .nav-link').forEach(b => {
    if (skip(b)) return;
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      animate(b, { x: (e.clientX - r.left - r.width / 2) * .18, y: (e.clientY - r.top - r.height / 2) * .25 }, { duration: .25 });
    });
    b.addEventListener('pointerleave', () => animate(b, { x: 0, y: 0 }, { type: 'spring', stiffness: 300, damping: 18 }));
  });
})();
