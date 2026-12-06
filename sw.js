// 오프라인용 — 처음 열 때 도안까지 모두 받아 두고, 그다음엔 인터넷 없이도 열린다.
const VER = "v1";
const SHELL = ["./", "index.html", "style.css", "app.js", "pages.json", "manifest.webmanifest", "icon-180.png", "icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VER);
    await c.addAll(SHELL);
    const pages = await (await fetch("pages.json")).json();
    const more = [];
    for (const p of pages) {
      more.push(`img/thumb/${p.id}.jpg`, `img/line/${p.id}.png`);
      if (p.ref) more.push(`img/ref/${p.id}.jpg`);
    }
    // 하나가 실패해도 나머지는 받는다
    await Promise.all(more.map((u) => c.add(u).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VER) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  const isImg = url.pathname.includes("/img/");
  e.respondWith((async () => {
    const hit = await caches.match(e.request, { ignoreSearch: true });
    // 도안 그림은 저장본 먼저(빠름), 앱 본체는 새것 먼저(고친 내용 바로 반영)
    if (hit && isImg) return hit;
    try {
      const r = await fetch(e.request, isImg ? {} : { cache: "no-cache" });
      if (r.ok && url.origin === location.origin) (await caches.open(VER)).put(e.request, r.clone());
      return r;
    } catch (err) {
      return hit || Response.error();
    }
  })());
});
