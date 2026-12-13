/* שומר את קבצי האתר בטלפון כדי שייפתח מהר. לא שומר נתונים מהגיליון ולא נוגע בבקשות לשרת.
   כשמעדכנים קבצים באתר, משנים את המספר כאן כדי שהטלפונים יקבלו את הגרסה החדשה. */
const VERSION = 'bonim-tool-3';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;   // השרת והדרייב תמיד ישירות
  // config.js: קודם מהרשת, כדי ששינוי כתובת יגיע מיד
  if (url.pathname.endsWith('/config.js')) {
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request)));
    return;
  }
  // שאר הקבצים: מהטלפון מיד, ומתעדכנים ברקע לפעם הבאה
  e.respondWith(caches.match(e.request).then(hit => {
    const net = fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); } return r; })
      .catch(() => hit);
    return hit || net;
  }));
});
