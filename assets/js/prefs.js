/* Preferências do visitante: tema (claro/escuro) e idioma (PT/EN).
   Carregado no <head> para aplicar o tema antes de pintar a página (sem "piscar"). */
(function () {
  "use strict";
  var root = document.documentElement;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  var q = null;
  try { q = new URLSearchParams(location.search).get("lang"); } catch (e) {}
  var salvo = store.get("vt-lang");
  var lang = (q === "en" || q === "pt") ? q : (salvo === "en" || salvo === "pt") ? salvo :
    (String(navigator.language || "pt").toLowerCase().indexOf("pt") === 0 ? "pt" : "en");
  var tema = store.get("vt-theme") === "light" ? "light" : "dark";

  function aplicarTema(t) {
    tema = t; root.setAttribute("data-theme", t); root.style.colorScheme = t;
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", t === "light" ? "#f6f6fb" : "#050507");
  }
  function aplicarLang(l) {
    lang = l; root.setAttribute("lang", l === "en" ? "en" : "pt-BR"); root.setAttribute("data-lang", l);
  }
  aplicarTema(tema); aplicarLang(lang);

  window.VTPrefs = {
    get lang() { return lang; },
    get theme() { return tema; },
    setLang: function (l) {
      if (l === lang) return;
      aplicarLang(l); store.set("vt-lang", l);
      document.dispatchEvent(new CustomEvent("vt:lang", { detail: l }));
    },
    setTheme: function (t) { aplicarTema(t); store.set("vt-theme", t); document.dispatchEvent(new CustomEvent("vt:theme", { detail: t })); }
  };

  function fechaLang() {
    document.querySelectorAll(".langsel__list").forEach(function (l) { l.hidden = true; });
    document.querySelectorAll("[data-lang-menu]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
  }
  document.addEventListener("click", function (e) {
    var m = e.target.closest("[data-lang-menu]");
    if (m) {
      var lista = m.parentNode.querySelector(".langsel__list"), abrir = lista.hidden;
      fechaLang(); lista.hidden = !abrir; m.setAttribute("aria-expanded", abrir ? "true" : "false"); return;
    }
    var l = e.target.closest("[data-set-lang]");
    if (l) { window.VTPrefs.setLang(l.getAttribute("data-set-lang")); fechaLang(); return; }
    var t = e.target.closest("[data-set-theme]");
    if (t) { window.VTPrefs.setTheme(t.getAttribute("data-set-theme")); return; }
    fechaLang();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fechaLang(); });
  document.addEventListener("DOMContentLoaded", function () {
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", tema === "light" ? "#f6f6fb" : "#050507");
  });
})();
