/* 순위체크 입력 칸 확인 (첫 화면 팝업, place-rank 페이지 공통)
   빈 칸·잘못된 주소를 넘기지 않고, 네이버 지도 '공유' 글에서 주소만 골라낸다 */
(function () {
  function pickPlace(text) {
    var t = (text || '').trim();
    if (/^\d{5,}$/.test(t)) return t;                       // 매장 번호만 넣은 경우
    var m = t.match(/(?:https?:\/\/)?(?:[a-z0-9-]+\.)*(?:naver\.me|naver\.com)\/[^\s"'<>]+/i);
    if (!m || (m.index > 0 && /[\w.\/@-]/.test(t[m.index - 1]))) return '';
    var u = m[0].replace(/^http:/i, 'https:');
    if (!/^https:/i.test(u)) u = 'https://' + u;
    var path = u.split(/[?#]/)[0];
    return /\/\d{5,}(\/|$)/.test(path) ? path : u;          // 매장 번호가 있으면 뒤의 긴 꼬리는 뺀다
  }
  function setup(form, kw, url) {
    if (!form || !kw || !url) return;
    [kw, url].forEach(function (el) { el.addEventListener('input', function () { el.setCustomValidity(''); }); });
    form.addEventListener('submit', function (e) {
      var k = kw.value.trim(), u = pickPlace(url.value), bad = null;
      kw.setCustomValidity(k ? '' : '검색 키워드를 입력해 주세요.');
      url.setCustomValidity(u ? '' : '네이버 지도에서 복사한 매장 주소(naver.me 링크)를 넣어 주세요.');
      bad = !k ? kw : !u ? url : null;
      if (bad) { e.preventDefault(); e.stopImmediatePropagation(); bad.reportValidity(); return; }
      kw.value = k; url.value = u;
    });
    form.noValidate = true;                                 // 안내 문구는 위에서 직접 띄운다
  }
  var $ = function (id) { return document.getElementById(id); };
  setup(document.querySelector('.pr-form'), $('pr-kw'), $('pr-url'));
  setup($('rkForm'), $('rk-kw'), $('rk-url'));
})();
