/* 홈 소셜: 가운데 큰 SOCIAL CONTENTS + 영상 카드 7장(예리 12/01 레퍼 두 장).
   처음엔 카드가 여러 각도로 겹겹이 쌓인 더미 → 스크롤하면 터지듯 앞뒤 깊이로 흩어지고 → 카메라가 카드 사이를 뚫고 지나간다.
   카드를 누르면 그 브랜드 상세(case.html?p=social-content#브랜드)로 간다. 화살표·진행 바·hover 확대 없음 */
(function () {
  var box = document.querySelector("[data-soc]");
  if (!box) return;
  var V12 = "../v12/img/video/";
  /* x, y: 화면 가로·세로 대비 위치(가운데 0), z: 깊이(px, 클수록 앞), a: 가로/세로 비율 */
  var CARDS = [
    { b: "theraflu", src: V12 + "theraflu-reel", a: 3 / 4,  d: [-0.33, -0.26, -160], m: [-0.22, -0.30, -120] },
    { b: "crocs",    src: "img/crocs/put-finger", a: 9 / 16, d: [0.34, 0.17, 140],  m: [0.26, 0.19, 100] },
    { b: "abbvie",   src: V12 + "abbvie-reel-3", a: 9 / 16, d: [-0.02, -0.33, -520], m: [0.24, -0.33, -300] },
    { b: "theraflu", src: V12 + "theraflu-reel-3", a: 9 / 16, d: [0.37, -0.24, -340], m: [0.30, -0.09, -420] },
    { b: "crocs",    src: "img/crocs/calling-friends", a: 9 / 16, d: [-0.36, 0.21, 80], m: [-0.27, 0.22, 40] },
    { b: "theraflu", src: V12 + "theraflu-reel-1", a: 3 / 4,  d: [0.06, 0.31, -220], m: [-0.01, 0.31, -200] },
    { b: "abbvie",   src: V12 + "abbvie-reel-2", a: 9 / 16, d: [-0.44, 0.0, -640], m: [-0.30, -0.08, -500] }
  ];
  /* 더미일 때 기울기(도)와 살짝 어긋난 자리. 정해 둔 값이라 매번 같은 모양 */
  var PILE = [[-14, -0.05, -0.03], [21, 0.06, 0.04], [-31, -0.02, 0.06], [9, 0.05, -0.05], [-6, -0.06, 0.05], [27, 0.02, -0.02], [-22, 0.0, 0.01]];
  var END_ROT = [-3, 2.5, 1.5, -2, 3, -1.5, 2];

  box.innerHTML = '<div class="soc__pin"><div class="soc__stage">' +
    '<h2 class="soc__ttl" aria-label="Social Contents">Social<br>Contents</h2>' +
    CARDS.map(function (c, i) {
      return '<a class="soc__c" href="case.html?p=social-content#' + c.b + '" style="--a:' + c.a.toFixed(4) + '" aria-label="' + c.b + ' 소셜 콘텐츠 보기">' +
        '<video muted loop playsinline preload="none" poster="' + c.src + (/v12/.test(c.src) ? "-poster" : "") + '.webp" data-s="' + c.src + '.mp4"></video></a>';
    }).join("") + "</div></div>";

  var stage = box.querySelector(".soc__stage"), ttl = box.querySelector(".soc__ttl");
  var els = [].slice.call(box.querySelectorAll(".soc__c")), vids = els.map(function (e) { return e.querySelector("video"); });
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]still/.test(location.search);
  var M = matchMedia("(max-width: 760px)");
  if (RM) box.classList.add("soc--still");

  /* 영상: 무대가 화면 가까이 오면 받아서 재생, 벗어나면 멈춤 */
  var on = false;
  new IntersectionObserver(function (es) {
    on = es[0].isIntersecting;
    vids.forEach(function (v) {
      if (on) { if (!v.src) v.src = v.dataset.s; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else if (v.src) v.pause();
    });
    if (on) tick();
  }, { rootMargin: "300px 0px" }).observe(box);

  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var raf = 0, t0 = performance.now();

  function frame(now) {
    raf = 0;
    var mob = M.matches, W = innerWidth, H = innerHeight;
    var r = box.getBoundingClientRect(), run = Math.max(1, box.offsetHeight - H);
    var p = RM ? 0.5 : clamp(-r.top / run, 0, 1);
    var burst = RM ? 1 : ease(seg(p, 0.1, 0.55));       // 더미 → 흩어짐
    var push = RM ? 0 : Math.pow(seg(p, 0.5, 1), 1.6);  // 카메라가 앞으로
    var dz = push * (mob ? 850 : 1150), t = (now - t0) / 1000;
    var ch = (mob ? 0.2 : 0.36) * H;                   // 카드 높이
    els.forEach(function (el, i) {
      var c = CARDS[i], k = mob ? c.m : c.d, pl = PILE[i];
      var x = (pl[1] + (k[0] - pl[1]) * burst) * W, y = (pl[2] + (k[1] - pl[2]) * burst) * H;
      var z = i * 2 + (k[2] - i * 2) * burst + dz;
      var rot = pl[0] + (END_ROT[i] - pl[0]) * burst;
      if (!RM) { x += Math.sin(t * 0.35 + i * 1.7) * 6 * burst; y += Math.cos(t * 0.3 + i * 2.3) * 6 * burst; }   // 아주 느린 둥실
      var sc = 1 + (1 - burst) * 0.18;
      el.style.height = ch + "px";
      el.style.transform = "translate(-50%,-50%) translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px," + z.toFixed(1) + "px) rotate(" + rot.toFixed(2) + "deg) scale(" + sc.toFixed(3) + ")";
      /* 앞으로 다가온 카드는 흐려지고, 카메라를 지나치기 전에 사라진다 */
      var near = z - 160, blur = clamp(near / 45, 0, 14), fade = 1 - clamp((z - 520) / 260, 0, 1);
      el.style.filter = blur > 0.4 ? "blur(" + blur.toFixed(1) + "px)" : "";
      el.style.opacity = fade.toFixed(3);
      el.style.visibility = fade < 0.02 ? "hidden" : "";
      el.style.zIndex = Math.round(z + 2000);
    });
    var ts = 1 + push * 0.12;
    ttl.style.transform = "translate(-50%,-50%) scale(" + ts.toFixed(3) + ")";
    if (on && !RM) raf = requestAnimationFrame(frame);
  }
  function tick() { if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener("scroll", tick, { passive: true });
  addEventListener("resize", tick);
  frame(performance.now());
})();
