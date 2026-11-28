/*
 * Travel Budget Planner service worker: lets the installed app open offline.
 * Network first (so updates show up right away), falling back to the cached copy.
 * Your trip data is never cached here; it lives in the page's localStorage (and your OneDrive, if you sync).
 * Bump CACHE when the file list changes.
 */
const CACHE = 'travel-budget-v4';
const SHELL = [
    './',
    'index.html',
    'manifest.webmanifest',
    'icons/icon.svg',
    'icons/icon-192.png',
    'icons/icon-512.png'
];

self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    const sameOrigin = url.origin === self.location.origin;
    // The pinned Excel and sign-in libraries are cached once used. Exchange rates, sign-in and OneDrive
    // requests always go to the network.
    const isLibrary = url.hostname === 'cdn.jsdelivr.net' && (url.pathname.includes('/exceljs@') || url.pathname.includes('/@azure/msal-browser@'));
    if (!sameOrigin && !isLibrary) return;
    // The sign-in popup lands on auth.html with the result in the URL; never answer it from the cache.
    if (sameOrigin && url.pathname.endsWith('/auth.html')) return;

    event.respondWith(
        fetch(req).then(res => {
            if (res && res.ok) {
                const copy = res.clone();
                caches.open(CACHE).then(cache => cache.put(req, copy));
            }
            return res;
        }).catch(() => caches.match(req, { ignoreSearch: sameOrigin }).then(cached => cached || (req.mode === 'navigate' ? caches.match('index.html') : undefined)))
    );
});
