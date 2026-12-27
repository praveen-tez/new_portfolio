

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

  const menu = document.getElementById('mobile-more-menu');
  const trigger = document.getElementById('more-nav-button');
  if (menu && trigger) {
    trigger.addEventListener('click', () => menu.showModal());
    menu.querySelector('.close-more').addEventListener('click', () => menu.close());
    menu.addEventListener('click', e => { if (e.target === menu) menu.close(); });
  }
});









// Open and Close Modal
const openBtn = document.getElementById("openContact");
const modal = document.getElementById("contactModal");
const closeBtn = document.getElementById("closeModal");

if (openBtn && modal && closeBtn) {
  openBtn.addEventListener("click", (e) => {
    e.preventDefault();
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
}








// Form Country Code Script

const input = document.querySelector("#phone");
const iti = input && window.intlTelInput ? window.intlTelInput(input, {
  separateDialCode: true,
  initialCountry: "in",
  preferredCountries: ["in"],
  utilsScript: "https://cdn.jsdelivr.net/npm/intl-tel-input@17/build/js/utils.js",
}) : null;

const contactFormEl = document.getElementById('contactForm');
if (contactFormEl && iti) contactFormEl.addEventListener('submit', function (event) {
  // Phone is optional; only validate it when the visitor typed one.
  if (input.value.trim() && window.intlTelInputUtils && !iti.isValidNumber()) {
    event.preventDefault();
    document.getElementById('phoneError').textContent = 'Enter a valid number, or leave it blank.';
    return false;
  }

  let fullNumberInput = this.querySelector('input[name="fullPhone"]');
  if (fullNumberInput) fullNumberInput.remove();
  fullNumberInput = document.createElement('input');
  fullNumberInput.type = 'hidden';
  fullNumberInput.name = 'fullPhone';
  fullNumberInput.value = iti.getNumber() || input.value;
  this.appendChild(fullNumberInput);
});





// Form validation script 

 // Phone number input handling
const phoneInput = document.getElementById('phone');
if (phoneInput) {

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
}

// 4. Keep your existing validation (unchanged)
if (contactFormEl) contactFormEl.addEventListener('submit', function(event) {
  let valid = true;
  
  // Clear previous errors
  document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
  
  // Name validation (unchanged)
  if (!this.name.value.trim()) {
    document.getElementById('nameError').textContent = 'Enter your name.';
    valid = false;
  }
  
  // Email validation (unchanged)
  const email = this.email.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!email) {
    document.getElementById('emailError').textContent = 'Enter your email.';
    valid = false;
  } else if (!emailPattern.test(email)) {
    document.getElementById('emailError').textContent = 'Enter a valid email, like you@example.com.';
    valid = false;
  }
  
  // Phone validation (updated to match enforcement)
  const phone = this.phone.value.trim();
  if (phone && (phone.length < 7 || phone.length > 15 || (iti && window.intlTelInputUtils && !iti.isValidNumber()))) {
    document.getElementById('phoneError').textContent = 'Enter a valid phone number.';
    valid = false;
  }
  
  // Message validation (unchanged)
  if (!this.message.value.trim()) {
    document.getElementById('messageError').textContent = 'Write a short message.';
    valid = false;
  }
  
  this.querySelectorAll('[aria-describedby]').forEach(field => {
    const error = document.getElementById(field.getAttribute('aria-describedby'));
    if (error) field.setAttribute('aria-invalid', String(!!error.textContent));
  });
  if (!valid) {
    event.preventDefault();
    this.querySelector('[aria-invalid="true"]')?.focus();
  }
});




// Flip a card

document.querySelectorAll('.card').forEach(card => {
  const tooltip = document.createElement('div');
  tooltip.className = 'cursor-tooltip';
  tooltip.textContent = 'Click to flip';
  card.appendChild(tooltip);

  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    tooltip.style.left = e.clientX - rect.left + 15 + 'px';
    tooltip.style.top = e.clientY - rect.top - 20 + 'px';
  });

  card.addEventListener('mouseenter', () => tooltip.style.opacity = 1);
  card.addEventListener('mouseleave', () => tooltip.style.opacity = 0);
});

