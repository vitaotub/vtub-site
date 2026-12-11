/* Desenha o cartão de produto (usado em produtos.html e no painel de cadastro) */
(function () {
  "use strict";
  var U = window.VTUtil, esc = U.esc, icon = U.icon, VT = window.VT, T = U.T;
  function txt(p, k) { return (U.lang() === "en" && p.en && p.en[k]) || p[k]; }
  function cat(p) { return txt(p, "categoria") || T("Outros"); }

  function host(url) {
    try { return new URL(url).hostname.replace(/^www\./, ""); } catch (e) { return ""; }
  }

  /* acha a loja pelo link (campo "loja" é opcional) */
  function lojaDe(p, P) {
    if (p.loja && P.lojas[p.loja]) return P.lojas[p.loja];
    var h = host(p.link);
    var chaves = Object.keys(P.lojas);
    for (var i = 0; i < chaves.length; i++) {
      var l = P.lojas[chaves[i]];
      if ((l.dominios || []).some(function (d) { return h === d || h.slice(-d.length - 1) === "." + d; })) { l._k = chaves[i]; return l; }
    }
    var base = h.split(".").slice(-3, -1).join(" ") || h || "Loja parceira";
    return { nome: h ? base.charAt(0).toUpperCase() + base.slice(1) : T("Loja parceira"), sigla: (base.charAt(0) || "★").toUpperCase(), cor: "#8b5cf6", texto: "#fff", logoDominio: h };
  }

  /* miniatura do logo: arquivo seu (logo) ou ícone oficial do domínio da loja */
  function logoLoja(l) {
    var dom = l.logoDominio || (l.dominios && l.dominios[0]) || "";
    var src = l.logo || (dom ? "https://www.google.com/s2/favicons?sz=128&domain=" + encodeURIComponent(dom) : "");
    if (!src) return '<span class="lj" style="background:' + l.cor + ";color:" + l.texto + '">' + esc(l.sigla) + "</span>";
    return '<span class="lj"><img src="' + esc(src) + '" alt="" width="26" height="26" loading="lazy" data-sigla="' + esc(l.sigla) + '" data-cor="' + l.cor + '" data-texto="' + l.texto + '"></span>';
  }

  function desconto(p) {
    return p.precoOriginal && p.preco && p.precoOriginal > p.preco ? Math.round((1 - p.preco / p.precoOriginal) * 100) : 0;
  }
  function linkSite(p) { return VT.site.replace(/\/$/, "") + "/produtos.html?p=" + encodeURIComponent(p.id); }
  function linkCompartilhar(p) { return VT.compartilharProduto === "loja" ? p.link : linkSite(p); }
  function textoCompartilhar(p) {
    return p.preco != null ? T("{nome} por {preco} — olha que achado no canal do Vitãotub:", { nome: txt(p, "nome"), preco: U.fmtMoeda(p.preco) })
      : T("{nome} — olha que achado no canal do Vitãotub:", { nome: txt(p, "nome") });
  }

  /* Mescla os dados capturados (data/produtos-auto.js) nos produtos.
     manual:true  -> usa SÓ o que está em data/produtos.js.
     Senão: foto, preço e descrição capturados valem; o que você digitou é reserva.
     O nome digitado sempre vale (o capturado só entra se o nome estiver vazio). */
  function aplicarAuto(P) {
    var A = (window.VT_PRODUTOS_AUTO && window.VT_PRODUTOS_AUTO.itens) || {};
    (P.itens || []).forEach(function (p, i) {
      if (!p.id) p.id = "produto-" + (i + 1);
      var a = A[p.id];
      if (p.manual || p.exemplo || !a || p._auto) return;
      p._auto = true;
      if (a.imagem) p.imagem = a.imagem;
      if (a.descricao) { p.descricao = a.descricao; if (p.en) delete p.en.descricao; }
      if (a.preco != null) p.preco = a.preco;
      if (!p.nome && a.nome) p.nome = a.nome;
    });
  }
  if (window.VT_PRODUTOS) aplicarAuto(window.VT_PRODUTOS);

  function cartao(p, P) {
    var l = lojaDe(p, P), desc = desconto(p);
    var img = p.imagem ? '<img src="' + esc(p.imagem) + '" alt="' + esc(txt(p, "nome")) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer">' : '<span class="p-card__ph">' + icon("bag-shopping") + "</span>";
    var preco = p.preco != null
      ? (desc ? "<s>" + U.fmtMoeda(p.precoOriginal) + "</s>" : "") + "<strong>" + U.fmtMoeda(p.preco) + "</strong>"
      : '<span class="p-card__consulte">' + esc(T("Veja o preço na loja")) + "</span>";
    var cupom = p.cupom ? '<div class="cupom">' + icon("ticket") + '<span>' + esc(T("Cupom")) + ' <b>' + esc(p.cupom) + '</b></span><button type="button" data-cupom="' + esc(p.cupom) + '">' + esc(T("Copiar")) + "</button></div>" : "";
    var url = linkCompartilhar(p), eu = encodeURIComponent(url), et = encodeURIComponent(textoCompartilhar(p));
    return '<article class="p-card" id="p-' + esc(p.id) + '" data-id="' + esc(p.id) + '">' +
      '<div class="p-card__media">' + img +
      '<span class="loja">' + logoLoja(l) + '<span class="loja__nome">' + esc(l.nome) + "</span></span>" +
      (desc ? '<span class="selo selo--desc">-' + desc + "%</span>" : "") +
      (p.exemplo ? '<span class="selo selo--ex">' + esc(T("EXEMPLO")) + "</span>" : "") + "</div>" +
      '<div class="p-card__body">' +
      '<span class="p-card__cat">' + esc(cat(p)) + "</span>" +
      '<h3 class="p-card__nome">' + esc(txt(p, "nome")) + "</h3>" +
      '<p class="p-card__desc">' + esc(txt(p, "descricao") || "") + "</p>" +
      '<div class="p-card__preco">' + preco + "</div>" + cupom +
      '<a class="btn btn--primary btn--block" href="' + esc(p.link) + '" target="_blank" rel="sponsored nofollow noopener">' + esc(T("Ver na {loja}", { loja: l.nome })) + icon("arrow-up-right-from-square") + "</a>" +
      '<div class="p-card__share"><span>' + esc(T("Compartilhar")) + '</span><div class="share-btns">' +
      '<a class="sb sb--wa" target="_blank" rel="noopener" aria-label="' + esc(T("Compartilhar no WhatsApp")) + '" href="https://wa.me/?text=' + et + "%20" + eu + '">' + icon("whatsapp") + "</a>" +
      '<a class="sb sb--tg" target="_blank" rel="noopener" aria-label="' + esc(T("Compartilhar no Telegram")) + '" href="https://t.me/share/url?url=' + eu + "&text=" + et + '">' + icon("telegram") + "</a>" +
      '<a class="sb sb--x" target="_blank" rel="noopener" aria-label="' + esc(T("Compartilhar no X")) + '" href="https://twitter.com/intent/tweet?text=' + et + "&url=" + eu + '">' + icon("x-twitter") + "</a>" +
      '<a class="sb sb--fb" target="_blank" rel="noopener" aria-label="' + esc(T("Compartilhar no Facebook")) + '" href="https://www.facebook.com/sharer/sharer.php?u=' + eu + '">' + icon("facebook-f") + "</a>" +
      '<button type="button" class="sb sb--more" data-nativo aria-label="' + esc(T("Mais opções de compartilhamento")) + '">' + icon("share-nodes") + "</button>" +
      '<button type="button" class="sb sb--copy" data-copiar aria-label="' + esc(T("Copiar link do anúncio")) + '" title="' + esc(T("Copiar link do anúncio")) + '">' + icon("link") + "</button>" +
      "</div></div></div></article>";
  }

  document.addEventListener("error", function (e) {  /* foto que não carrega -> ícone */
    var t = e.target; if (!t || t.tagName !== "IMG" || !t.closest(".p-card__media,.mini__img")) return;
    var ph = document.createElement("span"); ph.className = t.closest(".mini__img") ? "mini__ph" : "p-card__ph"; ph.innerHTML = icon("bag-shopping"); t.replaceWith(ph);
  }, true);

  window.VTCard = { aplicarAuto: aplicarAuto, txt: txt, cat: cat, cartao: cartao, lojaDe: lojaDe, logoLoja: logoLoja, desconto: desconto, linkCompartilhar: linkCompartilhar, textoCompartilhar: textoCompartilhar, host: host };
})();
