/* 뷰매담 오픈 전 페이지. 신청은 온뷰랩 서버에 저장하고 rank.obl-marketing.kr/admin 에서 대표님만 본다. 전송이 안 되면 문자로 보내게 한다. */
(function () {
  var URL_ = '/api/lead', TEL = '01028020674', OPEN = Date.parse('2027-02-10T00:00:00+09:00');
  /* 사장님 화면과 관리자 화면은 로그인이 있는 매장 등록 화면에서 시작한다 */
  if (/^#myshop-fail$/.test(location.hash)) return location.replace('/shop/#fail');
  if (/^#(myshop|admin)$/.test(location.hash)) return location.replace('/shop/');
  var R = document.documentElement, $ = function (i) { return document.getElementById(i); }, L = window.GLANG || {}, lang = '', busy = false;
  var tr = function (t) { if (!lang) return t; var m = t.match(/^오픈까지 (\d+)일 남았어요$/); return m ? L[lang]['오픈까지 #일 남았어요'].replace('#', m[1]) : (L[lang][t] || t); };
  /* 언어: 처음 한국어를 기억해 두고 글자만 바꾼다 */
  var nodes = [];
  function collect(r) { var w = document.createTreeWalker(r, 5), n; while ((n = w.nextNode())) { if (n.nodeType === 3) { if (/[가-힣]/.test(n.data) && !n.parentElement.closest('[data-nt]')) nodes.push({ n: n, k: n.data.trim(), s: n.data }); } else ['placeholder', 'aria-label'].forEach(function (a) { var v = n.getAttribute(a); if (v && /[가-힣]/.test(v) && !n.closest('[data-nt]')) nodes.push({ n: n, a: a, k: v, s: v }); }); } }
  function paint() { nodes = nodes.filter(function (x) { return x.n.isConnected; }); nodes.forEach(function (x) { var v = x.s.replace(x.k, function () { return tr(x.k); }); x.a ? x.n.setAttribute(x.a, v) : (x.n.data = v); }); }
  /* 오픈까지 남은 시간. 보는 사람이 어느 나라에 있든 한국 시간 2월 10일 0시까지를 센다 */
  var UN = { '': ['일', '시간', '분', '초'], en: ['days', 'hours', 'min', 'sec'], zh: ['天', '小时', '分', '秒'], ja: ['日', '時間', '分', '秒'] };
  function tick() {
    if (!$('pcd')) return; var s = Math.max(0, Math.floor((OPEN - Date.now()) / 1000)), N = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60], D = $('pcd').firstChild.children, U = UN[lang];
    $('pcd').hidden = $('puntil').hidden = !s;
    for (var i = 0; i < 4; i++) { D[i].firstChild.textContent = i ? ('0' + N[i]).slice(-2) : N[0]; D[i].lastChild.textContent = U[i]; }
  }
  function day() { var d = $('pday'); if (d) d.textContent = OPEN > Date.now() ? '2월 10일 오픈 예정' : '오픈 준비 중입니다'; }
  tick(); setInterval(function () { if (!document.hidden) tick(); }, 1000);
  day(); collect(document.body);
  if ($('plg')) { var set = function (v) { lang = L[v] ? v : ''; R.lang = { en: 'en', zh: 'zh-CN', ja: 'ja' }[lang] || 'ko'; $('plg').value = lang; paint(); tick(); }; $('plg').onchange = function () { set(this.value); try { localStorage.setItem('gonggu-lang', this.value); } catch (e) {} }; try { set(localStorage.getItem('gonggu-lang') || ''); } catch (e) {} }

  function tab(k, go) {
    ['c', 's'].forEach(function (x) { $('pp-' + x).hidden = x !== k; });
    if (go) { $('pform').scrollIntoView(); $('pp-' + k).querySelector('h2').focus({ preventScroll: true }); }
  }
  if ($('pform')) {
    var hash = function () { if (/^#(apply|c)$/.test(location.hash)) tab(location.hash === '#c' ? 'c' : 's', 1); };
    tab('c');
    document.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { tab(b.dataset.go, 1); }; });
    hash(); addEventListener('hashchange', hash); addEventListener('load', hash);
  }
  var picks = function (f) { return [].map.call(f.querySelectorAll('.pch input:checked'), function (i) { return i.value; }).join(', ') || '-'; }, val = function (f, n) { return (f.elements[n].value || '').trim(); };
  function bad(f, E) {
    f.querySelectorAll('.per').forEach(function (e) { e.remove(); }); f.querySelectorAll('[aria-invalid]').forEach(function (e) { e.removeAttribute('aria-invalid'); });
    E.forEach(function (x) { var p = document.createElement('p'); p.className = 'per'; p.textContent = x[1]; x[0].closest('.pfd').appendChild(p); collect(p); x[0].setAttribute('aria-invalid', 'true'); });
    paint(); if (E[0]) E[0][0].focus(); return E.length;
  }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  async function send(f, box, title, d, done) {
    if (busy) return; busy = true; var b = f.querySelector('button.pb1'), ok = true, c = new AbortController(), tm = setTimeout(function () { c.abort(); }, 20000); b.disabled = true;
    if (!val(f, 'website')) try {
      var r = await fetch(URL_, { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ kind: /사전예약/.test(title) ? '손님 사전예약' : /입점/.test(title) ? '입점 신청' : '마케팅 문의', fields: d }) });
      if (!(await r.json()).ok) throw 0;
    } catch (e) { ok = false; }
    clearTimeout(tm); busy = false; b.disabled = false; f.hidden = true; box.hidden = false; box.textContent = '';
    if (ok) { box.append(el('h3', '', done[0]), el('p', '', done[1])); f.reset(); }
    else {
      var body = encodeURIComponent(title + '\n' + Object.keys(d).map(function (k) { return k + ': ' + d[k]; }).join('\n')), a = el('a', 'pb1', '문자로 신청 보내기'), p = el('p', 'psm'), s = el('span', '', '컴퓨터에서는 이메일로 보내 주세요.'), m = el('a', '', '이메일로 보내기');
      a.href = 'sms:' + TEL + (/iPhone|iPad|Mac/.test(navigator.userAgent) ? '&' : '?') + 'body=' + body; m.href = 'mailto:onview.lab@gmail.com?subject=' + encodeURIComponent(title) + '&body=' + body; p.append(s, ' ', m);
      box.append(el('h3', '', '한 번만 더 눌러 주세요'), el('p', '', '아래 버튼을 누르면 적은 내용이 문자에 담겨요. 그대로 보내면 신청이 끝나요.'), a, p);
    }
    var re = el('button', 'plk', '다시 쓰기'); re.type = 'button'; re.onclick = function () { box.hidden = true; f.hidden = false; }; box.append(re); collect(box); paint(); box.tabIndex = -1; box.focus();
  }
  var OKM = '개인정보 수집 및 이용에 동의해 주세요', tel = function (f) { return val(f, 'p').replace(/\D/g, ''); }, on = function (i, g) { if ($(i)) $(i).onsubmit = function (e) { e.preventDefault(); g(this); }; };
  on('pf-c', function (f) {
    var p = tel(f), m = val(f, 'e').toLowerCase(), E = []; if (!/^01[016789]\d{7,8}$/.test(p)) E.push([f.elements.p, '휴대폰 번호를 다시 확인해 주세요']); if (!/^[a-z0-9._%+\-]{1,64}@[a-z0-9\-]+(\.[a-z0-9\-]+)*\.[a-z]{2,}$/.test(m)) E.push([f.elements.e, '이메일 주소를 다시 확인해 주세요']); if (!f.elements.ok.checked) E.push([f.elements.ok, OKM]); if (bad(f, E)) return;
    send(f, $('pd-c'), '[뷰매담] 손님 사전예약', { '휴대폰': p, '이메일': m, '관심 시술': '-', '동네': '-', '개인정보 동의': '예', '할인 소식(광고) 받기': f.elements.ad.checked ? '예' : '아니요', '언어': R.lang }, ['사전예약이 접수되었습니다', '2월 10일 오픈 시 이메일로 안내해 드리겠습니다.']);
  });
  on('pf-s', function (f) {
    var p = tel(f), k = val(f, 'k'), E = []; if (!val(f, 'n')) E.push([f.elements.n, '매장 이름을 적어 주세요']); if (!/^0\d{8,10}$/.test(p)) E.push([f.elements.p, '연락처를 다시 확인해 주세요']);
    if (!k) E.push([f.elements.k, '업종을 선택해 주세요']); if (!f.elements.ok.checked) E.push([f.elements.ok, OKM]); if (bad(f, E)) return;
    send(f, $('pd-s'), '[뷰매담] 입점 신청 - ' + val(f, 'n'), { '매장': val(f, 'n'), '성함': '-', '연락처': p, '업종': k, '주소': '-', '메뉴': '-', '개인정보 동의': '예' }, ['입점 신청이 접수되었습니다', '확인 후 기재하신 번호로 연락드리겠습니다.']);
  });
  on('pf-m', function (f) {
    var p = tel(f), E = []; if (!val(f, 'w')) E.push([f.elements.w, '성함을 적어 주세요']); if (!/^0\d{8,10}$/.test(p)) E.push([f.elements.p, '연락처를 다시 확인해 주세요']); if (!f.elements.ok.checked) E.push([f.elements.ok, OKM]); if (bad(f, E)) return;
    send(f, $('pd-m'), '[온뷰랩] 마케팅 문의 - ' + (val(f, 'n') || val(f, 'w')), { '성함': val(f, 'w'), '연락처': p, '매장': val(f, 'n') || '-', '업종': val(f, 't') || '-', '지역': val(f, 'a') || '-', '궁금한 마케팅': picks(f), '문의 내용': val(f, 'm') || '-', '개인정보 동의': '예' }, ['문의를 받았어요', '확인 후 기재하신 번호로 연락드리겠습니다.']);
  });
})();
