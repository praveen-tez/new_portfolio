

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

