document.addEventListener("DOMContentLoaded", () => {
  // --- 1. Global Shimmer Image Loader ---
  const images = document.querySelectorAll("img:not(.no-shimmer)");
  
  images.forEach(img => {
    // Only apply shimmer to images that are large enough or not icons
    if (img.width < 50 || img.height < 50) return;

    // Create wrapper
    const wrapper = document.createElement("div");
    wrapper.className = "shimmer-wrapper";
    // Match the image's layout properties roughly
    wrapper.style.display = "inline-block";
    if (img.style.width) wrapper.style.width = img.style.width;
    if (img.style.height) wrapper.style.height = img.style.height;
    if (img.classList.length > 0) wrapper.className += " " + img.className;
    
    // Add loading class to image
    img.classList.add("image-loading");
    
    // Wrap image
    img.parentNode.insertBefore(wrapper, img);
    wrapper.appendChild(img);
    
    // Once loaded, remove shimmer and show image
    if (img.complete) {
      removeShimmer(wrapper, img);
    } else {
      img.addEventListener("load", () => {
        removeShimmer(wrapper, img);
      });
      // Fallback if image fails to load
      img.addEventListener("error", () => {
        wrapper.classList.remove("shimmer-wrapper");
      });
    }
  });

  function removeShimmer(wrapper, img) {
    wrapper.classList.remove("shimmer-wrapper");
    img.classList.replace("image-loading", "image-loaded");
    // Ensure the wrapper doesn't restrict the image size after load
    wrapper.style.display = "contents"; 
  }

  // --- 2. Scroll Progress Indicator ---
  // Only add on pages that are likely long (like case studies)
  if (document.body.scrollHeight > window.innerHeight * 1.5) {
    const progressBar = document.createElement("div");
    progressBar.style.position = "fixed";
    progressBar.style.top = "0";
    progressBar.style.left = "0";
    progressBar.style.height = "4px";
    progressBar.style.backgroundColor = document.body.classList.contains("sx") ? "#ff6a3d" : "#000000";
    progressBar.style.width = "0%";
    progressBar.style.zIndex = "9999";
    progressBar.style.transition = "width 0.1s ease-out";
    document.body.appendChild(progressBar);

    window.addEventListener("scroll", () => {
      const scrollPx = document.documentElement.scrollTop;
      const winHeightPx = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = `${(scrollPx / winHeightPx) * 100}%`;
      progressBar.style.width = scrolled;
    });
  }

  // --- 3. Dynamic Navbar Color (Smart Invert) ---
  const navbar = document.getElementById('navbar');
  if (navbar) {
    const style = document.createElement('style');
    style.innerHTML = `
      .navbar {
        transition: background-color 0.3s ease, box-shadow 0.3s ease !important;
      }
      .navbar.nav-light-mode .nav-link {
        color: rgba(255, 255, 255, 0.9) !important;
      }
      .navbar.nav-light-mode .nav-link:hover {
        color: #fff !important;
      }
      .navbar.nav-light-mode .brand img, .navbar.nav-light-mode .social-icon {
        filter: brightness(0) invert(1) !important;
      }
      .navbar.nav-light-mode #menu-button span, .navbar.nav-light-mode #menu-button span::before, .navbar.nav-light-mode #menu-button span::after {
        background-color: white !important;
      }
    `;
    document.head.appendChild(style);

    const darkRegions = [];
    
    // Allow time for CSS to fully apply before calculating colors
    setTimeout(() => {
        const potentialRegions = document.querySelectorAll('section, footer, .case-study-card-outer, .contact-page, .footer-holder');
        
        potentialRegions.forEach(el => {
            const bg = window.getComputedStyle(el).backgroundColor;
            const match = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
            if (match) {
                const r = parseInt(match[1]);
                const g = parseInt(match[2]);
                const b = parseInt(match[3]);
                const aMatch = bg.match(/rgba?\(\d+,\s*\d+,\s*\d+,\s*([\d.]+)\)/);
                const alpha = aMatch ? parseFloat(aMatch[1]) : 1;
                
                if (alpha > 0.1) {
                    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
                    if (luma < 120) { // If it's a dark background
                        darkRegions.push(el);
                    }
                }
            }
        });
        console.log("Navbar Smart Invert: Detected " + darkRegions.length + " dark sections.");
    }, 800);

    window.addEventListener('scroll', () => {
        if (!darkRegions.length) return;
        const navRect = navbar.getBoundingClientRect();
        const checkY = navRect.bottom - 15; // Checking point near the bottom of the navbar
        
        let isOverDark = false;
        for (let i = 0; i < darkRegions.length; i++) {
            const rect = darkRegions[i].getBoundingClientRect();
            // Check if navbar overlaps this dark region
            if (checkY >= rect.top && checkY <= rect.bottom) {
                isOverDark = true;
                break;
            }
        }
        
        if (isOverDark) {
            navbar.classList.add('nav-light-mode');
        } else {
            navbar.classList.remove('nav-light-mode');
        }
    }, { passive: true });
  }

});

// Bottom Nav Active State
document.addEventListener('DOMContentLoaded', () => {
    const currentPath = window.location.pathname;
    const bottomNavItems = document.querySelectorAll('.bottom-nav-item');
    bottomNavItems.forEach(item => {
        if (!item.href) return;
        const itemPath = new URL(item.href).pathname;
        if (currentPath === itemPath && itemPath !== '') {
            item.classList.add('active');
            const icon = item.querySelector('i');
            if (icon && icon.className.includes('bx-')) {
                icon.className = icon.className.replace('bx-', 'bxs-');
            }
        }
    });
});
