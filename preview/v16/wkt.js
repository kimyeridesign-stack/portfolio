/* 홈 WORK 타이포 판 (예리 12/03 "타이포그래피 성격이 강한 레퍼", "더 확실한 움직임").
   세 시안을 주소로 바꿔 본다: index.html?wk=a (기본) / ?wk=b / ?wk=c
   A Usted식 큰 이름 줄 · B Ana Cuna식 접히는 줄 · C Geordie Wood식 이어지는 색인
   선 언어: 위아래 굵은 검정 선, 줄 사이 점선. 키워드는 소개 Brand Campaign처럼 Instrument Serif + 글자 윤곽 민트 */
(function () {
  var box = document.querySelector("[data-wk]");
  if (!box) return;
  var P = window.PROJECTS || [];
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var V12 = "../v12/img/", V16 = "img/";
  /* [사진들, 키워드(제목 안 한 단어), 줄인 이름(B용, 제목 앞부분)] */
  var X = {
    "digital-design": [[V12 + "strip/s-crocs-3", V12 + "strip/s-abbvie-c1-1", V16 + "dp/cetaphil-2"], "Design", "Digital Design"],
    "cheremimaka": [[V12 + "strip/hero", V12 + "strip/ph15", V12 + "strip/ph2"], "Rebranding", "Cheremimaka"],
    "kt-jinro": [[V12 + "kt-jinro/hero", V16 + "crop/w08", V12 + "strip/kt-jinro-collab1-2"], "Collaboration", "KT × JINRO"],
    "welcome-kit": [[V12 + "welcome-kit/hero", V16 + "wk-photos/1", V16 + "wk-photos/2"], "Welcome Kit", "KT Welcome Kit"],
    "kt-diary": [[V12 + "kt-diary/hero", V12 + "kt-diary/calendar", V12 + "kt-diary/pages"], "Diary", "KT Diary"],
    "event-poster": [[V12 + "strip/event-poster-standup-1-1", V16 + "posters/femi", V16 + "posters/tikitaka-1"], "Poster", "Event Poster"]
  };
  var list = P.filter(function (p) { return X[p.slug]; });
  var mode = ((location.search.match(/[?&]wk=([abc])/) || [])[1] || "a");
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]still/.test(location.search);
  var M = matchMedia("(max-width: 760px)");
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var href = function (p) { return "case.html?p=" + p.slug; };
  var img = function (s, cls) { return '<img loading="lazy" decoding="async" alt=""' + (cls ? ' class="' + cls + '"' : "") + ' src="' + s + '.webp">'; };
  var kw = function (t, k) { var e = esc(t), i = e.indexOf(esc(k)); return i < 0 ? e : e.slice(0, i) + '<em class="wt-k"><span>' + esc(k) + "</span></em>" + e.slice(i + esc(k).length); };
  box.className = "wk wt wt--" + mode + (RM ? " wt--still" : "");
  box.removeAttribute("style");

  /* ── A: 큰 이름 줄 ── */
  if (mode === "a") {
    var FS = { "digital-design": 8.6, "cheremimaka": 4.35, "kt-jinro": 4.35, "welcome-kit": 4.6, "kt-diary": 7.6, "event-poster": 6.4 };
    box.innerHTML = '<div class="wa">' + list.map(function (p) {
      var x = X[p.slug], t = kw(p.row.title, x[1]).replace("</em>", '</em><span class="wa__ph">' + img(x[0][0]) + "</span>");
      return '<a class="wa__r" style="--fs:' + (FS[p.slug] || 5) + '" href="' + href(p) + '"><span class="wa__m"><b>' + esc(p.row.period) + "</b>" + esc(p.row.cat) + '</span><span class="wa__n"><span class="wa__t">' + t + "</span></span></a>";
    }).join("") + "</div>";
    var rows = [].slice.call(box.querySelectorAll(".wa__r"));
    if (RM || !("IntersectionObserver" in window)) rows.forEach(function (r) { r.classList.add("in"); });
    else {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.35 });
      rows.forEach(function (r) { io.observe(r); });
    }
    /* 화면 가운데 줄이 '지금 줄': 이름 사이에 사진이 열린다. PC는 마우스를 올린 줄이 우선 */
    var hov = null, cur = null, raf = 0;
    function pick() {
      raf = 0;
      var on = hov;
      if (!on) { var c = innerHeight * 0.5, best = 1e9; rows.forEach(function (r) { var b = r.getBoundingClientRect(), d = Math.abs((b.top + b.bottom) / 2 - c); if (b.bottom > 0 && b.top < innerHeight && d < best) { best = d; on = r; } }); if (best > innerHeight * 0.3) on = null; }
      if (on !== cur) { if (cur) cur.classList.remove("on"); if (on) on.classList.add("on"); cur = on; }
    }
    var tick = function () { if (!raf) raf = requestAnimationFrame(pick); };
    rows.forEach(function (r) { r.addEventListener("mouseenter", function () { hov = r; tick(); }); r.addEventListener("mouseleave", function () { hov = null; tick(); }); });
    addEventListener("scroll", tick, { passive: true }); addEventListener("resize", tick); tick();
    return;
  }

  /* B·C는 섹션을 길게 두고 안쪽 판을 화면에 고정, 내려가는 만큼 '지금 작업'이 하나씩 넘어간다 */
  var n = list.length, idx = -2;
  if (mode === "b") {
    box.innerHTML = '<div class="wt__pin"><div class="wb">' + list.map(function (p) {
      var x = X[p.slug];
      return '<a class="wb__r" href="' + href(p) + '"><span class="wb__h"><span class="wb__t">' + esc(x[2]) + '</span><span class="wb__p">' + esc(p.row.period) + '</span><span class="wb__k">' + esc(p.row.cat) + '</span></span><span class="wb__x"><span class="wb__xi">' + x[0].map(function (s) { return img(s); }).join("") + "</span></span></a>";
    }).join("") + "</div></div>";
  } else {
    box.innerHTML = '<div class="wt__pin"><div class="wc"><p class="wc__p">' + list.map(function (p, i) {
      return '<a href="' + href(p) + '" class="wc__a' + (i % 2 ? " wc__a--s" : "") + '"><span>' + esc(p.row.title) + "</span></a><sup>" + esc(String(p.row.period).slice(2, 4)) + "</sup>";
    }).join('<i aria-hidden="true">/</i>') + '</p><div class="wc__f">' + list.map(function (p) { return img(X[p.slug][0][0]); }).join("") + "</div></div></div>";
  }
  var items = [].slice.call(box.querySelectorAll(mode === "b" ? ".wb__r" : ".wc__a"));
  var pics = [].slice.call(box.querySelectorAll(".wc__f img"));
  function setIdx(k) {
    if (k === idx) return; idx = k;
    items.forEach(function (el, i) { el.classList.toggle("on", i === k); el.classList.toggle("past", i < k); });
    pics.forEach(function (el, i) { el.classList.toggle("on", i === k); el.classList.toggle("past", i < k); });
  }
  if (RM) { box.style.height = ""; setIdx(mode === "b" ? -1 : 0); return; }
  var raf2 = 0;
  function measure() { box.style.height = "calc(100vh + " + (n * (mode === "b" ? 55 : 45)) + "vh)"; }
  function frame() {
    raf2 = 0;
    var r = box.getBoundingClientRect(), span = r.height - innerHeight;
    var p = span > 0 ? clamp(-r.top / span, 0, 0.999) : 0;
    /* B: 처음엔 아무 줄도 안 열린 목록을 잠깐 보여 준 뒤 첫 줄부터 */
    setIdx(mode === "b" ? (r.top > -innerHeight * 0.15 ? -1 : Math.floor(p * n)) : Math.floor(p * n));
  }
  var tick2 = function () { if (!raf2) raf2 = requestAnimationFrame(frame); };
  addEventListener("scroll", tick2, { passive: true });
  addEventListener("resize", function () { measure(); tick2(); });
  measure(); frame();
  /* 모바일·PC에서 줄을 누르면 그 작업으로(이미 열린 줄일 때). 열리기 전 줄은 그 위치로 스크롤 */
  items.forEach(function (el, i) {
    el.addEventListener("click", function (e) {
      if (i === idx) return;
      e.preventDefault();
      var r = box.getBoundingClientRect(), span = r.height - innerHeight;
      scrollTo({ top: scrollY + r.top + span * ((i + 0.5) / n), behavior: "smooth" });
    });
  });
})();
