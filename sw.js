/* Al cambiar archivos de la app, sube este número. */
const VERSION = 'rmd-7';
const BASE = ['./', 'index.html', 'estilos.css', 'app.js', 'config.js', 'cuenta.js', 'novedades.js', 'horario.json', 'actividades.json', 'manifest.webmanifest', 'icons/logo.png', 'icons/icono-192.png', 'icons/icono-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('rmd-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
/* Primero la red (para ver siempre lo último); si no hay conexión, la copia guardada. La hoja de Google no pasa por aquí. */
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put(e.request, k))); } return r; }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))); });
/* Aviso de refrigerios: llega aunque la app esté cerrada. El sonido lo pone el celular; los tres toques de triángulo suenan con la app abierta. */
self.addEventListener('push', e => e.waitUntil(Promise.all([
  self.registration.showNotification('Refrigerios listos', { body: 'Toca para ver qué cursos y hasta qué hora.', icon: 'icons/icono-192.png', badge: 'icons/icono-192.png', vibrate: [180, 220, 180, 220, 400], tag: 'refrigerios', renotify: true, data: './#hoy' }),
  self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.forEach(c => c.postMessage('refrigerios')))])));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.length ? l[0].focus() : self.clients.openWindow(e.notification.data || './'))); });
