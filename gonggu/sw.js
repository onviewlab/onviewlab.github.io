/* 뷰매담 브라우저 알림. 신호만 받고 내용은 로그인된 상태로 온뷰랩 서버에서 읽는다. */
const G = 'https://rank.obl-marketing.kr/gg/noti', HOME = '/gonggu/';
self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => e.waitUntil((async () => {
  let x = null; try { const j = await (await fetch(G, { credentials: 'include' })).json(); x = (j.notis || []).find((n) => !n.rd); } catch (err) {}
  await self.registration.showNotification(x ? x.t : '뷰매담', { body: x ? x.b : '새 알림을 확인해 주세요', icon: HOME + 'img/bmd-192.png', tag: 'bmd' + (x ? x.id : ''), data: x && /^#[\w-]+$/.test(x.u) ? x.u : '#alerts' });
})()));
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil((async () => { const u = HOME + e.notification.data, L = await self.clients.matchAll({ type: 'window' }); for (const c of L) if (new URL(c.url).pathname === HOME) { await c.navigate(u); return c.focus(); } return self.clients.openWindow(u); })()); });
