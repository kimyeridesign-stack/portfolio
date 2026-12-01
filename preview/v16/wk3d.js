/* 홈 WORK (예리 12/01): 프로젝트별 섹션 대신 한 화면.
   큰 WORK 위에 프로젝트 대표 컷 6장이 겹겹이 쌓인 더미 → 스크롤하면 앞뒤 깊이로 흩어지고 → 각자 행으로 날아가며 사라지고, 글자만 있는 표(제목 · 분야/클라이언트 · 연도)가 된다.
   표에는 썸네일이 없다(예리: 썸네일 마음에 안 듦). PC에서 행에 마우스를 올리면 표 오른쪽 빈 자리(고정)에 그 프로젝트 대표 컷이 크게 페이드인. 커서 따라다니기·확대 없음.
   깊이는 CSS 3D 대신 원근 배율로 계산한다. 모바일: 더미 없이 WORK + 글자 목록 */
(function () {
  var box = document.querySelector("[data-wk]");
  if (!box) return;
  var P = window.PROJECTS || [];
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  /* 프로젝트마다 가장 완성도 높은 원본 컷 하나(고해상도). w, h: 원본 크기, d: 흩어졌을 때 자리(화면 대비 x, y, 깊이 px), r: 더미 기울기 */
  var PICK = {
    "digital-design": { src: "../v12/img/strip/s-crocs-3", w: 1080, h: 1350, d: [-0.31, -0.2, -160], r: -13 },   // 소셜+상세페이지 합침(예리 12/01)
    "kt-diary":       { src: "../v12/img/kt-diary/hero", w: 1340, h: 1019, d: [0.32, 0.17, 60], r: 19 },
    "cheremimaka":    { src: "../v12/img/strip/hero", w: 1920, h: 1080, pos: "62% 50%", d: [0.03, -0.3, -460], r: -27 },
    "kt-jinro":       { src: "../v12/img/kt-jinro/hero", w: 1800, h: 1367, d: [0.36, -0.22, -320], r: 8 },
    "welcome-kit":    { src: "../v12/img/welcome-kit/hero", w: 1800, h: 1013, pos: "38% 50%", d: [-0.29, 0.2, -120], r: -6 },
    "event-poster":   { src: "../v12/img/strip/event-poster-standup-1-1", w: 893, h: 1187, d: [0.04, 0.27, -220], r: 24 }
  };
  /* 오른쪽 대표 컷 자리: 행에 마우스를 올리면 그 프로젝트의 컷 여러 장이 천천히 차례로 바뀐다(예리 12/01 "적어 보인다"). 첫 장은 PICK. [주소, 가운데 맞출 위치] */
  var V12 = "../v12/img/", V16 = "img/";
  var SHOTS = {
    "digital-design": [[V12 + "strip/s-crocs-3"], [V12 + "strip/s-abbvie-c1-1"], [V12 + "strip/s-theraflu-reel-2"], [V16 + "dp/cetaphil-2"], [V16 + "dp/dolcegusto-2"], [V16 + "dp/braun-1"]],   // 글자 카드 중 세로로 잘려도 글이 안 잘리는 컷만
    "cheremimaka": [[V12 + "strip/hero", "62% 50%"], [V12 + "strip/ph15"], [V12 + "strip/ph2"], [V12 + "strip/ph16"], [V12 + "strip/ph14"]],
    "kt-jinro": [[V12 + "kt-jinro/hero"], [V16 + "crop/w08"], [V12 + "strip/kt-jinro-collab1-2"], [V12 + "strip/kt-jinro-collab2-1"]],
    "welcome-kit": [[V12 + "welcome-kit/hero", "38% 50%"], [V16 + "wk-photos/1"], [V16 + "wk-photos/2"], [V16 + "wk-photos/3"], [V16 + "wk-photos/4"]],
    "kt-diary": [[V12 + "kt-diary/hero"], [V12 + "kt-diary/calendar"], [V12 + "kt-diary/pages"]],
    "event-poster": [[V12 + "strip/event-poster-standup-1-1"], [V16 + "posters/femi"], [V16 + "posters/tikitaka-1"], [V16 + "posters/tikitaka-2"]]
  };
  var PILE = [[-0.05, -0.03], [0.06, 0.04], [-0.02, 0.05], [0.05, -0.05], [-0.06, 0.04], [0.02, -0.02]];
  var END_ROT = [-3, 2.5, 1.5, -2, 3, -1.5];
  var list = P.filter(function (p) { return PICK[p.slug]; });
  /* 클라이언트 줄은 가운뎃점 앞에서만 줄바꿈(줄이 '·'로 시작하지 않게): 이름과 뒤 점을 한 덩어리로 묶는다 */
  var nwc = function (t) { var a = String(t).split(" · "); return a.map(function (x, i) { return '<span class="nw">' + esc(x) + (i < a.length - 1 ? " ·" : "") + "</span>"; }).join(" "); };
  var img = function (k, alt) { return '<img loading="lazy" src="' + k.src + '.webp" width="' + k.w + '" height="' + k.h + '" alt="' + esc(alt) + '" decoding="async"' + (k.pos ? ' style="object-position:' + k.pos + '"' : "") + ">"; };

  box.innerHTML = '<div class="wk__pin"><div class="wk__stage">' +
    '<h2 class="wk__ttl">Work</h2>' +
    '<div class="wk__tbl" role="list">' + list.map(function (p) {
      return '<a class="wk__row" role="listitem" href="case.html?p=' + p.slug + '">' +
        '<span class="wk__t">' + esc(p.row.title) + '<span class="lt">' + esc(p.kor) + "</span></span>" +
        '<span class="wk__k">' + esc(p.row.cat) + '<span class="wk__cl">' + nwc(p.row.client) + "</span></span>" +
        '<span class="wk__y">' + esc(p.row.period) + "</span></a>";
    }).join("") + "</div>" +
    '<div class="wk__pv" aria-hidden="true">' + list.map(function (p, i) {
      var sh = SHOTS[p.slug] || [[PICK[p.slug].src, PICK[p.slug].pos]];
      return sh.map(function (x, j) { return '<img ' + (j ? 'data-src' : 'loading="lazy" src') + '="' + x[0] + '.webp" alt="" decoding="async" data-g="' + i + '" data-j="' + j + '"' + (x[1] ? ' style="object-position:' + x[1] + '"' : "") + ">"; }).join("");
    }).join("") + "</div>" +
    '<div class="wk__cards">' + list.map(function (p) {
      var k = PICK[p.slug];
      return '<a class="wk__c" href="case.html?p=' + p.slug + '" style="--a:' + (k.w / k.h).toFixed(4) + '" tabindex="-1">' + img(k, p.kor) + "</a>";
    }).join("") + "</div></div></div>";

  var pin = box.querySelector(".wk__pin"), ttl = box.querySelector(".wk__ttl"), tbl = box.querySelector(".wk__tbl");
  var rows = [].slice.call(box.querySelectorAll(".wk__row"));
  var deck = box.querySelector(".wk__cards"), cards = [].slice.call(deck.querySelectorAll(".wk__c"));
  var pv = box.querySelector(".wk__pv"), pvs = [].slice.call(pv.querySelectorAll("img"));
  /* 속도 점검(12/01): 프로젝트별 첫 컷만 바로, 나머지 컷은 페이지가 다 뜬 뒤 한가할 때(또는 그 행에 마우스를 올렸을 때) 받는다. 모바일은 오른쪽 자리가 없어 안 받음 */
  var fill = function (g) { pvs.forEach(function (im) { if (im.dataset.src && (g == null || +im.dataset.g === g)) { im.src = im.dataset.src; im.removeAttribute("data-src"); } }); };
  var DESK = matchMedia("(min-width: 761px)");
  /* 페이지가 다 뜬 뒤, WORK가 화면 한두 장 거리로 다가왔을 때 한가한 틈에 받는다(안 내려오는 사람은 안 받음) */
  var idle = function () { if (DESK.matches) (window.requestIdleCallback || function (f) { setTimeout(f, 1500); })(function () { fill(); }, { timeout: 3000 }); };
  var near = function () { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); idle(); } }, { rootMargin: "150% 0px" }); io.observe(box); };
  if (document.readyState === "complete") near(); else addEventListener("load", near);
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]still/.test(location.search);
  var M = matchMedia("(max-width: 760px)");
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var FOC = 1100;   // 원근 거리(px)

  /* 오른쪽 자리: 늘 대표 컷 하나가 떠 있고(4초마다 천천히 다음 프로젝트로), PC에서 행에 마우스를 올리면 그 프로젝트 컷으로 바뀐다 */
  var ready = false, hov = -1, auto = 0, sub = 0, subT = 0;
  var paint = function () {
    var i = hov >= 0 ? hov : auto, j = hov >= 0 ? sub : 0;
    pvs.forEach(function (im) { im.classList.toggle("on", +im.dataset.g === i && +im.dataset.j === j); });
    tbl.classList.toggle("is-pv", hov >= 0);
  };
  var count = function (i) { return pvs.filter(function (im) { return +im.dataset.g === i; }).length; };
  var show = function (i) {
    if (i === hov) return;
    hov = i; sub = 0; clearInterval(subT);
    if (i >= 0 && !RM) subT = setInterval(function () { sub = (sub + 1) % count(hov); paint(); }, 1800);   // 올려 둔 동안 같은 프로젝트 컷이 천천히 다음 장으로
    paint();
  };
  paint();
  /* 자동 순환은 프로젝트 수(그룹 6개)만큼만. pvs는 컷 전체(27장)라 예전엔 빈 틱이 생겼음 */
  setInterval(function () { if (hov < 0 && ready && on && !document.hidden) { auto = (auto + 1) % rows.length; paint(); } }, 4000);
  if (matchMedia("(hover: hover)").matches) {
    rows.forEach(function (r, i) {
      r.addEventListener("mouseenter", function () { fill(i); if (ready) show(i); });
      r.addEventListener("focus", function () { show(i); });
      r.addEventListener("blur", function () { show(-1); });
    });
    tbl.addEventListener("mouseleave", function () { if (hov >= 0) auto = hov; show(-1); });
  }

  var on = false, raf = 0, t0 = performance.now();
  new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on) tick(); }, { rootMargin: "300px 0px" }).observe(box);

  function frame(now) {
    raf = 0;
    if (M.matches) {   // 모바일: 글자 목록만
      ttl.style.transform = "";
      rows.forEach(function (e) { e.style.opacity = ""; e.style.transform = ""; });
      return;
    }
    var W = innerWidth, H = innerHeight;
    var r = box.getBoundingClientRect(), run = Math.max(1, box.offsetHeight - H);
    var p = RM ? 1 : clamp(-r.top / run, 0, 1);
    var burst = ease(seg(p, 0.06, 0.36));     // 더미 → 흩어짐
    var land = ease(seg(p, 0.42, 0.78));       // 흩어짐 → 각자 행으로 날아가며 사라짐
    var t = (now - t0) / 1000;
    var pr = pin.getBoundingClientRect(), cx = W / 2, cy = H / 2;
    var ch = 0.4 * H;                          // 더미·흩어짐 때 카드 높이
    cards.forEach(function (c, i) {
      var k = PICK[list[i].slug], pl = PILE[i], a = k.w / k.h;
      var vr = pv.getBoundingClientRect();
      var x = lerp(pl[0], k.d[0], burst) * W, y = lerp(pl[1], k.d[1], burst) * H, z = lerp(i * 2, k.d[2], burst);
      if (!RM) { x += Math.sin(t * 0.35 + i * 1.7) * 6 * burst * (1 - land); y += Math.cos(t * 0.3 + i * 2.3) * 6 * burst * (1 - land); }
      var s = FOC / (FOC - z) * (1 + (1 - burst) * 0.12);
      var h1 = Math.min(vr.height * 0.66, vr.width * 0.9 / a);   // 오른쪽 대표 컷 자리로 모이며 사라짐
      var px = lerp(cx + x * s, vr.left - pr.left + vr.width / 2 + (i - 2.5) * 10, land), py = lerp(cy + y * s, vr.top - pr.top + vr.height / 2 + (i - 2.5) * 8, land);
      var h = lerp(ch * s, h1, land);
      var rot = lerp(lerp(k.r, END_ROT[i], burst), 0, land);
      c.style.height = h.toFixed(1) + "px";
      c.style.transform = "translate(-50%,-50%) translate(" + px.toFixed(1) + "px," + py.toFixed(1) + "px) rotate(" + rot.toFixed(2) + "deg)";
      c.style.zIndex = Math.round(z + 1000);
    });
    /* 오른쪽 자리에 반듯한 더미로 모인 뒤, 더미째 사라진다(낱장이 겹쳐 비치지 않게) */
    var fade = 1 - seg(land, 0.72, 1);
    /* 소개 문장 화면 아래로 더미가 어중간하게 삐져나오지 않게: WORK가 화면 위에 붙기 전에는 더미를 숨겼다가, 붙는 동안 서서히 보이게 */
    var enter = RM ? 1 : clamp(1 - r.top / (H * 0.45), 0, 1);
    var dop = fade * enter;
    deck.style.opacity = dop.toFixed(3); deck.style.visibility = dop < 0.01 ? "hidden" : "";
    pv.style.opacity = (1 - fade).toFixed(3);   // 더미가 사라지는 자리에 대표 컷이 남는다
    /* WORK: 가운데 크게 → 표 위 남는 자리로 작아지며 올라감 */
    var tb = tbl.getBoundingClientRect(), th = ttl.offsetHeight || 1;
    var room = tb.top - pr.top - 56, ts = lerp(1, clamp(room / th, 0.2, 1), land);
    var ty = lerp(0, (room / 2 + 10) - cy, land);
    ttl.style.transform = "translate(-50%,-50%) translateY(" + ty.toFixed(1) + "px) scale(" + ts.toFixed(3) + ")";
    var tx = seg(p, 0.6, 0.86);
    rows.forEach(function (e, i) {
      var q = clamp(tx * 1.4 - i * 0.08, 0, 1);
      e.style.opacity = q.toFixed(3); e.style.transform = q < 1 ? "translateY(" + ((1 - q) * 14).toFixed(1) + "px)" : "";
    });
    tbl.classList.toggle("is-on", tx > 0.02);
    ready = p > 0.84;
    if (!ready && hov >= 0) show(-1);
    if (on && !RM && burst > 0 && land < 1) raf = requestAnimationFrame(frame);
  }
  function tick() { if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener("scroll", tick, { passive: true });
  addEventListener("resize", tick);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tick);
  frame(performance.now());
})();
