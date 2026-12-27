/* Asks before Google Analytics runs. The choice is kept in this browser and can be changed from the footer. */
(function () {
  var tag = document.currentScript, id = tag && tag.getAttribute('data-ga');
  if (!id) return;
  var KEY = 'analytics-consent', bar, loaded = false;
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* private mode: ask again next visit */ } }

  function load() {
    window['ga-disable-' + id] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id);
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(s);
  }
  function stop() {
    window['ga-disable-' + id] = true;
    var host = location.hostname.split('.');
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ga') !== 0) return;
      var gone = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      document.cookie = gone;
      for (var i = 0; i < host.length - 1; i++) document.cookie = gone + '; domain=.' + host.slice(i).join('.');
    });
  }
  function choose(v) { save(v); if (v === 'yes') load(); else stop(); if (bar) { bar.remove(); bar = null; } }

  function ask(focus) {
    if (bar) {
      if (focus) bar.querySelector('button').focus();
      return;
    }
    bar = document.createElement('div');
    bar.setAttribute('role', 'region');
    bar.className = 'b-consent';
    bar.setAttribute('aria-label', 'Cookie choice');
    bar.innerHTML = '<p>Allow Google Analytics cookies to measure visits? ' +
      '<a href="/privacy-policy/">Privacy Policy</a></p>' +
      '<div><button type="button" data-v="no">Decline</button><button type="button" data-v="yes">Accept</button></div>';
    bar.addEventListener('click', function (e) { var v = e.target.getAttribute('data-v'); if (v) choose(v); });
    const footer = document.querySelector('.b-foot');
    if (footer) footer.before(bar);
    else document.body.appendChild(bar);
    if (focus) bar.querySelector('button').focus();
  }

  document.addEventListener('click', function (e) { if (e.target.closest('[data-cookie-settings]')) ask(true); });
  var choice = read();
  if (choice === 'yes') load();
  else if (choice === 'no') stop();
  else ask(false);
})();
