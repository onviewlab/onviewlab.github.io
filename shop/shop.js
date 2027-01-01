/* 오픈 전 매장 등록. 사장님이 카카오로 가입하고 매장 정보만 등록한다. 공동구매와 고객관리는 오픈 뒤 새 홈페이지에서 쓴다.
   저장과 검사는 서버(/gg/*)가 한다. 오픈하면 새 홈페이지의 내 매장 화면으로 넘긴다. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, app = $('app');
  var CATS = '미용실 네일 속눈썹 에스테틱 왁싱 메이크업 두피케어 퍼스널컬러'.split(' ');
  /* 지역 목록은 서버가 준다. 서버와 화면의 목록이 어긋나 저장이 막히는 일이 없게 한다 */
  var RGN = null, SIDO = '';
  var DAY = '월화수목금토일'.split(''), MIN = [20, 30, 40, 50, 60, 70, 80, 90, 120, 150, 180, 240];
  var TIMES = []; for (var q = 6 * 2; q <= 48; q++) TIMES.push(('0' + Math.floor(q / 2)).slice(-2) + (q % 2 ? ':30' : ':00'));
  var BZ = [['no', '사업자등록번호', '000-00-00000', 12, 'numeric'], ['nm', '사업자등록증의 상호', '예: 봄날헤어', 40, ''], ['ow', '대표자 이름', '', 20, ''], ['tel', '매장 전화번호', '031-000-0000', 13, 'tel'], ['ad', '사업장 주소', '사업자등록증에 있는 주소', 100, ''], ['em', '세금계산서를 받을 이메일', 'name@example.com', 80, 'email']];
  var LACK = { n: ['s-n', '매장 이름과 지역'], ph: ['s-ph', '매장 사진 1장 이상'], intro: ['s-in', '소개 글 20자 이상'], hrs: ['s-hr', '영업시간'], ds: ['s-ds', '디자이너 1명 이상'], m: ['s-mn', '메뉴 1개 이상'], biz: ['s-bz', '사업자 정보와 서류'] };
  var ERR = { n: 's-n', c: 's-n', a: 's-n', ow: 's-n', ph: 's-ph', intro: 's-in', hrs: 's-hr', off: 's-hr', ds: 's-ds', m: 's-mn', biz: 's-bz' };
  var M = null, ST = { nick: '', admin: false, want: 0, open: 0, why: '', lack: [], msg: '', bad: 0, bye: 0 }, timer = 0, dirty = false, busy = null;
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var toast = function (t) { var e = $('ts'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove('on'); }, 3200); };
  var blank = function () { return { n: '', c: '미용실', a: '', ow: '', ph: [], intro: '', hrs: DAY.map(function (d, i) { return ['10:00', '20:00', i === 6 ? 1 : 0]; }), off: [], ds: [{ n: '', r: '원장', sp: '', q: '', ph: '' }], m: [{ n: '', p: '', t: 60 }], gb: null, bz: {} }; };
  async function api(p, d, raw) {
    var o = { credentials: 'include', cache: 'no-store' }, r, j = {};
    if (d !== undefined) { o.method = 'POST'; o.headers = { 'Content-Type': raw ? d.type : 'application/json' }; o.body = raw ? d : JSON.stringify(d); }
    try { r = await fetch(p, o); } catch (e) { throw new Error('연결이 끊겼습니다. 다시 시도해 주세요'); }
    try { j = await r.json(); } catch (e) {}
    if (r.ok && j.ok) return j;
    var x = new Error(j.error || '연결이 끊겼습니다. 다시 시도해 주세요'); x.code = r.status; x.field = j.field || ''; throw x;
  }
  var comma = function (v) { v = String(v || '').replace(/\D/g, '').slice(0, 7); return v ? (+v).toLocaleString('ko-KR') : ''; };
  var bno = function (v) { return String(v || '').replace(/\D/g, '').replace(/^(\d{3})(\d{2})(\d{5})$/, '$1-$2-$3'); };
  function bnoOk(n) { if (!/^\d{10}$/.test(n) || /^(\d)\1+$/.test(n)) return false; var w = [1, 3, 7, 1, 3, 7, 1, 3, 5], t = 0; for (var i = 0; i < 9; i++) t += w[i] * n[i]; t += Math.floor(n[8] * 5 / 10); return (10 - t % 10) % 10 === +n[9]; }
  function bzBad(k, v) { v = String(v || '').trim(); var d = v.replace(/\D/g, ''); if (!v) return ''; if (k === 'no') return bnoOk(d) ? '' : '사업자등록번호를 다시 확인해 주세요'; if (k === 'tel') return /^0\d{8,10}$/.test(d) ? '' : '전화번호를 다시 확인해 주세요'; if (k === 'em') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : '이메일을 다시 확인해 주세요'; if (k === 'ad') return v.length > 7 ? '' : '주소를 끝까지 적어 주세요'; return v.length > 1 ? '' : '두 글자 이상 적어 주세요'; }

  /* ── 화면 ── */
  function login(fail) {
    app.innerHTML = (fail ? '<p class="mse">카카오 로그인을 마치지 못했습니다. 다시 눌러 주세요.</p>' : '') + '<p class="ld">카카오로 회원가입한 뒤 매장 정보를 등록합니다. 등록은 무료입니다.</p><p class="ld">지금은 매장 등록만 할 수 있습니다. 공동구매와 고객관리는 2월 10일 오픈부터 이용할 수 있습니다.</p><p class="ld">전국 어디든 등록할 수 있습니다. 문신, 반영구화장, 의료 시술은 등록할 수 없습니다.</p><a class="kko" href="/gg/login?next=/shop/">카카오로 회원가입 또는 로그인</a><p class="sm">준비할 것: 매장 사진, 가격표, 사업자등록증 사진, 영업신고증 또는 미용사 면허증 사진</p>';
  }
  function agree() {
    app.innerHTML = '<p class="ld">회원가입을 마치려면 아래 내용에 동의해 주세요.</p><form id="fa" novalidate>' + [['age', '만 14세 이상입니다 (필수)', ''], ['tos', '이용약관에 동의합니다 (필수)', 'terms.html'], ['pri', '개인정보 수집 및 이용에 동의합니다 (필수)', 'privacy.html']].map(function (x) { return '<div class="pfd pck"><label><input type="checkbox" name="' + x[0] + '"><span>' + x[1] + '</span></label>' + (x[2] ? '<p class="sm" style="margin-left:30px"><a class="lk" href="' + x[2] + '" target="_blank" rel="noopener">내용 보기</a></p>' : '') + '</div>'; }).join('')
      + '<p class="sm">수집 항목: 카카오 로그인 식별값, 닉네임, 카카오에서 동의한 휴대폰 번호, 매장 정보, 대표자 이름, 사업자 정보와 서류 사진. 이용 목적: 회원 확인, 입점 심사, 매장 정보 게시, 세금계산서 발행. 보유 기간: 탈퇴 시까지이며, 서류 사진은 승인하면 바로 삭제합니다. 동의를 거부할 수 있으며, 거부하면 매장을 등록할 수 없습니다. 내용은 일본 도쿄에 있는 Oracle 서버에 보관합니다.</p><p class="mse" id="fe"></p><button class="pb1">동의하고 계속</button></form><button class="lk" type="button" data-a="out">로그아웃</button>';
    $('fa').onsubmit = async function (e) { e.preventDefault(); var f = this.elements; if (!f.age.checked || !f.tos.checked || !f.pri.checked) { $('fe').textContent = '필수 항목에 모두 동의해 주세요'; return; } try { await api('/gg/agree', { age: true, tos: true, pri: true }); start(); } catch (x) { $('fe').textContent = x.message; } };
  }
  var opt = function (L, v, f) { return L.map(function (x) { return '<option value="' + x + '"' + (String(x) === String(v) ? ' selected' : '') + '>' + (f ? f(x) : x) + '</option>'; }).join(''); };
  var fd = function (l, h) { return '<label class="pfd"><span>' + l + '</span>' + h + '</label>'; }, sec = function (id, h, d, b) { return '<section class="ssc" id="' + id + '"><h2>' + h + '</h2>' + (d ? '<p class="sm">' + d + '</p>' : '') + '<p class="mse" data-er="' + id + '" role="alert"></p>' + b + '</section>'; };
  function status() {
    var L = ST.lack, h;
    if (ST.open && ST.want) h = '<h2>승인되었습니다</h2><p>2월 10일 오픈하면 손님에게 매장이 보입니다. 매장 이름, 업종, 사업자등록번호를 바꾸면 다시 확인합니다.</p>';
    else if (ST.want) h = '<h2>등록 신청을 마쳤습니다</h2><p>온뷰랩이 매장을 확인하며, 평균 2~3일, 최대 7일 걸립니다. 결과는 이 화면에서 볼 수 있습니다.</p><button class="lk" type="button" data-a="show" data-v="0">신청 취소</button>';
    else h = (ST.why ? '<h2>수정할 내용이 있습니다</h2><p>' + esc(ST.why) + '</p>' : '<h2>' + (L.length ? '작성할 항목이 ' + L.length + '개 남았습니다' : '모두 작성했습니다') + '</h2>') + (L.length ? '<ul>' + L.map(function (k) { return '<li><a href="#' + LACK[k][0] + '">' + LACK[k][1] + '</a></li>'; }).join('') + '</ul>' : '<p>아래 버튼을 눌러야 신청이 접수됩니다.</p>') + '<button class="pb1" type="button" data-a="show" data-v="1"' + (L.length ? ' disabled' : '') + '>매장 등록 신청</button>';
    document.querySelectorAll('.sst').forEach(function (e) { e.innerHTML = h; });
  }
  function bar() { var e = $('sm'); if (e) { e.textContent = ST.msg || '적은 내용은 자동으로 저장됩니다'; e.className = ST.bad ? 'bad' : ''; } }
  function draw() {
    var b = M.bz, ver = b.v && b.v === String(b.no || '').replace(/\D/g, '');
    app.innerHTML = '<div class="sbar"><span id="sm" role="status"></span><b>' + esc(ST.nick || '사장님') + '</b><button class="lk" type="button" data-a="out">로그아웃</button></div>' + (ST.admin ? '<p><a class="lk" href="/?m=1#admin" style="display:inline-block;padding-top:12px">관리자 화면 열기</a></p>' : '') + '<div class="sst"></div>'
    + sec('s-n', '기본 정보', '', fd('매장 이름', '<input data-k="n" maxlength="40" autocomplete="organization" value="' + esc(M.n) + '">') + fd('업종', '<select data-k="c">' + opt(CATS, M.c) + '</select>') + '<div class="two">' + fd('시·도', '<select data-rs="1"><option value="">선택해 주세요</option>' + opt(Object.keys(RGN), SIDO) + '</select>') + fd('시·군·구', '<select data-k="a"' + (SIDO ? '' : ' disabled') + '><option value="">' + (SIDO ? '선택해 주세요' : '시·도를 먼저 선택해 주세요') + '</option>' + (SIDO ? opt(RGN[SIDO].split(' ').map(function (g) { return SIDO + ' ' + g; }), M.a, function (x) { return x.slice(SIDO.length + 1); }) : '') + '</select>') + '</div>')
    + sec('s-ph', '매장 사진', '첫 번째 사진이 목록에 나옵니다. 6장까지 올릴 수 있습니다. 손님 얼굴이 나오면 먼저 허락을 받아 주세요.', '<div class="pcs">' + M.ph.map(function (p, i) { return '<figure><img src="/gg/photo/' + esc(p) + '" alt="매장 사진 ' + (i + 1) + '"><figcaption>' + (i ? '<button class="lk" type="button" data-a="first" data-v="' + i + '">대표로</button>' : '<span class="lk" style="text-decoration:none;line-height:44px">대표 사진</span>') + '<button class="lk" type="button" data-a="phx" data-v="' + i + '" aria-label="사진 ' + (i + 1) + ' 삭제">삭제</button></figcaption></figure>'; }).join('') + (M.ph.length < 6 ? '<label class="up"><b>사진 올리기</b><input type="file" multiple accept="image/jpeg,image/png,image/webp" data-f="ph" aria-label="매장 사진 올리기"></label>' : '') + '</div>')
    + sec('s-in', '소개 글', '', fd('손님에게 보여 줄 소개 (20자 이상)', '<textarea data-k="intro" rows="4" maxlength="200" placeholder="예: 머리 길이부터 함께 정하고 시작합니다. 손상이 심한 머리는 먼저 상담해 드립니다.">' + esc(M.intro) + '</textarea>') + '<p class="sm" id="ic"></p>')
    + sec('s-hr', '영업시간', '', M.hrs.map(function (h, i) { return '<div class="hr"><b>' + DAY[i] + '</b>' + (h[2] ? '<span class="off">휴무</span>' : '<select data-h="' + i + '-0" aria-label="' + DAY[i] + '요일 여는 시간">' + opt(TIMES, h[0]) + '</select><span>~</span><select data-h="' + i + '-1" aria-label="' + DAY[i] + '요일 닫는 시간">' + opt(TIMES, h[1]) + '</select>') + '<label><input type="checkbox" data-h="' + i + '-2"' + (h[2] ? ' checked' : '') + '>휴무</label></div>'; }).join('') + '<button class="lk" type="button" data-a="same">영업하는 날을 모두 같은 시간으로 맞추기</button>')
    + sec('s-ds', '디자이너', '디자이너 본인에게 동의를 받은 뒤 적어 주세요.', M.ds.map(function (d, i) { return '<div class="dsr"><div class="two">' + fd('이름', '<input data-d="' + i + '-n" maxlength="20" autocomplete="off" value="' + esc(d.n) + '">') + fd('직책', '<select data-d="' + i + '-r">' + opt(['원장', '실장', '디자이너'], d.r) + '</select>') + '</div>' + fd('잘하는 시술 (선택)', '<input data-d="' + i + '-sp" maxlength="60" autocomplete="off" placeholder="예: 레이어드컷, 애쉬 염색" value="' + esc(d.sp) + '">') + fd('한 줄 소개 (선택)', '<input data-d="' + i + '-q" maxlength="60" autocomplete="off" value="' + esc(d.q) + '">') + '<button class="lk" type="button" data-a="dsx" data-v="' + i + '">이 디자이너 삭제</button></div>'; }).join('') + (M.ds.length < 10 ? '<button class="xb" type="button" data-a="dsn">디자이너 추가</button>' : ''))
    + sec('s-mn', '메뉴와 가격', '가격표에 있는 이름과 정가를 그대로 적어 주세요.', M.m.map(function (m, i) { return '<div class="mn"><input data-m="' + i + '-n" maxlength="30" autocomplete="off" placeholder="메뉴 이름" aria-label="메뉴 이름 ' + (i + 1) + '" value="' + esc(m.n) + '"><input data-m="' + i + '-p" inputmode="numeric" autocomplete="off" placeholder="가격(원)" aria-label="가격 ' + (i + 1) + '" value="' + comma(m.p) + '"><select data-m="' + i + '-t" aria-label="걸리는 시간 ' + (i + 1) + '">' + opt(MIN, m.t, function (x) { return x + '분'; }) + '</select><button type="button" data-a="mx" data-v="' + i + '" aria-label="메뉴 ' + (i + 1) + ' 삭제">삭제</button></div>'; }).join('') + (M.m.length < 30 ? '<button class="xb" type="button" data-a="mn">메뉴 추가</button>' : ''))
    + sec('s-bz', '사업자 정보', '뷰매담이 입점을 심사할 때 확인합니다. 상호, 대표자, 주소, 전화번호, 이메일, 사업자등록번호는 법에 따라 오픈 후 예약 화면에 표시됩니다.', BZ.map(function (x) { return fd(x[1], '<input data-b="' + x[0] + '" maxlength="' + x[3] + '"' + (x[4] ? ' inputmode="' + x[4] + '"' : '') + ' autocomplete="off" placeholder="' + x[2] + '" value="' + esc(x[0] === 'no' ? bno(b.no) : b[x[0]] || '') + '">') + '<p class="mse" data-be="' + x[0] + '"></p>'; }).join('')
      + (ver ? '<p class="sm">서류 확인이 끝났습니다. 올린 사진은 삭제했습니다.</p>' : '<div class="two">' + [['br', '사업자등록증'], ['lic', '영업신고증 또는 미용사 면허증']].filter(function (x) { return x[0] === 'br' || M.c !== '퍼스널컬러'; }).map(function (x) { return '<label class="up" style="margin-bottom:12px">' + (b[x[0]] ? '<img src="/gg/doc/' + esc(b[x[0]]) + '" alt="올린 ' + x[1] + '">' : '') + '<b>' + x[1] + '</b><span>' + (b[x[0]] ? '다시 올리기' : '사진 올리기') + '</span><input type="file" accept="image/jpeg,image/png,image/webp" data-f="' + x[0] + '" aria-label="' + x[1] + ' 사진 올리기"></label>'; }).join('') + '</div><p class="sm">주민등록번호는 가리고 올려 주세요. 서류 사진은 뷰매담만 확인하며, 승인하면 바로 삭제합니다.</p>') )
    + '<div class="sst"></div><p class="sm">탈퇴하면 매장 정보와 사진이 모두 삭제되며 되돌릴 수 없습니다.</p>' + (ST.bye ? '<button class="xb" type="button" data-a="bye" data-v="1">모두 삭제하고 탈퇴</button> <button class="lk" type="button" data-a="bye" data-v="0">취소</button>' : '<button class="lk" type="button" data-a="bye" data-v="ask">회원 탈퇴</button>');
    bar(); status(); cnt(); BZ.forEach(function (x) { bzShow(x[0]); });
  }
  function cnt() { var e = $('ic'); if (e) e.textContent = M.intro.trim().length + ' / 200자'; }
  function bzShow(k) { var e = app.querySelector('[data-be="' + k + '"]'); if (e) e.textContent = bzBad(k, M.bz[k]); }
  function mark(f, t) { app.querySelectorAll('[data-er]').forEach(function (e) { e.textContent = f && e.dataset.er === ERR[f] ? t : ''; }); }

  /* ── 저장 ── */
  function touch() { dirty = true; ST.msg = '저장하는 중입니다'; ST.bad = 0; bar(); clearTimeout(timer); timer = setTimeout(push, 900); }
  async function push() {
    clearTimeout(timer); if (busy) await busy; if (!dirty) return !ST.bad; dirty = false;
    busy = (async function () {
      var o = { n: M.n, c: M.c, a: M.a, ow: M.ow, intro: M.intro, ph: M.ph, hrs: M.hrs, off: M.off, ds: M.ds.map(function (d) { return { n: d.n, r: d.r, sp: d.sp, q: d.q, ph: d.ph || '' }; }), m: M.m.map(function (m) { return { n: m.n, p: String(m.p || ''), t: +m.t }; }), gb: M.gb || null }, z = {}; BZ.forEach(function (x) { z[x[0]] = String(M.bz[x[0]] || ''); });
      try { var j = await api('/gg/shop', { shop: o, biz: z }); ST.lack = j.lack; ST.want = j.want; ST.open = j.open; ST.msg = '저장했습니다'; ST.bad = 0; mark(); }
      catch (e) { if (e.code === 401) { login(); return false; } ST.bad = 1; ST.msg = '저장되지 않았습니다. ' + e.message; mark(e.field, e.message); dirty = dirty || e.code === undefined || e.code === 429 || e.code >= 500; if (dirty) timer = setTimeout(push, 8000); }
      bar(); status(); return !ST.bad;
    })();
    var r = await busy; busy = null; return dirty && r ? push() : r;
  }
  async function shrink(f, w) {
    if (!f || f.size > 2e7) throw new Error('20MB보다 작은 사진으로 올려 주세요');
    var b; try { b = await createImageBitmap(f); } catch (e) { throw new Error('이 사진은 열 수 없습니다. JPG나 PNG로 올려 주세요'); }
    var k = Math.min(1, w / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k)); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height);
    return new Promise(function (ok, no) { c.toBlob(function (x) { x ? ok(x) : no(new Error('이 사진은 열 수 없습니다')); }, 'image/jpeg', .82); });
  }

  /* ── 누르기와 적기 ── */
  app.addEventListener('input', function (e) {
    var d = e.target.dataset, v = e.target.value, a; if (e.target.type === 'file' || !M) return;
    if (d.k) { M[d.k] = v; if (d.k === 'intro') cnt(); }
    else if (d.d) { a = d.d.split('-'); M.ds[a[0]][a[1]] = v; }
    else if (d.m) { a = d.m.split('-'); if (a[1] === 'p') e.target.value = v = comma(v); M.m[a[0]][a[1]] = v; }
    else if (d.b) { M.bz[d.b] = d.b === 'no' || d.b === 'tel' ? v.replace(/\D/g, '') : v; }
    else if (d.h) { a = d.h.split('-'); M.hrs[a[0]][a[1]] = a[1] === '2' ? (e.target.checked ? 1 : 0) : v; }
    else return;
    touch();
  });
  app.addEventListener('change', async function (e) {
    var t = e.target, d = t.dataset; if (!M) return;
    if (d.b) { if (d.b === 'no') t.value = bno(t.value); bzShow(d.b); }
    if (d.rs) { SIDO = t.value; M.a = ''; if (SIDO && RGN[SIDO].indexOf(' ') < 0) M.a = SIDO + ' ' + RGN[SIDO]; touch(); return draw(); }
    if (d.h && /-2$/.test(d.h) || d.k === 'c') return draw();
    if (!d.f) return;
    var F = [].slice.call(t.files); if (!F.length) return; toast('사진을 올리는 중입니다');
    try {
      if (d.f === 'ph') { F = F.slice(0, 6 - M.ph.length); for (var i = 0; i < F.length; i++) { M.ph.push((await api('/gg/photo', await shrink(F[i], 1000), 1)).id); } touch(); }
      else { M.bz[d.f] = (await api('/gg/doc/' + d.f, await shrink(F[0], 1600), 1)).id; touch(); }
      toast('사진을 올렸습니다');
    } catch (x) { toast(x.message); if (d.f === 'ph') touch(); }
    draw();
  });
  app.addEventListener('click', async function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a, v = b.dataset.v;
    if (a === 'out') { if (M && dirty) await push(); try { await api('/gg/logout', {}); } catch (x) { return toast(x.message); } M = null; return login(); }
    if (a === 'bye') { if (v !== '1') { ST.bye = v === 'ask'; return draw(); } clearTimeout(timer); dirty = false; if (busy) await busy; try { await api('/gg/withdraw', { yes: true }); } catch (x) { return toast(x.message); } M = null; ST.bye = 0; login(); return toast('탈퇴했습니다. 매장 정보를 모두 삭제했습니다'); }
    if (a === 'show') {
      b.disabled = true; if (!await push() && ST.bad) { toast('저장되지 않은 칸을 먼저 고쳐 주세요'); return status(); }
      if (v === '1' && ST.lack.length) return status();
      try { var j = await api('/gg/shop/show', { on: v === '1' }); ST.want = j.want; ST.open = j.open; if (v === '1') ST.why = ''; status(); toast(v === '1' ? '매장 등록을 신청했습니다' : '신청을 취소했습니다'); app.querySelector('.sst').scrollIntoView({ block: 'center' }); } catch (x) { toast(x.message); status(); } return;
    }
    if (a === 'first') M.ph.unshift(M.ph.splice(+v, 1)[0]); else if (a === 'phx') M.ph.splice(+v, 1);
    else if (a === 'same') { var h = M.hrs.find(function (x) { return !x[2]; }); if (!h) return; M.hrs.forEach(function (x) { if (!x[2]) { x[0] = h[0]; x[1] = h[1]; } }); }
    else if (a === 'dsn') M.ds.push({ n: '', r: '디자이너', sp: '', q: '', ph: '' }); else if (a === 'dsx') M.ds.splice(+v, 1);
    else if (a === 'mn') M.m.push({ n: '', p: '', t: 60 }); else if (a === 'mx') M.m.splice(+v, 1); else return;
    touch(); draw();
  });
  addEventListener('beforeunload', function (e) { if (M && dirty) { push(); e.preventDefault(); } });

  async function start() {
    try {
      var o = await api('/gg/open'); if (o.open) return location.replace('/#myshop');
      var m = await api('/gg/me'); if (!m.login) return login(location.hash === '#fail');
      if (location.hash === '#fail') history.replaceState(null, '', location.pathname);
      if (!m.agreed) return agree();
      ST.nick = m.nick; ST.admin = !!m.admin; if (!RGN) RGN = (await api('/gg/areas')).areas; var j = await api('/gg/shop'), s = j.shop; M = blank();
      if (s) { Object.keys(M).forEach(function (k) { if (k !== 'bz' && s[k] != null) M[k] = s[k]; }); M.bz = j.biz || {}; M.m.forEach(function (x) { if (!x.p) x.p = ''; }); ST.want = j.want; ST.open = j.open; ST.why = j.why || ''; ST.lack = j.lack; } else ST.lack = Object.keys(LACK).filter(function (k) { return k !== 'hrs'; });
      SIDO = M.a && RGN[M.a.split(' ')[0]] ? M.a.split(' ')[0] : '';
      draw();
    } catch (e) { app.innerHTML = '<p class="mse">' + esc(e.message) + '</p><button class="xb" type="button" id="re">다시 불러오기</button>'; $('re').onclick = start; }
  }
  start();
})();
