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

  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-lang-toggle]")) window.VTPrefs.setLang(lang === "pt" ? "en" : "pt");
    else if (e.target.closest("[data-theme-toggle]")) window.VTPrefs.setTheme(tema === "dark" ? "light" : "dark");
  });
  document.addEventListener("DOMContentLoaded", function () {
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", tema === "light" ? "#f6f6fb" : "#050507");
  });
})();
