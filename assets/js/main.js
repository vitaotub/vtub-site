/* Página inicial: mediakit, vídeos, destaque e vitrine de produtos */
(function () {
  "use strict";
  var U = window.VTUtil, $ = U.$, $$ = U.$$, esc = U.esc, icon = U.icon, VT = window.VT, T = U.T;
  var C = window.VT_CANAL || {}, V = window.VT_VIDEOS || {};

  /* ---------- vídeos ---------- */
  function idDe(txt) {
    var m = String(txt).match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/) || String(txt).trim().match(/^([A-Za-z0-9_-]{11})$/);
    return m ? m[1] : null;
  }
  /* Fontes: tudo vem de data/videos.js (lista manual). Cada item é um link/ID,
     "link | título" ou um objeto { id, titulo, visualizacoes, data }. */
  function normalizar(lista) {
    return (lista || []).map(function (x) {
      if (typeof x === "string") {
        var partes = x.split("|"), id = idDe(partes[0]);
        return id ? { id: id, titulo: (partes.slice(1).join("|") || "").trim() } : null;
      }
      return x && x.id ? x : null;
    }).filter(Boolean);
  }
  /* Automático: feeds oficiais do YouTube (sem chave de API).
     UULF = só vídeos enviados (sem lives e sem shorts); UUPV = vídeos populares.
     Lidos pelo navegador via rss2json (o YouTube não libera leitura direta). */
  function feed(prefixo, n) {
    var playlist = prefixo + VT.canalId.slice(2);
    var rss = "https://www.youtube.com/feeds/videos.xml?playlist_id=" + playlist;
    var ctl = ("AbortController" in window) ? new AbortController() : null;
    var t = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
    return fetch("https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(rss), ctl ? { signal: ctl.signal } : {})
      .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error("rss " + r.status); return r.json(); })
      .then(function (j) {
        if (j.status !== "ok" || !j.items || !j.items.length) throw new Error("vazio");
        var lista = j.items.map(function (it) {
          var id = idDe(it.guid || "") || idDe(it.link || "") || (String(it.guid || "").split(":").pop());
          return { id: id, titulo: it.title, data: (it.pubDate || "").slice(0, 10) };
        }).filter(function (v) { return v.id && v.id.length === 11; });
        if (!lista.length) throw new Error("sem ids");
        return lista.slice(0, n);
      });
  }
  /* 1) lista manual (se preenchida)  2) automático  3) reserva, se o YouTube não responder */
  var reserva = V.reserva || {};
  var fontes = {
    "mais-vistos": function () {
      var manual = normalizar(V.maisVistos);
      if (manual.length) return Promise.resolve(manual);
      return feed("UUPV", 6).catch(function () { return normalizar(reserva.maisVistos); });
    },
    "recentes": function () {
      var manual = normalizar(V.recentes);
      if (manual.length) return Promise.resolve(manual);
      return feed("UULF", 6).catch(function () { return normalizar(reserva.recentes); });
    }
  };
  var cache = {};
  function obter(aba) {
    if (!cache[aba]) cache[aba] = fontes[aba]().then(function (l) { return completarTitulos(l.slice(0, 6)); });
    return cache[aba];
  }

  /* vídeo sem título na lista: tenta buscar o título pelo oEmbed (opcional) */
  function completarTitulos(lista) {
    return Promise.all(lista.map(function (v) {
      if (v.titulo) return v;
      return fetch("https://noembed.com/embed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + v.id))
        .then(function (r) { return r.json(); })
        .then(function (j) { v.titulo = j.title || "Assistir no YouTube"; v._auto = !j.title; return v; })
        .catch(function () { v.titulo = "Assistir no YouTube"; v._auto = true; return v; });
    }));
  }

  /* ---------- mediakit (só link + data; os números ficam no PDF) ---------- */
  function renderMediakit() {
    var mk = C.mediakit || {};
    var l = $("#mk-link"); if (l && mk.arquivo) l.setAttribute("href", mk.arquivo);
    $$('a[href="mediakit.pdf"]').forEach(function (a) { if (mk.arquivo) a.setAttribute("href", mk.arquivo); });
    var d = $("#mk-data"); if (d && mk.atualizadoEm) d.textContent = U.fmtData(mk.atualizadoEm);
  }

  /* ---------- cards de vídeo ---------- */
  function playBtn() { return '<span class="play">' + icon("play") + "</span>"; }
  function cartaoVideo(v, i, ranking) {
    var meta = [];
    if (v.visualizacoes) {
      var c = U.compacto(v.visualizacoes), en = U.lang() === "en";
      meta.push(U.fmtNum(c.n, c.sufixo ? 1 : 0) + (c.sufixo ? (en ? (c.sufixo === " mi" ? "M" : "K") : c.sufixo) : "") + " views");
    }
    if (v.data) meta.push(U.fmtData(v.data));
    return '<button type="button" class="video reveal" data-video="' + esc(v.id) + '" aria-label="' + esc(T("Assistir: {t}", { t: v.titulo })) + '">' +
      '<span class="video__thumb"><img src="' + U.miniatura(v.id) + '" alt="" loading="lazy" decoding="async" width="480" height="360">' +
      (ranking ? '<span class="video__rank">#' + (i + 1) + "</span>" : "") + playBtn() + "</span>" +
      '<span class="video__info"><span class="video__titulo">' + esc(v._auto ? T("Assistir no YouTube") : v.titulo) + "</span>" +
      (meta.length ? '<span class="video__meta">' + meta.map(esc).join("<span>·</span>") + "</span>" : "") + "</span></button>";
  }
  function esqueleto() {
    var s = ""; for (var i = 0; i < 6; i++) s += '<div class="video video--sk" aria-hidden="true"><span class="video__thumb"></span><i></i><i style="width:55%"></i></div>';
    return s;
  }
  var abaAtual = "mais-vistos";
  function renderVideos(aba) {
    var alvo = $("#videos-grid"); if (!alvo) return;
    abaAtual = aba;
    alvo.innerHTML = esqueleto();
    obter(aba).then(function (lista) {
      if (abaAtual !== aba) return;
      alvo.innerHTML = lista.map(function (v, i) { return cartaoVideo(v, i, aba === "mais-vistos"); }).join("");
      U.reveal();
    });
  }
  function abas() {
    $$("[data-aba]").forEach(function (b) {
      b.addEventListener("click", function () {
        $$("[data-aba]").forEach(function (x) { x.setAttribute("aria-selected", String(x === b)); });
        renderVideos(b.dataset.aba);
      });
    });
    renderVideos("mais-vistos");
  }

  /* vídeo de apresentação (topo): cartão grande que abre no popup */
  function renderApresentacao() {
    var alvo = $("#apresentacao"); if (!alvo) return;
    var id = VT.apresentacaoId || alvo.getAttribute("data-video");
    alvo.setAttribute("data-video", id);
    alvo.setAttribute("aria-label", T("Assistir ao vídeo de apresentação"));
    alvo.innerHTML = '<img src="https://i.ytimg.com/vi/' + esc(id) + '/maxresdefault.jpg" alt="" width="1280" height="720" decoding="async" fetchpriority="high" ' +
      'onerror="this.onerror=null;this.src=\'https://i.ytimg.com/vi/' + esc(id) + '/hqdefault.jpg\'">' + playBtn() +
      '<span class="destaque__info"><span class="destaque__sel">' + esc(T("Vídeo de apresentação")) + "</span>" +
      '<span class="destaque__titulo">' + esc(T("Conheça o canal VitãoTub")) + "</span>" +
      '<span class="destaque__meta">' + esc(T("Clique para assistir")) + "</span></span>";
  }

  /* ---------- vitrine de produtos ---------- */
  function renderVitrine() {
    var P = window.VT_PRODUTOS, K = window.VTCard, alvo = $("#vitrine");
    if (!alvo || !P) return;
    var itens = P.itens.filter(function (p) { return p.destaque; });
    if (itens.length < 3) itens = P.itens.slice(0, 3);
    alvo.innerHTML = itens.slice(0, 3).map(function (p, i) {
      var l = K.lojaDe(p, P);
      var img = p.imagem ? '<img src="' + esc(p.imagem) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">' : '<span class="mini__ph">' + icon("bag-shopping") + "</span>";
      return '<a class="mini" href="produtos.html?p=' + encodeURIComponent(p.id || "produto-" + (i + 1)) + '">' +
        '<span class="mini__img">' + img + "</span>" +
        '<span class="mini__txt"><span class="mini__loja">' + K.logoLoja(l) + esc(l.nome) + "</span>" +
        '<span class="mini__nome">' + esc(K.txt(p, "nome")) + "</span>" +
        (p.preco != null ? '<span class="mini__preco">' + U.fmtMoeda(p.preco) + "</span>" : "") + "</span></a>";
    }).join("");
  }

  renderMediakit();
  renderApresentacao();
  abas();
  renderVitrine();

  document.addEventListener("vt:lang", function () {
    renderMediakit(); renderApresentacao(); renderVitrine(); renderVideos(abaAtual);
  });
})();
