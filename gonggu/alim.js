/* 대표님이 폰에서 알림이 뜨는지 확인하는 화면. 오픈하면 지운다. */
(function () {
  var A = 'https://rank.obl-marketing.kr/gg/', $ = function (i) { return document.getElementById(i); }, say = function (t) { $('m').textContent = t; };
  var api = async function (p, d) { var r = await fetch(A + p, d ? { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) } : { credentials: 'include' }), j = await r.json(); if (!j.ok) throw new Error(j.error || '연결되지 않았습니다'); return j; };
  var show = function (n, t) { [1, 2, 3, 4, 5].forEach(function (i) { $('s' + i).hidden = i !== n; }); say(t); }, run = function (b, f) { $(b).onclick = async function () { this.disabled = true; try { await f(); } catch (e) { say(e.message); } this.disabled = false; }; };
  var ios = /iPhone|iPad/.test(navigator.userAgent), key = function (k) { return Uint8Array.from(atob(k.replace(/-/g, '+').replace(/_/g, '/')), function (c) { return c.charCodeAt(0); }); };
  async function go() {
    var ad = (/^#admin-([\w-]{20,60})$/.exec(location.hash) || [])[1];
    if (ad) { var q = await api('me'); if (!q.login) return show(1, '카카오로 로그인한 뒤 관리자 주소를 다시 열어 주세요.'); if (!q.agreed) return show(2, '약관에 동의하면 관리자 등록으로 이어집니다.'); return show(5, q.nick + ' 계정을 관리자로 등록합니다.'); }
    if (ios && !navigator.standalone) return show(0, '아이폰은 먼저 사파리 아래쪽 공유 버튼을 누르고 [홈 화면에 추가]를 눌러 주세요. 홈 화면에 생긴 [알림 시험]을 열면 이어집니다.');
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return show(0, '이 브라우저에서는 알림을 사용할 수 없습니다. 크롬이나 삼성 인터넷에서 열어 주세요.');
    var m = await api('me'); if (!m.login) return show(1, '1. 카카오로 로그인해 주세요.'); if (!m.agreed) return show(2, '2. 약관에 동의해 주세요.');
    var r = await navigator.serviceWorker.getRegistration('/gonggu/'), s = r && await r.pushManager.getSubscription(); if (!s) return show(3, '3. 알림을 켜고, 창이 뜨면 [허용]을 눌러 주세요.');
    try { await api('push', { ep: s.endpoint, on: true }); } catch (e) { throw new Error(e.message + ' (' + new URL(s.endpoint).hostname + ')'); } show(4, '4. 준비가 끝났습니다.');
  }
  run('b2', async function () { var o = {}; ['age', 'tos', 'pri'].forEach(function (k) { o[k] = document.querySelector('[name=' + k + ']').checked; }); await api('agree', o); await go(); });
  run('b5', async function () { await api('admin/claim', { code: location.hash.slice(7) }); history.replaceState(null, '', location.pathname); await go(); say('관리자로 등록했습니다. ' + $('m').textContent); });
  run('b3', async function () { if (await Notification.requestPermission() !== 'granted') throw new Error('알림이 차단되어 있습니다. 브라우저 설정에서 이 사이트의 알림을 허용해 주세요.'); await navigator.serviceWorker.register('sw.js'); var r = await navigator.serviceWorker.ready; await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key((await api('push/key')).key) }); await go(); });
  run('b4', async function () { await api('push/test', {}); say('보냈습니다. 화면을 끄고 잠시 기다려 주세요.');
    var r = await navigator.serviceWorker.getRegistration('/gonggu/'), t0 = Date.now(), n0 = (await r.getNotifications()).map(function (x) { return x.tag; });
    var iv = setInterval(async function () { var L = (await r.getNotifications()).filter(function (x) { return n0.indexOf(x.tag) < 0; }); if (L[0]) { clearInterval(iv); say('알림이 도착했습니다: ' + L[0].title + ' / ' + L[0].body); } else if (Date.now() - t0 > 60000) { clearInterval(iv); say('1분 동안 새 알림이 없었습니다. 남아 있는 알림 ' + n0.length + '개'); } }, 1000); });
  go().catch(function (e) { say(e.message); });
})();
