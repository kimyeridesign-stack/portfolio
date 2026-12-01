// 웰컴키트 촬영 사진 갤러리: 사진 다섯 장이 가로 한 줄로 놓이고, 스크롤에 맞춰 지금 사진만 크게(화면 높이 70% 이내, 원본보다 크게 안 함) 커진다.
// 다음 사진이 커지면 이전 사진은 작은 썸네일로 돌아간다. 화살표·진행바 없음. 모바일(760px 이하)과 움직임 줄이기는 큰 사진을 세로로 나열.
(function () {
  var g = document.querySelector("[data-wkg]");
  if (!g || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var mq = matchMedia("(max-width: 760px)"), row = g.querySelector(".wkg__row"), its = [].slice.call(g.querySelectorAll(".wkg__it")), n = its.length, cur = -1, raf = 0;
  var ease = function (k) { return k * k * (3 - 2 * k); };
  function frame() {
    raf = 0;
    if (!g.classList.contains("is-on")) return;
    var r = g.getBoundingClientRect(), vh = innerHeight, vw = innerWidth;
    var p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - vh))) * (n - 1);
    if (Math.abs(p - cur) < 1e-3) return; cur = p;
    var big = Math.min(vh * 0.7, (vw * 0.62) / 1.5, 1333), small = Math.min(vh * 0.14, big * 0.3), x = 0;
    its.forEach(function (it, i) {
      var k = ease(Math.max(0, 1 - Math.abs(p - i))), h = small + (big - small) * k, w = h * 1.5;
      it.style.setProperty("--h", h.toFixed(1) + "px");
      it._x = x; it._w = w; x += w + 12;
    });
    /* 가운데 맞춤: 지금 커지는 두 장의 가운데를 비율대로 섞는다 */
    var i0 = Math.floor(p), f = p - i0, a = its[i0], b = its[Math.min(n - 1, i0 + 1)];
    var c = (a._x + a._w / 2) * (1 - f) + (b._x + b._w / 2) * f;
    row.style.transform = "translate3d(" + (vw / 2 - c).toFixed(1) + "px,0,0)";
    /* 검수 1차 E: 화면 끝에 걸려 조각으로만 보이는 사진은 감춘다(거의 다 보일 때만 보이게) */
    var off = vw / 2 - c, m = 24;
    its.forEach(function (it) {
      var l = off + it._x, r = l + it._w, vis = Math.max(0, Math.min(r, vw - m) - Math.max(l, m)) / it._w;
      it.style.opacity = Math.max(0, Math.min(1, (vis - 0.75) / 0.2)).toFixed(3);
    });
  }
  function req() { if (!raf) raf = requestAnimationFrame(frame); }
  function mode() { g.classList.toggle("is-on", !mq.matches); if (mq.matches) { row.style.transform = ""; its.forEach(function (it) { it.style.removeProperty("--h"); it.style.opacity = ""; }); } cur = -1; req(); }
  mq.addEventListener ? mq.addEventListener("change", mode) : mq.addListener(mode);
  addEventListener("scroll", req, { passive: true }); addEventListener("resize", function () { cur = -1; req(); });
  mode();
})();
