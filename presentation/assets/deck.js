/*
  Navegação partilhada: passos dentro de uma página, avançar e recuar, ecrã inteiro.
  Teclado: setas esquerda e direita, Page Up e Page Down, Home e End, F para ecrã inteiro.
  O passo atual fica no endereço (#passo-2 em português, #step-2 em inglês) para se poder recarregar ou partilhar,
  e o botão PT / EN leva esse passo para a outra língua.
  Cada página ouve o evento "deck:step" para arrancar ou parar as suas animações.
*/
(function () {
  'use strict';

  // Textos da navegação em português (por omissão) e inglês, escolhidos por <html lang>.
  // Navigation strings in Portuguese (default) and English, picked from <html lang>.
  var EN = /^en/i.test(document.documentElement.lang || '');
  var T = EN ? {
    nav: 'Step navigation', prev: '← Back', next: 'Next →', keys: '<kbd>←</kbd> <kbd>→</kbd> steps · <kbd>F</kbd> full screen',
    fs: 'Full screen', fsExit: 'Exit full screen', step: 'Step', of: 'of', prevLabel: 'Previous', nextLabel: 'Next',
    fsNA: 'Full screen is not available here.', hash: 'step',
    path: 'Block path', slides: 'Slides', activity: 'Activity'
  } : {
    nav: 'Navegação dos passos', prev: '← Recuar', next: 'Avançar →', keys: '<kbd>←</kbd> <kbd>→</kbd> passos · <kbd>F</kbd> ecrã inteiro',
    fs: 'Ecrã inteiro', fsExit: 'Sair do ecrã inteiro', step: 'Passo', of: 'de', prevLabel: 'Anterior', nextLabel: 'Seguinte',
    fsNA: 'O ecrã inteiro não está disponível aqui.', hash: 'passo',
    path: 'Percurso do bloco', slides: 'Slides', activity: 'Atividade'
  };

  var steps = Array.prototype.slice.call(document.querySelectorAll('.step'));
  // O conteúdo (main) é que rola, não a janela. / The content (main) scrolls, not the window.
  var scroller = document.querySelector('main');
  var body = document.body;
  var current = 0;
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  window.Deck = {
    reducedMotion: function () { return !!(mq && mq.matches); },
    go: function (i) { go(i); },
    current: function () { return current; },
    announce: announce
  };

  // Região viva para anunciar mudanças a leitores de ecrã
  var live = document.createElement('div');
  live.className = 'sr-only';
  live.setAttribute('aria-live', 'polite');
  body.appendChild(live);
  function announce(text) { live.textContent = ''; window.setTimeout(function () { live.textContent = text; }, 30); }

  // Barra de navegação
  var nav = document.createElement('nav');
  nav.className = 'deck-nav';
  nav.setAttribute('aria-label', T.nav);

  var prevBtn = button('btn ghost back', T.prev);
  var count = document.createElement('span');
  count.className = 'step-count';
  var dots = document.createElement('div');
  dots.className = 'dots';
  var keys = document.createElement('span');
  keys.className = 'keys';
  keys.innerHTML = T.keys;
  // Ecrã inteiro: só ícone, no fim do cabeçalho junto ao botão do tema. / Full screen: icon only, at the end of the header next to the theme toggle.
  var fsBtn = button('fs-toggle', '');
  fsBtn.setAttribute('aria-label', T.fs);
  fsBtn.title = T.fs + ' (F)';
  fsBtn.setAttribute('aria-pressed', 'false');
  var nextBtn = button('btn primary', T.next);

  steps.forEach(function (s, i) {
    var d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', T.step + ' ' + (i + 1) + ': ' + (s.getAttribute('data-title') || ''));
    d.addEventListener('click', function () { go(i); });
    dots.appendChild(d);
  });

  // Em páginas de atividade, o separador ativo do cabeçalho marca o bloco: o rodapé mostra o percurso do bloco.
  // On activity pages the active header tab marks the block: the footer shows the block path (Slides → Activity → next).
  var actTab = document.querySelector('.activity-nav a[aria-current="page"]:not(.deck-link)');
  var middle = dots;
  if (actTab && steps.length) middle = buildTrail();

  // Recuar e avançar juntos à direita. / Back and next together on the right.
  [count, middle, keys, prevBtn, nextBtn].forEach(function (el) { nav.appendChild(el); });
  body.appendChild(nav);
  fsBtn.setAttribute('aria-keyshortcuts', 'F');
  var topbar = document.querySelector('.topbar');
  if (topbar) topbar.appendChild(fsBtn); else nav.insertBefore(fsBtn, nav.firstChild);

  function buildTrail() {
    var trail = document.createElement('nav');
    trail.className = 'chapter-trail';
    trail.setAttribute('aria-label', T.path);
    function seg(tag, cls, label, href, title) {
      var el = document.createElement(tag);
      el.className = 'seg ' + cls;
      el.textContent = label;
      if (href) el.setAttribute('href', href);
      if (title) el.title = title;
      return el;
    }
    function bar(done) { var b = document.createElement('span'); b.className = 'bar' + (done ? ' done' : ''); b.setAttribute('aria-hidden', 'true'); return b; }
    var cur = seg('div', 'current', '', null);
    cur.setAttribute('aria-current', 'location');
    var lbl = document.createElement('span');
    lbl.textContent = T.activity;
    cur.appendChild(lbl);
    cur.appendChild(dots);
    if (body.dataset.prev) trail.appendChild(seg('a', 'done', T.slides, body.dataset.prev, body.dataset.prevLabel));
    if (body.dataset.prev) trail.appendChild(bar(true));
    trail.appendChild(cur);
    if (body.dataset.next) { trail.appendChild(bar(false)); trail.appendChild(seg('a', 'todo', body.dataset.nextLabel || T.nextLabel, body.dataset.next)); }
    return trail;
  }

  prevBtn.addEventListener('click', function () {
    if (current > 0) go(current - 1);
    else if (body.dataset.prev) window.location.href = body.dataset.prev;
  });
  nextBtn.addEventListener('click', function () {
    if (current < steps.length - 1) go(current + 1);
    else if (body.dataset.next) window.location.href = body.dataset.next;
  });
  fsBtn.addEventListener('click', toggleFullscreen);

  function button(cls, label) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = label;
    return b;
  }

  function go(i, fromHash) {
    if (!steps.length) return;
    i = Math.max(0, Math.min(steps.length - 1, i));
    var changed = i !== current || fromHash;
    current = i;
    steps.forEach(function (s, k) {
      var on = k === i;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    Array.prototype.forEach.call(dots.children, function (d, k) {
      if (k === i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
      d.classList.toggle('is-done', k < i);
    });
    if (actTab) actTab.style.setProperty('--p', ((i + 1) / steps.length).toFixed(3));
    count.textContent = (i + 1) + ' / ' + steps.length;
    prevBtn.disabled = i === 0 && !body.dataset.prev;
    prevBtn.textContent = i === 0 && body.dataset.prev ? '← ' + (body.dataset.prevLabel || T.prevLabel) : T.prev;
    var last = i === steps.length - 1;
    nextBtn.disabled = last && !body.dataset.next;
    nextBtn.textContent = last && body.dataset.next ? (body.dataset.nextLabel || T.nextLabel) + ' →' : T.next;
    var hash = '#' + T.hash + '-' + (i + 1);
    if (window.location.hash !== hash) {
      try { history.replaceState(null, '', hash); } catch (e) { /* alguns visualizadores bloqueiam history */ }
    }
    syncLangSwitch(i);
    if (changed) {
      window.scrollTo(0, 0);
      if (scroller) scroller.scrollTop = 0;
      var title = steps[i].getAttribute('data-title');
      if (title) announce(T.step + ' ' + (i + 1) + ' ' + T.of + ' ' + steps.length + ': ' + title);
      document.dispatchEvent(new CustomEvent('deck:step', { detail: { index: i, el: steps[i] } }));
    }
  }

  // O botão PT / EN abre o mesmo passo na outra língua (#passo-N <-> #step-N).
  // The PT / EN button opens the same step in the other language (#passo-N <-> #step-N).
  var langLinks = Array.prototype.slice.call(document.querySelectorAll('a.lang-switch'));
  function syncLangSwitch(i) {
    langLinks.forEach(function (a) {
      var base = (a.getAttribute('href') || '').split('#')[0];
      if (!base) return;
      var toEn = /^en/i.test(a.getAttribute('hreflang') || a.getAttribute('lang') || '');
      a.setAttribute('href', base + '#' + (toEn ? 'step' : 'passo') + '-' + (i + 1));
    });
  }
  langLinks.forEach(function (a) {
    a.addEventListener('click', function () { if (steps.length) syncLangSwitch(current); });
  });

  function toggleFullscreen() {
    var doc = document;
    if (doc.fullscreenElement || doc.webkitFullscreenElement) {
      (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc);
    } else {
      var el = doc.documentElement;
      var req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req) {
        var p = req.call(el);
        if (p && p.catch) p.catch(function () { announce(T.fsNA); });
      }
    }
  }
  document.addEventListener('fullscreenchange', function () {
    var on = !!document.fullscreenElement;
    body.classList.toggle('is-fullscreen', on);
    fsBtn.setAttribute('aria-label', on ? T.fsExit : T.fs);
    fsBtn.title = (on ? T.fsExit : T.fs) + ' (F)';
    fsBtn.setAttribute('aria-pressed', String(on));
  });

  function typing(el) {
    if (!el) return false;
    var tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
  }

  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || typing(e.target)) return;
    if (e.target && e.target.closest && e.target.closest('[data-own-keys]')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); nextBtn.click(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prevBtn.click(); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(steps.length - 1); }
    else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); toggleFullscreen(); }
  });

  function fromHash() {
    var m = /^#(?:passo|step)-(\d+)$/.exec(window.location.hash || '');
    go(m ? parseInt(m[1], 10) - 1 : 0, true);
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
