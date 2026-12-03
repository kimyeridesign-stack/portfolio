/* 상세 첫 화면: 표지 이미지가 화면 가득 + 큰 제목 → 스크롤하면 이미지가 오른쪽 칸 자리로 곧게 줄어들고, 제목은 왼쪽 제목 자리로 내려앉으며 2분할(12/03 예리)
   PC만. 진짜 레이아웃(.c3)은 그대로 두고, 들어오는 동안만 제자리에 붙여 둔 채(transform) 그 위에서 이미지·제목 복제본이 움직인다. 끝나는 순간 진짜와 같은 자리라 이음매가 없다.
   움직임 문법: 곧게(흐림·튕김 없음), 스크롤에 붙음 */
(function () {
  var ON = ["cheremimaka", "kt-jinro", "welcome-kit", "kt-diary"];   /* 예리 12/03 승인. 디지털 디자인(대표 이미지 없음)·이벤트 포스터(3D 포스터)는 제외 */
  var cs = document.querySelector("[data-cv2]"); if (!cs) return;
  var slug = new URLSearchParams(location.search).get("p");
  if (ON.indexOf(slug) < 0) return;
  if (matchMedia("(max-width: 760px)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  /* 첫 화면 구도: full = 사진 가득 + 제목 얹음 / a = 왼쪽 바탕에 제목 / b = 위 사진 + 아래 띠에 제목. 주소 ?hx=a|b 로 시험 */
  var MODE = new URLSearchParams(location.search).get("hx") || "full";
  var c3 = cs.querySelector(".c3"), fig = cs.querySelector(".c3-main .cf-hero .c2-m, .c3-main .c2-hero .c2-m"), h1 = cs.querySelector(".c3-side .c2-title");
  if (!c3 || !fig || !h1) return;
  var img = fig.querySelector("img"); if (!img) return;
  var side = [].slice.call(cs.querySelectorAll(".c3-side__in > *")).filter(function (e) { return e !== h1; });

  /* 스크롤 길이: 화면 한 장 */
  var run = document.createElement("div"); run.className = "chx-run"; c3.parentNode.insertBefore(run, c3);
  var lay = document.createElement("div"); lay.className = "chx"; lay.setAttribute("aria-hidden", "true");
  lay.innerHTML = '<div class="chx-img"><img alt="" decoding="async"></div>';
  var pan = document.createElement("div"); pan.className = "chx-pan"; lay.insertBefore(pan, lay.firstChild);   /* 시안 a·b: 사진이 안 덮는 자리의 진짜 레이아웃을 가리는 바탕 */
  var box = lay.lastChild, bimg = box.firstChild; bimg.src = img.currentSrc || img.src;
  /* 제목 두 벌: 바탕 위 검정(이미지 아래 층) + 이미지 안 밝은 글자(이미지 칸에 잘림) → 이미지 가장자리가 지나가는 자리에서 색이 곧게 바뀐다 */
  var ttl = h1.cloneNode(true); ttl.className = "chx-t"; lay.insertBefore(ttl, box);
  var ttl2 = h1.cloneNode(true); ttl2.className = "chx-t chx-t--in"; box.appendChild(ttl2);
  /* 줄마다 감싸기(B: 줄마다 민트 블록이 닦이고 글자가 올라옴, 줄마다 시차를 두고 왼쪽 자리로 착지) */
  [ttl, ttl2].forEach(function (t) { [].forEach.call(t.children, function (sp, k) { sp.style.setProperty("--i", k); sp.innerHTML = '<i class="chx-l">' + sp.innerHTML + "</i>"; }); });
  var L1 = [].slice.call(ttl.children), L2 = [].slice.call(ttl2.children), ys = [];
  lay.classList.add("chx-pre");
  document.body.appendChild(lay);
  /* 세로로 긴 표지(KT 다이어리 보드처럼 아래에 글이 박힌 것)는 화면 가득일 때 위쪽을 보여준다 */
  if (img.naturalHeight / img.naturalWidth > .8 || (+img.getAttribute("height")) / (+img.getAttribute("width")) > .8) bimg.style.objectPosition = "50% 0";
  /* 표지가 밝으면(KT 진로·다이어리) 이미지 안 제목도 검정으로: 제목이 놓이는 왼쪽 아래 밝기를 잰다 */
  var tone = function () {
    try {
      var c = document.createElement("canvas"); c.width = 40; c.height = 24; var x = c.getContext("2d");
      x.drawImage(bimg, 0, bimg.naturalHeight * .35, bimg.naturalWidth * .5, bimg.naturalHeight * .5, 0, 0, 40, 24);
      var d = x.getImageData(0, 0, 40, 24).data, L = 0;
      for (var k = 0; k < d.length; k += 4) L += .2126 * d[k] + .7152 * d[k + 1] + .0722 * d[k + 2];
      lay.classList.toggle("chx--lt", L / (d.length / 4) / 255 > .62);
    } catch (e) {}
  };
  if (bimg.complete && bimg.naturalWidth) tone(); else bimg.addEventListener("load", tone, { once: true });
  document.documentElement.classList.add("chx-on");

  var D = 0, F = null, R = null, T = null, s0 = 1, tx0 = 0, ty0 = 0, rad = 0;
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };   /* 곧게 가속·감속 */
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a)); };

  var measure = function () {
    D = Math.round(innerHeight * 1.1); run.style.height = D + "px";
    c3.style.transform = "none"; var sd = h1.closest(".c3-side"); sd.style.position = "static";   /* 고정(sticky) 풀고 원래 자리에서 잰다 */
    var y = scrollY, top = c3.getBoundingClientRect().top + y;   /* 레이아웃 기준: .c3 윗변이 화면 맨 위일 때 */
    var r = fig.getBoundingClientRect(), t = h1.getBoundingClientRect();
    sd.style.position = "";
    var off = r.top + y - top, toff = t.top + y - top;
    R = { l: r.left, t: off, w: r.width, h: r.height };
    T = { l: t.left, t: toff, w: t.width, h: t.height };
    ys = [].map.call(h1.children, function (sp) { return sp.getBoundingClientRect().top - t.top; });
    /* 시작 칸 = 상세 틀선 안쪽(양옆 세로선 16px + 1px, 윗선 --ft + 1px ~ 화면 바닥) */
    var ft = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ft")) || 16;
    var cw = document.documentElement.clientWidth;
    F = { l: 17, t: ft + 1, w: cw - 34, h: innerHeight - ft * 2 - 1 };   /* 아래도 틀선(--ft) 안쪽까지 */
    if (MODE === "a") { var L0 = Math.round(cw * .42); F = { l: L0, t: ft + 1, w: cw - 17 - L0, h: innerHeight - ft * 2 - 1 }; }   /* 시안 A: 왼쪽은 바탕, 사진은 오른쪽 58%에서 시작 */
    if (MODE === "b") F.h = Math.round((innerHeight - ft * 2 - 1) * .6);   /* 시안 B: 사진은 위 60%, 아래 띠는 바탕 */
    rad = parseFloat(getComputedStyle(fig).borderTopLeftRadius) || 0;
    var fs = getComputedStyle(h1);
    var tf = "width:" + T.w + "px;font-size:" + fs.fontSize + ";line-height:" + fs.lineHeight + ";letter-spacing:" + fs.letterSpacing;
    ttl.style.cssText = "left:" + T.l + "px;top:" + T.t + "px;" + tf; ttl2.style.cssText = tf;
    /* 시작: 이미지 왼쪽 아래, 여백(--gut) 안쪽. 폭은 화면 62%, 높이는 화면 58%를 넘지 않게 */
    var gut = parseFloat(getComputedStyle(c3).paddingLeft) || 0;
    s0 = Math.min(cw * 0.62 / T.w, innerHeight * 0.58 / T.h);
    if (MODE === "a") s0 = Math.min((F.l - gut * 2) / T.w, innerHeight * 0.58 / T.h);
    if (MODE === "b") s0 = Math.min(cw * 0.62 / T.w, (innerHeight - F.t - F.h - gut * 1.1) / T.h);
    tx0 = gut - T.l; ty0 = innerHeight - ft - gut * 0.8 - T.h * s0 - T.t;
    if (MODE === "b") ty0 = F.t + F.h + gut * .45 - T.t;
    frame();
  };

  var last = -1;
  var frame = function () {
    raf = 0;
    var y = scrollY, p = clamp(y / D);
    if (p === last && p !== 0) return; last = p;
    if (p >= 1) {
      document.documentElement.classList.remove("chx-mid"); c3.style.transform = "none";
      side.forEach(function (e) { e.style.opacity = ""; e.style.transform = ""; });
      return;
    }
    document.documentElement.classList.add("chx-mid");
    c3.style.transform = "translate3d(0," + (y - D) + "px,0)";   /* 들어오는 동안 진짜 레이아웃은 제자리 */
    /* 이미지: 0~0.85 구간에서 화면 가득 → 오른쪽 칸 */
    var e = ease(seg(p, 0, .85)), bl = lerp(F.l, R.l, e), bt = lerp(F.t, R.t, e);
    box.style.left = bl + "px"; box.style.top = bt + "px";
    box.style.width = lerp(F.w, R.w, e) + "px"; box.style.height = lerp(F.h, R.h, e) + "px";
    box.style.borderRadius = lerp(0, rad, e) + "px";
    /* 제목: 0.1~1 구간에서 왼쪽 아래 큰 글자 → 왼쪽 제목 자리. 이미지 위 밝은 글자 → 바탕 위 검정 */
    /* 세 줄은 한 덩어리로 같이(예리 12/03 "행간이 벌어지면서 사라져야 되나?" → 시차 뺌, 행간 일정). 줄 k의 시작 = 전체 제목을 s0배로 키운 자리 */
    L1.forEach(function (sp, k) {
      var f = ease(seg(p, .1, 1)), s = lerp(s0, 1, f), yk = ys[k] || 0;
      sp.style.transform = L2[k].style.transform = "translate3d(" + lerp(tx0, 0, f) + "px," + lerp(ty0 + yk * (s0 - 1), 0, f) + "px,0) scale(" + s + ")";
    });
    /* A: 칸이 줄어드는 동안 안의 사진은 1.15배 → 1배로 같이 빠짐(카메라가 뒤로 물러나는 깊이) */
    pan.style.opacity = MODE === "full" ? 0 : 1 - ease(seg(p, .45, .85));
    bimg.style.transform = "scale(" + lerp(1.15, 1, e) + ")";
    ttl2.style.left = (T.l - bl) + "px"; ttl2.style.top = (T.t - bt) + "px";
    /* 왼쪽 나머지(부제·정보표·목록·Next): 이미지가 비켜난 뒤 16px 올라옴 */
    side.forEach(function (el, k) { var q = ease(seg(p, .7 + k * .02, .92 + k * .015)); el.style.opacity = q; el.style.transform = q < 1 ? "translateY(" + (1 - q) * 16 + "px)" : ""; });
  };
  var raf = 0;
  addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(frame); }, { passive: true });
  addEventListener("resize", function () { last = -1; measure(); });
  /* 주소에 #섹션이 있으면 첫 화면 연출 없이 바로(섹션 위치는 연출 길이만큼 아래) */
  if (location.hash && document.getElementById(location.hash.slice(1))) addEventListener("load", function () { setTimeout(function () { last = -1; frame(); }, 80); });
  measure();
  /* 첫 화면 등장: 글꼴이 준비되면 줄마다 민트 블록 → 글자. 맨 위에서 열었을 때만 */
  var intro = function () {
    if (!lay.classList.contains("chx-pre")) return;
    last = -1; measure(); lay.classList.remove("chx-pre");
    if (scrollY < 10) { lay.classList.add("chx-intro"); setTimeout(function () { lay.classList.remove("chx-intro"); }, 1800); }
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(intro); else intro();
  setTimeout(intro, 1500);
  addEventListener("load", function () { last = -1; measure(); });
})();
