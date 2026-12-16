/* 블로그 페이지 전화 상담 팝업 */
(function () {
  var p = document.getElementById('telPop');
  if (!p) return;
  document.querySelectorAll('[data-telpop]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      p.hidden = el.dataset.telpop === 'close' ? true : !p.hidden;
    });
  });
})();
