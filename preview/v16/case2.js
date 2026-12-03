/* 상세 페이지 v2(12/02 예리: "보이는 방식이 희안" → 스튜디오식 구성). 규칙: qa/case-v2/spec.md
   12단 그리드, 큰 제목·섹션 이름은 1번 칸, 읽는 글은 전부 7번 칸. 이미지는 판·테두리·둥근 모서리 없이 바탕 위에 바로,
   행은 전체 / 2분할 / 3분할 / 세로형 4분할뿐. 한 행은 같은 높이, 칸 폭은 각 이미지 가로세로비만큼(잘림 없음), 이미지 사이 간격은 --g 한 값.
   글과 숫자는 ../../assets/js/data.js(피그마 원문) 그대로. 홈은 이 파일을 쓰지 않는다. */
(function () {
  var cs = document.querySelector("[data-cv2]");
  if (!cs) return;
  var P = window.PROJECTS || [], IMG = "../v12/img/";
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var flat = function (s) { return esc(s).replace(/\s*\n\s*/g, " "); };
  var keep = function (v) { var a = flat(v).split(" · "); return a.map(function (t, i) { return '<span class="nw">' + t + (i < a.length - 1 ? " ·" : "") + "</span>"; }).join(" "); };
  var slugify = function (h) { return String(h).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };
  var MOB = matchMedia("(max-width: 760px)").matches;

  var slug = new URLSearchParams(location.search).get("p");
  if (slug === "social-content" || slug === "detail-pages") slug = "digital-design";
  var idx = Math.max(0, P.findIndex(function (q) { return q.slug === slug; }));
  var p = P[idx]; cs.classList.add("c2-p-" + p.slug); var next = P[(idx + 1) % P.length]; var ALT = esc(p.kor);
  document.title = p.row.title + " — Kim Yeri";

  /* ── 재료 ──
     i(주소, 가로, 세로): 이미지 / v(mp4, 포스터, 가로, 세로): 무음 반복 영상 / win(이미지들, 비율): 안에서 천천히 흘러내리는 창(긴 상세 이미지 전용) */
  var i = function (src, w, h, o) { return { t: "i", src: src, w: w, h: h, o: o || {} }; };
  var v = function (mp4, poster, w, h) { return { t: "v", src: mp4, poster: poster, w: w, h: h }; };
  var win = function (list, w, h, sec) { return { t: "w", list: list, w: w, h: h, sec: sec || 110 }; };
  var V12 = function (s) { return IMG + s + ".webp"; };
  var S = function (s) { return IMG + "strip/s-" + s + ".webp"; };

  var media = function (m, first) {
    var ar = m.w + " / " + m.h + ";--a:" + (m.w / m.h).toFixed(4), lazy = first ? ' fetchpriority="high"' : ' loading="lazy"';
    if (m.t === "sp") return '<div class="c2-m c2-sp" style="aspect-ratio:' + ar + '" aria-hidden="true"></div>';
    if (m.t === "i") return '<figure class="c2-m" style="aspect-ratio:' + ar + '"><img src="' + m.src + '" width="' + m.w + '" height="' + m.h + '" alt="' + ALT + '"' + lazy + ' decoding="async"></figure>';
    if (m.t === "v") return '<figure class="c2-m" style="aspect-ratio:' + ar + '"><video muted loop playsinline preload="none" width="' + m.w + '" height="' + m.h + '" data-poster="' + m.poster + '" data-src="' + m.src + '"></video></figure>';
    var set = m.list.map(function (x) { return '<img src="' + x[0] + '" width="' + x[1] + '" height="' + x[2] + '" alt="' + ALT + '" loading="lazy" decoding="async">'; }).join("");
    return '<figure class="c2-m c2-win" style="aspect-ratio:' + ar + '"><div class="c2-win__col" style="--t:' + m.sec + 's">' + set + set.replace(/alt="[^"]*"/g, 'alt="" aria-hidden="true"') + "</div></figure>";
  };
  var row = function (items, first) { return '<div class="c2-row c2-row--' + items.length + '">' + items.map(function (m, k) { return media(m, first && !k); }).join("") + "</div>"; };
  /* 오른쪽 단은 좁으니(12/03 페이블 상담) 3·4장 행은 세로형(9:16)일 때만, 나머지는 2장씩, 남는 1장 옆은 같은 비율의 빈칸 */
  var tall = function (m) { return m.h / m.w >= 1.7; };
  var split = function (r) {
    if (r.length <= 2 || r.every(tall)) return [r];
    var out = []; for (var k = 0; k < r.length; k += 2) out.push(r.slice(k, k + 2));
    var last = out[out.length - 1]; if (last.length === 1) last.push({ t: "sp", w: last[0].w, h: last[0].h });
    return out;
  };
  /* 피그마 그대로 행(자동 2장 나눔 없이): 칸 폭 = 각 이미지 비율, 간격은 피그마 값(오른쪽 단 1340 기준 %) */
  var frow = function (items, gap, first) { return '<div class="c2-row cf-row"' + (gap != null ? ' style="--fg:' + (gap / 13.4).toFixed(3) + '%"' : "") + ">" + items.map(function (m, k) { return media(m, first && !k); }).join("") + "</div>"; };
  var frows = function (list, gap, first) { return '<div class="cf-rows" style="--fg:' + (gap / 13.4).toFixed(3) + '%">' + list.map(function (r, k) { return frow(r, gap, first && !k); }).join("") + "</div>"; };
  /* 피그마 섹션 머리: 이름 + 가로선 → 설명(피그마 본문 폭 1006/1340) */
  var fhead = function (h, desc) { return '<div class="cf-h"><h2 class="c2-h">' + esc(h) + "</h2></div>" + (desc ? '<p class="cf-desc">' + flat(desc) + "</p>" : ""); };
  var fsec = function (id, inner) { return '<section class="cf-sec"' + (id ? ' id="' + id + '"' : "") + ">" + inner + "</section>"; };
  var flab = function (h, b, cls) { return '<div class="cf-t' + (cls ? " " + cls : "") + '"><h3 class="cf-lab">' + esc(h) + "</h3>" + b + "</div>"; };
  var rows = function (list, first) { var L = []; list.forEach(function (r) { L = L.concat(split(r)); }); return '<div class="c2-rows">' + L.map(function (r, k) { return row(r, first && !k); }).join("") + "</div>"; };
  /* 12단 칸 배치 행(체레미마카 구성안): [재료, "grid-column 값;추가 css"] 목록. 이미지는 칸 폭에 비율대로 → 잘림 없음 */
  var G = function (cells) { return '<div class="c2-g">' + cells.map(function (c) { return media(c[0]).replace('style="', 'style="grid-column:' + c[1] + ";"); }).join("") + "</div>"; };

  /* 글 블록 */
  var head = function (h, desc) { return '<div class="c2-sh c2-grid">' + (h ? '<h2 class="c2-h">' + esc(h) + "</h2>" : "") + (desc ? '<p class="c2-desc">' + flat(desc) + "</p>" : "") + "</div>"; };
  var cols = function (list) { return '<div class="c2-text c2-grid"><div class="c2-cols">' + list.map(function (c) { return '<div class="c2-col' + (c.wide ? " c2-col--wide" : "") + '"><h3 class="c2-lab">' + esc(c.h) + "</h3>" + c.b + "</div>"; }).join("") + "</div></div>"; };
  var paras = function (a) { return a.map(function (t) { return "<p>" + flat(t) + "</p>"; }).join(""); };
  var sec = function (id, inner) { return '<section class="c2-sec"' + (id ? ' id="' + id + '"' : "") + ">" + inner + "</section>"; };
  var blockOf = function (s, kind) { return (s.blocks || []).filter(function (b) { return b[kind]; })[0]; };
  var secBy = function (h) { return p.sections.filter(function (s) { return s.h === h; })[0] || {}; };

  /* ── 머리 ── */
  /* 12/03 예리 "피그마 포폴의 디테일 페이지로": 왼쪽 단(제목·부제·정보표·SUMMARY·RESULT·Next project)은 고정, 오른쪽 단(이미지·영상·3D)만 흐른다 */
  var nextBtn = function (cls) { return '<a class="c3-next ' + cls + '" href="case.html?p=' + next.slug + '"><span class="c3-next__t">Next project</span><span class="c3-next__a" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M7 17 17 7M8.5 7H17v8.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span></a>'; };
  var side = '<aside class="c3-side"><div class="c3-side__in"><h1 class="c2-title">' + p.title.split("\n").map(esc).join("<br>") + '</h1><p class="c2-kor">' + esc(p.kor) + "</p>" +
    '<ul class="c2-facts">' + p.info.filter(function (r) { return !/^\d{1,2}$/.test(r[1]); }).map(function (r) { return "<li><span>" + esc(r[0]) + "</span><b>" + keep(r[1]) + "</b></li>"; }).join("") + "</ul>" +
    '<div class="c3-sum"><h2 class="c2-lab">SUMMARY</h2><p>' + flat(p.summary) + "</p></div>" +
    (p.result ? '<div class="c3-sum"><h2 class="c2-lab">RESULT</h2><p>' + flat(p.result) + "</p></div>" : "") +
    nextBtn("c3-next--side") + "</div></aside>";
  var html = "";
  var hero = function (src, w, h) { var hm = MOB && /\/hero$/.test(src) ? src + "-m" : src; return '<div class="c2-hero">' + rows([[i(V12(hm), w, h)]], true) + "</div>"; };
  var lead = "";   /* 요약·결과는 왼쪽 단으로 옮김 */

  /* ── 프로젝트별 구성 ── */
  var body = "";
  if (p.slug === "digital-design") {
    html += '<div class="c2-hero">' + rows([["cetaphil", "dolcegusto", "braun"].map(function (b) { return i("img/dp/" + b + "-1.webp", 1080, 1350); })], true) + "</div>" + lead;
    var SM = function (n) { return "img/samsung/" + n; };
    var DPW = { cetaphil: [1080, 1350], dolcegusto: [1080, 1350], braun: [1020, 1275] };
    p.sections.forEach(function (s) {
      var id = slugify(s.h), R = null;
      if (s.h === "ABBVIE") R = [
        [i(S("abbvie-reel-1"), 1080, 1920), v(IMG + "video/abbvie-reel-2.mp4", IMG + "video/abbvie-reel-2-poster.webp", 720, 1280), v(IMG + "video/abbvie-reel-3.mp4", IMG + "video/abbvie-reel-3-poster.webp", 720, 1280)],
        [1, 2, 3].map(function (k) { return i(S("abbvie-c" + k + "-1"), 1080, 1440); }),
        [1, 2, 3].map(function (k) { return i(S("abbvie-c" + k + "-2"), 1080, 1440); })];
      else if (s.h === "SAMSUNG MEMBERS") R = [
        [i(SM("tip-cover.webp"), 720, 1389), i(SM("tip-2.webp"), 720, 1389), v(SM("tip-3.mp4"), SM("tip-3.webp"), 720, 1389), v(SM("tip-4.mp4"), SM("tip-4.webp"), 720, 1389)],
        [i(SM("tip-5.webp"), 720, 1389), i(SM("tip-6.webp"), 720, 1389), i(SM("tip-7.webp"), 720, 1389), win([[SM("article.webp"), 635, 8000]], 720, 1389, 90)]];
      else if (s.h === "CROCS") R = [
        [v("img/crocs/put-finger.mp4", "img/crocs/put-finger.webp", 720, 1280), v("img/crocs/calling-friends.mp4", "img/crocs/calling-friends.webp", 720, 1280), i(S("crocs-7"), 1080, 1920)],
        [i(S("crocs-3"), 1080, 1350), i(S("crocs-8"), 1080, 1350)],
        [i(S("crocs-2"), 1080, 1080), i(S("crocs-6"), 1080, 1080)]];
      else if (s.h === "THERAFLU") R = [
        [v(IMG + "video/theraflu-reel-1.mp4", IMG + "video/theraflu-reel-1-poster.webp", 720, 960), v(IMG + "video/theraflu-reel.mp4", IMG + "video/theraflu-reel-poster.webp", 720, 960)],
        [1, 2, 3].map(function (k) { return i("img/theraflu/tip-0" + k + ".webp", 1080, 1350); }),
        [4, 5].map(function (k) { return i("img/theraflu/tip-0" + k + ".webp", 1080, 1350); })];
      else {
        var bl = blockOf(s, "img"), b = bl && bl.img.split("/")[1];
        var list = bl.m.map(function (c) { return [V12(c[0]) + (bl.img.indexOf("detail-pages/") === 0 ? "?v=2" : ""), c[1], c[2]]; });
        if (DPW[b]) R = [[win(list, 1080, 1350, { cetaphil: 150, dolcegusto: 130, braun: 110 }[b]), i("img/dp/" + b + "-2.webp", DPW[b][0], DPW[b][1])]];
        else R = [list.map(function (c, k) { return win([c], 1080, 1350, [120, 95, 112][k]); })];   // 체레미마카 제품 상세: 창 세 개
      }
      body += sec(id, head(s.h, s.desc) + rows(R));
    });
  } else if (p.slug === "cheremimaka") {
    /* 12/03 예리 "오른쪽 작업물도 피그마처럼 다시 정렬": 피그마 07 Cheremi Maka(26:169) 오른쪽 단 배치·순서·크기·간격 그대로.
       폭·간격은 피그마 오른쪽 단 1340px 기준 비율(%·cqi), 글자 크기만 사이트 토큰 */
    var CF = function (n) { return "img/cmf/" + n + ".webp"; };
    html += '<div class="cf-hero">' + frow([i(V12("cheremimaka/hero"), 1800, 852)], 0, true) + "</div>";
    var d = blockOf(secBy("REBRANDING"), "brand").brand;
    var LG = function (src) { return '<figure class="c2-m" style="aspect-ratio:4346 / 4105"><img src="' + src + '" width="4346" height="4105" alt="' + ALT + '" loading="lazy" decoding="async"></figure>'; };
    var P = function (t) { return "<p>" + flat(t) + "</p>"; };
    /* REBRANDING: 왼쪽 434 = 이전 로고 위·리브랜딩 로고 아래 / 가운데 412 · 오른쪽 412 = OVERVIEW·PROBLEM → LOGO CONCEPT·CORE VALUE → BRAND STORY(두 칸에 걸침) */
    body += fsec("rebranding", fhead("REBRANDING") +
      '<div class="cf-rb"><div class="cf-rb__logos">' + LG("img/cm-logo-eve.svg") + LG("img/cm-logo-cm.svg") + "</div>" +
        flab("OVERVIEW", P(d.overview), "cf-rb__m") + flab("PROBLEM", P(d.problem), "cf-rb__r") +
        flab("LOGO CONCEPT", '<div class="cf-lc"><div><img class="cf-lc__g" src="img/cmf/globe.webp" width="128" height="128" alt="" loading="lazy">' + P(d.logo[0]) + '</div><div><img class="cf-lc__a" src="img/cmf/arc.svg" width="138" height="18" alt="" loading="lazy">' + P(d.logo[1]) + "</div></div>", "cf-rb__m cf-rb__2") +
        flab("CORE VALUE", '<ul class="cf-cv">' + d.core.map(function (c) { return '<li><span class="cf-cv__o"><b>' + esc(c[0]) + "</b></span><span>" + esc(c[1]) + "</span></li>"; }).join("") + "</ul>", "cf-rb__r cf-rb__2") +
        flab("BRAND STORY", '<div class="cf-two">' + d.story.map(P).join("") + "</div>", "cf-rb__s") + "</div>");
    var pk = secBy("PRODUCT PACKAGE");
    body += fsec("product-package", fhead(pk.h, pk.desc) + frows([[i(V12("cheremimaka/package"), 1800, 571)]], 0) +
      '<div class="cf-sub">' + fhead("APPLICATION") + frows([[i(V12("cheremimaka/application"), 1800, 730)]], 0) + "</div>");
    var ph = secBy("BRAND PHOTOGRAPHY"), pc = blockOf(ph, "cols").cols, dsp = blockOf(ph, "display").display;
    var PH = function (r, n) { var a = []; for (var k = 1; k <= n; k++) a.push(i(CF("ph" + r + "-" + k), r < 3 ? 434 : 586, 543)); return a; };
    body += fsec("brand-photography", fhead(ph.h) +
      '<div class="cf-3">' + pc.map(function (c) { return '<div class="cf-3__c"><h3 class="cf-3__h">' + esc(c[0]) + "</h3>" + P(c[1]) + "</div>"; }).join("") + "</div>" +
      '<p class="cf-display">' + esc(dsp) + "</p>" + frows([PH(1, 4), PH(2, 4), PH(3, 3)], 16));
    /* PRODUCT PAGE: 피그마 세 기둥(396, 간격 32) 엇갈린 카드 */
    var PP = [[1, 1187], [2, 793], [3, 855], [4, 707], [5, 897], [6, 1044], [7, 887], [8, 850], [9, 849], [10, 697], [11, 894]];
    var col = function (a) { return '<div class="cf-mas__c">' + a.map(function (k) { return media(i(CF("pp" + k), 530, PP[k - 1][1])); }).join("") + "</div>"; };
    body += fsec("product-page", fhead("PRODUCT PAGE") + '<div class="cf-mas">' + col([1, 2, 3, 4]) + col([5, 6, 7]) + col([8, 9, 10, 11]) + "</div>");
    var wb = secBy("WEB DESIGN");
    body += fsec("web-design", fhead(wb.h, wb.desc) + frows([[i(V12("cheremimaka/web"), 1800, 1177)]], 0));
  } else if (p.slug === "kt-jinro") {
    html += hero("kt-jinro/hero", 1800, 1367) + lead;
    p.sections.filter(function (s) { return s.h; }).forEach(function (s) { var bl = blockOf(s, "img"); body += sec(slugify(s.h), head(s.h, s.desc) + rows([[i(V12(bl.img), bl.w, bl.h)]])); });
  } else if (p.slug === "welcome-kit") {
    html += hero("welcome-kit/hero", 1800, 1013) + lead;
    var wc = blockOf(p.sections[0], "cols").cols, W = function (k) { return i("img/wk-photos/" + k + ".webp", 2000, 1333); };
    body += sec("package", cols(wc.map(function (c) { return { h: c[0], b: paras([c[1]]) }; })) +
      '<div class="c2-rows"><div class="kit" data-kit><div class="kit__pin"><div class="kit__stage"></div></div></div><div class="kit-fb">' + row([i(V12("welcome-kit/structure"), 1800, 577)]) + "</div></div>" +
      rows([[W(1), W(2)], [W(3), W(4), W(5)]]));
  } else if (p.slug === "kt-diary") {
    html += hero("kt-diary/hero", 1340, 1019) + lead;
    body += sec("", rows([[i(V12("kt-diary/board"), 1340, 1272), win([[V12("kt-diary/illustration"), 1340, 3153]], 1340, 1272, 70)],
      [i(V12("kt-diary/calendar"), 1340, 1110), i(V12("kt-diary/pages"), 1340, 1030)]]));
  } else if (p.slug === "event-poster") {
    var PO = [["femi", 1160, 1641], ["tikitaka-1", 1080, 1440], ["tikitaka-2", 1080, 1440]];
    html += '<div class="c2-hero c2-poster"><div class="pst" data-pst>' + PO.map(function (x, k) {
      return '<div class="pst__p" style="aspect-ratio:' + x[1] + " / " + x[2] + '"><div class="pst__in"><img src="img/posters/' + x[0] + '.webp" width="' + x[1] + '" height="' + x[2] + '" alt="' + ALT + '"' + (k ? ' loading="lazy"' : ' fetchpriority="high"') + ' decoding="async"><i class="pst__fx" aria-hidden="true"></i><i class="pst__gl" aria-hidden="true"></i></div></div>';
    }).join("") + "</div></div>" + lead;
    /* 모바일은 합본 대신 이미 잘라 둔 판을 한 줄에 하나씩 */
    var EP = { "event-poster/femi": [["../../v15/img/ep-femi-poster", 805, 1136], ["../../v15/img/ep-femi-tickets", 1065, 1136]], "event-poster/standup-1": [["strip/event-poster-standup-1-1", 893, 1187], ["strip/event-poster-standup-1-2", 890, 1187]], "event-poster/standup-2": [["strip/event-poster-standup-2-1", 861, 1187], ["strip/event-poster-standup-2-2", 892, 1187]] };
    p.sections.forEach(function (s) {
      var R = [];
      s.blocks.filter(function (b) { return b.img; }).forEach(function (bl) {
        if (MOB && EP[bl.img]) EP[bl.img].forEach(function (c) { R.push([i(V12(c[0]), c[1], c[2])]); });
        else R.push([i(V12(bl.img), bl.w, bl.h)]);
      });
      body += sec("", head(s.h, s.desc) + rows(R));
    });
  }
  html += body;

  /* ── 다음 프로젝트: 모바일은 왼쪽 단이 위로 올라가므로 끝에 한 번 더 ── */
  html += nextBtn("c3-next--end");
  html = '<div class="c3">' + side + '<div class="c3-main">' + html + "</div></div>";
  cs.innerHTML = html;

  /* 주소의 #브랜드로 바로 */
  var tgt = location.hash && document.getElementById(location.hash.slice(1));
  if (tgt) { var jump = function () { scrollTo({ top: tgt.getBoundingClientRect().top + scrollY - 24, behavior: "instant" }); }; requestAnimationFrame(jump); addEventListener("load", function () { setTimeout(jump, 60); }); }

  /* ── 동작 ── */
  /* 왼쪽 단 고정: 화면보다 길면(작은 노트북 등) 끝까지 내려간 뒤 아래쪽에 붙는다 */
  var sd = cs.querySelector(".c3-side");
  var fitSide = function () {
    if (!sd) return;
    sd.style.top = Math.min(0, innerHeight - sd.offsetHeight) + "px";
  };
  fitSide(); addEventListener("resize", fitSide); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSide);
  var io = "IntersectionObserver" in window;
  /* 영상: 화면 근처에서 받고, 화면 안에서만 재생 */
  var vids = [].slice.call(cs.querySelectorAll("video[data-src]"));
  var load = function (vd) { if (vd.dataset.on) return; vd.dataset.on = 1; vd.poster = vd.dataset.poster; vd.src = vd.dataset.src; vd.preload = "auto"; };
  if (io) {
    var near = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { load(e.target); near.unobserve(e.target); } }); }, { rootMargin: "900px 0px" });
    var see = new IntersectionObserver(function (es) { es.forEach(function (e) { var vd = e.target; if (e.isIntersecting) { load(vd); var pr = vd.play(); if (pr && pr.catch) pr.catch(function () {}); } else vd.pause(); }); }, { threshold: 0.15 });
    vids.forEach(function (vd) { near.observe(vd); see.observe(vd); });
  } else vids.forEach(function (vd) { load(vd); vd.autoplay = true; });
  /* 흐르는 창: 화면 밖에서는 멈춤 */
  if (io) { var wio = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("is-run", e.isIntersecting); }); }); cs.querySelectorAll(".c2-win").forEach(function (w) { wio.observe(w); }); }
  else cs.querySelectorAll(".c2-win").forEach(function (w) { w.classList.add("is-run"); });
  /* 첫 화면 아래 이미지만 다 읽힌 뒤 살짝 페이드(첫 화면은 바로) */
  var vh = innerHeight;
  cs.querySelectorAll(".c2-m img").forEach(function (im) {
    if (im.closest(".c2-hero") || im.getBoundingClientRect().top < vh) return;
    im.classList.add("c2-fi");
    var on = function () { im.classList.add("c2-ld"); };
    if (im.complete && im.naturalWidth) on(); else { im.addEventListener("load", on, { once: true }); im.addEventListener("error", on, { once: true }); }
  });
  /* 메뉴: 내려갈 때 숨고 올릴 때 보임 */
  /* 홈 표지와 같은 첫 화면: 메뉴는 숨겼다가 화면 70%를 지나면 나온다(대표 이미지를 덮지 않게) */
  var dock0 = document.querySelector(".dock");
  if (dock0) { document.body.classList.add("has-cover"); var dk = function () { dock0.classList.toggle("show", scrollY > innerHeight * 0.7); }; addEventListener("scroll", dk, { passive: true }); dk(); }
  var dock = document.querySelector(".dock"), ly = scrollY;
  if (dock) addEventListener("scroll", function () {
    var y = scrollY, end = y + innerHeight >= document.documentElement.scrollHeight - 4;
    if (Math.abs(y - ly) < 6) return;
    dock.classList.toggle("dock--off", y > ly && y > 160 && !end); ly = y;
  }, { passive: true });
})();
