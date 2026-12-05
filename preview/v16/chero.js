/* 상세 첫 화면: 표지 이미지가 화면 가득 + 큰 제목 → 스크롤하면 이미지가 오른쪽 칸 자리로 곧게 줄어들고, 제목은 왼쪽 제목 자리로 내려앉으며 2분할(12/03 예리)
   PC만. 진짜 레이아웃(.c3)은 그대로 두고, 들어오는 동안만 제자리에 붙여 둔 채(transform) 그 위에서 이미지·제목 복제본이 움직인다. 끝나는 순간 진짜와 같은 자리라 이음매가 없다.
   움직임 문법: 곧게(흐림·튕김 없음), 스크롤에 붙음 */
(function () {
  var ON = ["digital-design", "cheremimaka", "kt-jinro", "welcome-kit", "kt-diary", "cj-the-market", "olive-young"];   /* 예리 12/03 승인. 디지털 디자인(대표 이미지 없음)·이벤트 포스터(3D 포스터)는 제외 */
  var cs = document.querySelector("[data-cv2]"); if (!cs) return;
  var slug = new URLSearchParams(location.search).get("p");
  if (ON.indexOf(slug) < 0) return;
  if (matchMedia("(max-width: 760px)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  /* 세로로 긴 화면(세로 태블릿 등)은 사진 칸이 좁고 길어져 주인공이 손톱만 해짐 → 첫 화면 연출 없이 바로 2분할(12/05) */
  if (innerWidth / innerHeight < 1.15) return;
  var c3 = cs.querySelector(".c3"), fig = cs.querySelector(".c3-main .cf-hero .c2-m, .c3-main .c2-hero .c2-m"), h1 = cs.querySelector(".c3-side .c2-title");
  if (!c3 || !fig || !h1) return;
  var img = fig.querySelector("img, video"); if (!img) return;
  var isVid = img.tagName === "VIDEO";
  var side = [].slice.call(cs.querySelectorAll(".c3-side__in > *")).filter(function (e) { return e !== h1; });
  /* 오른쪽 단의 대표 이미지 아래 내용(본문 등): 첫 화면에서 사진이 살짝만 줄어도 틀 아래로 글자가 비쳐 보이지 않게, 왼쪽 나머지와 같이 늦게 올라옴(12/05 예리 캡처) */
  var heroEl = fig.closest(".c3-main > *");
  var mainRest = [].slice.call(cs.querySelectorAll(".c3-main > *")).filter(function (e) { return e !== heroEl; });

  /* 스크롤 길이: 화면 한 장 */
  var run = document.createElement("div"); run.className = "chx-run"; c3.parentNode.insertBefore(run, c3);
  var lay = document.createElement("div"); lay.className = "chx"; lay.setAttribute("aria-hidden", "true");
  lay.innerHTML = '<div class="chx-img"><div class="chx-ph"><img alt="" decoding="async"></div></div>';
  var box = lay.firstChild, ph = box.firstChild, bimg = ph.firstChild;
  if (isVid) {   /* 영상 표지(디지털 디자인 릴스 3장): 같은 영상을 첫 화면에서도 돌린다 */
    var vv = document.createElement("video"); vv.muted = true; vv.loop = true; vv.playsInline = true; vv.autoplay = true; vv.setAttribute("alt", "");
    vv.src = img.dataset.src || img.currentSrc || img.src; vv.poster = img.dataset.poster || ""; ph.replaceChild(vv, bimg); bimg = vv;
    Object.defineProperty(bimg, "naturalWidth", { get: function () { return bimg.videoWidth || 0; } });
    Object.defineProperty(bimg, "naturalHeight", { get: function () { return bimg.videoHeight || 0; } });
    Object.defineProperty(bimg, "complete", { get: function () { return bimg.readyState >= 2; } });
    bimg.play().catch(function () {});
  } else bimg.src = img.currentSrc || img.src;
  /* 제목 두 벌: 바탕 위 검정(이미지 아래 층) + 이미지 안 밝은 글자(이미지 칸에 잘림) → 이미지 가장자리가 지나가는 자리에서 색이 곧게 바뀐다 */
  var ttl = h1.cloneNode(true); ttl.className = "chx-t"; lay.insertBefore(ttl, box);
  var ttl2 = h1.cloneNode(true); ttl2.className = "chx-t chx-t--in"; box.appendChild(ttl2);
  document.body.appendChild(lay);
  /* (체레미마카 왼쪽 .32 = 팔꿈치 앞 회색 바탕까지: 사진 왼쪽 끝 색을 늘리는 면이 살색이 되지 않게) */
  /* 주요 피사체 칸(12/05 예리 "노트북에서도 안 잘리게"): 사진 안에서 꼭 보여야 하는 물건의 범위 [왼, 오, 위, 아래] (사진 폭·높이 비율).
     화면 비율이 어떻든 사진 칸이 이 범위를 다 담도록 자리를 옮기고, 그래도 모자라면(좁은 노트북·세로 태블릿) 사진을 덜 확대한다.
     덜 확대해서 남는 위아래는 사진 가장자리 색 면이 채우고, 사진 끝은 그 면에 녹아든다 */
  var FOC = { "digital-design": [.05, 1, .05, .95], "cheremimaka": [.32, 1, .03, .98], "kt-jinro": [.40, .74, .15, .88], "welcome-kit": [.31, .96, .0, .97], "kt-diary": [.36, 1, 0, .96], "cj-the-market": [.02, .98, .183, .833], "olive-young": [.26, .97, .05, .95] };
  var S = FOC[slug] || [0, 1, 0, 1], MG = .03;   /* 피사체 둘레 여유 = 사진의 3% */
  var NW = function () { return bimg.naturalWidth || +img.getAttribute("width") || 1; }, NH = function () { return bimg.naturalHeight || +img.getAttribute("height") || 1; };
  /* 칸(bw×bh) 안에서 사진 칸은 왼쪽 pl 비율 뒤부터. 사진 크기·자리(i*)와 실제로 보이는 창(w*)을 돌려준다 */
  /* fd = 사진 왼쪽 끝이 색 면에 녹아드는 폭(px). 피사체는 그 녹는 띠 오른쪽에만 놓는다(12/05 예리 "그라데이션이 메인 키비랑 겹치지 않게") */
  var geo = function (bw, bh, pl, fd) {
    var W = NW(), H = NH(), rx = pl * bw, rw = bw - rx, rh = bh, cw = rw - (fd || 0);
    var sc = Math.max(rw / W, rh / H), sf = Math.min(cw / ((S[1] - S[0] + 2 * MG) * W), rh / ((S[3] - S[2] + 2 * MG) * H));
    var sfull = rw / ((S[1] - S[0] + 2 * MG) * W);   /* FILL: 피사체가 칸 전체 폭에 들어가면 위아래 빈틈 없이 꽉(녹는 띠가 피사체 가장자리를 살짝 덮어도 되는 컷: 단색 바탕) */
    var s = FILL ? Math.max(sf, Math.min(sc, sfull * 1.07)) : Math.min(sc, sf), iw = W * s, ih = H * s;
    var ix = rx + rw - cw / 2 - (S[0] + S[1]) / 2 * iw, iy = rh / 2 - (S[2] + S[3]) / 2 * ih;
    ix = iw >= rw ? Math.min(rx, Math.max(rx + rw - iw, ix)) : rx + rw - iw;   /* 사진이 칸보다 좁아지면 오른쪽에 붙임 */
    iy = ih >= rh ? Math.min(0, Math.max(rh - ih, iy)) : Math.min(rh - ih, Math.max(0, iy));
    var wx = Math.max(rx, ix), wy = Math.max(0, iy);
    return { s: s, ix: ix, iy: iy, iw: iw, ih: ih, wx: wx, wy: wy, ww: Math.min(rx + rw, ix + iw) - wx, wh: Math.min(rh, iy + ih) - wy, rh: rh };
  };
  /* 그라데이션 확장(12/03 예리): 첫 화면에서 사진은 오른쪽 PW 폭에만, 왼쪽 빈 쪽은 사진 왼쪽 가장자리 색을 위→아래 띠로 뽑아 이어 늘림.
     사진 왼쪽 끝은 FE 폭만큼 투명하게 풀려 그 색 면에 녹아든다. 제목은 이 깨끗한 면 위에 앉는다. 칸이 줄면서 사진이 다시 칸 전체를 채운다 */
  var CFG = { "digital-design": [1, .001, .3, 1], "kt-jinro": [.70, .08, .34], "welcome-kit": [.74, .025, .34, 1], "kt-diary": [.72, .08, .40, 1], "cheremimaka": [.56, .06, .40, 1], "cj-the-market": [.72, .04, .34, 1], "olive-young": [.86, .06, .26, 1] };   /* 슬러그별 [사진 칸 폭, 녹는 띠, 제목 폭]: 물건이 가로로 넓은 컷은 사진 칸을 넓혀 물건이 크게 (12/05 예리 "크기가 이렇게 작으면 안 돼") */
  var PW = (CFG[slug] || [])[0] || .58, FE = (CFG[slug] || [])[1] || .24, FILL = (CFG[slug] || [])[3], TW = (CFG[slug] || [])[2] || (1 - PW + PW * FE * .35);
  var FLAT = { "cheremimaka": [116, 116, 108] };   /* 12/05 체레미 대표 = 공식 뉴스레터 확대컷(1389px, 예리 A 선택): 사진 칸을 좁혀 늘어남 없이 */
  var tone = function () {
    try {
      if (!F || !bimg.naturalWidth) return;
      var g = geo(F.w, F.h, 1 - PW, F.w * PW * FE), sx = (g.wx - g.ix) / g.s, sy = (g.wy - g.iy) / g.s, sw = g.ww / g.s, sh = g.wh / g.s;   /* 첫 화면에서 보이는 사진 창의 왼쪽 끝 */
      var N = 16, c = document.createElement("canvas"); c.width = 4; c.height = N; var x = c.getContext("2d");
      x.drawImage(bimg, sx, sy, sw * .03, sh, 0, 0, 4, N);
      var d = x.getImageData(0, 0, 4, N).data, st = [], L = 0, rows = [];
      for (var r = 0; r < N; r++) { var a3 = [0, 0, 0]; for (var q = 0; q < 4; q++) { var i = (r * 4 + q) * 4; a3[0] += d[i] / 4; a3[1] += d[i + 1] / 4; a3[2] += d[i + 2] / 4; } rows.push(a3); }
      /* 가장자리에 걸친 물건(진로 병 같은)이 띠로 번지지 않게: 위아래 7칸 중앙값으로 다듬음 */
      var med = function (r, ch) { var v = []; for (var k = Math.max(0, r - 3); k <= Math.min(N - 1, r + 3); k++) v.push(rows[k][ch]); v.sort(function (m, n) { return m - n; }); return Math.round(v[v.length >> 1]); };
      for (var r = 0; r < N; r++) {
        var R0 = med(r, 0), G0 = med(r, 1), B0 = med(r, 2);
        if (FLAT[slug]) { R0 = FLAT[slug][0]; G0 = FLAT[slug][1]; B0 = FLAT[slug][2]; }   /* 사진 왼쪽 끝에 팔이 걸친 컷: 띠 대신 사진 바탕 회색 한 면 */
        st.push("rgb(" + R0 + "," + G0 + "," + B0 + ") " + ((g.wy + r / (N - 1) * g.wh) / F.h * 100).toFixed(1) + "%");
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
    s0 = Math.min((F.w * TW - gut * 1.6) / T.w, innerHeight * 0.58 / T.h);   /* 제목은 색 면 안쪽 폭에 */
    tx0 = gut - T.l; ty0 = innerHeight - ft - gut * 0.8 - T.h * s0 - T.t;
    if (bimg.complete && bimg.naturalWidth) tone(); else bimg.addEventListener(isVid ? "loadeddata" : "load", tone, { once: true });
    frame();
  };

  var last = -1, synced = 0;
  var frame = function () {
    raf = 0;
    var y = scrollY, p = clamp(y / D);
    if (p === last && p !== 0) return; last = p;
    if (p >= 1) {
      if (isVid && !synced) { synced = 1; try { img.currentTime = bimg.currentTime; } catch (e) {} }
      document.documentElement.classList.remove("chx-mid"); c3.style.transform = "none";
      side.concat(mainRest).forEach(function (e) { e.style.opacity = ""; e.style.transform = ""; });
      return;
    }
    synced = 0; document.documentElement.classList.add("chx-mid");
    c3.style.transform = "translate3d(0," + (y - D) + "px,0)";   /* 들어오는 동안 진짜 레이아웃은 제자리 */
    /* 이미지: 0~0.85 구간에서 화면 가득 → 오른쪽 칸 */
    var e = ease(seg(p, 0, .85)), bl = lerp(F.l, R.l, e), bt = lerp(F.t, R.t, e);
    box.style.left = bl + "px"; box.style.top = bt + "px";
    box.style.width = lerp(F.w, R.w, e) + "px"; box.style.height = lerp(F.h, R.h, e) + "px";
    box.style.borderRadius = lerp(0, rad, e) + "px";
    var pl = lerp(1 - PW, 0, e), fe = lerp(FE, 0, e) * 100, bw = lerp(F.w, R.w, e), fpx = fe / 100 * (1 - pl) * bw, g = geo(bw, lerp(F.h, R.h, e), pl, fpx);
    ph.style.cssText = "left:" + g.wx + "px;top:" + g.wy + "px;width:" + g.ww + "px;height:" + g.wh + "px";
    /* 사진 왼쪽 끝은 색 면에 녹아듦(첫 화면 사진 칸 폭의 FE) */
    ph.style.webkitMaskImage = ph.style.maskImage = fpx > 1 ? "linear-gradient(90deg, transparent 0, #000 " + Math.min(fpx, g.ww) + "px)" : "none";
    /* 덜 확대해서 위아래가 비면 사진 위아래 끝도 녹아듦 */
    var vf = Math.min(3.5, (g.rh - g.ih) / g.rh * 60);   /* 위아래 끝 흐림은 살짝만(12/05 예리 "가장자리가 흐려 보임") */
    bimg.style.cssText = "left:" + (g.ix - g.wx) + "px;top:" + (g.iy - g.wy) + "px;width:" + g.iw + "px;height:" + g.ih + "px;" +
      (vf > .3 ? "-webkit-mask-image:linear-gradient(180deg,transparent,#000 " + vf + "%,#000 " + (100 - vf) + "%,transparent);mask-image:linear-gradient(180deg,transparent,#000 " + vf + "%,#000 " + (100 - vf) + "%,transparent)" : "");
    /* 제목: 0.1~1 구간에서 왼쪽 아래 큰 글자 → 왼쪽 제목 자리. 이미지 위 밝은 글자 → 바탕 위 검정 */
    var f = ease(seg(p, .1, 1)), s = lerp(s0, 1, f);
    ttl.style.transform = ttl2.style.transform = "translate3d(" + lerp(tx0, 0, f) + "px," + lerp(ty0, 0, f) + "px,0) scale(" + s + ")";
    ttl2.style.left = (T.l - bl) + "px"; ttl2.style.top = (T.t - bt) + "px";
    /* 왼쪽 나머지(부제·정보표·목록·Next): 이미지가 비켜난 뒤 16px 올라옴 */
    side.forEach(function (el, k) { var q = ease(seg(p, .7 + k * .02, .92 + k * .015)); el.style.opacity = q; el.style.transform = q < 1 ? "translateY(" + (1 - q) * 16 + "px)" : ""; });
    var qm = ease(seg(p, .7, .92)); mainRest.forEach(function (el) { el.style.opacity = qm; el.style.transform = qm < 1 ? "translateY(" + (1 - qm) * 16 + "px)" : ""; });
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
