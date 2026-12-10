(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // --- tag headings for one-time reveal
  $('#featured-case-studies .align-left, .testimonials-content, .cta-banner, .pm-values .align-left').forEach(function (el) { el.classList.add('pm-reveal'); });

  // --- observe once
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('pm-in');
      io.unobserve(e.target);
      if (e.target.classList.contains('pm-values')) revealValues(e.target);
    });
  }, { threshold: 0.18 }) : null;
  $('.pm-reveal, .pm-values').forEach(function (el) {
    if (io) io.observe(el); else el.classList.add('pm-in');
  });

  // --- core values: fan in, then flip one by one so the text is readable without a click
  var fans = [-14, -7, 0, 7, 14];
  $('.pm-values .card').forEach(function (card, i) {
    card.style.setProperty('--i', i);
    card.style.setProperty('--fan', fans[i % 5] + 'deg');
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-pressed', 'false');
    var back = card.querySelector('.card-back img');
    if (back) card.setAttribute('aria-label', back.alt + ' (press to flip)');
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); }
    });
    card.addEventListener('click', function () {
      setTimeout(function () { card.setAttribute('aria-pressed', String(card.classList.contains('flipped'))); }, 0);
    });
  });
  function revealValues(section) {
    var cards = $('.card', section);
    cards.forEach(function (card, i) {
      var delay = reduce ? 0 : 900 + i * 220;
      setTimeout(function () { card.classList.add('flipped'); card.setAttribute('aria-pressed', 'true'); }, delay);
    });
  }

  // --- project cards: remove scroll-gap logic quirks + tilt/glare
  if (fine && !reduce) {
    $('.case-study-card-outer').forEach(function (card) {
      var wrap = card.querySelector('.card-content-wrapper');
      if (!wrap) return;
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        wrap.style.setProperty('--ry', ((x - .5) * 6).toFixed(2) + 'deg');
        wrap.style.setProperty('--rx', ((.5 - y) * 5).toFixed(2) + 'deg');
        wrap.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        wrap.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
        wrap.style.setProperty('--px', ((x - .5) * -16).toFixed(1) + 'px');
        wrap.style.setProperty('--py', ((y - .5) * -10).toFixed(1) + 'px');
        var img = card.querySelector('.image-section img');
        if (img) { img.style.setProperty('--px', ((x - .5) * -16).toFixed(1) + 'px'); img.style.setProperty('--py', ((y - .5) * -10).toFixed(1) + 'px'); }
      });
      card.addEventListener('pointerleave', function () {
        ['--rx', '--ry', '--px', '--py'].forEach(function (k) { wrap.style.removeProperty(k); });
        var img = card.querySelector('.image-section img');
        if (img) { img.style.removeProperty('--px'); img.style.removeProperty('--py'); }
      });
    });

    // magnetic buttons
    $('.pm-magnetic, .global-button, .global-button3').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        btn.style.transform = 'translate(' + (dx * 10).toFixed(1) + 'px,' + (dy * 8).toFixed(1) + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });

    // cursor glow (eased)
    var glow = document.createElement('div');
    glow.className = 'pm-glow'; glow.setAttribute('aria-hidden', 'true');
    document.body.appendChild(glow);
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
    function loop() {
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      glow.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      raf = (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.5) ? requestAnimationFrame(loop) : null;
    }
    window.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY; glow.classList.add('on');
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener('pointerleave', function () { glow.classList.remove('on'); });
  }

  // --- works page: stagger-in cards (re-runs on filter) + tilt
  var grid = document.querySelector('.projects-grid');
  if (grid) {
    var cards = $('.project-card', grid);
    var cio = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('pm-in'); cio.unobserve(e.target); } });
    }, { threshold: 0.1 }) : null;
    function stagger() {
      var n = 0;
      cards.forEach(function (c) {
        if (c.style.display === 'none') return;
        c.style.setProperty('--d', n++ % 3);
        if (cio && !c.classList.contains('pm-in')) cio.observe(c); else c.classList.add('pm-in');
      });
    }
    stagger();
    $('.filter-tabs .tab').forEach(function (t) { t.addEventListener('click', function () { setTimeout(stagger, 30); }); });
    if (fine && !reduce) {
      cards.forEach(function (card) {
        card.addEventListener('pointermove', function (e) {
          var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          card.style.setProperty('--ry', ((x - .5) * 7).toFixed(2) + 'deg');
          card.style.setProperty('--rx', ((.5 - y) * 6).toFixed(2) + 'deg');
        });
        card.addEventListener('pointerleave', function () { card.style.removeProperty('--rx'); card.style.removeProperty('--ry'); });
      });
    }
  }

  // =====================================================================
  // Stunning layer: live WebGL gradient, fan parallax, cursor ring
  // =====================================================================
  var hero = document.querySelector('.pm-hero');
  var gl = document.getElementById('pm-gl');
  if (hero && gl && !reduce) {
    var ctx = gl.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
    if (ctx) {
      var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
      var fs = 'precision mediump float;uniform vec2 r;uniform vec2 m;uniform float t;uniform vec3 A;uniform vec3 B;uniform vec3 C;' +
        'float blob(vec2 uv,vec2 c,float s){float d=length(uv-c);return exp(-d*d/s);}' +
        'void main(){vec2 uv=gl_FragCoord.xy/r;uv.x*=r.x/r.y;float asp=r.x/r.y;' +
        'vec2 w=vec2(sin(uv.y*3.+t*.5),cos(uv.x*3.-t*.4))*.06;uv+=w;' +
        'vec2 c1=vec2(asp*(.2+.12*sin(t*.31)),.78+.1*cos(t*.27));' +
        'vec2 c2=vec2(asp*(.85+.1*cos(t*.23)),.7+.12*sin(t*.35));' +
        'vec2 c3=vec2(asp*(.5+.2*sin(t*.19)),.12+.08*cos(t*.3));' +
        'vec2 mc=vec2(m.x*asp,m.y);' +
        'float a=blob(uv,c1,.28),b=blob(uv,c2,.24),c=blob(uv,c3,.3),d=blob(uv,mc,.05);' +
        'vec3 col=A*a+B*b*.9+C*c+mix(B,A,.5)*d*.8;float k=clamp(a+b+c+d,0.,1.);' +
        'float alpha=clamp(k*.34,0.,.34);gl_FragColor=vec4(col/max(k+.001,.001)*alpha,alpha);}';
      function sh(type, src) { var o = ctx.createShader(type); ctx.shaderSource(o, src); ctx.compileShader(o); return ctx.getShaderParameter(o, ctx.COMPILE_STATUS) ? o : null; }
      var v = sh(ctx.VERTEX_SHADER, vs), f = sh(ctx.FRAGMENT_SHADER, fs), prog = ctx.createProgram();
      if (v && f) {
        ctx.attachShader(prog, v); ctx.attachShader(prog, f); ctx.linkProgram(prog);
        if (ctx.getProgramParameter(prog, ctx.LINK_STATUS)) {
          ctx.useProgram(prog);
          var buf = ctx.createBuffer(); ctx.bindBuffer(ctx.ARRAY_BUFFER, buf);
          ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
          var loc = ctx.getAttribLocation(prog, 'p'); ctx.enableVertexAttribArray(loc); ctx.vertexAttribPointer(loc, 2, ctx.FLOAT, false, 0, 0);
          var uA = ctx.getUniformLocation(prog, 'A'), uB = ctx.getUniformLocation(prog, 'B'), uC = ctx.getUniformLocation(prog, 'C');
          function setColors() { var cs = getComputedStyle(document.documentElement); function g(n, d) { var v = cs.getPropertyValue(n).trim().split(',').map(Number); return v.length === 3 && !v.some(isNaN) ? v : d; }
            var a = g('--fx-a', [255, 116, 72]), b = g('--fx-b', [255, 162, 31]), c = g('--fx-c', [255, 78, 31]);
            ctx.uniform3f(uA, a[0] / 255, a[1] / 255, a[2] / 255); ctx.uniform3f(uB, b[0] / 255, b[1] / 255, b[2] / 255); ctx.uniform3f(uC, c[0] / 255, c[1] / 255, c[2] / 255); }
          setColors(); window.addEventListener('fx-theme', setColors);
          var uR = ctx.getUniformLocation(prog, 'r'), uM = ctx.getUniformLocation(prog, 'm'), uT = ctx.getUniformLocation(prog, 't');
          var mx = .5, my = .5, tmx = .5, tmy = .5, visible = true, t0 = performance.now(), running = false;
          function size() {
            var scale = Math.min(window.devicePixelRatio || 1, 1) * 0.5; // half-res is plenty for soft gradients
            gl.width = Math.max(2, Math.round(hero.clientWidth * scale)); gl.height = Math.max(2, Math.round(hero.clientHeight * scale));
            ctx.viewport(0, 0, gl.width, gl.height);
          }
          size(); window.addEventListener('resize', size);
          hero.addEventListener('pointermove', function (e) {
            var r = hero.getBoundingClientRect(); tmx = (e.clientX - r.left) / r.width; tmy = 1 - (e.clientY - r.top) / r.height;
          });
          function frame(now) {
            if (!visible || document.hidden) { running = false; return; }
            mx += (tmx - mx) * .06; my += (tmy - my) * .06;
            ctx.uniform2f(uR, gl.width, gl.height); ctx.uniform2f(uM, mx, my); ctx.uniform1f(uT, (now - t0) / 1000);
            ctx.clearColor(0, 0, 0, 0); ctx.clear(ctx.COLOR_BUFFER_BIT); ctx.drawArrays(ctx.TRIANGLES, 0, 3);
            requestAnimationFrame(frame);
          }
          function start() { if (!running) { running = true; requestAnimationFrame(frame); } }
          if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); }, { threshold: 0 }).observe(hero);
          }
          document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
          hero.classList.add('pm-gl-on'); start();
        }
      }
    }
  }

  // fan parallax: mouse + scroll
  if (hero && !reduce) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (((e.clientX - r.left) / r.width) - .5).toFixed(3));
      hero.style.setProperty('--my', (((e.clientY - r.top) / r.height) - .5).toFixed(3));
    });
    hero.addEventListener('pointerleave', function () { hero.style.setProperty('--mx', 0); hero.style.setProperty('--my', 0); });
    var sTick = false;
    window.addEventListener('scroll', function () {
      if (sTick) return; sTick = true;
      requestAnimationFrame(function () { hero.style.setProperty('--sy', Math.min(1.6, window.scrollY / 380).toFixed(3)); sTick = false; });
    }, { passive: true });
  }

  // trailing cursor ring
  if (fine && !reduce) {
    var ring = document.createElement('div'); ring.className = 'pm-ring'; ring.setAttribute('aria-hidden', 'true'); document.body.appendChild(ring);
    var rx = 0, ry = 0, rtx = 0, rty = 0, rraf = null;
    function rloop() { rx += (rtx - rx) * .2; ry += (rty - ry) * .2; ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)'; rraf = (Math.abs(rtx - rx) + Math.abs(rty - ry) > .4) ? requestAnimationFrame(rloop) : null; }
    window.addEventListener('pointermove', function (e) {
      rtx = e.clientX; rty = e.clientY; ring.classList.add('on');
      ring.classList.toggle('big', !!e.target.closest('a, button, .card, [role="button"], .project-card'));
      if (!rraf) rraf = requestAnimationFrame(rloop);
    }, { passive: true });
    document.addEventListener('pointerleave', function () { ring.classList.remove('on'); });
  }
})();
