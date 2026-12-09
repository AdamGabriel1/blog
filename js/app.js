/* ============================================================
   Lógica do blog: tema claro/escuro, listagem de posts e
   renderização de post individual (client-side, sem build)
   Identificadores em inglês, comentários em português
   ============================================================ */
(function () {
  'use strict';

  var THEME_KEY = 'tema-preferido';

  /* ---------- Tema ---------- */

  function getTheme() {
    try {
      return localStorage.getItem(THEME_KEY)
        || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    } catch (e) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* modo privado */ }
    updateToggleLabel(theme);
  }

  function updateToggleLabel(theme) {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.setAttribute('aria-label', theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro');
    btn.textContent = theme === 'dark' ? '☀' : '☾';
  }

  function initTheme() {
    updateToggleLabel(getTheme());
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        setTheme(getTheme() === 'dark' ? 'light' : 'dark');
      });
    }
  }

  /* ---------- Animação de entrada das seções ---------- */

  function initReveal() {
    var elements = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      elements.forEach(function (el) { el.classList.add('visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    elements.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Utilidades ---------- */

  function formatDate(iso) {
    var months = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
      'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    var parts = iso.split('-');
    return parts[2] + ' de ' + months[parseInt(parts[1], 10) - 1] + ' de ' + parts[0];
  }

  function el(tag, className, html) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  function escapeHtml(text) {
    return window.MD.escapeHtml(text);
  }

  function setMeta(selector, attr, value) {
    var node = document.querySelector(selector);
    if (node) node.setAttribute(attr, value);
  }

  /* ---------- Página inicial: listagem de posts ---------- */

  function renderPostCard(post, wide) {
    var card = el('article', 'post-card reveal' + (wide ? ' wide' : ''));
    var meta = [
      '<span>' + formatDate(post.data) + '</span>',
      '<span>·</span>',
      '<span>' + escapeHtml(post.tempoLeitura) + '</span>'
    ].join(' ');
    var tags = (post.tags || []).map(function (t) {
      return '<span class="tag">' + escapeHtml(t) + '</span>';
    }).join(' ');
    var badge = post.destaque ? '<span class="badge-destaque">Destaque</span>' : '';

    card.innerHTML =
      '<div class="post-meta">' + meta + badge + '</div>' +
      '<h3><a href="post.html?post=' + encodeURIComponent(post.slug) + '">' +
      escapeHtml(post.titulo) + '</a></h3>' +
      '<p class="post-resumo">' + escapeHtml(post.resumo) + '</p>' +
      '<div class="post-meta">' + tags + '</div>';
    return card;
  }

  function renderIndex(posts) {
    var featuredBox = document.getElementById('destaques');
    var listBox = document.getElementById('lista-posts');
    if (!featuredBox || !listBox) return;

    var featured = posts.filter(function (p) { return p.destaque; });
    var rest = posts.filter(function (p) { return !p.destaque; });

    featured.forEach(function (post) {
      featuredBox.appendChild(renderPostCard(post, true));
    });
    rest.forEach(function (post) {
      listBox.appendChild(renderPostCard(post, false));
    });

    document.getElementById('contador-posts').textContent =
      String(posts.length) + ' posts publicados';
    initReveal();
  }

  /* ---------- Página de post ---------- */

  function renderPostPage(posts) {
    var articleBox = document.getElementById('conteudo-post');
    var params = new URLSearchParams(window.location.search);
    var slug = params.get('post');
    var index = posts.findIndex(function (p) { return p.slug === slug; });

    if (!slug || index === -1) {
      window.location.replace('404.html');
      return;
    }

    var post = posts[index];

    // Metadados por post: título, description e Open Graph
    document.title = post.titulo + ' — Blog de Adam Gabriel';
    setMeta('meta[name="description"]', 'content', post.resumo);
    setMeta('meta[property="og:title"]', 'content', post.titulo);
    setMeta('meta[property="og:description"]', 'content', post.resumo);
    setMeta('meta[property="og:url"]', 'content', window.location.href);
    setMeta('meta[property="og:type"]', 'content', 'article');

    var metaHtml =
      '<div class="post-meta">' +
      '<span>' + formatDate(post.data) + '</span><span>·</span>' +
      '<span>' + escapeHtml(post.tempoLeitura) + '</span><span>·</span>' +
      '<span>' + escapeHtml(post.autor) + '</span>' +
      '</div>' +
      '<div class="post-meta">' + (post.tags || []).map(function (t) {
        return '<span class="tag">' + escapeHtml(t) + '</span>';
      }).join(' ') + '</div>';

    articleBox.innerHTML =
      metaHtml +
      '<h1>' + escapeHtml(post.titulo) + '</h1>' +
      window.MD.parse(post.conteudo) +
      '<p><a href="index.html">← Voltar para a listagem de posts</a></p>';

    // Navegação anterior/próximo (por data)
    var nav = document.getElementById('post-nav');
    if (nav) {
      var prev = posts[index - 1]; // mais recente
      var next = posts[index + 1]; // mais antigo
      var htmlParts = [];
      if (prev) {
        htmlParts.push('<a class="btn btn-ghost" href="post.html?post=' +
          encodeURIComponent(prev.slug) + '">← ' + escapeHtml(prev.titulo) + '</a>');
      }
      if (next) {
        htmlParts.push('<a class="btn btn-ghost" href="post.html?post=' +
          encodeURIComponent(next.slug) + '">' + escapeHtml(next.titulo) + ' →</a>');
      }
      if (htmlParts.length) {
        nav.innerHTML = htmlParts.join(' ');
        nav.style.display = 'flex';
        nav.style.gap = '16px';
        nav.style.flexWrap = 'wrap';
        nav.style.justifyContent = 'space-between';
      }
    }
  }

  /* ---------- Inicialização ---------- */

  function loadPosts() {
    return fetch('posts/posts.json')
      .then(function (res) { return res.json(); })
      .then(function (data) { return data.posts || []; });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    loadPosts().then(function (posts) {
      if (document.getElementById('lista-posts')) {
        renderIndex(posts);
      } else if (document.getElementById('conteudo-post')) {
        renderPostPage(posts);
      }
    }).catch(function () {
      var boxes = document.getElementById('lista-posts');
      if (boxes) {
        boxes.innerHTML = '<p>Não foi possível carregar os posts. Abra o site por um servidor local (ex.: <code>python3 -m http.server</code>).</p>';
      }
    });
  });
})();
