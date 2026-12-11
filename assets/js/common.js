/* Funções compartilhadas por todas as páginas */
(function () {
  "use strict";
  var VT = window.VT;
  var I = window.VTI || { lang: "pt", fmtData: null, t: function (s, v) { return v ? String(s).replace(/\{(\w+)\}/g, function (m, n) { return v[n] != null ? v[n] : m; }) : s; } };
  function T(s, v) { return I.t(s, v); }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function icon(name, cls) {
    return '<svg class="ico ' + (cls || "") + '" aria-hidden="true" focusable="false"><use href="#i-' + name + '"/></svg>';
  }

  function toast(msg) {
    var el = $("#toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.innerHTML = icon("check") + "<span>" + esc(msg) + "</span>";
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove("show"); }, 2400);
  }

  function copiar(texto, msg) {
    function ok() { toast(T(msg || "Link copiado!")); }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = texto; ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;opacity:0;top:0;left:0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); ok(); } catch (e) { window.prompt(T("Copie:"), texto); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(ok, fallback);
    else fallback();
  }

  function fmtMoeda(n) { return Number(n).toLocaleString(I.lang === "en" ? "en-US" : "pt-BR", { style: "currency", currency: "BRL" }); }
  function compacto(v) {
    if (v >= 1e6) return { n: v / 1e6, sufixo: " mi" };
    if (v >= 1e3) return { n: v / 1e3, sufixo: " mil" };
    return { n: v, sufixo: "" };
  }
  function fmtNum(n, casas) { return n.toLocaleString(I.lang === "en" ? "en-US" : "pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas }); }
  function fmtData(iso) {
    if (!iso) return "";
    if (I.fmtData) return I.fmtData(iso);
    var p = String(iso).slice(0, 10).split("-");
    return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : iso;
  }
  function miniatura(id) { return "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg"; }

  /* logo da loja quebrou? troca pela sigla colorida */
  document.addEventListener("error", function (e) {
    var img = e.target;
    if (!img || img.tagName !== "IMG" || !img.hasAttribute("data-sigla")) return;
    var span = img.parentNode;
    span.textContent = img.getAttribute("data-sigla");
    span.style.background = img.getAttribute("data-cor") || "#8b5cf6";
    span.style.color = img.getAttribute("data-texto") || "#fff";
  }, true);

  /* ---------- redes sociais (a partir do config.js) ---------- */
  function rt(r, k) { return (I.lang === "en" && r.en && r.en[k]) || r[k]; }
  function renderRedes() {
    var alvo = $("#redes-grid");
    if (alvo) {
      var home = alvo.hasAttribute("data-home");
      alvo.innerHTML = VT.redes.filter(function (r) { return !home || r.home !== false; }).map(function (r) {
        return '<a class="rede" href="' + esc(r.url) + '" target="_blank" rel="noopener" style="--c1:' + r.c1 + ";--c2:" + r.c2 + '" data-rede="' + r.id + '">' +
          '<span class="rede__icone">' + icon(r.icone) + "</span>" +
          '<span class="rede__texto"><span class="rede__nome">' + esc(r.nome) + '</span><span class="rede__handle">' + esc(rt(r, "handle")) + "</span>" +
          '<span class="rede__desc">' + esc(rt(r, "desc")) + "</span></span>" +
          '<span class="rede__cta">' + esc(rt(r, "cta")) + icon("arrow-right") + "</span></a>";
      }).join("");
    }
    var ic = $("#bio-icones");
    if (ic) {
      ic.innerHTML = VT.redes.map(function (r) {
        return '<a href="' + esc(r.url) + '" target="_blank" rel="noopener" aria-label="' + esc(r.nome) + '" title="' + esc(r.nome) + '" style="--c1:' + r.c1 + ";--c2:" + r.c2 + '">' + icon(r.icone) + "</a>";
      }).join("");
    }
  }

  /* ---------- menu: mobile, destaque ao clicar e ao rolar (scrollspy) ---------- */
  function iniciarMenu() {
    var header = $(".site-header");
    var btn = $("#menu-btn"), nav = $("#menu");
    if (!header) return;

    function onScroll() {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
      document.body.classList.toggle("scrolled", window.scrollY > 500);
    }
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
    if (!nav) return;

    var links = $$("a[data-spy]", nav);
    var ativo = null, travado = false, travaT;
    function marcar(id) {
      if (id === ativo) return;
      ativo = id;
      links.forEach(function (a) {
        var on = a.getAttribute("data-spy") === id;
        a.classList.toggle("is-active", on);
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    }

    if (links.length) {
      /* clique: marca na hora e segura o scrollspy até a rolagem suave terminar */
      links.forEach(function (a) {
        a.addEventListener("click", function () {
          if (a.getAttribute("href").charAt(0) !== "#") return;
          marcar(a.getAttribute("data-spy"));
          travado = true; clearTimeout(travaT);
          travaT = setTimeout(function () { travado = false; calcular(); }, 900);
        });
      });
      /* rolagem: a seção que cruza a linha de leitura (~35% da tela) fica marcada */
      var secoes = links.map(function (a) {
        var el = document.getElementById(a.getAttribute("data-spy"));
        return el ? { id: a.getAttribute("data-spy"), el: el } : null;
      }).filter(Boolean);
      var calcular = function () {
        if (travado) return;
        var linha = window.innerHeight * 0.35, achou = null;
        secoes.forEach(function (s) {
          var r = s.el.getBoundingClientRect();
          if (r.top <= linha && r.bottom > linha) achou = s.id;
        });
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && secoes.length) {
          achou = secoes[secoes.length - 1].id;
        }
        marcar(achou);
      };
      var ticking = false;
      window.addEventListener("scroll", function () {
        if (ticking) return; ticking = true;
        requestAnimationFrame(function () { ticking = false; calcular(); });
      }, { passive: true });
      window.addEventListener("resize", calcular);
      calcular();
    }

    if (!btn) return;
    function fechar() {
      document.body.classList.remove("menu-open");
      btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-label", T("Abrir menu"));
      btn.innerHTML = icon("bars");
    }
    btn.innerHTML = icon("bars");
    btn.addEventListener("click", function () {
      var abrir = !document.body.classList.contains("menu-open");
      document.body.classList.toggle("menu-open", abrir);
      btn.setAttribute("aria-expanded", String(abrir));
      btn.setAttribute("aria-label", T(abrir ? "Fechar menu" : "Abrir menu"));
      btn.innerHTML = icon(abrir ? "xmark" : "bars");
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) fechar(); });
    document.addEventListener("vt:lang", function () { btn.setAttribute("aria-label", T(document.body.classList.contains("menu-open") ? "Fechar menu" : "Abrir menu")); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") fechar(); });
    window.addEventListener("resize", function () { if (window.innerWidth > 1100) fechar(); });
  }

  function iniciarReveal() {
    var els = $$(".reveal:not(.in)");
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach(function (e) { e.classList.add("in"); }); return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- player de vídeo (popup com botão de fechar, para TODOS os vídeos) ---------- */
  function iniciarPlayer() {
    var dlg = document.createElement("dialog");
    dlg.className = "player"; dlg.setAttribute("data-dyn", "");
    dlg.innerHTML =
      '<div class="player__box"><button class="player__fechar" type="button">' + icon("xmark") + "</button>" +
      '<div class="player__tela"></div>' +
      '<a class="player__yt" target="_blank" rel="noopener">' + icon("youtube") + "<span></span></a></div>";
    document.body.appendChild(dlg);
    var tela = $(".player__tela", dlg), yt = $(".player__yt", dlg), fecharBtn = $(".player__fechar", dlg);
    function rotulos() {
      dlg.setAttribute("aria-label", T("Player de vídeo"));
      fecharBtn.setAttribute("aria-label", T("Fechar vídeo")); fecharBtn.setAttribute("title", T("Fechar vídeo"));
      $("span", yt).textContent = T("Abrir no YouTube");
    }
    function fechar() { if (dlg.open) dlg.close(); }
    dlg.addEventListener("close", function () { tela.innerHTML = ""; });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) fechar(); });
    fecharBtn.addEventListener("click", fechar);
    document.addEventListener("vt:lang", rotulos);

    window.VTPlayer = {
      abrir: function (id) {
        var url = "https://www.youtube.com/watch?v=" + encodeURIComponent(id);
        if (typeof dlg.showModal !== "function") { window.open(url, "_blank", "noopener"); return; }
        rotulos(); yt.href = url;
        if (location.protocol === "file:") {
          /* Aberto direto do arquivo (file://) o YouTube recusa o player embutido (erro 153:
             não há "origem" do site). Mostramos o popup com um aviso; online (https) toca normalmente. */
          tela.innerHTML = '<div class="player__off" style="background-image:url(' + miniatura(id) + ')"><div>' +
            "<p>" + esc(T("Neste teste local (arquivo aberto direto no navegador) o YouTube bloqueia o player embutido. Com o site publicado (https) o vídeo toca aqui dentro.")) + "</p>" +
            '<a class="btn btn--yt" target="_blank" rel="noopener" href="' + url + '">' + icon("youtube") + " " + esc(T("Assistir no YouTube")) + "</a></div></div>";
        } else {
          tela.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) +
            '?autoplay=1&rel=0&playsinline=1&hl=' + (I.lang === "en" ? "en" : "pt-BR") + '" title="' + esc(T("Vídeo do YouTube")) + '" referrerpolicy="strict-origin-when-cross-origin" ' +
            'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>';
        }
        dlg.showModal();
      }
    };
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-video]");
      if (b) { e.preventDefault(); window.VTPlayer.abrir(b.getAttribute("data-video")); }
    });
  }

  function iniciarCompartilharPagina() {
    $$("[data-share-page]").forEach(function (b) {
      b.addEventListener("click", function () {
        var url = VT.site.replace(/\/$/, "") + location.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
        if (location.protocol === "file:") url = location.href;
        if (navigator.share) navigator.share({ title: document.title, text: VT.frase, url: url }).catch(function () {});
        else copiar(url, "Link da página copiado!");
      });
    });
  }

  function iniciar() {
    $$("[data-ano]").forEach(function (e) { e.textContent = new Date().getFullYear(); });
    $$("[data-canal]").forEach(function (a) { a.href = VT.canalUrl; });
    $$("[data-inscrever]").forEach(function (a) { a.href = VT.canalUrl + "?sub_confirmation=1"; });
    $$("[data-live]").forEach(function (a) { a.href = VT.liveUrl; });
    renderRedes();
    document.addEventListener("vt:lang", renderRedes);
    iniciarMenu();
    iniciarPlayer();
    iniciarCompartilharPagina();
    iniciarReveal();
  }

  window.VTUtil = { $: $, $$: $$, esc: esc, icon: icon, toast: toast, copiar: copiar, fmtMoeda: fmtMoeda, compacto: compacto, fmtNum: fmtNum, fmtData: fmtData, miniatura: miniatura, reveal: iniciarReveal, T: T, lang: function () { return I.lang; } };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
