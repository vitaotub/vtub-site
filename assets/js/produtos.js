/* Página de produtos / links patrocinados */
(function () {
  "use strict";
  var U = window.VTUtil, $ = U.$, $$ = U.$$, esc = U.esc, C = window.VTCard, P = window.VT_PRODUTOS, T = U.T;
  if (!P) return;

  var estado = { busca: "", categoria: "todas", loja: "todas", ordem: "destaque" };
  var itens = P.itens.map(function (p, i) {
    p._i = i;
    if (!p.id) p.id = "produto-" + (i + 1);
    p._loja = C.lojaDe(p, P);
    return p;
  });

  function filtrar() {
    var q = estado.busca.trim().toLowerCase();
    var lista = itens.filter(function (p) {
      if (estado.categoria !== "todas" && (p.categoria || "Outros") !== estado.categoria) return false;
      if (estado.loja !== "todas" && p._loja.nome !== estado.loja) return false;
      if (q && (p.nome + " " + (p.descricao || "") + " " + (p.categoria || "") + " " + C.txt(p, "nome") + " " + (C.txt(p, "descricao") || "") + " " + C.cat(p) + " " + p._loja.nome).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var o = estado.ordem;
    lista.sort(function (a, b) {
      if (o === "menor") return (a.preco == null) - (b.preco == null) || a.preco - b.preco;
      if (o === "maior") return (a.preco == null) - (b.preco == null) || b.preco - a.preco;
      if (o === "desconto") return C.desconto(b) - C.desconto(a);
      return (b.destaque ? 1 : 0) - (a.destaque ? 1 : 0) || a._i - b._i;
    });
    return lista;
  }

  function render() {
    var lista = filtrar();
    $("#p-grid").innerHTML = lista.map(function (p) { return C.cartao(p, P); }).join("");
    $("#p-vazio").hidden = lista.length > 0;
    $("#p-total").textContent = T(lista.length === 1 ? "{n} produto" : "{n} produtos", { n: lista.length });
    if (!navigator.share) $$("[data-nativo]").forEach(function (b) { b.hidden = true; });
  }

  function unicos(f) {
    var v = [];
    itens.forEach(function (p) { var x = f(p); if (x && v.indexOf(x) < 0) v.push(x); });
    return v;
  }

  function rotuloCat(c) { if (c === "todas") return T("Todos"); var it = itens.filter(function (p) { return (p.categoria || "Outros") === c; })[0]; return it ? C.cat(it) : c; }
  function desenharFiltros() {
    var cats = ["todas"].concat(unicos(function (p) { return p.categoria || "Outros"; }));
    $("#p-cats").innerHTML = cats.map(function (c) {
      return '<button type="button" class="chip" data-cat="' + esc(c) + '" aria-pressed="' + (c === estado.categoria) + '">' + esc(rotuloCat(c)) + "</button>";
    }).join("");
    $("#p-loja").innerHTML = '<option value="todas">' + esc(T("Todas as lojas")) + "</option>" + unicos(function (p) { return p._loja.nome; }).map(function (n) {
      return '<option value="' + esc(n) + '">' + esc(n) + "</option>";
    }).join("");
    $("#p-loja").value = estado.loja;
  }
  function montarFiltros() {
    desenharFiltros();
    $("#p-cats").addEventListener("click", function (e) {
      var b = e.target.closest("[data-cat]"); if (!b) return;
      estado.categoria = b.dataset.cat;
      $$("[data-cat]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      render();
    });
    $("#p-busca").addEventListener("input", function (e) { estado.busca = e.target.value; render(); });
    $("#p-loja").addEventListener("change", function (e) { estado.loja = e.target.value; render(); });
    $("#p-ordem").addEventListener("change", function (e) { estado.ordem = e.target.value; render(); });
    $("#p-limpar").addEventListener("click", function () {
      estado = { busca: "", categoria: "todas", loja: "todas", ordem: "destaque" };
      $("#p-busca").value = ""; $("#p-loja").value = "todas"; $("#p-ordem").value = "destaque";
      $$("[data-cat]").forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.cat === "todas")); });
      render();
    });
    document.addEventListener("vt:lang", function () { desenharFiltros(); render(); });
  }

  document.addEventListener("click", function (e) {
    var cup = e.target.closest("[data-cupom]");
    if (cup) { U.copiar(cup.dataset.cupom, "Cupom copiado!"); return; }
    var card = e.target.closest(".p-card"); if (!card) return;
    var p = itens.filter(function (x) { return x.id === card.dataset.id; })[0]; if (!p) return;
    if (e.target.closest("[data-copiar]")) U.copiar(C.linkCompartilhar(p), "Link do anúncio copiado!");
    if (e.target.closest("[data-nativo]")) {
      if (navigator.share) navigator.share({ title: C.txt(p, "nome"), text: C.textoCompartilhar(p), url: C.linkCompartilhar(p) }).catch(function () {});
      else U.copiar(C.linkCompartilhar(p), "Link do anúncio copiado!");
    }
  });

  function linkDireto() {
    var id = new URLSearchParams(location.search).get("p");
    var el = id && document.getElementById("p-" + id);
    if (!el) return;
    setTimeout(function () { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("is-alvo"); }, 250);
  }

  montarFiltros(); render(); linkDireto();
})();
