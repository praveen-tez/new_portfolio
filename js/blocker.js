// Disable Right-Click
  document.addEventListener("contextmenu", (e) => e.preventDefault());

  // Disable Common DevTools Shortcuts (F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U)
  document.onkeydown = function (e) {
    if (
      e.keyCode === 123 || // F12
      (e.ctrlKey && e.shiftKey && (e.keyCode === 73 || e.keyCode === 74)) || // Ctrl+Shift+I or Ctrl+Shift+J
      (e.ctrlKey && e.keyCode === 85) // Ctrl+U
    ) {
      e.preventDefault();
      alert("Developer tools are disabled on this site!");
      return false;
    }
  };

  // Detect DevTools Open (Resize Hack)
  let devtoolsOpen = false;
  const threshold = 160; // px
  setInterval(function () {
    if (window.outerWidth - window.innerWidth > threshold ||
        window.outerHeight - window.innerHeight > threshold) {
      if (!devtoolsOpen) {
        devtoolsOpen = true;
        alert("Inspect Element is not allowed!");
        window.location.reload(); // Reload page if opened
      }
    } else {
      devtoolsOpen = false;
    }
  }, 1000);
