/* Service worker de "limpeza".
   O site antigo era um app instalável (PWA) e guardou arquivos antigos no
   navegador dos visitantes. Este arquivo substitui o antigo, apaga esse cache,
   se desregistra e recarrega a página — assim ninguém fica preso no site velho.
   Pode ser removido do repositório depois de alguns meses. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    try {
      var chaves = await caches.keys();
      await Promise.all(chaves.map(function (k) { return caches.delete(k); }));
    } catch (e) {}
    await self.registration.unregister();
    var janelas = await self.clients.matchAll({ type: 'window' });
    janelas.forEach(function (c) { try { c.navigate(c.url); } catch (e) {} });
  })());
});
