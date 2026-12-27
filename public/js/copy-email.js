(function(){
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-copy-email]');
    if (!b) return;
    var mail = b.getAttribute('data-copy-email');
    var done = function () {
      var label = b.querySelector('span'); if (!label) return;
      var old = b.getAttribute('data-label') || label.textContent; b.setAttribute('data-label', old);
      label.textContent = 'Copied'; b.classList.add('is-copied');
      setTimeout(function () { label.textContent = old; b.classList.remove('is-copied'); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(mail).then(done, function () { window.location.href = 'mailto:' + mail; });
    else { var t = document.createElement('textarea'); t.value = mail; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (x) { window.location.href = 'mailto:' + mail; } t.remove(); }
  });
})();
