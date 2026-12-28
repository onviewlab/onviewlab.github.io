/* 쿠키 안내. 이 홈페이지는 광고 추적, 방문 분석 쿠키를 쓰지 않아서 고를 것이 없다. 나중에 그런 프로그램을 붙이면 '필수만 쓰기 / 모두 허용' 버튼으로 바꾸고, 허용한 사람에게만 불러올 것. */
(function () {
  try { if (localStorage.getItem('obl-ck')) return; } catch (e) { return; }
  var E = function (t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; e.style.cssText = c; return e; };
  var b = E('section', '', 'position:fixed;left:16px;bottom:' + (innerWidth < 761 ? 84 : 16) + 'px;z-index:60;box-sizing:border-box;width:min(320px,calc(100vw - ' + (innerWidth < 761 ? 104 : 32) + 'px));padding:18px 20px 20px;background:#fff;color:#111;border-radius:14px;font-size:14.5px;line-height:1.65');
  b.setAttribute('aria-label', '쿠키 안내');
  var h = E('div', '', 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px'), a = E('a', '자세히', 'color:#4c4c4c;font-size:13.5px;text-decoration:underline;text-underline-offset:3px;padding:6px 0 6px 12px');
  a.href = '/cookies.html'; a.setAttribute('aria-label', '쿠키정책 보기');
  h.append(E('b', '쿠키 안내', 'color:#111;font-size:16px'), a);
  var k = E('button', '확인', 'display:block;width:100%;height:44px;margin-top:16px;border:1px solid #111;border-radius:999px;background:#fff;color:#111;font:inherit;font-weight:700;cursor:pointer'); k.type = 'button';
  k.onclick = function () { try { localStorage.setItem('obl-ck', '1'); } catch (e) {} b.remove(); };
  b.append(h, E('p', '꼭 필요한 정보만 저장해요.', 'margin:0;color:#4c4c4c;font-size:14.5px'), E('p', '광고 추적 쿠키는 쓰지 않아요.', 'margin:0;color:#4c4c4c;font-size:14.5px'), k);
  document.body.appendChild(b);
})();
