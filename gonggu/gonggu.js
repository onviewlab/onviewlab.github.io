/* 공동구매 오픈 전 페이지. 신청은 홈페이지 상담 신청과 똑같이 FormSubmit 으로 onview.lab@gmail.com 에 보낸다. 전송이 안 되면 문자로 보내게 한다. */
(function () {
  var URL_ = 'https://formsubmit.co/ajax/onview.lab@gmail.com', TEL = '01028020674', OPEN = Date.parse('2027-02-10T00:00:00+09:00');
  var R = document.documentElement, $ = function (i) { return document.getElementById(i); }, L = window.GLANG || {}, lang = '', busy = false;
  var tr = function (t) { if (!lang) return t; var m = t.match(/^오픈까지 (\d+)일 남았어요$/); return m ? L[lang]['오픈까지 #일 남았어요'].replace('#', m[1]) : (L[lang][t] || t); };
  /* 언어: 처음 한국어를 기억해 두고 글자만 바꾼다 */
  var nodes = [];
  function collect(r) { var w = document.createTreeWalker(r, 5), n; while ((n = w.nextNode())) { if (n.nodeType === 3) { if (/[가-힣]/.test(n.data) && !n.parentElement.closest('[data-nt]')) nodes.push({ n: n, k: n.data.trim(), s: n.data }); } else ['placeholder', 'aria-label'].forEach(function (a) { var v = n.getAttribute(a); if (v && /[가-힣]/.test(v) && !n.closest('[data-nt]')) nodes.push({ n: n, a: a, k: v, s: v }); }); } }
  function paint() { nodes = nodes.filter(function (x) { return x.n.isConnected; }); nodes.forEach(function (x) { var v = x.s.replace(x.k, function () { return tr(x.k); }); x.a ? x.n.setAttribute(x.a, v) : (x.n.data = v); }); }
  function day() { var d = $('pday'); if (!d) return; var l = OPEN - Date.now(); d.textContent = l > 0 ? '오픈까지 ' + Math.ceil(l / 864e5) + '일 남았어요' : '문 열 준비를 마무리하고 있어요'; }
  day(); collect(document.body);
  if ($('plg')) { var set = function (v) { lang = L[v] ? v : ''; R.lang = { en: 'en', zh: 'zh-CN', ja: 'ja' }[lang] || 'ko'; $('plg').value = lang; paint(); }; $('plg').onchange = function () { set(this.value); try { localStorage.setItem('gonggu-lang', this.value); } catch (e) {} }; try { set(localStorage.getItem('gonggu-lang') || ''); } catch (e) {} }

  function tab(k, go) {
    ['c', 's'].forEach(function (x) { $('pt-' + x).setAttribute('aria-selected', x === k); $('pt-' + x).tabIndex = x === k ? 0 : -1; $('pp-' + x).hidden = x !== k; });
    if (go) { $('pform').scrollIntoView(); $('pt-' + k).focus({ preventScroll: true }); }
  }
  if ($('pform')) {
    var hash = function () { if (/^#(apply|c)$/.test(location.hash)) tab(location.hash === '#c' ? 'c' : 's', 1); };
    tab('c'); $('pt-c').onclick = function () { tab('c'); }; $('pt-s').onclick = function () { tab('s'); };
    $('pt-c').parentNode.onkeydown = function (e) { if (/^Arrow(Left|Right)$/.test(e.key)) { var k = $('pp-c').hidden ? 'c' : 's'; tab(k); $('pt-' + k).focus(); } };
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
      var r = await fetch(URL_, { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.assign({}, d, { '신청 페이지': location.href, _subject: title, _template: 'table', _captcha: 'false' })) });
      if (String((await r.json()).success) !== 'true') throw 0;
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
  var OKM = '개인정보 수집과 이용에 동의해 주세요', tel = function (f) { return val(f, 'p').replace(/\D/g, ''); }, on = function (i, g) { if ($(i)) $(i).onsubmit = function (e) { e.preventDefault(); g(this); }; };
  on('pf-c', function (f) {
    var p = tel(f), E = []; if (!/^01[016789]\d{7,8}$/.test(p)) E.push([f.elements.p, '휴대폰 번호를 다시 확인해 주세요']); if (!f.elements.ok.checked) E.push([f.elements.ok, OKM]); if (bad(f, E)) return;
    send(f, $('pd-c'), '[온뷰랩 공동구매] 손님 사전예약', { '휴대폰': p, '관심 시술': picks(f), '동네': val(f, 'a') || '-', '개인정보 동의': '예', '할인 소식(광고) 받기': f.elements.ad.checked ? '예' : '아니요', '언어': R.lang }, ['사전예약을 받았어요', '2월 10일에 문을 열면 문자로 알려 드릴게요.']);
  });
  on('pf-s', function (f) {
    var p = tel(f), k = picks(f), E = []; if (!val(f, 'n')) E.push([f.elements.n, '매장 이름을 적어 주세요']); if (!val(f, 'w')) E.push([f.elements.w, '성함을 적어 주세요']); if (!/^0\d{8,10}$/.test(p)) E.push([f.elements.p, '연락처를 다시 확인해 주세요']);
    if (k === '-') E.push([f.querySelector('.pch input'), '업종을 하나 이상 골라 주세요']); if (!val(f, 'a')) E.push([f.elements.a, '주소를 적어 주세요']); if (!f.elements.ok.checked) E.push([f.elements.ok, OKM]); if (bad(f, E)) return;
    send(f, $('pd-s'), '[온뷰랩 공동구매] 입점 신청 - ' + val(f, 'n'), { '매장': val(f, 'n'), '성함': val(f, 'w'), '연락처': p, '업종': k, '주소': val(f, 'a'), '메뉴': val(f, 'm') || '-', '개인정보 동의': '예' }, ['입점 신청을 받았어요', '확인한 뒤 적어 주신 번호로 연락드릴게요.']);
  });
  on('pf-m', function (f) {
    var p = tel(f), E = []; if (!val(f, 'w')) E.push([f.elements.w, '성함을 적어 주세요']); if (!/^0\d{8,10}$/.test(p)) E.push([f.elements.p, '연락처를 다시 확인해 주세요']); if (!f.elements.ok.checked) E.push([f.elements.ok, OKM]); if (bad(f, E)) return;
    send(f, $('pd-m'), '[온뷰랩] 마케팅 문의 - ' + (val(f, 'n') || val(f, 'w')), { '성함': val(f, 'w'), '연락처': p, '매장': val(f, 'n') || '-', '업종': val(f, 't') || '-', '지역': val(f, 'a') || '-', '궁금한 마케팅': picks(f), '문의 내용': val(f, 'm') || '-', '개인정보 동의': '예' }, ['문의를 받았어요', '확인한 뒤 적어 주신 번호로 연락드릴게요.']);
  });
})();
