/* Safe-HERB Stroke — service worker
   เก็บไฟล์ทั้งหมดไว้ในเครื่องตั้งแต่เปิดครั้งแรก หลังจากนั้นใช้งานได้โดยไม่ต้องมีอินเทอร์เน็ต
   เวลาออกเวอร์ชันใหม่ ให้เปลี่ยนเลข CACHE ด้านล่าง เครื่องของผู้ใช้จะโหลดของใหม่เอง */
const CACHE = "safeherb-v2.0";
const FILES = ["./", "./index.html", "./manifest.webmanifest",
               "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (res && res.status === 200 && res.type === "basic") {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match("./index.html")))
  );
});
