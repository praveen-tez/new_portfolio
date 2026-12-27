// Plain JS to replicate needed interactions: dropdowns, mobile menu toggle, sticky sidebar active links, smooth scroll

document.addEventListener('DOMContentLoaded', function () {
  // Dropdowns (desktop)
  document.querySelectorAll('.dropdown').forEach(function (dd) {
    var btn = dd.querySelector('.dropdown-toggle');
    var list = dd.querySelector('.dropdown-list');

    // toggle on click
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var expanded = dd.classList.toggle('open');
      btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    });

    // close when clicking outside
    document.addEventListener('click', function () {
      if (dd.classList.contains('open')) {
        dd.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });

    // keyboard support
    dd.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        dd.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    });
  });

  // Mobile menu toggle
  var menuBtn = document.getElementById('menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function () {
      var expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', !expanded);
      if (!expanded) {
        mobileMenu.style.display = 'block';
        mobileMenu.setAttribute('aria-hidden', 'false');
        // subtle show animation
        mobileMenu.style.opacity = 0;
        setTimeout(function () { mobileMenu.style.transition = 'opacity .18s ease'; mobileMenu.style.opacity = 1; }, 10);
      } else {
        mobileMenu.style.transition = 'opacity .12s ease';
        mobileMenu.style.opacity = 0;
        setTimeout(function () { mobileMenu.style.display = 'none'; mobileMenu.setAttribute('aria-hidden', 'true'); }, 160);
      }
    });
  }

  // Smooth scrolling for side-nav anchors + update active link on scroll
  var sideLinks = Array.from(document.querySelectorAll('.cs-side-nav'));
  var sections = sideLinks.map(function (a) {
    var id = a.getAttribute('href').slice(1);
    return document.getElementById(id);
  });

  function onScroll() {
    var scrollPos = window.scrollY || window.pageYOffset;
    var offset = Math.min(window.innerHeight * 0.25, 200);
    for (var i = sections.length - 1; i >= 0; i--) {
      var sec = sections[i];
      if (!sec) continue;
      var top = sec.getBoundingClientRect().top + window.scrollY;
      if (scrollPos + offset >= top) {
        sideLinks.forEach(function (ln) { ln.classList.remove('active'); });
        if (sideLinks[i]) sideLinks[i].classList.add('active');
        break;
      }
    }
  }

  window.addEventListener('scroll', throttle(onScroll, 100));
  window.addEventListener('resize', throttle(onScroll, 200));
  onScroll();

  // Smooth scroll on click
  sideLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      var targetId = link.getAttribute('href').slice(1);
      var target = document.getElementById(targetId);
      if (!target) return;
      var top = target.getBoundingClientRect().top + window.scrollY - 80; // offset for sticky header
      window.scrollTo({ top: top, behavior: 'smooth' });
      // close mobile menu if open
      if (mobileMenu && mobileMenu.style.display === 'block') {
        menuBtn && menuBtn.click();
      }
    });
  });

  // small helper: throttle
  function throttle(fn, wait) {
    var time = Date.now();
    return function () {
      if ((time + wait - Date.now()) < 0) {
        fn();
        time = Date.now();
      }
    };
  }

  // subtle fade-in reveal for images and sections (mimics Webflow interactions)
  var revealElems = document.querySelectorAll('.cs-image, .cs-cover-image, .fave-app-revamp-problem-grid img');
  var io;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.transition = 'opacity .6s ease, transform .6s ease';
          entry.target.style.opacity = 1;
          entry.target.style.transform = 'translateY(0)';
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -60px 0px', threshold: 0.08 });
    revealElems.forEach(function (el) {
      el.style.opacity = 0;
      el.style.transform = 'translateY(10px)';
      io.observe(el);
    });
  } else {
    // fallback: just reveal
    revealElems.forEach(function(el) { el.style.opacity = 1; });
  }

  // keyboard accessible: close mobile menu on ESC
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      if (document.getElementById('mobile-menu') && document.getElementById('mobile-menu').style.display === 'block') {
        menuBtn && menuBtn.click();
      }
      // close dropdowns
      document.querySelectorAll('.dropdown.open').forEach(function(d){ d.classList.remove('open'); });
    }
  });

  // keep nav shadow/backdrop subtle changes on scroll
  var nav = document.querySelector('.navbar');
  window.addEventListener('scroll', throttle(function() {
    if (window.scrollY > 6) {
      nav.style.boxShadow = '0 6px 18px rgba(12,12,12,0.06)';
      nav.style.backdropFilter = 'blur(10px) saturate(140%)';
    } else {
      nav.style.boxShadow = 'none';
      nav.style.backdropFilter = 'blur(12px) saturate(140%)';
    }
  }, 120));

});




// Too Tip Hover

    const tooltip = document.querySelector('.cursor-tooltip');
    document.addEventListener('mousemove', e => {
      tooltip.style.top = e.clientY + 'px';
      tooltip.style.left = e.clientX + 'px';
    });

