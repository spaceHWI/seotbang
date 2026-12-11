// 서트방 서비스 워커: 승인 요청 푸시 알림을 받아 보여 준다. 운영진이 "푸시 받기"를 켰을 때만 등록된다.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { /* 글자만 온 경우 */ }
  e.waitUntil(self.registration.showNotification(d.title || "서트방", {
    body: d.body || "", icon: "/assets/icon-192-v3.png", badge: "/assets/icon-192-v3.png",
    tag: "stb-admin", renotify: true, data: { url: d.url || "https://seotbang.com/#/admin" },
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "https://seotbang.com/#/admin";
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) { if (c.url.startsWith("https://seotbang.com")) { await c.focus(); if ("navigate" in c) try { await c.navigate(url); } catch { /* 같은 주소 */ } return; } }
    await self.clients.openWindow(url);
  })());
});
