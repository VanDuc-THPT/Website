/* ===== GPLX Việt Nam — sw.js =====
 * Service Worker: cache "app shell" để dùng được khi mất mạng.
 * Dùng đường dẫn tương đối để hoạt động đúng cả khi deploy ở GitHub Project
 * Pages (ví dụ: username.github.io/ten-repo/).
 */
const CACHE_VERSION = "gplxvn-v2";
const SCOPE = self.registration.scope;

const APP_SHELL = [
  "",
  "index.html",
  "manifest.json",
  "css/themes.css",
  "css/style.css",
  "css/responsive.css",
  "js/storage.js",
  "js/questions.js",
  "js/router.js",
  "js/app.js",
  "js/practice.js",
  "js/exam.js",
  "js/signs.js",
  "js/progress.js",
  "js/laws.js",
  "js/settings.js",
  "js/admin.js",
  "data/exam-structure.js",
  "data/legal-content.js",
  "data/questions-a1-a.json",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/icons/favicon-32.png"
].map((p) => new URL(p, SCOPE).toString());

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Ảnh biển báo / sa hình: cache-first, lưu lại vĩnh viễn sau lần tải đầu.
  if (url.pathname.includes("/assets/signs/")) {
    event.respondWith(
      caches.open(CACHE_VERSION).then((cache) =>
        cache.match(req).then(
          (cached) =>
            cached ||
            fetch(req).then((res) => {
              if (res.ok) cache.put(req, res.clone());
              return res;
            })
        )
      )
    );
    return;
  }

  // App shell & dữ liệu: network-first để nhận bản cập nhật, cache dự phòng khi offline.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((cached) => cached || caches.match(new URL("index.html", SCOPE).toString()))
      )
  );
});
