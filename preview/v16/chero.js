/* 상세 첫 화면: 표지 이미지가 화면 가득 + 큰 제목 → 스크롤하면 이미지가 오른쪽 칸 자리로 곧게 줄어들고, 제목은 왼쪽 제목 자리로 내려앉으며 2분할(12/03 예리)
   PC만. 진짜 레이아웃(.c3)은 그대로 두고, 들어오는 동안만 제자리에 붙여 둔 채(transform) 그 위에서 이미지·제목 복제본이 움직인다. 끝나는 순간 진짜와 같은 자리라 이음매가 없다.
   움직임 문법: 곧게(흐림·튕김 없음), 스크롤에 붙음 */
(function () {
  var ON = ["cheremimaka"];   /* 먼저 체레미마카만, 예리 확인 뒤 전체로 */
  var cs = document.querySelector("[data-cv2]"); if (!cs) return;
  var slug = new URLSearchParams(location.search).get("p");
  if (ON.indexOf(slug) < 0) return;
  if (matchMedia("(max-width: 760px)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var c3 = cs.querySelector(".c3"), fig = cs.querySelector(".c3-main .cf-hero .c2-m, .c3-main .c2-hero .c2-m"), h1 = cs.querySelector(".c3-side .c2-title");
  if (!c3 || !fig || !h1) return;
  var img = fig.querySelector("img"); if (!img) return;
  var side = [].slice.call(cs.querySelectorAll(".c3-side__in > *")).filter(function (e) { return e !== h1; });

  /* 스크롤 길이: 화면 한 장 */
  var run = document.createElement("div"); run.className = "chx-run"; c3.parentNode.insertBefore(run, c3);
  var lay = document.createElement("div"); lay.className = "chx"; lay.setAttribute("aria-hidden", "true");
  lay.innerHTML = '<div class="chx-img"><img alt="" decoding="async"></div>';
  var box = lay.firstChild, bimg = box.firstChild; bimg.src = img.currentSrc || img.src;
  /* 제목 두 벌: 바탕 위 검정(이미지 아래 층) + 이미지 안 밝은 글자(이미지 칸에 잘림) → 이미지 가장자리가 지나가는 자리에서 색이 곧게 바뀐다 */
  var ttl = h1.cloneNode(true); ttl.className = "chx-t"; lay.insertBefore(ttl, box);
  var ttl2 = h1.cloneNode(true); ttl2.className = "chx-t chx-t--in"; box.appendChild(ttl2);
  document.body.appendChild(lay);
  document.documentElement.classList.add("chx-on");

  var D = 0, R = null, T = null, s0 = 1, tx0 = 0, ty0 = 0, rad = 0;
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
    rad = parseFloat(getComputedStyle(fig).borderTopLeftRadius) || 0;
    var fs = getComputedStyle(h1);
    var tf = "width:" + T.w + "px;font-size:" + fs.fontSize + ";line-height:" + fs.lineHeight + ";letter-spacing:" + fs.letterSpacing;
    ttl.style.cssText = "left:" + T.l + "px;top:" + T.t + "px;" + tf; ttl2.style.cssText = tf;
    /* 시작: 이미지 왼쪽 아래, 여백(--gut) 안쪽. 폭은 화면 62%, 높이는 화면 58%를 넘지 않게 */
    var gut = parseFloat(getComputedStyle(c3).paddingLeft) || 0;
    s0 = Math.min(innerWidth * 0.62 / T.w, innerHeight * 0.58 / T.h);
    tx0 = gut - T.l; ty0 = innerHeight - gut * 0.9 - T.h * s0 - T.t;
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
    var e = ease(seg(p, 0, .85)), bl = lerp(0, R.l, e), bt = lerp(0, R.t, e);
    box.style.left = bl + "px"; box.style.top = bt + "px";
    box.style.width = lerp(innerWidth, R.w, e) + "px"; box.style.height = lerp(innerHeight, R.h, e) + "px";
    box.style.borderRadius = lerp(0, rad, e) + "px";
    /* 제목: 0.1~1 구간에서 왼쪽 아래 큰 글자 → 왼쪽 제목 자리. 이미지 위 밝은 글자 → 바탕 위 검정 */
    var f = ease(seg(p, .1, 1)), s = lerp(s0, 1, f);
    ttl.style.transform = ttl2.style.transform = "translate3d(" + lerp(tx0, 0, f) + "px," + lerp(ty0, 0, f) + "px,0) scale(" + s + ")";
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
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { last = -1; measure(); });
  addEventListener("load", function () { last = -1; measure(); });
})();
