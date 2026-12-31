/* 매장 지도(카카오맵). 로그인 정보가 있는 화면과 따로 두려고 이 파일만 따로 띄운다.
   #v=위도,경도&n=매장이름 : 지도를 보여 준다     #f=주소 : 좌표를 찾아 부른 화면에 알려 준다
   아래 열쇠는 웹에 공개되는 종류이고, 카카오에 등록한 주소(obl-marketing.kr)에서만 쓸 수 있다. */
(function () {
  var KEY = '7eda5d5b21e9f8655be2f1d77a635978', T = document.getElementById('t'), q = {}, up = window.parent !== window ? window.parent : null;
  location.hash.slice(1).split('&').forEach(function (x) { var i = x.indexOf('='); try { q[x.slice(0, i)] = decodeURIComponent(x.slice(i + 1)); } catch (e) {} });
  var send = function (o) { if (up) up.postMessage(Object.assign({ ovmap: 1 }, o), location.origin); }, fail = function (m) { T.textContent = m; send({ er: 1 }); };
  var s = document.createElement('script'); s.src = 'https://dapi.kakao.com/v2/maps/sdk.js?appkey=' + KEY + '&libraries=services&autoload=false'; s.onerror = function () { fail('지도를 불러오지 못했습니다.'); };
  s.onload = function () { kakao.maps.load(function () {
    var show = function (la, lo) { var p = new kakao.maps.LatLng(la, lo), m = new kakao.maps.Map(document.getElementById('m'), { center: p, level: 3 }), b = document.createElement('div'), i = document.createElement('i'); b.className = 'pn'; b.textContent = q.n || '매장'; b.appendChild(i);
      new kakao.maps.CustomOverlay({ position: p, content: b, map: m }); m.addControl(new kakao.maps.ZoomControl(), kakao.maps.ControlPosition.RIGHT); T.textContent = ''; };
    if (q.f) return new kakao.maps.services.Geocoder().addressSearch(q.f, function (r, st) { if (st !== kakao.maps.services.Status.OK || !r[0]) return fail('주소를 찾지 못했습니다.'); show(+r[0].y, +r[0].x); send({ f: q.f, la: +r[0].y, lo: +r[0].x }); });
    var v = (q.v || '').split(',').map(Number); if (!(v[0] > 33 && v[0] < 39 && v[1] > 124 && v[1] < 132)) return fail('위치 정보가 없습니다.'); show(v[0], v[1]); send({ ok: 1 });
  }); };
  document.head.appendChild(s);
})();
