
//     document.addEventListener('DOMContentLoaded', () => {
//       const sections = document.querySelectorAll('section');
//       const observer = new IntersectionObserver(entries => {
//         entries.forEach(entry => {
//           if (entry.isIntersecting) {
//             entry.target.classList.add('visible');
//           }
//         });
//       }, {
//         threshold: 0.3,
//         rootMargin: '0px 0px -30% 0px'
//       });

//       sections.forEach(section => observer.observe(section));
//     });


//   // recent project carousel

//     window.addEventListener('load', () => {
//       const track = document.querySelector('.carousel-track');
//       const cards = document.querySelectorAll('.modern-project-card');
//       const leftBtn = document.querySelector('.carousel-btn.left');
//       const rightBtn = document.querySelector('.carousel-btn.right');

//       let cardWidth = cards[0].offsetWidth + 24; // 24px = 1.5rem gap
//       let direction = 1; // 1 for right, -1 for left

//       function moveBy(offset) {
//         track.scrollBy({
//           left: offset,
//           behavior: 'smooth'
//         });
//       }

//       function isAtEnd() {
//         return track.scrollLeft + track.offsetWidth >= track.scrollWidth - 1;
//       }

//       function isAtStart() {
//         return track.scrollLeft <= 0;
//       }

//       let autoSlide = setInterval(() => {
//         if (isAtEnd()) direction = -1;
//         else if (isAtStart()) direction = 1;

//         moveBy(direction * cardWidth);
//       }, 2000);

//       // Manual navigation
//       leftBtn.addEventListener('click', () => {
//         moveBy(-cardWidth);
//         resetInterval();
//       });

//       rightBtn.addEventListener('click', () => {
//         moveBy(cardWidth);
//         resetInterval();
//       });

//       // Pause on hover
//       track.addEventListener('mouseenter', () => clearInterval(autoSlide));
//       track.addEventListener('mouseleave', resetInterval);

//       function resetInterval() {
//         clearInterval(autoSlide);
//         autoSlide = setInterval(() => {
//           if (isAtEnd()) direction = -1;
//           else if (isAtStart()) direction = 1;

//           moveBy(direction * cardWidth);
//         }, 2000);
//       }
//     });



// // testimonials

//     document.addEventListener('DOMContentLoaded', () => {
//       const track = document.querySelector('.testimonial-track');
//       const cards = document.querySelectorAll('.testimonial-card');
//       const maxScrollLeft = () => track.scrollWidth - track.clientWidth;
//       const buffer = 10;
//       let direction = 1;

//       function scrollAuto() {
//         const current = track.scrollLeft;
//         if (current >= maxScrollLeft() - buffer) direction = -1;
//         else if (current <= buffer) direction = 1;

//         const next = current + direction * (cards[0].offsetWidth + 16);
//         track.scrollTo({ left: next, behavior: 'smooth' });
//       }

//       let autoSlide = setInterval(scrollAuto, 3000);

//       track.addEventListener('mouseenter', () => clearInterval(autoSlide));
//       track.addEventListener('mouseleave', () => {
//         autoSlide = setInterval(scrollAuto, 3000);
//       });
//     });




//   const tabs = document.querySelectorAll('.skill-tab');
//   const panels = document.querySelectorAll('.skill-panel');

//   tabs.forEach(tab => {
//     tab.addEventListener('click', () => {
//       tabs.forEach(t => t.classList.remove('active'));
//       tab.classList.add('active');

//       panels.forEach(panel => {
//         panel.classList.remove('active');
//         if (panel.id === tab.dataset.target) {
//           panel.classList.add('active');
//         }
//       });
//     });
//   });
















// SECTION 1: Scroll-triggered section fade-in

  document.addEventListener('DOMContentLoaded', () => {
    const sections = document.querySelectorAll('section');

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, {
      threshold: 0.3,
      rootMargin: '0px 0px -30% 0px'
    });

    sections.forEach(section => observer.observe(section));

    // ✅ Lazy load + decode
    const images = document.querySelectorAll('img');
    images.forEach(img => {
      img.setAttribute('loading', 'lazy');
      img.setAttribute('decoding', 'async');
      if (img.decode) {
        img.decode().catch(() => {});
      }
    });
  });



