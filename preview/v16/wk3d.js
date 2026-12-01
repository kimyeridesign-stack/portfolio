/* 홈 WORK (예리 12/01): 프로젝트별 섹션 대신 한 화면.
   큰 WORK 위에 프로젝트 대표 썸네일 6장이 겹겹이 쌓인 더미 → 스크롤하면 앞뒤 깊이로 흩어지고 → 제자리로 날아가 한 장의 표(썸네일 · 제목 · 분야 · 클라이언트 · 연도)가 된다.
   깊이는 CSS 3D 대신 원근 배율로 계산한다(표 행이 겹쳐 있어도 납작해지지 않게). 카드·행을 누르면 그 케이스로.
   모바일: 고정 없이 WORK + 2단 카드. 카드가 화면에 들어오며 비뚤어진 자리에서 반듯하게 놓인다. 화살표·진행 바·hover 확대 없음 */
(function () {
  var box = document.querySelector("[data-wk]");
  if (!box) return;
  var P = window.PROJECTS || [];
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  /* 프로젝트마다 대표 한 장. a: 가로/세로, d: 흩어졌을 때 자리(화면 대비 x, y, 깊이 px), r: 더미 기울기, pos: 크롭 기준 */
  var PICK = {
    "social-content": { src: "img/crocs/put-finger", v: true, a: 9 / 16, d: [-0.31, -0.2, -160], r: -13 },
    "detail-pages":   { src: "../v12/img/strip/kv-dolcegusto-m1", a: 9 / 16, d: [0.32, 0.17, 110], r: 19, pos: "50% 0%" },
    "cheremimaka":    { src: "../v12/img/strip/ph15", a: 1, d: [0.03, -0.3, -460], r: -27 },
    "kt-jinro":       { src: "img/crop/w08", a: 859 / 868, d: [0.37, -0.21, -320], r: 8 },
    "welcome-kit":    { src: "../v12/img/welcome-kit/hero", a: 16 / 9, d: [-0.29, 0.2, -120], r: -6 },
    "event-poster":   { src: "img/crop/event-poster-femi-1", a: 804 / 1136, d: [0.05, 0.28, -220], r: 24 }
  };
  var PILE = [[-0.05, -0.03], [0.06, 0.04], [-0.02, 0.05], [0.05, -0.05], [-0.06, 0.04], [0.02, -0.02]];
  var END_ROT = [-3, 2.5, 1.5, -2, 3, -1.5];
  var list = P.filter(function (p) { return PICK[p.slug]; });

  box.innerHTML = '<div class="wk__pin"><div class="wk__stage">' +
    '<h2 class="wk__ttl">Work</h2>' +
    '<div class="wk__tbl" role="list">' + list.map(function (p, i) {
      var k = PICK[p.slug], href = "case.html?p=" + p.slug;
      var media = k.v
        ? '<video muted loop playsinline preload="none" poster="' + k.src + '.webp" data-s="' + k.src + '.mp4"></video>'
        : '<img src="' + k.src + '.webp" alt="' + esc(p.kor) + '" decoding="async"' + (k.pos ? ' style="object-position:' + k.pos + '"' : "") + ">";
      return '<div class="wk__row" role="listitem">' +
        '<a class="wk__slot" href="' + href + '" aria-label="' + esc(p.row.title) + ' 보기"><span class="wk__c" style="--a:' + k.a.toFixed(4) + '">' + media + "</span></a>" +
        '<a class="wk__tx" href="' + href + '" tabindex="-1">' +
        '<span class="wk__t">' + esc(p.row.title) + '<span class="lt">' + esc(p.kor) + "</span></span>" +
        '<span class="wk__k">' + esc(p.row.cat) + "</span>" +
        '<span class="wk__cl">' + esc(p.row.client) + "</span>" +
        '<span class="wk__y">' + esc(p.row.period) + "</span></a></div>";
    }).join("") + "</div></div></div>";

  var pin = box.querySelector(".wk__pin"), ttl = box.querySelector(".wk__ttl"), tbl = box.querySelector(".wk__tbl");
  var slots = [].slice.call(box.querySelectorAll(".wk__slot"));
  var cards = slots.map(function (s) { return s.querySelector(".wk__c"); });
  var txs = [].slice.call(box.querySelectorAll(".wk__tx"));
  var vids = [].slice.call(box.querySelectorAll("video"));
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]still/.test(location.search);
  var M = matchMedia("(max-width: 760px)");
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var FOC = 1100;   // 원근 거리(px)

  var on = false, raf = 0, t0 = performance.now();
  new IntersectionObserver(function (es) {
    on = es[0].isIntersecting;
    vids.forEach(function (v) {
      if (on) { if (!v.src) v.src = v.dataset.s; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
      else if (v.src) v.pause();
    });
    if (on) tick();
  }, { rootMargin: "300px 0px" }).observe(box);

  function mobile() {
    var H = innerHeight;
    box.classList.add("wk--m");
    ttl.style.transform = "";
    txs.forEach(function (e) { e.style.opacity = ""; e.style.transform = ""; });
    cards.forEach(function (c, i) {
      var r = slots[i].getBoundingClientRect();
      var k = RM ? 1 : ease(clamp((H - r.top) / (H * 0.55), 0, 1));
      var pr = PICK[list[i].slug].r * 0.5;
      c.style.transform = "translate3d(" + ((1 - k) * (i % 2 ? 18 : -18)).toFixed(1) + "px," + ((1 - k) * 60).toFixed(1) + "px,0) rotate(" + (pr * (1 - k)).toFixed(2) + "deg)";
      c.style.width = c.style.height = c.style.zIndex = "";
      c.style.opacity = (0.35 + 0.65 * k).toFixed(3);
    });
  }

  function frame(now) {
    raf = 0;
    if (M.matches) { mobile(); return; }
    box.classList.remove("wk--m");
    cards.forEach(function (c) { c.style.opacity = ""; });
    var W = innerWidth, H = innerHeight;
    var r = box.getBoundingClientRect(), run = Math.max(1, box.offsetHeight - H);
    var p = RM ? 1 : clamp(-r.top / run, 0, 1);
    var burst = ease(seg(p, 0.06, 0.36));     // 더미 → 흩어짐
    var land = ease(seg(p, 0.42, 0.8));        // 흩어짐 → 표 자리
    var t = (now - t0) / 1000;
    var pr = pin.getBoundingClientRect(), cx = pr.left + W / 2, cy = pr.top + H / 2;
    var ch = 0.38 * H;                         // 더미·흩어짐 때 카드 높이
    cards.forEach(function (c, i) {
      var k = PICK[list[i].slug], pl = PILE[i];
      var sr = slots[i].getBoundingClientRect(), sx = sr.left + sr.width / 2, sy = sr.top + sr.height / 2;
      /* 흩어진 자리(가운데 기준, 원근 적용 전) */
      var x = lerp(pl[0], k.d[0], burst) * W, y = lerp(pl[1], k.d[1], burst) * H, z = lerp(i * 2, k.d[2], burst);
      if (!RM) { x += Math.sin(t * 0.35 + i * 1.7) * 6 * burst * (1 - land); y += Math.cos(t * 0.3 + i * 2.3) * 6 * burst * (1 - land); }
      var s = FOC / (FOC - z) * (1 + (1 - burst) * 0.12);
      var fx = cx + x * s, fy = cy + y * s;    // 화면 위 자리
      var w0 = ch * k.a * s, h0 = ch * s;
      var px = lerp(fx, sx, land), py = lerp(fy, sy, land);
      var w = lerp(w0, sr.width, land), h = lerp(h0, sr.height, land);
      var rot = lerp(lerp(k.r, END_ROT[i], burst), 0, land);
      c.style.width = w.toFixed(1) + "px"; c.style.height = h.toFixed(1) + "px";
      c.style.transform = "translate(-50%,-50%) translate(" + (px - sx).toFixed(1) + "px," + (py - sy).toFixed(1) + "px) rotate(" + rot.toFixed(2) + "deg)";
      c.style.zIndex = Math.round(lerp(z + 1000, 1000, land));
    });
    /* WORK: 가운데 크게 → 표 위 남는 자리로 작아지며 올라감 */
    var tb = tbl.getBoundingClientRect(), th = ttl.offsetHeight || 1;
    var room = tb.top - pr.top - 56, ts = lerp(1, clamp(room / th, 0.2, 1), land);
    var ty = lerp(0, (pr.top + room / 2 + 10) - cy, land);
    ttl.style.transform = "translate(-50%,-50%) translateY(" + ty.toFixed(1) + "px) scale(" + ts.toFixed(3) + ")";
    var tx = seg(p, 0.6, 0.86);
    txs.forEach(function (e, i) {
      var q = clamp(tx * 1.4 - i * 0.08, 0, 1);
      e.style.opacity = q.toFixed(3); e.style.transform = q < 1 ? "translateY(" + ((1 - q) * 14).toFixed(1) + "px)" : "";
    });
    tbl.classList.toggle("is-on", tx > 0.02);
    if (on && !RM && burst > 0 && land < 1) raf = requestAnimationFrame(frame);
  }
  function tick() { if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener("scroll", tick, { passive: true });
  addEventListener("resize", tick);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tick);
  frame(performance.now());
})();
