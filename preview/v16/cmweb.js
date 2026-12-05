/* 체레미마카 WEB DESIGN 시연영상 연출(12/05 예리 "피그마 시연영상처럼").
   PC 화면과 폰 틀 안에서 사이트가 쉬지 않고 천천히 내려가는 화면 녹화 느낌: 일정한 속도로 내려가다 첫 화면·섹션 머리에서 잠깐 쉬고, 끝에서 맨 위로 부드럽게 돌아가 반복.
   움직임은 곧은 세로 이동뿐(흐림·기울기 없음). 화면에 보일 때만 움직이고, 모션 줄이기 설정이면 멈춤. */
(function () {
  var box = document.querySelector(".cf-wd");
  if (!box) return;
  var pcPg = box.querySelector(".cf-wd__pc .cf-wd__pg"), mPg = box.querySelector(".cf-wd__m .cf-wd__pg");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PCH = 4096, PCV = 1145, MH = 3676, MV = 1402;   /* 캡처 픽셀: 전체 높이, 창 높이 */
  var PCMAX = 3536 - 0, MMAX = 3670 - MV;               /* 끝 지점: PC는 푸터 시작 근처, 폰은 바닥 흰 줄 전 */
  /* 구간(캡처 픽셀) [PC y, 폰 y, 쉬는 초]: 첫 화면 → 문구 → Best Seller → 로고 띠+Sustainability → 푸터 */
  var K = [[0, 0, 2.6], [1024, 560, 2.2], [1600, 996, 2.2], [2444, 1384, 2.4], [2808, 1900, 2.4], [2951, MMAX, 2.2]];
  var MOVE = 2.8, BACK = 3.6;
  var ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var n = K.length - 1, total = 0, i;
  for (i = 0; i < n; i++) total += K[i][2] + MOVE;
  total += K[n][2] + BACK;
  function pos(t) {
    t = t % total;
    for (var j = 0; j < n; j++) {
      if (t < K[j][2]) return [K[j][0], K[j][1]];
      t -= K[j][2];
      if (t < MOVE) { var f = ease(t / MOVE); return [K[j][0] + (K[j + 1][0] - K[j][0]) * f, K[j][1] + (K[j + 1][1] - K[j][1]) * f]; }
      t -= MOVE;
    }
    if (t < K[n][2]) return [K[n][0], K[n][1]];
    var g = ease(Math.min(1, (t - K[n][2]) / BACK));
    return [K[n][0] * (1 - g), K[n][1] * (1 - g)];
  }
  function put(pg, y, H) { pg.style.transform = "translate3d(0," + (-y / H * 100).toFixed(4) + "%,0)"; }
  var t = 0, last = 0, raf = 0, seen = false;
  function frame(now) {
    raf = 0; if (!seen) return;
    if (last) t += Math.min(.1, (now - last) / 1000);
    last = now;
    var p = pos(t);
    put(pcPg, p[0], PCH); put(mPg, p[1], MH);
    raf = requestAnimationFrame(frame);
  }
  put(pcPg, 0, PCH); put(mPg, 0, MH);
  if (reduce) return;
  new IntersectionObserver(function (es) {
    seen = es[0].isIntersecting;
    if (seen && !raf) { last = 0; raf = requestAnimationFrame(frame); }
  }, { threshold: .3 }).observe(box);
})();
