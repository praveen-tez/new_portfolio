(function () {
  var inp = document.getElementById('bench-in'); if (!inp) return;
  var $ = function (i) { return document.getElementById(i); };
  var enc = new TextEncoder();
  function run() {
    var v = inp.value, b = enc.encode(v);
    $('bo-len').textContent = v.length + ' characters, ' + b.length + ' bytes';
    $('bo-hex').textContent = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(' ');
    $('bo-bin').textContent = Array.prototype.slice.call(b, 0, 12).map(function (x) { return ('0000000' + x.toString(2)).slice(-8); }).join(' ') + (b.length > 12 ? ' …' : '');
    var bin = ''; b.forEach(function (x) { bin += String.fromCharCode(x); }); $('bo-b64').textContent = btoa(bin);
    $('bo-rot').textContent = v.replace(/[a-z]/gi, function (c) { var k = c <= 'Z' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - k + 13) % 26 + k); });
    if (window.crypto && crypto.subtle) crypto.subtle.digest('SHA-256', b).then(function (h) {
      $('bo-sha').textContent = Array.prototype.map.call(new Uint8Array(h), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    }); else $('bo-sha').textContent = 'Needs a secure (https) connection';
  }
  inp.addEventListener('input', run); run();
  document.querySelectorAll('[data-bench-sample]').forEach(function (b) { b.addEventListener('click', function () { inp.value = b.getAttribute('data-bench-sample'); run(); inp.focus(); }); });
  /* hex marginalia on the board: real bytes of the subject name */
  document.querySelectorAll('[data-hex]').forEach(function (el) {
    var t = el.getAttribute('data-hex'), out = [], bytes = enc.encode(t);
    for (var r = 0; r < 6; r++) { var row = ('000' + (r * 16).toString(16)).slice(-4) + '  '; for (var i = 0; i < 8; i++) row += ('0' + bytes[(r * 8 + i) % bytes.length].toString(16)).slice(-2) + ' '; out.push(row); }
    el.textContent = out.join('\n');
  });
})();
