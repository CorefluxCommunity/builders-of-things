/*
  Utilitários partilhados: regras de nomes UNS e formatação de números.
  Shared helpers: UNS naming rules and number formatting.
  A língua vem de <html lang>: "en..." usa inglês, tudo o resto usa português de Portugal.
  The language comes from <html lang>: "en..." uses English, anything else uses European Portuguese.
*/
(function () {
  'use strict';

  var EN = /^en/i.test(document.documentElement.lang || '');
  var LOCALE = EN ? 'en-GB' : 'pt-PT';

  var T = EN ? {
    levels: ['Enterprise', 'Site', 'Area', 'Line', 'Equipment', 'Metric'],
    empty: 'This level is still empty.',
    upper: 'It has capital letters. In the UNS everything is lower case.',
    space: 'It has spaces. Use _ to separate words.',
    accent: 'It has accents or symbols (ç, ã, °). Write it without them.',
    slash: 'It has a / inside the name: that creates an extra level.',
    sep: 'Wrong separator inside the name (. - \\). Use _.',
    wild: '# and + are reserved in MQTT.',
    other: 'It has characters that are not letters, numbers or _.'
  } : {
    levels: ['Empresa', 'Fábrica', 'Área', 'Linha', 'Equipamento', 'Métrica'],
    empty: 'Falta preencher este nível.',
    upper: 'Tem maiúsculas. No UNS escreve-se tudo em minúsculas.',
    space: 'Tem espaços. Usa _ para separar palavras.',
    accent: 'Tem acentos ou símbolos (ç, ã, °). Escreve sem eles.',
    slash: 'Tem uma / dentro do nome: isso cria um nível a mais.',
    sep: 'Separador errado dentro do nome (. - \\). Usa _.',
    wild: '# e + são reservados no MQTT.',
    other: 'Tem caracteres que não são letras, números ou _.'
  };

  var LEVELS = [
    { key: 'empresa', label: T.levels[0], example: 'afia' },
    { key: 'fabrica', label: T.levels[1], example: 'aveiro' },
    { key: 'area', label: T.levels[2], example: 'stamping' },
    { key: 'linha', label: T.levels[3], example: 'line_01' },
    { key: 'celula', label: T.levels[4], example: 'prensa_01' },
    { key: 'metrica', label: T.levels[5], example: 'vibracao_mm_s' }
  ];

  // Sugere um nome limpo: minúsculas, sem acentos, _ no lugar de espaços e separadores
  function slug(text) {
    return String(text || '')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/°/g, '')
      .toLowerCase()
      .replace(/[\s\-.\/\\|>:,]+/g, '_')
      .replace(/[^a-z0-9_]/g, '')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');
  }

  // Devolve a lista de problemas de um nome de nível (vazia se estiver bem)
  function nameIssues(name) {
    var issues = [];
    var raw = String(name == null ? '' : name);
    if (!raw.trim()) { issues.push({ code: 'empty', text: T.empty }); return issues; }
    if (/[A-Z]/.test(raw)) issues.push({ code: 'upper', text: T.upper });
    if (/\s/.test(raw)) issues.push({ code: 'space', text: T.space });
    if (/[^\x00-\x7F]/.test(raw)) issues.push({ code: 'accent', text: T.accent });
    if (/\//.test(raw)) issues.push({ code: 'slash', text: T.slash });
    if (/[.\-\\]/.test(raw)) issues.push({ code: 'sep', text: T.sep });
    if (/[#+]/.test(raw)) issues.push({ code: 'wild', text: T.wild });
    var rest = raw.replace(/[A-Za-z0-9_\s\/.\-\\#+]/g, '').replace(/[^\x00-\x7F]/g, '');
    if (rest.length) issues.push({ code: 'other', text: T.other });
    return issues;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // Tópico com separadores realçados
  function topicHtml(segments, sep) {
    sep = sep || '/';
    return segments.map(function (s) { return escapeHtml(s); }).join('<span class="sep">' + escapeHtml(sep) + '</span><wbr>');
  }

  function num(v, digits) {
    return Number(v).toLocaleString(LOCALE, { minimumFractionDigits: digits || 0, maximumFractionDigits: digits || 0 });
  }

  // Gerador pseudoaleatório com semente, para dados iguais em todas as sessões
  function seeded(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  window.UNS = { lang: EN ? 'en' : 'pt', LEVELS: LEVELS, slug: slug, nameIssues: nameIssues, escapeHtml: escapeHtml, topicHtml: topicHtml, num: num, seeded: seeded };
})();
