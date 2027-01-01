/* 매장 지도(카카오맵). 로그인 정보가 있는 화면과 따로 두려고 이 파일만 따로 띄운다.
   #v=위도,경도&n=매장이름 : 매장 한 곳     #f=주소 : 좌표를 찾아 부른 화면에 알려 준다
   #a : 여러 매장. 부른 화면이 매장과 지역을 보내면 그리고, 반경 안에 든 매장과 누른 매장을 알려 준다     #t : 예시 매장으로 보는 확인용
   아래 열쇠는 웹에 공개되는 종류이고, 카카오에 등록한 주소(beaumaedam.com)에서만 쓸 수 있다. */
(function () {
  var KEY = '7eda5d5b21e9f8655be2f1d77a635978', T = document.getElementById('t'), q = {}, up = window.parent !== window ? window.parent : null;
  location.hash.slice(1).split('&').forEach(function (x) { var i = x.indexOf('='); try { q[i < 0 ? x : x.slice(0, i)] = i < 0 ? '1' : decodeURIComponent(x.slice(i + 1)); } catch (e) {} });
  var send = function (o) { if (up) up.postMessage(Object.assign({ ovmap: 1 }, o), location.origin); }, fail = function (m) { T.textContent = m; send({ er: 1 }); };
  var s = document.createElement('script'); s.src = 'https://dapi.kakao.com/v2/maps/sdk.js?appkey=' + KEY + '&libraries=services&autoload=false'; s.onerror = function () { fail('지도를 불러오지 못했습니다.'); };
  s.onload = function () { kakao.maps.load(function () {
    if (q.a || q.t) return many();
    var show = function (la, lo) { var p = new kakao.maps.LatLng(la, lo), m = new kakao.maps.Map(document.getElementById('m'), { center: p, level: 3 }), b = document.createElement('div'), i = document.createElement('i'); b.className = 'pn'; b.textContent = q.n || '매장'; b.appendChild(i);
      new kakao.maps.CustomOverlay({ position: p, content: b, map: m }); m.addControl(new kakao.maps.ZoomControl(), kakao.maps.ControlPosition.RIGHT); T.textContent = ''; };
    if (q.f) return new kakao.maps.services.Geocoder().addressSearch(q.f, function (r, st) { if (st !== kakao.maps.services.Status.OK || !r[0]) return fail('주소를 찾지 못했습니다.'); show(+r[0].y, +r[0].x); send({ f: q.f, la: +r[0].y, lo: +r[0].x }); });
    var v = (q.v || '').split(',').map(Number); if (!(v[0] > 33 && v[0] < 39 && v[1] > 124 && v[1] < 132)) return fail('위치 정보가 없습니다.'); show(v[0], v[1]); send({ ok: 1 });
  }); };
  document.head.appendChild(s);

  /* 여러 매장 */
  function many() {
    var M = kakao.maps, LL = function (a, b) { return new M.LatLng(a, b); }, map = new M.Map(document.getElementById('m'), { center: LL(36.3, 127.8), level: 13 }), L = [], pins = [], cir = null, dot = null, C = null, R = 0, sel = '', go = null;
    map.addControl(new M.ZoomControl(), M.ControlPosition.RIGHT);
    /* 두 점 사이 거리(m) */
    var far = function (a, b, c, d) { var k = Math.PI / 180, x = (d - b) * k * Math.cos((a + c) / 2 * k), y = (c - a) * k; return Math.sqrt(x * x + y * y) * 6371000; };
    var near = function () { return C && R ? L.filter(function (x) { return far(C[0], C[1], x.la, x.lo) <= R; }) : L; };
    var tell = function () { send({ inr: near().map(function (x) { return x.i; }), all: !(C && R) }); };
    function pinEl(x) { var b = document.createElement('button'), i = document.createElement('i'); b.type = 'button'; b.className = 'pn' + (x.g ? ' g' : '') + (x.i === sel ? ' on' : ''); b.textContent = x.n; b.appendChild(i); b.onclick = function () { sel = x.i; draw(); send({ pick: x.i }); }; return b; }
    /* 가까운 핀은 숫자 하나로 묶는다 */
    function draw() {
      pins.forEach(function (p) { p.setMap(null); }); pins = []; var P = map.getProjection(), G = [];
      near().slice().sort(function (a, b) { return (b.i === sel) - (a.i === sel); }).forEach(function (x) { var p = P.containerPointFromCoords(LL(x.la, x.lo)), g = G.find(function (g) { return g.a[0].i !== sel && Math.abs(g.x - p.x) < 64 && Math.abs(g.y - p.y) < 40; }); g ? g.a.push(x) : G.push({ x: p.x, y: p.y, a: [x] }); });
      G.forEach(function (g) { var x = g.a[0], el; if (g.a.length < 2) el = pinEl(x); else { el = document.createElement('button'); el.type = 'button'; el.className = 'cl'; el.textContent = g.a.length; el.setAttribute('aria-label', '매장 ' + g.a.length + '곳, 눌러서 크게 보기'); el.onclick = function () { fit(g.a); }; }
        pins.push(new M.CustomOverlay({ position: LL(x.la, x.lo), content: el, map: map, clickable: true, zIndex: x.i === sel ? 5 : 1 })); });
    }
    function fit(A) { if (!A.length) return; var b = new M.LatLngBounds(); A.forEach(function (x) { b.extend(LL(x.la, x.lo)); }); var one = A.every(function (x) { return far(x.la, x.lo, A[0].la, A[0].lo) < 60; }); if (one) { map.setLevel(Math.min(3, map.getLevel())); map.setCenter(LL(A[0].la, A[0].lo)); } else map.setBounds(b, 60, 40, 30, 40); setTimeout(draw, 50); }
    function ring() {
      if (cir) cir.setMap(null); if (dot) dot.setMap(null); cir = dot = null; if (go) go.hidden = true; if (!C) return;
      var e = document.createElement('i'); e.className = 'me'; dot = new M.CustomOverlay({ position: LL(C[0], C[1]), content: e, map: map }); if (!R) { map.setLevel(10); map.setCenter(LL(C[0], C[1])); return; }
      cir = new M.Circle({ center: LL(C[0], C[1]), radius: R, strokeWeight: 2, strokeColor: '#5b3fc4', strokeOpacity: .8, fillColor: '#5b3fc4', fillOpacity: .07, map: map });
      var dy = R / 111000, dx = dy / Math.cos(C[0] * Math.PI / 180), b = new M.LatLngBounds(); b.extend(LL(C[0] - dy, C[1] - dx)); b.extend(LL(C[0] + dy, C[1] + dx)); map.setBounds(b, 10, 10, 10, 10);
    }
    function put(o) {
      L = (o.L || []).filter(function (x) { return x.la > 33 && x.la < 39 && x.lo > 124 && x.lo < 132; }); R = o.r || 0; sel = o.sel || '';
      var done = function () { ring(); if (!C) L.length ? fit(L) : (map.setLevel(13), map.setCenter(LL(36.3, 127.8))); T.textContent = ''; setTimeout(draw, 80); tell(); };
      if (o.c) { C = o.c; return done(); } if (!o.at) { C = null; return done(); }
      new M.services.Geocoder().addressSearch(o.at, function (r, st) { C = st === M.services.Status.OK && r[0] ? [+r[0].y, +r[0].x] : null; done(); });
    }
    go = document.createElement('button'); go.type = 'button'; go.className = 'go'; go.textContent = '이 위치에서 찾기'; go.hidden = true; document.body.appendChild(go);
    go.onclick = function () { var c = map.getCenter(); C = [c.getLat(), c.getLng()]; ring(); setTimeout(draw, 80); tell(); };
    M.event.addListener(map, 'idle', draw); M.event.addListener(map, 'dragend', function () { if (C && R) { var c = map.getCenter(); go.hidden = far(c.getLat(), c.getLng(), C[0], C[1]) < R * .25; } });
    M.event.addListener(map, 'click', function () { if (sel) { sel = ''; draw(); send({ pick: '' }); } });
    addEventListener('resize', function () { map.relayout(); });
    addEventListener('message', function (e) { if (e.origin !== location.origin || e.source !== up || !e.data || !e.data.ovput) return; if (e.data.sel != null && !e.data.L) { sel = e.data.sel; var x = L.find(function (y) { return y.i === sel; }); if (x) map.panTo(LL(x.la, x.lo)); return draw(); } put(e.data); });
    if (q.t) { var E = [['강남 예시헤어', 37.4979, 127.0276, 1], ['역삼 예시네일', 37.5006, 127.0364, 0], ['홍대 예시속눈썹', 37.5572, 126.9245, 1], ['수원 예시헤어', 37.2663, 127.0001, 0], ['안산 예시네일', 37.3160, 126.8385, 1], ['인천 예시왁싱', 37.4563, 126.7052, 0], ['대전 예시헤어', 36.3515, 127.3847, 1], ['대구 예시메이크업', 35.8690, 128.5940, 0], ['부산 예시헤어', 35.1577, 129.0590, 1], ['해운대 예시에스테틱', 35.1631, 129.1636, 0], ['광주 예시두피케어', 35.1468, 126.9200, 1], ['제주 예시퍼스널컬러', 33.4996, 126.5312, 1]].map(function (x, i) { return { i: 't' + i, n: x[0], la: x[1], lo: x[2], g: x[3] }; });
      var h = document.createElement('div'); h.className = 'tb'; h.innerHTML = '<b>확인용 지도. 매장은 모두 예시입니다.</b>'; ['전국', '서울특별시 강남구', '경기도 안산시', '부산광역시 해운대구', '제주특별자치도 제주시'].forEach(function (a, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = a.split(' ').pop(); b.onclick = function () { put(i ? { L: E, at: a, r: 5000 } : { L: E }); }; h.appendChild(b); }); document.body.appendChild(h); return put({ L: E }); }
    send({ ready: 1 });
  }
})();
