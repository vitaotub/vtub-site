/* Painel de cadastro: gera blocos prontos para colar nos arquivos de dados */
(function () {
  "use strict";
  var U = window.VTUtil, $ = U.$, $$ = U.$$, P = window.VT_PRODUTOS, K = window.VTCard;

  /* abas */
  $$("[data-aba]").forEach(function (b) {
    b.addEventListener("click", function () {
      $$("[data-aba]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); $("#aba-" + x.dataset.aba).hidden = x !== b; });
    });
  });
  function copia(btn, el) { btn.addEventListener("click", function () { U.copiar(el.textContent, "Bloco copiado!"); }); }
  function q(s) { return JSON.stringify(s == null ? "" : String(s)); }
  function num(v) { // "1.234,56" / "199,9" -> 199.9
    v = String(v || "").trim(); if (!v) return null;
    v = v.replace(/[R$\s]/g, "");
    if (v.indexOf(",") > -1) v = v.replace(/\./g, "").replace(",", ".");
    var n = parseFloat(v); return isNaN(n) ? null : n;
  }
  function slug(t) { return String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "produto"; }

  /* ---------- produto ---------- */
  var cats = []; P.itens.forEach(function (p) { if (p.categoria && cats.indexOf(p.categoria) < 0) cats.push(p.categoria); });
  $("#cats").innerHTML = cats.map(function (c) { return '<option value="' + U.esc(c) + '">'; }).join("");
  var fp = $("#f-prod");
  function produto() {
    var d = new FormData(fp), g = function (k) { return String(d.get(k) || "").trim(); };
    return { id: slug(g("nome")), nome: g("nome"), descricao: g("descricao"), imagem: g("imagem"), categoria: g("categoria"),
      preco: num(g("preco")), precoOriginal: num(g("precoOriginal")), cupom: g("cupom"), destaque: !!d.get("destaque"), manual: !!d.get("manual"), link: g("link") };
  }
  function atualizaProd() {
    var p = produto();
    var l = K.lojaDe(p, P);
    $("#loja-det").innerHTML = p.link ? 'Loja detectada: <span class="pn__loja">' + K.logoLoja(l) + U.esc(l.nome) + "</span>" : "A loja é descoberta pelo link.";
    if (!p.nome || !p.link) { $("#o-prod").textContent = "Preencha o link e o nome…"; $("#prev").innerHTML = ""; return; }
    $("#o-prod").textContent =
      "    {\n      id: " + q(p.id) + ",\n      nome: " + q(p.nome) + ",\n      descricao: " + q(p.descricao) + ",\n      imagem: " + q(p.imagem) +
      ",\n      categoria: " + q(p.categoria || "Outros") + ",\n      preco: " + (p.preco == null ? "null" : p.preco) +
      ",\n      precoOriginal: " + (p.precoOriginal == null ? "null" : p.precoOriginal) + ",\n      cupom: " + q(p.cupom) +
      ",\n      destaque: " + p.destaque + (p.manual ? ",\n      manual: true" : "") + ",\n      link: " + q(p.link) + "\n    },";
    $("#prev").innerHTML = K.cartao(p, P);
    if (!navigator.share) $$("[data-nativo]").forEach(function (b) { b.hidden = true; });
  }
  fp.addEventListener("input", atualizaProd);
  copia($("#c-prod"), $("#o-prod"));
  atualizaProd();

  /* ---------- vídeos ---------- */
  var fv = $("#f-vid"), titulos = {};
  function ids() {
    return String(fv.elements.links.value).split(/\n+/).map(function (l) {
      var m = l.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/) || l.trim().match(/^([A-Za-z0-9_-]{11})$/);
      return m && m[1];
    }).filter(Boolean);
  }
  function atualizaVid() {
    var lista = fv.elements.lista.value, l = ids();
    if (!l.length) { $("#o-vid").textContent = "  " + lista + ": [],   // vazio = automático"; $("#titulos").innerHTML = ""; return; }
    $("#o-vid").textContent = "  " + lista + ": [\n" + l.map(function (id) {
      return "    " + q("https://youtu.be/" + id + (titulos[id] ? " | " + titulos[id] : ""));
    }).join(",\n") + "\n  ],";
    $("#titulos").innerHTML = l.map(function (id) { return '<div style="color:var(--dim);font-size:.88rem"><b style="color:var(--strong)">' + id + "</b> — " + U.esc(titulos[id] || "sem título (clique em “Buscar títulos”)") + "</div>"; }).join("");
  }
  fv.addEventListener("input", atualizaVid);
  $("#b-tit").addEventListener("click", function () {
    Promise.all(ids().map(function (id) {
      return fetch("https://noembed.com/embed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + id)).then(function (r) { return r.json(); })
        .then(function (j) { titulos[id] = j.title || ""; }).catch(function () {});
    })).then(function () { atualizaVid(); U.toast("Títulos buscados"); });
  });
  copia($("#c-vid"), $("#o-vid")); atualizaVid();
})();
