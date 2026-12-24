'use strict';
/* OMNIVERSE service worker: makes the game playable offline after first load */
var CACHE = 'omniverse-v17';
var ASSETS = [
  './', './index.html', './style.css?v=11',
  './js/data.js?v=12', './js/gangs.js?v=1', './js/districts.js?v=3', './js/manifest.js?v=8', './js/engine.js?v=12', './js/game.js?v=13', './js/ui.js?v=13',
  './3d.html','./js/vendor/three.min.js','./js/vendor/GLTFLoader.js','./js/vendor/SkeletonUtils.js','./js/vendor/pako.min.js','./js/models/human-woman.js','./js/models/human-man.js','./js/models/animals-a.js','./js/models/animals-b.js','./js/armyverse3d.js?v=2','./manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(ASSETS.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () { /* optional asset */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  // pages: try the network first (so updates arrive on the first reload), fall back to cache offline
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).then(function (res) {
        if (res && res.status === 200) {
          var c1 = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, c1); });
        }
        return res;
      }).catch(function () {
        return caches.match(e.request).then(function (hit) { return hit || caches.match('./index.html'); });
      })
    );
    return;
  }
  // versioned assets (file.css?v=N): exact URL match, cache first, then network
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      });
    })
  );
});
