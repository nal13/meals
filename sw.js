'use strict';

var CACHE = 'mp-v16';
var FILES = [
    './index.html',
    './style.css?v=13',
    './utils.js?v=13',
    './script.js?v=13',
    './manifest.json',
    './icon-192.png',
    './icon-512.png'
];

self.addEventListener('install', function (e) {
    e.waitUntil(
        caches.open(CACHE).then(function (c) { return c.addAll(FILES); })
    );
    self.skipWaiting();
});

self.addEventListener('activate', function (e) {
    e.waitUntil(
        caches.keys().then(function (keys) {
            return Promise.all(
                keys.filter(function (k) { return k !== CACHE; })
                    .map(function (k) { return caches.delete(k); })
            );
        })
    );
    self.clients.claim();
});

self.addEventListener('fetch', function (e) {
    // Only handle GET requests for same-origin resources
    if (e.request.method !== 'GET') return;
    e.respondWith(
        caches.match(e.request).then(function (r) {
            return r || fetch(e.request);
        })
    );
});
