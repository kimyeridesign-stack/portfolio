/* 홈 WORK 타이포 판 (예리 12/03 "타이포그래피 성격이 강한 레퍼", "더 확실한 움직임").
   예리가 고른 A안(12/03): Usted식 큰 이름 줄. 정리(12/03 "크기가 제각각"): 모든 줄 한 크기·한 왼쪽 선·같은 줄 높이. 줄이 마스크 속에서 올라오고, 키워드 민트가 닦이고, 지금 줄은 이름 사이에 사진이 열린다
   선 언어: 위아래 굵은 검정 선, 줄 사이 점선. 키워드는 소개 Brand Campaign처럼 Instrument Serif + 글자 윤곽 민트 */
(function () {
  var box = document.querySelector("[data-wk]");
  if (!box) return;
  var P = window.PROJECTS || [];
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var V12 = "../v12/img/", V16 = "img/";
  /* [사진들, 키워드(제목 안 한 단어)] */
  var X = {
    "digital-design": [[V12 + "strip/s-crocs-1", V12 + "strip/s-abbvie-c1-1", V16 + "dp/cetaphil-2"], "Design", "Digital Design"],
    "cheremimaka": [[V16 + "thumb/cheremimaka", V12 + "strip/ph15", V12 + "strip/ph2"], "Rebranding", "Cheremimaka"],
    "kt-jinro": [[V16 + "thumb/kt-jinro", V16 + "crop/w08", V12 + "strip/kt-jinro-collab1-2"], "Collaboration", "KT GiGA Genie"],
    "welcome-kit": [[V16 + "hero/welcome-kit-thumb", V16 + "wk-photos/1", V16 + "wk-photos/2"], "Welcome Kit", "KT Welcome Kit"],
    "kt-diary": [[V16 + "thumb/kt-diary", V12 + "kt-diary/calendar", V12 + "kt-diary/pages"], "Diary", "KT Diary"],
    "olive-young": [[V16 + "oy/thumb", V16 + "oy/sg-char", V16 + "oy/bf-pa-v"], "Sale", "OLIVE YOUNG"],
    "cj-the-market": [[V16 + "cj/thumb-op", V16 + "cj/thumb-2", V16 + "cj/t-kimchi"], "Promotion", "CJ THE MARKET"],
    "event-poster": [[V12 + "strip/event-poster-standup-1-1", V16 + "posters/femi", V16 + "posters/tikitaka-1"], "Poster", "Event Poster"]
  };
  /* 12/05 예리 "가운데에 안맞아 이상하게 잘려": 1.9:1 사진 칸에서 피사체가 가운데 오도록 사진별 맞춤 위치(없으면 가운데). 체레미·KT 진로·다이어리는 피사체 가운데로 다시 자른 1.9:1 썸네일(img/thumb) */
  var FOC = { "digital-design": "50% 58%", "event-poster": "50% 25%" };
  var list = P.filter(function (p) { return X[p.slug]; });
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]still/.test(location.search);
  var href = function (p) { return "case.html?p=" + p.slug; };
  var img = function (s, cls, fo) { return '<img loading="lazy" decoding="async" alt=""' + (cls ? ' class="' + cls + '"' : "") + (fo ? ' style="object-position:' + fo + '"' : "") + ' src="' + s + '.webp">'; };
  var kw = function (t, k) { var e = esc(t), i = e.indexOf(esc(k)); return i < 0 ? e : e.slice(0, i) + '<em class="wt-k"><span>' + esc(k) + "</span></em>" + e.slice(i + esc(k).length); };
  box.className = "wk wt wt--a" + (RM ? " wt--still" : "");
  box.removeAttribute("style");

  /* ── A: 큰 이름 줄 ── */
  {
    box.innerHTML = '<div class="wa">' + list.map(function (p) {
      /* 사진은 이름 가운데에: 키워드 뒤가 기본, 키워드가 맨 끝 낱말이면(Digital Design) 키워드 앞 (12/03 예리) */
      var x = X[p.slug], t = kw(p.row.title, x[1]), ph = img(x[0][0], 0, FOC[p.slug]), end = /<\/em>$/.test(t);
      t = end ? t.replace('<em class="wt-k">', '<span class="wa__ph wa__ph--b">' + ph + '</span><em class="wt-k">') : t.replace("</em>", '</em><span class="wa__ph">' + ph + "</span>");
      return '<a class="wa__r" href="' + href(p) + '"><span class="wa__n"><span class="wa__t">' + t + "</span></span></a>";
    }).join("") + "</div>";
    var rows = [].slice.call(box.querySelectorAll(".wa__r"));
    if (RM || !("IntersectionObserver" in window)) rows.forEach(function (r) { r.classList.add("in"); });
    else {
      /* 한 번에 들어온 줄끼리 위에서부터 0.08초 간격(늦게 들어온 줄이 혼자 기다리지 않게) */
      var io = new IntersectionObserver(function (es) { var k = 0; es.filter(function (e) { return e.isIntersecting; }).sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; }).forEach(function (e) { e.target.style.setProperty("--d", (k++ * 0.08) + "s"); e.target.classList.add("in"); io.unobserve(e.target); }); }, { threshold: 0.35 });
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
  }
})();
