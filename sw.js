/* Safe-HERB Stroke — service worker
   หน้าเว็บหลักใช้วิธี "ลองเน็ตก่อน" เพื่อให้ได้เวอร์ชันใหม่ทันทีที่ออนไลน์
   ส่วนไอคอนและไฟล์ตั้งค่าใช้ "ในเครื่องก่อน" เพื่อให้เปิดเร็วและใช้ออฟไลน์ได้
   เวลาออกเวอร์ชันใหม่ ให้เปลี่ยนเลข CACHE ด้านล่าง */
const CACHE = "safeherb-v5.23";
/* รองรับการรับส่งข้อมูลกับ Safe-RISK Stroke ผ่าน safelink_v1 (Safe-RISK อ่านบรรทัดนี้เพื่อรู้ว่าเชื่อมได้) */
const FILES = ["./", "./index.html", "./manifest.webmanifest",
               "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png",
               "./safeherb-handbook.pdf"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  /* แอป Safe-RISK Stroke อยู่โดเมนเดียวกัน (tanawatjuke-pixel.github.io)
     ซึ่งใช้พื้นที่แคชร่วมกันทั้งโดเมน ถ้าลบทุกอันจะไปลบแคชของอีกแอปด้วย
     ทำให้แอปนั้นใช้งานออฟไลน์ไม่ได้ จึงลบเฉพาะแคชที่ขึ้นต้นด้วย safeherb- */
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(
        ks.filter(k => k.startsWith("safeherb-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const isPage = e.request.mode === "navigate" ||
                 (e.request.destination === "document");
  if (isPage) {
    // ลองโหลดจากเน็ตก่อน ถ้าไม่มีเน็ตค่อยใช้ของในเครื่อง
    e.respondWith(
      fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put("./index.html", copy));
        return res;
      }).catch(() => caches.match("./index.html").then(hit => hit || caches.match("./")))
    );
    return;
  }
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
