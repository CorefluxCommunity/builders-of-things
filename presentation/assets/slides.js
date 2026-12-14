/*
  Slides: realce de sintaxe LoT e memória da língua escolhida.
  Slides: LoT syntax highlighting and remembering the chosen language.
  <pre class="lot" data-hl="2,5"> realça as linhas 2 e 5. / highlights lines 2 and 5.
*/
(function () {
  'use strict';

  function esc(s) {
    return s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; });
  }

  var TOKEN = /(\/\/[^\n]*|--[^\n]*)|("[^"\n]*")|(\{[^}\n]+\})|(\b[A-Z][A-Z0-9_]{1,}\b)|(\b\d+(?:\.\d+)?\b)/g;

  function highlightLine(line) {
    var out = '', last = 0, m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(line))) {
      out += esc(line.slice(last, m.index));
      var cls = m[1] ? 'cm' : m[2] ? 'str' : m[3] ? 'var' : m[4] ? 'kw' : 'num';
      out += '<span class="' + cls + '">' + esc(m[0]) + '</span>';
      last = m.index + m[0].length;
    }
    return out + esc(line.slice(last));
  }

  Array.prototype.forEach.call(document.querySelectorAll('pre.lot'), function (pre) {
    var hl = (pre.getAttribute('data-hl') || '').split(',').map(function (n) { return parseInt(n, 10); });
    var lines = pre.textContent.replace(/^\n+|\s+$/g, '').split('\n');
    pre.innerHTML = lines.map(function (l, i) {
      var h = highlightLine(l);
      return hl.indexOf(i + 1) >= 0 ? '<span class="hl">' + h + '</span>' : h;
    }).join('\n');
  });

  // Lembra a língua quando se usa o botão PT / EN. / Remember the language when the PT / EN button is used.
  Array.prototype.forEach.call(document.querySelectorAll('a.lang-switch'), function (a) {
    a.addEventListener('click', function () {
      try { localStorage.setItem('bot-lang', /^en/i.test(a.getAttribute('hreflang') || '') ? 'en' : 'pt'); } catch (e) { /* sem armazenamento */ }
    });
  });
})();
