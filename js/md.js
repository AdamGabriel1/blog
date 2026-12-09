/* ============================================================
   Parser Markdown mínimo — sem dependências externas
   Justificativa: o blog é estático e sem build; um parser embutido
   de ~120 linhas evita depender de CDN (risco de quebra de versão)
   e mantém o carregamento leve. Suporta o subconjunto usado nos
   posts: títulos (# a ####), parágrafos, listas (- e 1.), citações
   (>), código em bloco (```), código inline, negrito, itálico,
   links [texto](url) e separadores (---). Todo o HTML de entrada
   é escapado antes da formatação (proteção contra XSS).
   ============================================================ */
(function () {
  'use strict';

  function escapeHtml(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* Formatações inline aplicadas sobre texto já escapado */
  function inline(text) {
    var out = text;
    // Código inline primeiro, para não conflitar com outros marcadores
    out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
    // Links [texto](url) — somente http(s) ou âncoras relativas
    out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g, function (m, label, url) {
      return '<a href="' + url + '" rel="noopener">' + label + '</a>';
    });
    // Negrito e itálico
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return out;
  }

  function parse(markdown) {
    var lines = String(markdown).replace(/\r\n/g, '\n').split('\n');
    var html = [];
    var i = 0;
    var paraBuffer = [];

    function flushParagraph() {
      if (paraBuffer.length) {
        html.push('<p>' + inline(paraBuffer.join(' ')) + '</p>');
        paraBuffer = [];
      }
    }

    while (i < lines.length) {
      var line = lines[i];

      // Bloco de código cercado (```)
      if (/^```/.test(line.trim())) {
        flushParagraph();
        var codeLines = [];
        i++;
        while (i < lines.length && !/^```/.test(lines[i].trim())) {
          codeLines.push(lines[i]);
          i++;
        }
        i++; // consome o fechamento ```
        html.push('<pre><code>' + escapeHtml(codeLines.join('\n')) + '</code></pre>');
        continue;
      }

      // Cabeçalhos
      var heading = line.match(/^(#{1,4})\s+(.*)$/);
      if (heading) {
        flushParagraph();
        var level = heading[1].length;
        html.push('<h' + level + '>' + inline(escapeHtml(heading[2])) + '</h' + level + '>');
        i++;
        continue;
      }

      // Separador horizontal
      if (/^\s*(---|\*\*\*)\s*$/.test(line)) {
        flushParagraph();
        html.push('<hr>');
        i++;
        continue;
      }

      // Citação (> ...)
      if (/^>\s?/.test(line)) {
        flushParagraph();
        var quoteLines = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) {
          quoteLines.push(lines[i].replace(/^>\s?/, ''));
          i++;
        }
        html.push('<blockquote>' + inline(escapeHtml(quoteLines.join(' '))) + '</blockquote>');
        continue;
      }

      // Lista não ordenada (- ...)
      if (/^\s*-\s+/.test(line)) {
        flushParagraph();
        var ulItems = [];
        while (i < lines.length && /^\s*-\s+/.test(lines[i])) {
          ulItems.push('<li>' + inline(escapeHtml(lines[i].replace(/^\s*-\s+/, ''))) + '</li>');
          i++;
        }
        html.push('<ul>' + ulItems.join('') + '</ul>');
        continue;
      }

      // Lista ordenada (1. ...)
      if (/^\s*\d+\.\s+/.test(line)) {
        flushParagraph();
        var olItems = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          olItems.push('<li>' + inline(escapeHtml(lines[i].replace(/^\s*\d+\.\s+/, ''))) + '</li>');
          i++;
        }
        html.push('<ol>' + olItems.join('') + '</ol>');
        continue;
      }

      // Linha em branco encerra o parágrafo em construção
      if (line.trim() === '') {
        flushParagraph();
        i++;
        continue;
      }

      // Acumula linhas de parágrafo
      paraBuffer.push(escapeHtml(line.trim()));
      i++;
    }
    flushParagraph();
    return html.join('\n');
  }

  window.MD = { parse: parse, escapeHtml: escapeHtml };
})();
