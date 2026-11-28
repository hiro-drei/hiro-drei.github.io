const CACHE_NAME = 'budgetph-v3';
const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/auth.html',
    '/app.html',
    '/manifest.json',
    '/icons/icon.svg',
    '/css/styles.css',
    '/js/tailwind-config.js',
    '/js/api.js',
    '/js/store.js',
    '/js/app.js',
    '/js/auth-page.js',
    '/js/landing-page.js'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);
    if (url.pathname.startsWith('/api/') || event.request.method !== 'GET') {
        return;
    }

    event.respondWith(
        fetch(event.request)
            .then((response) => {
                if (response && response.status === 200) {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(url.pathname, copy));
                }
                return response;
            })
            .catch(() => caches.match(event.request, { ignoreSearch: true }))
    );
}); 