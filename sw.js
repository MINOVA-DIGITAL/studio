var C = 'minova-studio-20261128210813';
var SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(SHELL); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== C; }).map(function (x) { return caches.delete(x); })); }));
  self.clients.claim();
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  var mine = u.origin === location.origin, fonts = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!mine && !fonts) return; /* QR images etc. go straight to the network */
  if (e.request.mode === 'navigate') {
    /* app page: try the network first so updates arrive, fall back to the saved copy offline */
    e.respondWith(fetch(e.request).then(function (r) { var cl = r.clone(); caches.open(C).then(function (c) { c.put('./index.html', cl); }); return r; })
      .catch(function () { return caches.match('./index.html'); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function (hit) {
    var net = fetch(e.request).then(function (r) { if (r && (r.ok || r.type === 'opaque')) { var cl = r.clone(); caches.open(C).then(function (c) { c.put(e.request, cl); }); } return r; }).catch(function () { return hit; });
    return hit || net;
  }));
});
