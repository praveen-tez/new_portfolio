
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
      img.decode().catch(() => { });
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

document.querySelectorAll('[data-toggle]').forEach(btn => {
  btn.addEventListener('click', e => {
    const tgt = document.querySelector(btn.dataset.toggle);
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    tgt.hidden = expanded;
    btn.setAttribute('aria-expanded', !expanded);
    btn.textContent = expanded ? 'Show Projects' : 'Hide Projects';
  });
});






// Form Country Code Script

const input = document.querySelector("#phone");
const iti = window.intlTelInput(input, {
  separateDialCode: true,
  initialCountry: "in",
  // preferredCountries: ["in", "jp", "us", "gb"],
  preferredCountries: ["in"],
  geoIpLookup: function (callback) {
    fetch('https://ipinfo.io/json?token=YOUR_TOKEN_HERE')
      .then(resp => resp.json())
      .then(resp => callback(resp.country))
      .catch(() => callback('us'));
  },
  utilsScript: "https://cdn.jsdelivr.net/npm/intl-tel-input@17/build/js/utils.js",
});

document.getElementById('contactForm').addEventListener('submit', function (event) {
  if (!iti.isValidNumber()) {
    event.preventDefault();
    alert('Please enter all required fields correctly.');
    return false;
  }

  let fullNumberInput = this.querySelector('input[name="fullPhone"]');
  if (fullNumberInput) fullNumberInput.remove();
  fullNumberInput = document.createElement('input');
  fullNumberInput.type = 'hidden';
  fullNumberInput.name = 'fullPhone';
  fullNumberInput.value = iti.getNumber();
  this.appendChild(fullNumberInput);
});





// Form validation script 

 // Phone number input handling
const phoneInput = document.getElementById('phone');

// 1. Enforce numeric-only input
phoneInput.addEventListener('input', function(e) {
  this.value = this.value.replace(/\D/g, ''); // Remove non-digits
});

// 2. Block non-numeric paste
phoneInput.addEventListener('paste', function(e) {
  e.preventDefault();
  const pastedText = (e.clipboardData || window.clipboardData).getData('text');
  document.execCommand('insertText', false, pastedText.replace(/\D/g, ''));
});

// 3. Mobile numeric keyboard
phoneInput.setAttribute('inputmode', 'numeric');

// 4. Keep your existing validation (unchanged)
document.getElementById('contactForm').addEventListener('submit', function(event) {
  let valid = true;
  
  // Clear previous errors
  document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
  
  // Name validation (unchanged)
  if (!this.name.value.trim()) {
    document.getElementById('nameError').textContent = 'Full Name is required.';
    valid = false;
  }
  
  // Email validation (unchanged)
  const email = this.email.value.trim();
  const emailPattern = /^[a-zA-Z0-9._%+-]+@(gmail\.com|yahoo\.com|outlook\.com|hotmail\.com|icloud\.com)$/;
  if (!email) {
    document.getElementById('emailError').textContent = 'Email is required.';
    valid = false;
  } else if (!emailPattern.test(email)) {
    document.getElementById('emailError').textContent = 'Enter Correct Email Address.';
    valid = false;
  }
  
  // Phone validation (updated to match enforcement)
  const phone = this.phone.value.trim();
  if (!phone) {
    document.getElementById('phoneError').textContent = 'Phone number is required.';
    valid = false;
  } else if (phone.length < 7 || phone.length > 15) {
    document.getElementById('phoneError').textContent = 'Enter Correct Phone Number.';
    valid = false;
  }
  
  // Message validation (unchanged)
  if (!this.message.value.trim()) {
    document.getElementById('messageError').textContent = 'Message is required.';
    valid = false;
  }
  
  if (!valid) {
    event.preventDefault();
  }
});
