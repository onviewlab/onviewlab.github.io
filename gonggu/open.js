/* 2027년 2월 10일 0시에 새 홈페이지로 바꾼다. 시각은 서버가 정하고, 그 전에는 열쇠를 주지 않는다.
   멈추려면 ON 을 false 로 바꿔 올린다. 새 화면을 불러오지 못하면 오픈 전 페이지를 그대로 보여 준다. */
(function () {
  var ON = true, AT = Date.parse('2027-02-10T00:00:00+09:00'), A = 'https://rank.obl-marketing.kr/gg/open', D = document, H = D.documentElement;
  var mi = /[?&]m=1(&|$)/.test(location.search), due = function () { return Date.now() > AT - 864e5; }, done = false;
  function pre() {
    if (done) return; done = true; H.style.visibility = '';
    var put = function () { ['lang.js?v=7', 'gonggu.js?v=4'].forEach(function (u) { var s = D.createElement('script'); s.src = u; s.async = false; D.body.appendChild(s); }); };
    D.readyState === 'loading' ? D.addEventListener('DOMContentLoaded', put) : put();
    if (ON) wait();
  }
  /* 열어 둔 채 기다리는 사람은 시각이 되면 저절로 바뀐다. 한꺼번에 몰리지 않게 몇 초씩 나눈다 */
  function wait() {
    var n = AT - Date.now(); if (n > 864e5) return setTimeout(wait, 36e5);
    setTimeout(async function () { try { if ((await ask()).open) return location.reload(); } catch (e) {} setTimeout(wait, 6e4); }, Math.max(n, 0) + 2000 + Math.random() * 15000);
  }
  async function ask() { return (await fetch(A + (mi ? '?m=1' : ''), { credentials: mi ? 'include' : 'omit', cache: 'no-store' })).json(); }
  async function go() {
    var j = await ask(); if (!j.open) return pre();
    var z = 'DecompressionStream' in window, b = await (await fetch(z ? 'open.bin' : 'open0.bin', { cache: 'no-cache' })).arrayBuffer();
    var k = await crypto.subtle.importKey('raw', Uint8Array.from(atob(j.key), function (c) { return c.charCodeAt(0); }), 'AES-GCM', false, ['decrypt']);
    var p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12));
    var t = z ? await new Response(new Blob([p]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(p);
    if (done) return location.reload(); done = true; D.open(); D.write(t); D.close();
  }
  if (!ON || (!mi && !due())) return pre();
  H.style.visibility = 'hidden'; setTimeout(pre, 9000); go().catch(pre);
})();