// SECTION 2: Recent project carousel
window.addEventListener('load', () => {
  const track = document.querySelector('.carousel-track');
  const cards = document.querySelectorAll('.modern-project-card');
  const leftBtn = document.querySelector('.carousel-btn.left');
  const rightBtn = document.querySelector('.carousel-btn.right');

  let cardWidth = cards[0].offsetWidth + 24; // 24px = 1.5rem gap
  let direction = 1; // 1 for right, -1 for left

  function moveBy(offset) {
    track.scrollBy({
      left: offset,
      behavior: 'smooth'
    });
  }

  function isAtEnd() {
    return track.scrollLeft + track.offsetWidth >= track.scrollWidth - 1;
  }

  function isAtStart() {
    return track.scrollLeft <= 0;
  }

  let autoSlide = setInterval(() => {
    if (isAtEnd()) direction = -1;
    else if (isAtStart()) direction = 1;

    moveBy(direction * cardWidth);
  }, 2000);

  // Manual navigation
  leftBtn.addEventListener('click', () => {
    moveBy(-cardWidth);
    resetInterval();
  });

  rightBtn.addEventListener('click', () => {
    moveBy(cardWidth);
    resetInterval();
  });

  // Pause on hover
  track.addEventListener('mouseenter', () => clearInterval(autoSlide));
  track.addEventListener('mouseleave', resetInterval);

  function resetInterval() {
    clearInterval(autoSlide);
    autoSlide = setInterval(() => {
      if (isAtEnd()) direction = -1;
      else if (isAtStart()) direction = 1;

      moveBy(direction * cardWidth);
    }, 2000);
  }
});

// SECTION 3: Testimonials auto-scroll

document.addEventListener('DOMContentLoaded', () => {
  const track = document.querySelector('.testimonial-track');
  const cards = document.querySelectorAll('.testimonial-card');
  const maxScrollLeft = () => track.scrollWidth - track.clientWidth;
  const buffer = 10;
  let direction = 1;

  function scrollAuto() {
    const current = track.scrollLeft;
    if (current >= maxScrollLeft() - buffer) direction = -1;
    else if (current <= buffer) direction = 1;

    const next = current + direction * (cards[0].offsetWidth + 16);
    track.scrollTo({ left: next, behavior: 'smooth' });
  }

  let autoSlide = setInterval(scrollAuto, 3000);

  track.addEventListener('mouseenter', () => clearInterval(autoSlide));
  track.addEventListener('mouseleave', () => {
    autoSlide = setInterval(scrollAuto, 3000);
  });
});






      

// SECTION 4: Skills tab switching
const tabs = document.querySelectorAll('.skill-tab');
const panels = document.querySelectorAll('.skill-panel');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    panels.forEach(panel => {
      panel.classList.remove('active');
      if (panel.id === tab.dataset.target) {
        panel.classList.add('active');
      }
    });
  });
});


// Load items as soon as the DOM is ready (faster than window.onload)
window.addEventListener("load", () => {
  const items = document.querySelectorAll(".collection-item");
  items.forEach(item => item.classList.add("loaded"));

  // Force layout recalculation (fallback)
  setTimeout(() => {
    document.getElementById("featured-work").style.minHeight = "auto";
  }, 500);
});





// Open and Close Modal
const openBtn = document.getElementById("openContact");
  const modal = document.getElementById("contactModal");
  const closeBtn = document.getElementById("closeModal");

  openBtn.addEventListener("click", () => {
    modal.style.display = "block";
  });

  closeBtn.addEventListener("click", () => {
    modal.style.display = "none";
  });

  window.addEventListener("click", (e) => {
    if (e.target == modal) {
      modal.style.display = "none";
    }
  });






 
  






//  Show More Projects Button Toggle

  document.querySelectorAll('[data-toggle]').forEach(btn=>{
  btn.addEventListener('click', e=>{
    const tgt = document.querySelector(btn.dataset.toggle);
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    tgt.hidden = expanded;
    btn.setAttribute('aria-expanded', !expanded);
    btn.textContent = expanded ? 'Show Projects' : 'Hide Projects';
  });
});