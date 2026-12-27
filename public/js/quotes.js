(function () {
  const track = document.querySelector('.home-quotes');
  if (!track || track.children.length < 2) return;
  const controls = document.querySelector('.quote-controls');
  const [prev, next] = controls.querySelectorAll('button');
  const status = controls.querySelector('span');
  const total = track.children.length;
  const stride = () => track.children[1].getBoundingClientRect().left - track.children[0].getBoundingClientRect().left;
  function update() {
    const first = Math.round(track.scrollLeft / stride()) + 1;
    const count = Math.round(track.clientWidth / stride());
    controls.hidden = total <= count;
    prev.disabled = first === 1;
    next.disabled = first + count > total;
    const range = count > 1 ? first + '–' + (first + count - 1) : first;
    const text = range + ' / ' + total;
    if (status.textContent !== text) status.textContent = text;
  }
  [prev, next].forEach((button, i) => button.addEventListener('click', () => {
    track.scrollBy({left: stride() * (i ? 1 : -1), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }));
  track.addEventListener('scroll', update);
  window.addEventListener('resize', update);
  update();
})();
