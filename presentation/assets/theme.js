/*
  Tema claro / escuro: liga o botão .theme-toggle e guarda a escolha em localStorage (bot-theme).
  Light / dark theme: wires the .theme-toggle button and stores the choice in localStorage (bot-theme).
  Sem escolha guardada segue o sistema (prefers-color-scheme). / With no stored choice it follows the system.
  O tema inicial é posto antes da primeira pintura por este trecho no <head> de cada página:
  The initial theme is set before first paint by this snippet in each page's <head>:
    <script>(function(){var t;try{t=localStorage.getItem('bot-theme')}catch(e){}if(t!=='dark'&&t!=='light'){try{t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}catch(e){t='light'}}document.documentElement.setAttribute('data-theme',t)})()</script>
  Na pré-visualização do HUB (iframe sandbox) o localStorage pode falhar: o tema segue então o sistema
  e o botão muda só a página aberta. / In the HUB preview (sandboxed iframe) localStorage may throw:
  the theme then follows the system and the button only changes the open page.
*/
(function () {
  'use strict';

  var KEY = 'bot-theme';
  var root = document.documentElement;
  var mq = null;
  try { mq = window.matchMedia('(prefers-color-scheme: dark)'); } catch (e) { /* sem matchMedia */ }

  function stored() {
    try { var t = localStorage.getItem(KEY); return t === 'dark' || t === 'light' ? t : null; } catch (e) { return null; }
  }
  function system() { return mq && mq.matches ? 'dark' : 'light'; }
  function current() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }

  function label(dark) {
    var en = /^en/i.test(root.lang || '');
    if (en) return dark ? 'Switch to light theme' : 'Switch to dark theme';
    return dark ? 'Mudar para tema claro' : 'Mudar para tema escuro';
  }

  function sync() {
    var dark = current() === 'dark';
    Array.prototype.forEach.call(document.querySelectorAll('.theme-toggle'), function (b) {
      b.setAttribute('aria-pressed', String(dark));
      b.setAttribute('aria-label', label(dark));
      b.title = label(dark);
    });
  }

  function apply(t) { root.setAttribute('data-theme', t); sync(); }

  // O trecho do <head> já pôs o tema; isto cobre páginas sem ele. / The head snippet already set it; this covers pages without it.
  if (!root.hasAttribute('data-theme')) apply(stored() || system());

  Array.prototype.forEach.call(document.querySelectorAll('.theme-toggle'), function (b) {
    b.addEventListener('click', function () {
      var t = current() === 'dark' ? 'light' : 'dark';
      apply(t);
      try { localStorage.setItem(KEY, t); } catch (e) { /* sem armazenamento: só esta página */ }
    });
  });

  // Sem escolha guardada, acompanha o sistema. / With no stored choice, follow the system.
  if (mq) {
    var onChange = function () { if (!stored()) apply(system()); };
    if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
  }
  // Outras abas da mesma origem. / Other tabs of the same origin.
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(stored() || system()); });

  // A página de entrada muda a língua sem navegar: atualiza o rótulo. / The landing page switches language in place: update the label.
  try { new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['lang'] }); } catch (e) { /* sem MutationObserver */ }

  sync();
})();
