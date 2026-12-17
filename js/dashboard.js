const revealItems = document.querySelectorAll(".reveal");

requestAnimationFrame(() => {
  revealItems.forEach((item, index) => {
    window.setTimeout(() => item.classList.add("in"), index * 90);
  });
});

document.querySelectorAll("[data-count]").forEach((node) => {
  const target = Number(node.dataset.count);
  const suffix = node.dataset.suffix || "";
  const duration = 780;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    node.textContent = `${Math.round(target * eased)}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  }

  requestAnimationFrame(tick);
});

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", (event) => {
    event.preventDefault();
    document.querySelectorAll(".nav-item").forEach((link) => {
      link.classList.remove("active");
      link.removeAttribute("aria-current");
    });
    item.classList.add("active");
    item.setAttribute("aria-current", "page");
  });
});

const search = document.querySelector('.search-field input[type="search"]');
const matchRows = document.querySelectorAll(".match-row");

if (search) {
  search.addEventListener("input", () => {
    const query = search.value.trim().toLowerCase();

    matchRows.forEach((row) => {
      row.hidden = query.length > 0 && !row.textContent.toLowerCase().includes(query);
    });
  });
}
