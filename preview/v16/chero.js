/* 상세 첫 화면: 표지 이미지가 화면 가득 + 큰 제목 → 스크롤하면 이미지가 오른쪽 칸 자리로 곧게 줄어들고, 제목은 왼쪽 제목 자리로 내려앉으며 2분할(12/03 예리)
   PC만. 진짜 레이아웃(.c3)은 그대로 두고, 들어오는 동안만 제자리에 붙여 둔 채(transform) 그 위에서 이미지·제목 복제본이 움직인다. 끝나는 순간 진짜와 같은 자리라 이음매가 없다.
   움직임 문법: 곧게(흐림·튕김 없음), 스크롤에 붙음 */
(function () {
  var ON = ["digital-design", "cheremimaka", "kt-jinro", "welcome-kit", "kt-diary"];   /* 예리 12/03 승인. 디지털 디자인(대표 이미지 없음)·이벤트 포스터(3D 포스터)는 제외 */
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
  /* 세로로 긴 표지(KT 다이어리 보드처럼 아래에 글이 박힌 것)는 화면 가득일 때 위쪽을 보여준다 */
  if (img.naturalHeight / img.naturalWidth > .8 || (+img.getAttribute("height")) / (+img.getAttribute("width")) > .8) bimg.style.objectPosition = "50% 0";
  /* 그라데이션 확장(12/03 예리): 첫 화면에서 사진은 오른쪽 PW 폭에만, 왼쪽 빈 쪽은 사진 왼쪽 가장자리 색을 위→아래 띠로 뽑아 이어 늘림.
     사진 왼쪽 끝은 FE 폭만큼 투명하게 풀려 그 색 면에 녹아든다. 제목은 이 깨끗한 면 위에 앉는다. 칸이 줄면서 사진이 다시 칸 전체를 채운다 */
  var PW = .58, FE = .24;
  var tone = function () {
    try {
      if (!F || !bimg.naturalWidth) return;
      var W = bimg.naturalWidth, H = bimg.naturalHeight, bw = F.w * PW, bh = F.h, sx = 0, sy = 0, sw = W, sh = H;
      if (W / H > bw / bh) { sw = H * bw / bh; sx = (W - sw) / 2; } else { sh = W * bh / bw; sy = bimg.style.objectPosition ? 0 : (H - sh) / 2; }
      var N = 16, c = document.createElement("canvas"); c.width = 4; c.height = N; var x = c.getContext("2d");
      x.drawImage(bimg, sx, sy, sw * .03, sh, 0, 0, 4, N);
      var d = x.getImageData(0, 0, 4, N).data, st = [], L = 0, rows = [];
      for (var r = 0; r < N; r++) { var a3 = [0, 0, 0]; for (var q = 0; q < 4; q++) { var i = (r * 4 + q) * 4; a3[0] += d[i] / 4; a3[1] += d[i + 1] / 4; a3[2] += d[i + 2] / 4; } rows.push(a3); }
      /* 가장자리에 걸친 물건(진로 병 같은)이 띠로 번지지 않게: 위아래 7칸 중앙값으로 다듬음 */
      var med = function (r, ch) { var v = []; for (var k = Math.max(0, r - 3); k <= Math.min(N - 1, r + 3); k++) v.push(rows[k][ch]); v.sort(function (m, n) { return m - n; }); return Math.round(v[v.length >> 1]); };
      for (var r = 0; r < N; r++) {
        var R0 = med(r, 0), G0 = med(r, 1), B0 = med(r, 2);
        st.push("rgb(" + R0 + "," + G0 + "," + B0 + ") " + Math.round(r / (N - 1) * 100) + "%");
        if (r >= N * .4) L += .2126 * R0 + .7152 * G0 + .0722 * B0;
      }
      box.style.backgroundImage = "linear-gradient(180deg," + st.join(",") + ")";
      lay.classList.toggle("chx--lt", L / Math.ceil(N * .6) / 255 > .62);   /* 제목이 앉는 아래쪽 색이 밝으면 제목 검정 */
    } catch (e) {}
  };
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
    /* 시작 칸 = 상세 틀선 안쪽(양옆 세로선 16px + 1px, 윗선 --ft + 1px ~ 화면 바닥) */
    var ft = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ft")) || 16;
    F = { l: 17, t: ft + 1, w: document.documentElement.clientWidth - 34, h: innerHeight - ft * 2 - 1 };   /* 아래도 틀선(--ft) 안쪽까지 */
    rad = parseFloat(getComputedStyle(fig).borderTopLeftRadius) || 0;
    var fs = getComputedStyle(h1);
    var tf = "width:" + T.w + "px;font-size:" + fs.fontSize + ";line-height:" + fs.lineHeight + ";letter-spacing:" + fs.letterSpacing;
    ttl.style.cssText = "left:" + T.l + "px;top:" + T.t + "px;" + tf; ttl2.style.cssText = tf;
    /* 시작: 이미지 왼쪽 아래, 여백(--gut) 안쪽. 폭은 화면 62%, 높이는 화면 58%를 넘지 않게 */
    var gut = parseFloat(getComputedStyle(c3).paddingLeft) || 0;
    s0 = Math.min((F.w * (1 - PW) + F.w * PW * FE * .35 - gut * 1.6) / T.w, innerHeight * 0.58 / T.h);   /* 제목은 색 면 안쪽 폭에 */
    tx0 = gut - T.l; ty0 = innerHeight - ft - gut * 0.8 - T.h * s0 - T.t;
    if (bimg.complete && bimg.naturalWidth) tone(); else bimg.addEventListener("load", tone, { once: true });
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
      bimg.style.left = "0"; bimg.style.width = "100%"; bimg.style.webkitMaskImage = bimg.style.maskImage = "none";
      return;
    }
    document.documentElement.classList.add("chx-mid");
    c3.style.transform = "translate3d(0," + (y - D) + "px,0)";   /* 들어오는 동안 진짜 레이아웃은 제자리 */
    /* 이미지: 0~0.85 구간에서 화면 가득 → 오른쪽 칸 */
    var e = ease(seg(p, 0, .85)), bl = lerp(F.l, R.l, e), bt = lerp(F.t, R.t, e);
    box.style.left = bl + "px"; box.style.top = bt + "px";
    box.style.width = lerp(F.w, R.w, e) + "px"; box.style.height = lerp(F.h, R.h, e) + "px";
    box.style.borderRadius = lerp(0, rad, e) + "px";
    var pl = lerp(1 - PW, 0, e), fe = lerp(FE, 0, e) * 100;
    bimg.style.left = pl * 100 + "%"; bimg.style.width = (1 - pl) * 100 + "%";
    bimg.style.webkitMaskImage = bimg.style.maskImage = fe > .3 ? "linear-gradient(90deg, transparent 0, #000 " + fe + "%)" : "none";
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
  /* 왼쪽 칸(정보 카드 등) 높이가 늦게 바뀌어도 제목·사진 착지 자리를 다시 잰다 */
  if (window.ResizeObserver) { var rz = 0; new ResizeObserver(function () { clearTimeout(rz); rz = setTimeout(function () { last = -1; measure(); }, 60); }).observe(cs.querySelector(".c3-side") || c3); }
})();
