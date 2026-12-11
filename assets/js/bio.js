/* Página /bio: mostra o último vídeo (o 1º de "recentes" em data/videos.js) */
(function () {
  "use strict";
  var U = window.VTUtil, V = window.VT_VIDEOS || {};
  var btn = U.$("#bio-video"); if (!btn) return;
  var atual = null;

  function idDe(t) { var m = String(t).match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/) || String(t).trim().match(/^([A-Za-z0-9_-]{11})$/); return m && m[1]; }
  function mostrar(v) {
    if (!v) return;
    atual = v;
    btn.setAttribute("data-video", v.id);
    btn.innerHTML = '<span class="th"><img src="' + U.miniatura(v.id) + '" alt="" loading="lazy"><span class="play">' + U.icon("play") + "</span></span>" +
      "<span><small>" + U.esc(U.T("Último vídeo")) + "</small><b>" + U.esc(v.titulo || U.T("Assistir no YouTube")) + "</b></span>";
    btn.hidden = false;
  }
  document.addEventListener("vt:lang", function () { mostrar(atual); });

  function daLista(x) {
    if (!x) return false;
    if (typeof x === "string") { var p = x.split("|"), id = idDe(p[0]); if (!id) return false; mostrar({ id: id, titulo: p.slice(1).join("|").trim() }); return true; }
    if (x.id) { mostrar(x); return true; }
    return false;
  }
  if (daLista((V.recentes || [])[0])) return;   /* lista manual tem prioridade */

  var VT = window.VT;
  var rss = "https://www.youtube.com/feeds/videos.xml?playlist_id=UULF" + VT.canalId.slice(2);
  fetch("https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(rss))
    .then(function (r) { return r.json(); })
    .then(function (j) {
      var it = j.items && j.items[0]; if (!it) throw 0;
      mostrar({ id: idDe(it.link) || String(it.guid).split(":").pop(), titulo: it.title });
    })
    .catch(function () { daLista((((V.reserva || {}).recentes) || [])[0]); });
})();
