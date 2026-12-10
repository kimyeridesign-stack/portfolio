/* 상세 페이지 v2(12/02 예리: "보이는 방식이 희안" → 스튜디오식 구성). 규칙: qa/case-v2/spec.md
   12단 그리드, 큰 제목·섹션 이름은 1번 칸, 읽는 글은 전부 7번 칸. 이미지는 판·테두리·둥근 모서리 없이 바탕 위에 바로,
   행은 전체 / 2분할 / 3분할 / 세로형 4분할뿐. 한 행은 같은 높이, 칸 폭은 각 이미지 가로세로비만큼(잘림 없음), 이미지 사이 간격은 --g 한 값.
   글과 숫자는 ../../assets/js/data.js(피그마 원문) 그대로. 홈은 이 파일을 쓰지 않는다. */
(function () {
  var cs = document.querySelector("[data-cv2]");
  if (!cs) return;
  var P = window.PROJECTS || [], IMG = "../v12/img/";
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var flat = function (s) { return esc(s).replace(/\s*\n\s*/g, " ").replace(/\|\|\s*/g, ' <br class="br-s">').replace(/\|\s*/g, ' <br class="br-l">'); };   /* 12/10 예리 "문장 단위로 끊어서": data.js에서 || = 문장 끝 줄바꿈, | = PC 줄바꿈(폰에선 m.css가 숨김) */
  var keep = function (v) { var a = flat(v).split(" · "); return a.map(function (t, i) { return '<span class="nw">' + t + (i < a.length - 1 ? "\u00a0·" : "") + "</span>"; }).join(" "); };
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
  var win = function (list, w, h, sec, once) { return { t: "w", list: list, w: w, h: h, sec: sec || 110, once: once }; };
  var V12 = function (s) { return IMG + s + ".webp"; };
  var S = function (s) { return IMG + "strip/s-" + s + ".webp"; };

  var media = function (m, first) {
    var ar = m.w + " / " + m.h + ";--a:" + (m.w / m.h).toFixed(4), lazy = first ? ' fetchpriority="high"' : ' loading="lazy"';
    if (m.t === "sp") return '<div class="c2-m c2-sp" style="aspect-ratio:' + ar + '" aria-hidden="true"></div>';
    if (m.t === "n") return '<figure class="c2-m cf-board" style="--a:' + (m.w / m.h).toFixed(4) + '"><img src="' + m.src + '" width="' + m.w + '" height="' + m.h + '" alt="' + ALT + '"' + lazy + ' decoding="async"><div class="cf-note"><h3>' + esc(m.h3) + "</h3><p>" + esc(m.p) + "</p></div></figure>";
    if (m.t === "h") return '<figure class="c2-m ' + m.cls + '" style="aspect-ratio:' + ar + '">' + m.html + "</figure>";
    if (m.t === "i") return '<figure class="c2-m" style="aspect-ratio:' + ar + '"><img src="' + m.src + '" width="' + m.w + '" height="' + m.h + '" alt="' + ALT + '"' + lazy + ' decoding="async"></figure>';
    if (m.t === "v") return '<figure class="c2-m" style="aspect-ratio:' + ar + '"><video muted loop playsinline preload="none" width="' + m.w + '" height="' + m.h + '" data-poster="' + m.poster + '" data-src="' + m.src + '"></video></figure>';
    var set = m.list.map(function (x) { return '<img src="' + x[0] + '" width="' + x[1] + '" height="' + x[2] + '" alt="' + ALT + '" loading="lazy" decoding="async">'; }).join("");
    /* once: 한 장을 끝까지 내려간 뒤 되감기 없이 바로 맨 위부터 다시(12/05 예리, 삼성 아티클) */
    if (m.once) { var colH = m.list.reduce(function (t, x) { return t + x[2] / x[1]; }, 0), end = -(1 - (m.h / m.w) / colH) * 100;
      return '<figure class="c2-m c2-win c2-win--once" style="aspect-ratio:' + ar + '"><div class="c2-win__col" style="--t:' + m.sec + "s;--end:" + end.toFixed(3) + '%">' + set + "</div></figure>"; }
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
  /* 캐러셀(피그마 carousel 인스턴스): 흰 원 + 가는 짙은 회색 꺾쇠, 첫 장은 다음만·마지막 장은 이전만·중간은 둘 다 */
  var chev = function (d) { return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + (d < 0 ? "M10 3 L5 8 L10 13" : "M6 3 L11 8 L6 13") + '"/></svg>'; };
  /* 갤럭시 폰 틀(예리 12/03 "피그마는 폰 프레임이 있는데 여긴 없어", 예전에 만든 SVG 틀): 화면 자리 21,89 ~ 639,1279 / 664×1380 */
  var PH = function (inner) { return '<div class="cf-ph"><div class="cf-ph__s">' + inner + '</div><img class="cf-ph__f" src="img/samsung/galaxy-frame.svg" width="664" height="1380" alt="" aria-hidden="true"></div>'; };
  var car = function (items, w, h) {
    return '<figure class="c2-m cf-car" style="aspect-ratio:' + w + " / " + h + ";--a:" + (w / h).toFixed(4) + '"><div class="cf-car__t">' + items.map(function (m) { return media(m); }).join("") + "</div>" +
      '<button class="arrow cf-car__b cf-car__b--p" type="button" aria-label="이전" hidden>' + chev(-1) + '</button><button class="arrow cf-car__b cf-car__b--n" type="button" aria-label="다음">' + chev(1) + "</button></figure>";
  };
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
  var LAST = idx === P.length - 1; /* 피그마: 마지막 작업은 Back to works */
  /* 12/03 예리 C안(레퍼 Koto "Next up" + L+L 2px 선): 옆 단 = 2px 선 + NEXT PROJECT 줄 + 다음 작업 이름(세리프, 글자에 붙은 민트), 페이지 끝 = 같은 문법의 큰 판(제목·부제·대표 사진) */
  var NX_HREF = LAST ? "index.html#work" : "case.html?p=" + next.slug;
  var NX_LAB = LAST ? "BACK TO WORKS" : "NEXT PROJECT";
  var NX_ARW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8.5 7H17v8.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  /* 12/03 예리 "썸네일 더 예쁜 컷": 진로·웰컴키트·다이어리 대표 컷은 플래너리 포폴 PDF 원본 고화질 사진(img/hero). 체레미마카는 원래 컷 유지 */
  var HERO = { "kt-jinro": ["img/hero/kt-jinro", "50% 55%"], "welcome-kit": ["img/hero/welcome-kit", "99% 50%"], "kt-diary": ["img/hero/kt-diary", "62% 50%"], "cj-the-market": ["img/cj/hero-bb", "50% 50%"], "cheremimaka": ["img/hero/cheremimaka-next", "50% 52%"], "olive-young": ["img/oy/thumb", "50% 50%"] };
  var NX_H = !LAST && HERO[next.slug];
  /* 12/05 예리 "모든 박스는 가운데, 꽉 차 보이게": PC 4:5 칸은 피사체를 가운데로 다시 자른 컷(img/thumb/nx-*) */
  var NX_FIT = { "kt-jinro": 1, "kt-diary": 1, "cj-the-market": 1 };
  if (!LAST && !MOB && NX_FIT[next.slug]) NX_H = ["img/thumb/nx-" + next.slug, "50% 50%"];
  var NX_IMG = LAST ? "" : (next.slug === "digital-design" ? "img/dp/cetaphil-1.webp" : NX_H ? NX_H[0] + ".webp?v=5" : V12(next.slug + "/hero"));
  var nextBtn = function (cls) {
    var row = '<span class="nx__row"><span>' + NX_LAB + "</span>" + NX_ARW + "</span>";
    if (cls === "c3-next--side") return '<a class="nx nx--side c3-next--side" href="' + NX_HREF + '">' + row + (LAST ? "" : '<span class="nx__t"><span>' + esc(next.row.title) + "</span></span>") + "</a>";
    var t = LAST ? "<span>Back to works</span>" : next.title.split("\n").map(function (l) { return "<span>" + esc(l) + "</span>"; }).join("");
    return '<a class="nxc' + (LAST ? " nxc--last" : "") + '" href="' + NX_HREF + '">' + row + '<span class="nxc__txt"><span class="nx__t">' + t + "</span>" +       /* 12/05 예리(예나 "클릭되는 건지 모르겠다"): 눌러서 넘어간다는 게 보이는 직각 버튼. 카드 전체가 링크인 건 그대로 */
      '<span class="nxc__go">' + (LAST ? "Back to Works" : "View Project") + NX_ARW + "</span></span>" +
      (NX_IMG ? '<span class="nxc__im"><img src="' + NX_IMG + '"' + (NX_H ? ' style="object-position:' + NX_H[1] + '"' : "") + ' alt="" loading="lazy" decoding="async"></span>' : "") + "</a>";
  };
  /* 정보 카드 = 제품 정보 라벨(12/03 예리 레퍼 3장: 책 정보 라벨 "디자인과 도덕", 영양성분표, HANNI 영수증).
     레퍼 문법: 굵은 산세리프 제목(클라이언트) → 굵은 검정 띠로 덩어리 구획 → 라벨 왼쪽 굵게 · 값 오른쪽 끝, 줄 사이 가는 실선
     → 기여도는 영양표 "Calories 30"처럼 굵은 큰 줄 → 역할은 들여쓴 하위 줄 → 요약·결과는 표 아래 각주 글. 종이는 연노랑 한 색(--label, 예리 12/03 선택) */
  var rcpt = function (L, sum, res) {
    var g = function (k) { return L.filter(function (r) { return r[0] === k; })[0]; };
    var cl = g("CLIENT"), ty = g("TYPE"), pe = g("PERIOD"), co = g("CONTRIBUTION"), ro = g("ROLE");
    var cm = co ? String(co[1]).match(/^(\d+%)\s*\((.*)\)$/) : null;
    var parts = ro ? String(ro[1]).replace(/\s*\n\s*/g, " ").split(/\s*·\s*/).filter(Boolean) : [];
    var row = function (k, v, c) { return '<li' + (c ? ' class="' + c + '"' : "") + "><span>" + k + "</span><b>" + v + "</b></li>"; };
    var cap = function (k) { return esc(k.charAt(0) + k.slice(1).toLowerCase()); };
    return '<div class="rc rc--n rc--a"><div class="rc__p">' +
      (cl ? '<p class="rc__t' + (String(cl[1]).length > 14 ? " is-long" : "") + '"><span>' + keep(cl[1]) + "</span></p>" : "") +
      '<p class="rc__sub">' + esc(p.row && p.row.cat || "") + "</p>" +
      '<ul class="rc__l">' + (pe ? row(cap(pe[0]), esc(pe[1])) : "") + (ty ? row(cap(ty[0]), keep(ty[1])) : "") + "</ul>" +
      (co ? '<ul class="rc__l rc__l--big">' + row(cap(co[0]), "<i>" + esc(cm ? cm[1] : co[1]) + "</i>") + "</ul>" + (cm ? '<ul class="rc__l">' + cm[2].split("+").map(function (t) { return row(esc(t), "", "is-in"); }).join("") + "</ul>" : "") : "") +
      (parts.length ? '<ul class="rc__l rc__l--sec">' + row(cap(ro[0]), "") + parts.map(function (t) { return row(esc(t), "", "is-in"); }).join("") + "</ul>" : "") +
      '<div class="rc__note">' + [["Summary", sum], ["Result", res]].filter(function (r) { return r[1]; }).map(function (r) { return "<p><b>" + r[0] + "</b> " + flat(r[1]) + "</p>"; }).join("") + "</div>" +
      "</div></div>";
  };
  var side = '<aside class="c3-side"><div class="c3-side__in"><h1 class="c2-title">' + p.title.split("\n").map(function (l) { return "<span>" + esc(l) + "</span>"; }).join("") + '</h1><p class="c2-kor">' + esc(p.kor) + "</p>" +
    rcpt(p.info.filter(function (r) { return !/^\d{1,2}$/.test(r[1]); }), p.summary, p.result) +
    nextBtn("c3-next--side") + "</div></aside>";
  var html = "";
  var hero = function (src, w, h) { var hm = MOB && /\/hero$/.test(src) ? src + "-m" : src; return '<div class="c2-hero">' + rows([[i(V12(hm), w, h)]], true) + "</div>"; };
  var lead = "";   /* 요약·결과는 왼쪽 단으로 옮김 */

  /* ── 프로젝트별 구성 ── */
  var body = "";
  if (p.slug === "digital-design") {
    /* 피그마 04 Social Content(26:344) + 05 Detail Pages(27:274) 오른쪽 단 그대로. 맨 위 대표 줄 없이 바로 첫 섹션 */
    var SM = function (n) { return "img/samsung/" + n; };
    html += '<div class="cf-hero">' + frow([i(MOB ? "img/hero/digital-design-crocs-m.webp?v=2" : "img/hero/digital-design-crocs.webp?v=2", MOB ? 1400 : 3200, MOB ? 926 : 1800)], 0, true) + "</div>";
    var DP = { "CETAPHIL": "cetaphil", "DOLCE GUSTO": "dolcegusto", "BRAUN × MONAMI": "braun" };
    p.sections.forEach(function (s) {
      var id = slugify(s.h), B = "";
      if (s.h === "ABBVIE")   /* 릴스 436×775 세 장(간격 16, 머리에서 48) → 3:4 캐러셀 세 개 */
        B = '<div class="cf-gap48">' + frows([[v(IMG + "video/abbvie-reel-1.mp4", IMG + "video/abbvie-reel-1-poster.webp", 720, 1280), v(IMG + "video/abbvie-reel-2.mp4", IMG + "video/abbvie-reel-2-poster.webp", 720, 1280), v(IMG + "video/abbvie-reel-3.mp4", IMG + "video/abbvie-reel-3-poster.webp", 720, 1280)]], 16) + "</div>" +
          '<div class="cf-row c2-row" style="--fg:1.194%;margin-top:1.194%">' + [1, 2, 3].map(function (k) { return car([i(S("abbvie-c" + k + "-1"), 1080, 1440), i(S("abbvie-c" + k + "-2"), 1080, 1440)], 1080, 1440); }).join("") + "</div>";
      else if (s.h === "SAMSUNG MEMBERS")   /* 왼쪽 662 = 팁 캐러셀, 가운데 세로선, 오른쪽 662 = 기사(335폭) 안에서 흐름 */
        B = '<div class="cf-sam"><div class="cf-sam__l">' + PH(car([i(SM("tip-cover.webp"), 720, 1389), v(SM("tip-3.mp4"), SM("tip-3.webp"), 720, 1389), v(SM("tip-4.mp4"), SM("tip-4.webp"), 720, 1389), i(SM("tip-5.webp"), 720, 1389), i(SM("tip-6.webp"), 720, 1389), i(SM("tip-7.webp"), 720, 1389)], 720, 1389)) +
          '</div><i class="cf-sam__d" aria-hidden="true"></i><div class="cf-sam__r">' + PH(media(win([[SM("article.webp"), 635, 8000]], 335, 730, 40, 1))) + "</div></div>";
      else if (s.h === "CROCS")   /* 248(릴스) 442 354 248(릴스) / 326 408 230 328, 간격 16. 12/05 예리: crocs-7 정지컷 자리 = 마르디콜라보 Day and night switch 영상 */
        B = frows([[v("img/crocs/put-finger.mp4", "img/crocs/put-finger.webp", 720, 1280), i(S("crocs-2"), 1080, 1080), i(S("crocs-3"), 1080, 1350), v("img/crocs/calling-friends.mp4", "img/crocs/calling-friends.webp", 720, 1280)],
          [i(S("crocs-5"), 1080, 1350), i(S("crocs-6"), 1080, 1080), v("img/crocs/day-night.mp4", "img/crocs/day-night.webp", 720, 1280), i(S("crocs-8"), 1080, 1350)]], 16);
      else if (s.h === "THERAFLU")   /* 릴스 427×569 두 개 + 454×569 캐러셀 */
        B = '<div class="cf-gap48"><div class="cf-row c2-row" style="--fg:1.194%">' + media(v(IMG + "video/theraflu-reel-1.mp4", IMG + "video/theraflu-reel-1-poster.webp", 720, 960)) + media(v(IMG + "video/theraflu-reel.mp4", IMG + "video/theraflu-reel-poster.webp", 720, 960)) + media(v(IMG + "video/theraflu-reel-3.mp4?v=2", IMG + "video/theraflu-reel-3-poster.webp?v=2", 1080, 1920)) +   /* 12/05 예리 "테라플루도 넣어줘": 10월 social 2차(로고 추가) 원본 1080×1920 */
          car([1, 2, 3, 4, 5].map(function (k) { return i("img/theraflu/tip-0" + k + ".webp", 1080, 1350); }), 1080, 1350) + "</div></div>";
      else if (DP[s.h]) {   /* 상세페이지: 피그마 세 기둥(396, 간격 32), 기둥마다 이어 붙인 긴 원본 한 장 */
        var bl = blockOf(s, "img");
        /* 원래 GIF 자리(12/05 예리 출고 원본): 기둥 위 같은 자리에 mp4를 겹쳐 움직이게. [파일, 위%, 높이%] = 출고 GIF의 기둥 안 y / 기둥 높이(1280px 기준) */
        var GIF = {
          "detail-pages/cetaphil-m1": [["cetaphil-g2", 2784, 1222], ["cetaphil-g3", 4006, 732]],
          "detail-pages/cetaphil-m2": [["cetaphil-g5", 9654 - 7373, 1108], ["cetaphil-g7", 12896 - 7373, 454]],
          "detail-pages/cetaphil-m3": [["cetaphil-g9", 14616 - 13619, 750]]
        };
        B = '<div class="cf-mas">' + bl.m.map(function (c) {
          var f = media(i(V12(c[0]) + (/braun/.test(c[0]) ? "?v=4" : "?v=3"), c[1], c[2])), g = GIF[c[0]];
          if (g) f = f.replace("</figure>", g.map(function (x) { return '<video class="c2-ov" muted loop playsinline preload="none" aria-hidden="true" data-poster="" data-src="img/dp/' + x[0] + '.mp4" style="top:' + (x[1] / c[2] * 100).toFixed(4) + "%;height:" + (x[2] / c[2] * 100).toFixed(4) + '%"></video>'; }).join("") + "</figure>");
          return '<div class="cf-mas__c">' + f + "</div>";
        }).join("") + "</div>";
      } else return;   /* 체레미마카 제품 상세는 피그마처럼 체레미마카 페이지에만 */
      body += fsec(id, fhead(s.h, s.desc) + B);
    });
  } else if (p.slug === "cheremimaka") {
    /* 12/03 예리 "오른쪽 작업물도 피그마처럼 다시 정렬": 피그마 07 Cheremi Maka(26:169) 오른쪽 단 배치·순서·크기·간격 그대로.
       폭·간격은 피그마 오른쪽 단 1340px 기준 비율(%·cqi), 글자 크기만 사이트 토큰 */
    var CF = function (n) { return "img/cmf/" + n + ".webp"; };
    html += '<div class="cf-hero">' + frow([i(V12("cheremimaka/hero") + "?v=2", 1920, 1080)], 0, true) + "</div>";
    var d = blockOf(secBy("REBRANDING"), "brand").brand;
    var LG = function (src) { return '<figure class="c2-m" style="aspect-ratio:4346 / 4105"><img src="' + src + '" width="4346" height="4105" alt="' + ALT + '" loading="lazy" decoding="async"></figure>'; };
    var P = function (t) { return "<p>" + flat(t) + "</p>"; };
    /* REBRANDING: 왼쪽 434 = 이전 로고 위·리브랜딩 로고 아래 / 가운데 412 · 오른쪽 412 = OVERVIEW·PROBLEM → LOGO CONCEPT·CORE VALUE → BRAND STORY(두 칸에 걸침) */
    body += fsec("rebranding", fhead("REBRANDING") +
      '<div class="cf-rb"><div class="cf-rb__logos">' + LG("img/cm-logo-eve.svg?v=2") + LG("img/cm-logo-cm.svg?v=2") + "</div>" +
        flab("OVERVIEW", P(d.overview), "cf-rb__m") + flab("PROBLEM", P(d.problem), "cf-rb__r") +
        flab("LOGO CONCEPT", '<div class="cf-lc"><div><img class="cf-lc__g" src="img/cmf/globe-hd.webp" width="640" height="640" alt="" loading="lazy">' + P(d.logo[0]) + '</div><div><img class="cf-lc__a" src="img/cmf/arc.svg" width="138" height="18" alt="" loading="lazy">' + P(d.logo[1]) + "</div></div>", "cf-rb__m cf-rb__2") +
        flab("CORE VALUE", '<ul class="cf-cv">' + d.core.map(function (c) { return '<li><span class="cf-cv__o"><b>' + esc(c[0]) + "</b></span><span>" + esc(c[1]) + "</span></li>"; }).join("") + "</ul>", "cf-rb__r cf-rb__2") +
        flab("BRAND STORY", '<div class="cf-two">' + d.story.map(P).join("") + "</div>", "cf-rb__s") + "</div>");
    /* BRAND GUIDE(12/03 예리 승인 "브랜드를 처음부터 끝까지"): 글·숫자는 CHEREMIMAKA_Brand guide.pdf(2022) 원문 그대로, 로고·엠블럼·패턴은 가이드 PDF 벡터를 그대로 뽑은 SVG(img/cmg) */
    var G = function (n) { return "img/cmg/" + n; };
    var PATSVG = (function () {
      /* 12/05: 가이드 32쪽 패턴 판을 직접 그린 SVG(직각 판·진짜 글자). 원래 PDF 추출 SVG는 feImage 합성이라 사파리·파이어폭스에서 통째로 안 보였음 */
      var CR = "#F0E8E1", TP = "#D3C7C2", BR = "#98705B", NV = "#02252D", LN = "#2A2822";
      var f = function (v) { return Math.round(v * 100) / 100; };
      var rr = function (x, y, w, h, r, c) { return '<path fill="' + c + '" d="M' + f(x) + " " + f(y) + "H" + f(x + w - r) + "A" + r + " " + r + " 0 0 1 " + f(x + w) + " " + f(y + r) + "V" + f(y + h) + "H" + f(x) + 'Z"/>'; };
      var re = function (x, y, w, h, c) { return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="' + c + '"/>'; };
      var qc = function (x, b, r, c) { return '<path fill="' + c + '" d="M' + f(x) + " " + f(b - r) + "A" + r + " " + r + " 0 0 1 " + f(x + r) + " " + f(b) + "H" + f(x) + 'Z"/>'; };
      var T = {
        A: function (t) { var x = t[0], y = t[1], w = t[2], h = t[3], b = y + h, bt = 97.25, r = 64.75, dx = Math.sqrt(r * r - (b - bt) * (b - bt));
          return re(x, y, w, h, CR) + rr(x, y, w, h, t[4], TP) + re(x, bt, w, b - bt, BR) + qc(x, b, r, BR) + '<path fill="' + NV + '" d="M' + f(x) + " " + bt + "H" + f(x + dx) + "A" + r + " " + r + " 0 0 1 " + f(x + r) + " " + f(b) + "H" + f(x) + 'Z"/>'; },
        B: function (t) { var x = t[0], y = t[1], w = t[2], h = t[3];
          return re(x, y, w, h, CR) + rr(x, y + t[5], w - t[4], h - t[5], t[6], TP) + qc(x, y + h, t[7], BR); },
        C: function (t) { var x = t[0], y = t[1], w = t[2], h = t[3], bt = t[4];
          var r = t[5]; return re(x, y, w, bt - y, CR) + '<path fill="' + BR + '" d="M' + f(x + w - r) + " " + f(y) + "H" + f(x + w) + "V" + f(y + r) + "A" + r + " " + r + " 0 0 0 " + f(x + w - r) + " " + f(y) + 'Z"/>' + re(x, bt, w, y + h - bt, TP) + qc(x, y + h, t[6], BR); }
      };
      var D = {
        A: { t: [[16, 37, 92.75, 92.75, 48.5], [201, 2.25, 92.5, 127.5, 48.3], [379.25, 50, 118.75, 79.75, 42.2]], g: "M195 62.5H270V136.5M373 62.5H446.5V136.5", up: [44.5, 5], rt: [135.5, 456.5, 496], dy: 85,
          l: [["확장가능", 187.5, 24, 1], ["고정영역", 187.5, 99.5, 1], ["고정영역", 364.5, 99.5, 1], ["확장가능", 469, 144.5, 0]] },
        B: { t: [[13.75, 37.75, 92.5, 92.5, 13.25, 14.5, 30, 52.4], [201, 3, 92.5, 127.25, 13.25, 17.75, 32, 70.9], [379.25, 50.75, 118.75, 79.5, 13, 14.75, 33, 37.75]], g: "M195 56H275V135.5H195M373 92.25H415V136.25H373", up: [44, 4.5], rt: [135.25, 426, 465.5], dy: 92,
          l: [["확장가능", 187.5, 23.5, 1], ["크기조정 가능", 187.5, 99, 1], ["크기조정 가능", 369, 114.5, 1], ["확장가능", 439, 144.5, 0]] },
        C: { t: [[15.5, 38.5, 92.5, 92.75, 85.25, 48.3, 46], [201.5, 4, 92.75, 127.25, 85.25, 48.3, 46], [379, 51, 118.5, 80.25, 91.25, 42, 40]], g: "M195 81.25H251V136.25H195M372 86.25H423V137H372", up: [46, 7], rt: [137, 429.5, 468.5], dy: 90.5,
          l: [["확장가능", 187.5, 23, 1], ["고정영역", 187.5, 110.5, 1], ["고정영역", 364.5, 110.5, 1], ["확장가능", 442, 146.5, 0]] }
      };
      return function (k, cls) {
                /* 12/05 예리 "더 좁혀줘, 각 height의 align center": 칸 사이를 SH씩 더 당기고, 줄마다 가장 큰 도식의 세로 가운데에 나머지 도식을 맞춤(주석·가이드선도 같이 이동). "그리드 맞춰줘": 첫 도식 왼쪽 변을 서체 판 2번째 단 시작선에 딱 붙임(줄마다 같은 x) */
        var d = D[k], u = d.up, a = d.rt, s = "", SH = 28;
        var cy = d.t.map(function (t) { return t[1] + t[3] / 2; }), top = Math.min.apply(null, cy);
        var mv = function (n, x) { var dx = n ? -SH * n : 14 - d.t[0][0], dy = top - cy[n]; return dx || dy ? '<g transform="translate(' + dx + " " + f(dy) + ')">' + x + "</g>" : x; };
        /* 12/05 예리 "확장 라인 더 예쁘게": 투박한 꺾쇠·굵은 화살표 → 도면식 표기. 고정·크기조정 영역 = 1px 점선 사각형, 확장 = 도식 옆 가는 치수선(시작 눈금 + 작은 화살촉), 라벨은 작게 선 가운데 옆에 */
        var ln = function (dd, ds) { return '<path fill="none" stroke="' + LN + '" stroke-width="1" vector-effect="non-scaling-stroke"' + (ds ? ' stroke-dasharray="3 2"' : "") + ' d="' + dd + '"/>'; };
        var tx = function (x, y, w, an) { return '<text x="' + f(x) + '" y="' + f(y) + '" dominant-baseline="central" text-anchor="' + an + '">' + w + "</text>"; };
        var rg = d.g.split("M").filter(Boolean).map(function (g) { return g.match(/[\d.]+/g).map(Number); });
        d.t.forEach(function (t, n) { s += mv(n, T[k](t)); });
        [1, 2].forEach(function (n) {
          var t = d.t[n], x = t[0], y = t[1], w = t[2], b = t[1] + t[3], r = rg[n - 1], ry = r[1], rx = Math.min(r[2], x + w), o = "";
          o += ln("M" + f(x) + " " + f(ry) + "H" + f(rx) + "V" + f(b) + "H" + f(x) + "Z", 1);
          o += tx(x - 5, (ry + b) / 2, d.l[n === 1 ? 1 : 2][0], "end");
          if (n === 1) { var vx = x - 5;
            o += ln("M" + (vx - 1.6) + " " + f(ry) + "H" + (vx + 1.6) + "M" + vx + " " + f(ry) + "V" + f(y) + "M" + (vx - 1.4) + " " + f(y + 2.2) + "L" + vx + " " + f(y) + "L" + (vx + 1.4) + " " + f(y + 2.2));
            o += tx(vx - 3.5, (y + ry) / 2, d.l[0][0], "end");
          } else { var hy = b + 5, ex = x + w;
            o += ln("M" + f(rx) + " " + (hy - 1.6) + "V" + (hy + 1.6) + "M" + f(rx) + " " + hy + "H" + f(ex) + "M" + f(ex - 2.2) + " " + (hy - 1.4) + "L" + f(ex) + " " + hy + "L" + f(ex - 2.2) + " " + (hy + 1.4));
            o += tx((rx + ex) / 2, hy + 6, d.l[3][0], "middle");
          }
          s += mv(n, '<g fill="' + LN + '" font-size="6.2" letter-spacing="-.1">' + o + "</g>");
        });
        return '<svg class="' + cls + '" viewBox="14 0 429 152" role="img" aria-label="pattern ' + k + '">' + s + "</svg>";
      };
    })();
    var GI = function (n, w, h, cls) { return '<img' + (cls ? ' class="' + cls + '"' : "") + ' src="' + G(n) + '" width="' + w + '" height="' + h + '" alt="" loading="lazy" decoding="async">'; };
    {
      /* A안 v2(12/03 예리 "레퍼보다 구림" → Koto Index Press 정체성 판처럼): 칸 사이 좁게, 칸마다 큰 것 하나 + 왼쪽 위 작은 이름표. 색은 가이드 8색만 */
      var ST = [["WHY", "더\u00a0나은 성(性)이 모든 사람에게 당연한 세상을 만들기 위해"], ["HOW", "Inclusive, Healthy, Refined한 방식으로 성의 지속가능성을 실현하는"], ["WHAT", "섹슈얼 헬스케어 브랜드입니다."]];
      var TY = [["Korean", "ko", 128, 74, 200, 45], ["English", "en", 124, 68, 260, 45]];
      var PAL = [["Primary Color", 2, [["Pantone 5463 C", "C95 M79 Y71 K53|R2 G38 B45", "#02262D", 1, "해가 진 뒤의 깊은 바다. 브랜드의 목소리가 가장 낮고 단단해지는 색입니다."], ["Pantone 7614 C", "C47 M60 Y64 K2|R152 G112 B91", "#98705B", 1, "햇볕에 데워진 흙과 맨살. 몸과 지구가 같은 결이라는 이야기를 담았습니다."]]],
        ["Accent Color", 2, [["Pantone 2436 C", "C40 M78 Y76 K4|R164 G81 B64", "#A45140", 1, "속에서 도는 체온. 꼭 필요한 순간에만 짚는 강조색입니다."], ["Pantone Black C", "C78 M75 Y78 K54|R42 G40 B34", "#2A2822", 1, "군더더기 없이 정리하는 마지막 한 획."]]],
        ["Essential Color", 1, [["Pantone 434 C", "C20 M22 Y21 K0|R211 G199 B194", "#D3C7C2", 0, "어떤 피부색과도 다투지 않는, 포용의 바탕색."]]],
        ["Sub Color", 1, [[["Pantone 482 C 40%", "C7 M10 Y11 K0|R240 G232 B225", "#F0E8E1", 0, "맨살에 닿는 듯한 온기."], ["Pantone|warm gray 1 C 40%", "C8 M7 Y8 K0|R238 G236 B234", "#EEECEA", 0, "숨 쉴 틈을 만드는 여백."], ["White", "C0 M0 Y0 K0|R255 G255 B255", "#FFFFFF", 0, "있는 그대로, 본연의 색."]]], 1]];
      var T = function (cls, st, lab, inner) { return '<div class="bg-t ' + cls + '"' + (st ? ' style="' + st + '"' : "") + ">" + (lab ? '<span class="bg-l">' + esc(lab) + "</span>" : "") + inner + "</div>"; };
      body += fsec("brand-guide", fhead("BRAND GUIDE") + '<div class="bg-grid">' +
        T("bg-t--hero", "--c:#02262D;--i:#EEECEA", "Logo + Tagline", GI("logo-sig-lt.svg", 303, 20, "bg-sig")) +
        T("bg-t--emb", "--c:#98705B;--i:#F0E8E1", "Emblem", GI("emblem-lt.svg", 77, 76, "bg-emb")) +
        T("bg-t--st", "", "Brand statement", '<dl class="bg-st">' + ST.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("") + "</dl>") +
        /* 12/05 예리 "원본 PDF가 더 멋져": 가이드 27·29쪽 서체 표(Korean/English/For web 줄 + 굵기 사다리)와 23쪽 컬러 표(그룹 이름·CMYK/RGB/HEX·10% 틴트 9단)를 그 판짜기대로. 서체 견본은 PDF 글자를 윤곽선 SVG로 뽑은 것(img/cmg/ty-*) */
        T("bg-type", "--c:#FFFFFF", "Typography", '<div class="bg-ty">' +
          '<p class="bg-ty__d">패키지, 온·오프라인 광고물, 명함 등 주요 홍보물 디자인에는 윤고딕 705와 Gilroy를 사용하고, 웹 전용\u00a0서체 필요 시 Pretendard를 사용합니다.</p>' +
          TY.map(function (r, n) { return '<div class="bg-ty__r' + (n ? "" : " is-first") + '"><b class="bg-ty__k">' + r[0] + "</b>" + GI("ty-" + r[1] + "-spec.svg", r[2], r[3], "bg-ty__s").replace("<img", '<img style="--w:' + r[2] + '"') + GI("ty-" + r[1] + "-wt.svg", r[4], r[5], "bg-ty__w").replace("<img", '<img style="--w:' + r[4] + '"') + "</div>"; }).join("") +
          "</div>") +
        '<div class="bg-pal" data-keepcase><p class="bg-pal__d">경쟁 브랜드가 밝고 쨍한\u00a0색으로 말할 때, 체레미마카는 중\u2060·\u2060저명도와 중\u2060·\u2060저채도의 차분한 색으로 말합니다. 지구와 몸, 그\u00a0사이의 온도를 닮은 여덟 가지 색입니다.</p>' + PAL.map(function (g, gi) { return '<b class="bg-pal__h" style="--gc:' + g[1] + '">' + g[0] + "</b>" + g[2].map(function (c) {
          var sw1 = function (x) { return '<div class="bg-pal__c"' + (x[3] ? " data-dk" : "") + ' style="--c:' + x[2] + '">' + x[0].split("|").map(esc).join("<br>") + "<br>" + x[1].split("|").join("<br>") + "<br>" + x[2] + (x[4] ? '<span class="bg-pal__x">' + esc(x[4]) + "</span>" : "") + "</div>"; };
          return g[3] ? '<div class="bg-pal__s">' + c.map(sw1).join("") + "</div>" : '<div class="bg-pal__col" style="--c:' + c[2] + '">' + sw1(c) + '<ul class="bg-pal__tn" aria-hidden="true">' + [90, 80, 70, 60, 50, 40, 30, 20, 10].map(function (t) { return '<li style="--t:' + t + '%"></li>'; }).join("") + "</ul></div>"; }).join(""); }).join("") + "</div>" +
        /* 12/05 예리 "라인 넣고 점 3개 지워": 서체 판과 같은 줄 문법(첫 줄 2px 검정 여는 선, 줄 사이 dashed), 주석 가이드선 1px, 오른쪽 ··· 삭제. 이전: 12/05 예리 "원래 PDF대로": 가이드 32쪽 Pattern system 판(패턴 A·B·C 줄마다 정사각·세로 확장·가로 확장, 고정영역·확장가능 표시)을 PATSVG로 다시 그림(직각·진짜 글자, 사파리에서도 보이게) */
        T("bg-type bg-pat", "--c:#FFFFFF", "Pattern system", '<div class="bg-ty"><p class="bg-ty__d">아래 3종의 그래픽을 면적에 따라 변형하여 적용할\u00a0수\u00a0있습니다. 모서리\u00a0그래픽\u00a0규칙을 지켜 적용합니다. 로고의 지평선 곡선을 네모 안으로 옮겨\u00a0온\u00a0그래픽이라, 면적이 달라져도 곡선이 시작되는 자리는 지키고 나머지 면만 늘려 패키지 옆면부터 웹 배너까지 같은 표정으로 이어집니다.</p>' +
          [["A", "지평선 위로 떠오르는 지구. 딥\u00a0네이비가 땅을, 곡선이 하늘을 나눕니다."], ["B", "한 겹 감싸 안은 곡선. 사진이나 글을 품는 액자처럼 씁니다."], ["C", "위아래로 마주 보는 두 곡선, 멈추지\u00a0않고 순환하는 흐름."]].map(function (q, n) { var k = q[0]; return '<div class="bg-ty__r bg-pat__r' + (n ? "" : " is-first") + '"><div class="bg-pat__k"><b class="bg-ty__k">pattern ' + k + '</b><p>' + q[1] + "</p></div>" + PATSVG(k, "bg-pat__im") + "</div>"; }).join("") + "</div>") +
        /* 12/05 예리 "어플리케이션을 위로 올려서 패턴이랑 같이 붙이자": PRODUCT PACKAGE 끝에 있던 APPLICATION 판을 패턴 판 바로 아래 같은 격자 칸으로(틈 0, 이름표는 다른 칸과 같게) */
        T("bg-t--app", "--c:#4A4843;--i:#EEECEA", "Application", '<img class="bg-app" src="' + (MOB ? "img/cmf/application-m.svg?v=1" : "img/cmf/application.svg?v=7") + '" width="' + (MOB ? "1600" : "1800") + '" height="' + (MOB ? "3895" : "730") + '" alt="체레미마카 명함, 사원증, 회사소개서 표지" loading="lazy" decoding="async">') +
        "</div>");
    }
    /* 12/05 예리 "전에 쓴 연출컷으로, 종이 패키지 같이 나오게(젤·워시는 병만 OK)": 울트라씬·생리컵 = 예전 sku 연출컷, 윤활제 = g40(인티밋 젤 라벤더), 생리대 = g41, 워시 = g25, 생리팬티 = 기존(박스 든 모델컷). 9:10, 피사체 가운데, 약한 샤픈만 */
    /* 12/03 예리 2안: 라인업 단체컷 아래 제품명 목록 + 사진 한 장. 사진은 공식몰 상세페이지 연출컷(12/03 예리), 이름은 패키지에 찍힌 그대로, 오른쪽 정보는 공식몰 상세·패키지 문구 그대로. 줄에 올리거나 누르면 사진이 곧게 닦이며 바뀐다(cml.js) */
    var CMLP = [["ultrathin", "ULTRATHIN", "울트라씬 콘돔", "0.045–0.050mm · 10pcs"], ["lube", "LUBRICANT", "윤활제", "인티밋 젤 내추럴 · MD루브 실리콘"], ["pad", "SANITARY PAD", "순면커버 생리대", "롱라이너 · 중형 · 대형 · 오버나이트"], ["panty", "PERIOD PANTY", "생리팬티", "라이트 · 오버나이트"], ["cup", "MENSTRUAL CUP", "생리컵", "미니 20ml · 스몰 25ml · 라지 30ml"], ["foam", "FOAM WASH", "여성 청결제 거품형", "외음부 세정제"]];
    var CML = '<div class="cml" data-cml><ul class="cml__list">' + CMLP.map(function (c, k) { return '<li><button type="button" class="cml__it' + (k ? "" : " is-on") + '" data-k="' + k + '"><span class="cml__n">' + c[1] + '</span><span class="cml__d"><b>' + c[2] + "</b>" + c[3] + "</span></button></li>"; }).join("") + '</ul><div class="cml__fig">' +
      CMLP.map(function (c, k) { return '<img class="cml__im' + (k ? "" : " is-on") + '" src="img/cm/sku-' + c[0] + '.webp?v=6" width="900" height="900" alt="' + (k ? "" : esc(p.kor)) + '"' + (k ? ' aria-hidden="true"' : "") + ' loading="lazy" decoding="async">'; }).join("") + "</div></div>";
    var pk = secBy("PRODUCT PACKAGE");
    body += fsec("product-package", fhead(pk.h, pk.desc) + '<div class="cf-cm3d" data-cm3d></div>' + frows([[i(V12("cheremimaka/package"), 1900, 603)]], 0) +
      CML );
    var ph = secBy("BRAND PHOTOGRAPHY"), pc = blockOf(ph, "cols").cols, dsp = blockOf(ph, "display").display;
    /* 12/05 예리 "갤러리처럼, 최대한 많이": 상세페이지 통이미지에서 사진만 한 장씩 잘라 슬라이드(img/cmg/gNN). [가로, 세로] */
    var GAL = 35; /* 12/05 예리: 컷 정리(첫 묶음 5컷 등 13컷 뺌), 옛 컷은 원본에서 피사체 가운데로 다시 크롭. 옛 g26~g37은 예리가 직접 준 원본, g38~g50은 예리가 준 상세페이지에서 사진만 잘라냄(g50은 움직이는 webp)(단체컷·중복 제외), 4:5 크롭·가운데·약한 샤픈만. 12/05 예리 "한 화면에 5장씩, 칸에 맞게 크롭·가운데": 모두 4:5로 잘라 둠(피사체 무게중심 기준) */
    var GALH = '<div class="cf-gal" tabindex="0" aria-roledescription="carousel" aria-label="' + esc(dsp) + '"><p class="cf-display cf-gal__t">' + esc(dsp) + "</p>" +
      '<div class="cf-gal__v"><div class="cf-gal__w"><div class="cf-gal__tr">' + Array.apply(null, Array(GAL)).map(function (g, k) { var n = (k < 9 ? "0" : "") + (k + 1); return '<figure class="cf-gal__s"><img src="img/cmg/g' + n + '.webp?v=9" width="800" height="1000" alt="' + ALT + '"' + (k < 5 ? "" : ' loading="lazy"') + ' decoding="async"></figure>'; }).join("") + "</div></div>" +
      '<button class="arrow cf-gal__b cf-gal__b--p" type="button" aria-label="이전" hidden>' + chev(-1) + '</button><button class="arrow cf-gal__b cf-gal__b--n" type="button" aria-label="다음">' + chev(1) + "</button></div>" +
      '<div class="cf-gal__nav"><span class="cf-gal__n"></span><div class="cf-gal__ds"></div></div></div>';
    body += fsec("brand-photography", fhead(ph.h) +
      '<div class="cf-3">' + pc.map(function (c) { return '<div class="cf-3__c"><h3 class="cf-3__h">' + esc(c[0]) + "</h3>" + P(c[1]) + "</div>"; }).join("") + "</div>" +
      GALH);
    /* PRODUCT PAGE: 피그마 세 기둥(396, 간격 32) 엇갈린 카드 */
    var PP = [[1, 1187], [2, 793], [3, 855], [4, 707], [5, 897], [6, 1044], [7, 887], [8, 850], [9, 849], [10, 697], [11, 894]];
    var col = function (a) { return '<div class="cf-mas__c">' + a.map(function (k) { return media(i(CF("pp" + k) + "?v=3", 530, PP[k - 1][1])); }).join("") + "</div>"; };
    body += fsec("product-page", fhead("PRODUCT PAGE", "") /* 12/05 예리 "별 말 쓰지 말자": 소개 문단 두 개 뺌 */ + '<div class="cf-mas">' + col([1, 2, 3, 4]) + col([5, 6, 7]) + col([8, 9, 10, 11]) + "</div>");
    var wb = secBy("WEB DESIGN");
    /* WEB DESIGN(12/03 예리 A안): PC·모바일 전체 페이지를 틀 없이 긴 띠로 나란히, 높이 맞춤(피그마 원본 img/cm) */
    var CM = function (n, w, h) { return '<img src="img/cm/' + n + '.webp" width="' + w + '" height="' + h + '" alt="' + ALT + '" loading="lazy" decoding="async">'; };
    /* 12/05 예리 "피그마 시연영상처럼": 한 틀 안에 한 화면 분량 스틸컷(원본 캡처를 틀 비율로 잘라 씀, 늘리지 않음)이 전체 보이고, 메뉴 탭 순서대로 틀 안 화면이 통째로 전환 효과 없이 바뀐다(cmweb.js). 탭 = 캡처 메뉴 이름 */
    /* 12/05 예리 "풀 페이지로 가만히 있고, 홈페이지 메뉴 따라 자동으로 느리게 띡띡 바뀌게 — 각 페이지 레이아웃을 보여줄 수 있게".
       PC·모바일 틀 안에 페이지 전체가 잘림 없이(틀 높이에 맞춰 축소) 보이고, 메인 → SHOP → 브랜드 → 1% for SRHR → 지속가능성 순으로 전환 효과 없이 바뀐다(cmweb.js).
       메인 = 피그마 원본 캡처(img/cm), 나머지 = 12/05 예리 "피그마에서 디자인된 거만 롤링" → 공식몰 캡처 빼고 피그마 파일 ByKLI1ng4hmCeoKVarALYZ 프레임(img/cmfig). PC: SHOP 2304:8062, 브랜드 2361:10141, 1% for SRHR 2348:7832, 지속가능성 2359:9342(1x→1832). 모바일v3: SHOP 43:452, 브랜드 2217:9863, 1% FOR SRHR 2217:8175, 지속가능 환경 2217:8574(원본 375, 늘리지 않음). 아래 빈 흰 여백만 잘라냄 */
    var PG = function (src, W, H, k) { return '<div class="cf-wd__pg' + (k ? "" : " is-on") + '" style="--w:' + W + ";--h:" + H + '">' + src + "</div>"; };
    var IM = function (u, W, H, k) { return '<img src="' + u + '" width="' + W + '" height="' + H + '" alt="' + (k ? "" : ALT) + '" loading="lazy" decoding="async">'; };
    var LP = [];   /* 12/05 예리 "첫페이지로 그냥 고정, 안 예쁘다": 롤링 없이 피그마 메인만(다른 페이지 피그마 프레임은 git 6d94e60 img/cmfig) */
    body += fsec("web-design", fhead(wb.h, wb.desc) + '<div class="cf-wd"><div class="cf-wd__pc"><div class="cf-wd__fr">' +
      PG(IM("img/cm/pc-main.webp", 1832, 4096, 0), 1832, 4096, 0) + LP.map(function (x, k) { return PG(IM("img/cmfig/pc-" + x[0] + ".webp", 1832, x[1], 1), 1832, x[1], 1); }).join("") +
      /* 12/05 예리 "모바일은 핸드폰 안에 넣어줘, pc만 풀페이지로" → "아이폰으로": 홈·CJ에서 쓰는 3D 아이폰 틀(img/phone-frame.webp 615×1200, 상태바 없음) 안에 모바일 메인 첫 화면 고정. 상태바는 피그마 캡처(11:05) 한 줄만 */
      '</div></div><div class="cf-wd__m"><div class="cf-ip"><div class="cf-ip__s">' + IM("img/cm/mob-bar.webp", 715, 145, 1) + IM("img/cm/mob-body.webp", 715, 3676, 1) + '</div><img class="cf-ip__f" src="img/phone-frame.webp" width="615" height="1200" alt="" aria-hidden="true"></div></div></div>');
  } else if (p.slug === "kt-jinro") {
    /* 피그마 06 KT x JINRO(26:240): 키비주얼 전체 → COLLABORATION 1 = 왼쪽 662 한 장 + 오른쪽 662 두 장 쌓기(간격 16) → COLLABORATION 2 = 662 두 장 */
    var FG = function (n, w, h) { return i("img/fig/" + n + ".webp" + (/^jinro2-[34]$|^kukka-3$/.test(n) ? "?v=2" : n === "jinro1-1" ? "?v=5" : n === "jinro2-1" ? "?v=2" : /^jinro1-[23]$/.test(n) ? "?v=2" : ""), w, h); };
    html += '<div class="cf-hero">' + frow([i("img/hero/kt-jinro.webp?v=4", 1200, 800)], 0, true) + "</div>";
    var c1 = secBy("Jinro Summer Package"), c2 = secBy("Jinro Chuseok Gift Set");
    body += fsec("collaboration-1", fhead(c1.h, c1.desc) + '<div class="cf-split">' + '<div class="cf-split__c">' + media(FG("jinro1-1", 840, 828))  /* 12/05 틈 0 이후 왼쪽이 오른쪽 두 장(437×2)보다 길어 아래로 삐져나옴 → 오른쪽 높이에 맞춰 위아래 1.4%씩 크롭 */ + '</div><div class="cf-split__c">' + media(FG("jinro1-2", 887, 437)) + media(FG("jinro1-3", 887, 437)) + "</div></div>" +
      /* 12/05 예리 "진로 썸머 패키지 연출컷 더해줘": 2020.07 보도용 연출컷(같은 지니이즈백 패키지, 출처 /mnt/project-files/jinro-summer/sources.md). 침실·타월 한 줄(12/05 예리 "모델컷은 빼자"로 모델 두 장 삭제. 패키지 전체 컷은 위 jinro1-1과 겹쳐 뺌, 원본 1000~1280px라 한 장 풀폭 대신 두 장씩), 칸 폭 = 각 비율 */
      '<div class="cf-rows cf-jps">' + frow([FG("jinro1-p1", 1280, 853), FG("jinro1-p3", 1024, 576)], 16) + "</div>");
    body += fsec("collaboration-2", fhead(c2.h, c2.desc) + frows([[FG("jinro2-3", 1000, 688), FG("jinro2-4", 1000, 688)] /* 12/05 예리 "그리드 딱": 두 줄 세로 분할선 일직선 = 윗줄도 50:50 같은 칸 비율(원본 1.50·1.41 → 1.4535로 가운데 기준 3%만 크롭) */, [FG("jinro2-1", 1000, 914), FG("jinro2-2", 1000, 914)]], 16)  /* 12/05 예리 "귀여운 거 2장 더": 와디즈 펀딩 원본(1024px) 두꺼비 탈+세트, 윷놀이판 연출 */);
    /* 12/03 예리: 기가지니 시즌 콜라보 추가. 3 = 미니×꾸까 봄(2021 플래너리 포폴 실물 컷), (12/05 예리: 키티버니포니는 실물이 집 모양 아닌 네모 상자라 3D·전개도 모두 뺌) 옛 4 = 키티버니포니 크리스마스(드라이브 7차 최종 시안 벡터: 겉면·안쪽 A·B). 위 행은 같은 벡터를 입힌 three.js 렌더(닫힘·여는 중, 집 상자 137×108×용마루 80, 길이 235 비율, 예리 확인 구조: 커버가 바닥→벽→지붕을 감쌈). 같은 2장·3장 행 문법 */
    var c3 = secBy("kukka Special Package");
    body += fsec("collaboration-3", fhead(c3.h, c3.desc) + frows([[FG("kukka-1c", 810, 805), FG("kukka-2", 1040, 1080)], [FG("kukka-4", 963, 997), FG("kukka-3", 1004, 792)]], 16)  /* 12/05 예리 "이런 것도": 베이지 연출 박스컷(예리 캡처), 스피커 클로즈업(꾸까 이벤트 페이지 pc_001, 글자 아래 크롭) */);
  } else if (p.slug === "welcome-kit") {
    /* 피그마 08 Welcome Kit(26:294): 키비주얼 → BOX PACKAGE · CONCEPT 두 칸(420, 간격 60, 실선) → 구조 판(여기선 3D 서랍) → 551+773 → 579+414+315 */
    var FG = function (n, w, h) { return i("img/fig/" + n + ".webp", w, h); };
    html += '<div class="cf-hero">' + frow([i(MOB ? "img/hero/welcome-kit-keym.webp?v=2" : "img/hero/welcome-kit-key.webp?v=2", MOB ? 1344 : 1920, 1080)], 0, true) + "</div>";
    var wc = blockOf(p.sections[0], "cols").cols;
    /* 12/05 예리 "콘셉트가 먼저 나와야": 한 줄 훅 + 설명 → 세부(Box Package·Clear Cover) */
    body += '<div class="cf-wc">' + wc.map(function (c) { return '<div class="cf-wc__c"><h3 class="cf-wc__h">' + esc(c[0]) + "</h3><p>" + flat(c[1]) + "</p></div>"; }).join("") + "</div>" +
      /* 12/05 예리 "이것도 넣어줘": 피그마 BOX PACKAGE·CONCEPT 아래 layer 1·2·3 구조도(고화질 원본, 이름표는 피그마 그대로), 그다음 3D 서랍 */
      '<div class="cf-struct"><div class="cf-struct__in">' + media(i("img/welcome-kit-structure-light.webp?v=1", 3600, 1153)) + '<span class="cf-struct__l" style="left:0;top:56.3%">layer 1</span><span class="cf-struct__l" style="left:31.9%;top:82.3%">layer 2</span><span class="cf-struct__l" style="left:59.6%;top:95.7%">layer 3</span></div></div>' +
      '<div class="cf-kit"><div class="kit" data-kit><div class="kit__pin"><div class="kit__stage"></div></div></div></div>' +
      frows([[FG("wk2-1", 738, 491), FG("wk2-2", 1036, 491)], [FG("wk3-1", 776, 517), FG("wk3-2", 554, 517), FG("wk3-3", 421, 517)]], 0) +
      /* 12/05 예리 "너무 갑작스럽게 끝나니까": 마지막 사진 아래 퀘스트 카드 마무리 3줄(콘셉트 문장, 사실은 사진·케이스 텍스트의 퀘스트 가이드·1~4 카드·커스텀 스티커만) */
      '<div class="cf-close"><p>웰컴키트는 물건을 건네는 데서 끝나지 않고, 첫 미션을 건네며 마무리됩니다. \u2018두근두근 QUEST 가이드\u2019와 1~4번 카드, 커스텀 스티커를 함께 담아, 신규 입사자가 입사 첫날부터 퀘스트를 깨듯 회사를 하나씩\u00a0알아가도록 했습니다.</p></div>';   /* 12/05 예리 "다른 사진들처럼 패딩 없이": 칸 사이 틈 0 */
  } else if (p.slug === "kt-diary") {
    /* 12/05 예리 A안(연도 목차형): 첫 화면(위 키비주얼)은 그대로, 아래는 최신 연도부터 2021 → 2020 → 2019. 왼쪽 목록은 섹션 이름(연도)이 자동으로 들어감. 2021=피그마 09 KT Diary(109:149)+플래너 GIF, 2020=플래너리 PDF 17쪽 사진 2컷, 2019=외장하드 웹 장표 4장(950px 원본). 작가: 이력서·장표 원문 */
    html += '<div class="cf-hero">' + frows([[i((MOB ? "img/hero/kt-diary-keym.webp" : "img/hero/kt-diary-key.webp") + "?v=3", MOB ? 1698 : 2535, 1426)]], 16, true) + "</div>";
    var y21 = secBy("2021"), y20 = secBy("2020"), y19 = secBy("2019");
    /* 12/05 예리 "카피 세트감": 세 해 소개글 = ① 연도 프로젝트명. 작가 그림으로 담은 것 + 만든 것 ② 굵은 작가 이름 + 활동 지역·그림 결 한 줄(루안 = 더블린, 밝고 장난스러운·엉뚱한 그림: hotpress·lernerbooks 소개). 12/05 예리 "전체적으로 손 봐야 돼, 공통된 건 통일": 세 해를 같은 문법으로. 머리(연도·작가) → 소개글(작가 소개도 같은 글 칸, 판 위 글자 없음) → 사진 묶음 틈 0 → 열두 달 6×2 격자(2019와 같은 낱장 칸).
       키비주얼과 같은 평면 배치 컷(hero-orig)은 첫 화면과 겹쳐 뺌. 12/05 예리: 사선 다이어리 컷은 높이 잘라 16:9(diagonal-wide), 민트 다이어리 컷(y2021-mint)·벽걸이 달력 컷(calendar-sharp) 삭제. 2021 열두 달 = 예리 다이어리 판(illustration-desk 2400px)에서 그림만 원본 크기로 잘라냄(y21-mNN, 늘림·샤픈 없음) */
    var MO = function (pre, w, h) { var o = ""; for (var mi = 1; mi <= 12; mi++) o += '<div class="cf-mo">' + media(i("img/kt-diary/" + pre + (mi < 10 ? "0" : "") + mi + ".webp?v=2", w, h)) + '<span class="cf-mo__n" aria-hidden="true">' + ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][mi - 1] + "</span></div>"; return '<div class="cf-12">' + o + "</div>"; };
    body += fsec("year-2021", fhead(y21.h, y21.desc) + '<div class="cf-intro"><p>2021 MEMORY GIFT PROJECT. 티파니 브쉐어의 그림으로 KT의 기술과 서비스가 한\u00a0사람 한\u00a0사람의 일상에 따뜻하게 닿는 장면을 담았습니다. 직원용\u2060·\u2060마케팅용 다이어리와 벽걸이·탁상\u00a0캘린더, 볼펜까지 같은 그림체로 묶었습니다.</p><p><b>Tiffany Beucher</b> <span class="ln">프랑스 출신으로 영국에서 활동하는 일러스트레이터입니다.</span> <span class="ln">선명한 형태와 밝은 색으로 일상의 장면을 위트 있게 그립니다.</span></p></div>' +
      frows([[i("img/kt-diary/board-top-wide.webp", 2660, 1266)], [i("img/kt-diary/y2021-diagonal-wide.webp", 2400, 1350)], [v("img/kt-diary/pages-2021.mp4", "img/kt-diary/pages-2021-poster.webp", 2400, 1844), i("img/kt-diary/y2021-pens.webp", 2400, 1600)]], 0) +
      MO("y21-m", 563, 742));
    body += fsec("year-2020", fhead(y20.h, y20.desc) + '<div class="cf-intro"><p>2020 MEMORY GIFT PROJECT. 루안 반\u00a0블리엣의 그림으로 VIP용 캘린더와 다이어리를 만들었습니다. 검은\u00a0상자에 원목 받침과 탁상\u00a0캘린더를 함께 담아 VIP 세트를 구성하고, 다이어리는 여러 색 커버로 묶었습니다.</p><p><b>Ruan van Vliet</b> <span class="ln">아일랜드 더블린에서 활동하는 일러스트레이터입니다.</span> <span class="ln">밝은 색과 장난스러운 형태로 엉뚱한 장면을 그립니다.</span></p></div>' + frows([[i("img/kt-diary/y2020-1-z.webp", 1120, 860), i("img/kt-diary/y2020-2-z.webp", 1120, 860)]], 0) +
      MO("y20-m", 198, 266));   /* 12/05 예리 "내지 크게": 내지 펼침 판을 종이 여백 잘라 전체 폭으로 맨 앞. 열두 달은 칸마다 그림 경계에 맞춰 다시 잘라 흰 줄 없앰. 평면 구성 컷(y2020-flat)·내지 펼침 판(y2020-inner)·다섯 권 컷(y2020-stack)은 예리가 뺌 */   /* 12/05 예리 "2021과 세트감": 비헨스 원본(1400px)으로 평면 구성 → VIP·탁상 → 다이어리·내지 → 열두 달(비헨스 낱장 판에서 그림만 원본 크기 크롭, 늘림 없음) */
    /* 12/05 예리 "통째로 넣지 말고 부분부분 쪼개서": 웹 장표 4장 대신 인쇄 원본(외장하드 2019-hires)에서 쪼갬.
       ① 장표 소개글은 진짜 글자 ② 4월 한 달: 일러스트 클로즈업 + 같은 달 캘린더면(원본 데이터) ③ 12달 일러스트 6×2(원본 크롭)
       ④ 실물 맥락 컷 3장(탁상·벽걸이·평면 배치, 950px 장표라 작게 한 번만). 레퍼: Koto Index Press(원본 낱장→디테일→맥락), Pearlfisher(클로즈업 페어) */
    var Y = function (n, w, h) { return i("img/kt-diary/y19-" + n + ".webp?v=3", w, h); };
    /* 12/05 예리 "달력 깨져": 4월 캘린더면(y19-cal 999×1441, 구워진 작은 글자가 뭉개짐)을 원본 배치 그대로 진짜 글자로 다시 짬. 단위 --u = 원본 1px. 비헨스 원본은 1400px 장표라 더 작아서 못 씀 */
    var cal19 = function () {
      var mini = function (x, lab, first, days, red) {
        var h = '<div class="cal-mini" style="--x:' + x + '"><b>' + lab + "</b><ol>" + ["S", "M", "T", "W", "T", "F", "S"].map(function (d, k) { return "<li" + (k ? "" : ' class="r"') + ">" + d + "</li>"; }).join("");
        for (var k = 0; k < first; k++) h += "<li></li>";
        for (var d = 1; d <= days; d++) h += "<li" + ((first + d - 1) % 7 === 0 || red.indexOf(d) > -1 ? ' class="r"' : "") + ">" + d + "</li>";
        return h + "</ol></div>";
      };
      var note = { 3: "4.3 희생자 추념일", 5: "식목일 · 예비군의 날<br>청 명 · 음 3.1", 6: "한 식", 7: "보건의 날", 13: "대한민국 임시정부<br>수립 기념일", 19: "4.19혁명 기념일<br>음 3.15", 20: "장애인의 날<br>곡 우", 21: "과학의 날", 22: "정보통신의 날<br>지구의 날", 24: "문화가 있는 날", 25: "법의 날", 28: "충무공 탄신일" };
      var g = '<ol class="cal-wk">' + ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map(function (d, k) { return "<li" + (k ? "" : ' class="r"') + ">" + d + "</li>"; }).join("") + '</ol><ol class="cal-days">';
      for (var c = 0; c < 31; c++) { var d = c; /* 4/1 = 월요일 → 칸 0은 빈 일요일 */
        if (d > 30) break;
        g += "<li" + (c % 7 === 0 ? ' class="r"' : "") + ">" + (d ? "<b>" + d + "</b>" + (note[d] ? "<span>" + note[d] + "</span>" : "") : "") + "</li>"; }
      return '<div class="cal" data-keepcase>' + mini(47, 3, 5, 31, [1]) + mini(732, 5, 3, 31, [5, 6]) +
        '<p class="cal-big">4</p><p class="cal-mo">APRIL · 2019</p>' + g + "</ol>" +
        '<p class="cal-sig">PEOPLE. TECHNOLOGY.</p><img class="cal-kt" src="img/kt-diary/y19-kt-mark.webp" width="54" height="44" alt="kt"></div>';
    };
    /* 12/05 예리 "목업이 먼저, 좀 달력답게": ① 실물 목업(탁상·벽걸이·낱장 배치) 맨 위 → ② 소개글 → ③ 4월 한 면을 스프링 제본 달력 펼침면으로(일러스트 | 캘린더면) → ④ 12달을 한 장씩 넘기는 달력 낱장 6×2(월 숫자) */
    body += fsec("year-2019", fhead(y19.h, y19.desc) +
      '<div class="cf-intro"><p>2019 CALENDAR PROJECT. 장 줄리앙의 그림으로 \u2018KT 5G 세상의 감성 라이프\u2019를 담았습니다. \u2018인류의 삶을 변화시킬 KT의 혁신기술 14선\u2019\u2060을 2018년 11월부터 2019년 12월까지 14달의 그림에 하나씩 넣고, 달마다 \u20185G 세상, 어디까지 가봤니?\u2019처럼 질문 한 줄을 붙였습니다.</p><p><b>Jean Jullien</b> <span class="ln">뉴욕타임스·가디언 등에 그림을 그려\u00a0온 프랑스 아티스트입니다.</span> <span class="ln">굵은 선과 컬러풀한 색으로 위트 있는 그림을 그립니다.</span></p></div>' +
      frows([[Y("desk", 1400, 1075), Y("flat", 1400, 1075)]], 0) +
      /* 12/05 예리 "이런 이미지 말고 제품 사진(목업)": 4월 펼침면(클로즈업 + 다시 짠 캘린더면) 뺌. 제품 사진은 위 목업 줄 */
      MO("y19-m", 720, 927));
  } else if (p.slug === "cj-the-market") {
    /* 12/05 예리 재기획: 첫 화면 = 더세페 메인 KV(원본 그대로 + 하늘·구름만 늘린 가로판, 모바일은 원본 세로 KV 영상) → 2분할.
       June Promotion = 코드로 짠 프로모션 화면을 섹션별로 꺼내 두 장씩(Before·폰 스크롤 창 없음). Bibigo = 실제 페이지를 끝까지 스크롤하며 녹화한 영상(12/05, 웹 속 웹·6컷 캐러셀 대신). 두 섹션 모두 체레미 Web Design과 같은 회색 무대 */
    html += '<div class="cf-hero">' + frow([i("img/cj/hero-bb.webp?v=2", 3480, 2900)], 0, true)   /* 12/05 예리 "OUR PRODUCTS 이미지로": 모바일도 더세페 KV 대신 PC와 같은 비비고 OUR PRODUCTS 컷 */ + "</div>"; /* 12/05 예리 "덜 허전하게": 바탕화면 CJ 폴더 비비고 상품 컷(만두·치킨·김치·롤) 4개를 원본 크기 이하로 더 얹음 */
    var cj1 = secBy("PROMOTION DESIGN"), cj2 = secBy("BRAND PAGE DESIGN"), cjc = blockOf(cj1, "cols").cols;
    body += fsec("june-promotion", fhead(cj1.h, cj1.desc) + '<div class="cf-3">' + cjc.map(function (c) { return '<div class="cf-3__c"><h3 class="cf-3__h">' + esc(c[0]) + "</h3><p>" + flat(c[1]) + "</p></div>"; }).join("") + "</div>" + window.CJ.logo() + window.CJ.cuts());
    body += fsec("bibigo-brand-page", fhead(cj2.h, cj2.desc) + window.CJ.scroll(MOB));
  } else if (p.slug === "olive-young") {
    /* 12/05 올영세일 캐릭터. 예리 "패딩 없이 다닥다닥" → 이미지 사이 간격 0, 묶음 사이 띄움도 없음. 첫 화면 = 플래너리 PDF 6쪽 표지(점프하는 세일천재 + 벽 포스터, 정보 글자만 같은 사진 배경으로 지움).
       세일천재 = PDF 7·8쪽 벡터를 고해상도로 렌더해 낱장으로(라벨·캡션 뺌), 이벤트 웹은 PDF 안 원본(1020×3267)을 흐르는 창으로.
       블랙프라이데이 = 드라이브 2차 보드(1754px)에서 낱장으로 잘라냄 + 스케치 아이디어.ai(벡터) 포즈 6장. 레퍼런스 이미지(남의 캐릭터)는 안 씀 */
    var OY = function (n, w, h) { return i("img/oy/" + n + ".webp", w, h); };
    html += '<div class="cf-hero">' + frow([MOB ? OY("hero-m", 1400, 1011) : OY("hero", 2880, 1620)], 0, true) + "</div>";
    var o1 = secBy("SALE GENIUS"), o2 = secBy("BLACK FRIDAY");
    body += fsec("sale-genius", fhead(o1.h, o1.desc) + frows([
      [OY("sg-char", 1400, 1529), OY("sg-video", 757, 424)],
      [OY("sg-card1", 768, 964), OY("sg-card2", 749, 964), OY("sg-card3", 749, 964)],
      [OY("sg-xban", 1300, 2071), OY("sg-app", 1000, 1888), win([["img/oy/sg-web.webp", 1020, 3267]], 1000, 1888, 45)]
    ], 0));
    var SK = [1, 2, 3, 4, 5, 6].map(function (k) { return OY("bf-sketch-" + k, 1000, 1000); });
    var PB = [1, 2, 3, 4].map(function (k) { return OY("bf-pb" + k, 335, 502); }), PC = [1, 2, 3, 4].map(function (k) { return OY("bf-pc" + k, 335, 502); });
    body += fsec("black-friday", fhead(o2.h, o2.desc) + frows([SK.slice(0, 3), SK.slice(3)], 0) +
      frows([[OY("bf-ch-a", 590, 340), OY("bf-ch-b", 770, 315)], [OY("bf-ch-c", 325, 360), OY("bf-ch-x", 560, 320)]], 0) +
      frows([[OY("bf-pa-v", 515, 772), OY("bf-pa-h", 700, 385)], PB, PC], 0));
  } else if (p.slug === "event-poster") {
    var PO = [["femi", 1160, 1641], ["tikitaka-1", 1080, 1440], ["tikitaka-2", 1080, 1440]];
    html += '<div class="c2-hero c2-poster"><div class="pst" data-pst>' + PO.map(function (x, k) {
      return '<div class="pst__p" style="aspect-ratio:' + x[1] + " / " + x[2] + '"><div class="pst__in"><img src="img/posters/' + x[0] + '.webp" width="' + x[1] + '" height="' + x[2] + '" alt="' + ALT + '"' + (k ? ' loading="lazy"' : ' fetchpriority="high"') + ' decoding="async"><i class="pst__fx" aria-hidden="true"></i><i class="pst__gl" aria-hidden="true"></i></div></div>';
    }).join("") + "</div></div>" + lead;
    /* 피그마 10 Personal Work(142:125): 페미와락 = 포스터(535) + 오른쪽 상품권 두 장(523, 간격 24), 묶음 폭 1165 / 스탠드업 = 662 두 장씩 두 줄(간격 16) */
    var FG = function (n, w, h) { return i("img/fig/" + n + ".webp", w, h); };
    var s1 = p.sections[0], s2 = p.sections[1];
    body += fsec("femi-warak", fhead(s1.h, s1.desc) + '<div class="cf-femi"><div class="cf-femi__p">' + media(FG("femi-1", 803, 1136)) + '</div><div class="cf-femi__t">' + media(FG("femi-2", 783, 400)) + media(FG("femi-3", 783, 402)) + "</div></div>");
    body += fsec("standup", fhead(s2.h, s2.desc) + frows([[FG("su1-1", 887, 1184), FG("su1-2", 887, 1184)], [FG("su2-1", 887, 1184), FG("su2-2", 887, 1184)]], 16));
  }
  /* 12/05 예리 "콘셉트가 먼저 나와야": 모든 상세 오른쪽 단 첫 섹션 = CONCEPT(한 줄 훅 + 설명), 그다음 세부 */
  if (p.concept) body = fsec("concept", fhead("CONCEPT") + '<p class="cf-hook">' + esc(p.concept[0]) + '</p><p class="cf-desc">' + flat(p.concept[1]) + "</p>") + body;
  html += body;

  /* ── 다음 프로젝트: 모바일은 왼쪽 단이 위로 올라가므로 끝에 한 번 더 ── */
  html += nextBtn("c3-next--end");
  html = '<div class="c3">' + side + '<div class="c3-main">' + html + "</div></div>";
  cs.innerHTML = html;
  if (window.CJ) window.CJ.init(cs);
  /* 12/03 예리 "넥스트 프로젝트 2개 겹치는 거": 페이지 끝 큰 판이 화면에 들어오면 옆 단 Next 링크는 16px 아래로 내려가며 사라지고, 위로 올리면 돌아온다 */
  (function () {
    var big = cs.querySelector(".nxc"), small = cs.querySelector(".nx--side");
    if (!big || !small || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (es) { small.classList.toggle("is-away", es[0].isIntersecting); }, { threshold: 0 }).observe(big);
  })();

  /* 주소의 #브랜드로 바로 */
  var tgt = location.hash && document.getElementById(location.hash.slice(1));
  if (tgt) { var jump = function () { scrollTo({ top: tgt.getBoundingClientRect().top + scrollY - 24, behavior: "instant" }); }; requestAnimationFrame(jump); addEventListener("load", function () { setTimeout(jump, 60); }); }

  /* ── 동작 ── */
  /* 왼쪽 단 고정: 화면보다 길면(작은 노트북 등) 끝까지 내려간 뒤 아래쪽에 붙는다 */
  var sd = cs.querySelector(".c3-side");
  /* 섹션 목록(12/03 예리 레퍼 Koto Index Press): 왼쪽 칸에 이 프로젝트 섹션 이름(data.js 그대로), 지금 섹션은 점 + 진하게, 누르면 이동. 모바일·낮은 화면은 없음 */
  var secs = [].slice.call(cs.querySelectorAll(".c3-main > section[id]")).filter(function (s) { return s.querySelector(".c2-h"); });
  var toc = null, tocA = [];
  if (sd && secs.length > 1) {
    toc = document.createElement("ul"); toc.className = "c3-toc";
    toc.innerHTML = secs.map(function (s) { return '<li><a href="#' + s.id + '">' + esc(s.querySelector(".c2-h").textContent) + "</a></li>"; }).join("");
    var nb = sd.querySelector(".c3-next--side"); nb.parentNode.insertBefore(toc, nb);
    tocA = [].slice.call(toc.querySelectorAll("a"));
    toc.addEventListener("click", function (e) {
      var a = e.target.closest("a"); if (!a) return; e.preventDefault();
      var el = document.getElementById(a.getAttribute("href").slice(1)); if (!el) return;
      if (window.__lenis) window.__lenis.scrollTo(el, { offset: -24 }); else el.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", a.getAttribute("href"));
    });
    var cur = -1, tick = 0;
    var mark = function () {
      tick = 0; var k = 0, y = innerHeight * 0.4;
      for (var j = 0; j < secs.length; j++) if (secs[j].getBoundingClientRect().top <= y) k = j;
      if (k === cur) return; cur = k;
      tocA.forEach(function (a, j) { a.classList.toggle("is-on", j === k); if (j === k) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    };
    addEventListener("scroll", function () { if (!tick) tick = requestAnimationFrame(mark); }, { passive: true });
    mark();
  }
  var fitSide = function () {
    if (!sd) return;
    /* 목록은 늘 보인다(예리가 좋아함). 왼쪽 칸이 화면보다 길면 아래 top 계산대로 끝까지 내려간 뒤 붙는다 */
    sd.style.top = Math.min(0, innerHeight - sd.offsetHeight) + "px";
  };
  fitSide(); addEventListener("resize", fitSide); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSide);
  var io = "IntersectionObserver" in window;
  /* 체레미 갤러리: 한 번에 5장(폰 2장)씩, 버튼·점·좌우키·스와이프로 한 묶음씩 곧게 밀려 넘어감 */
  cs.querySelectorAll(".cf-gal").forEach(function (g) {
    var tr = g.querySelector(".cf-gal__tr"), sl = tr.children, n = sl.length, k = 0, per = 5, pages = 1, bp = g.querySelector(".cf-gal__b--p"), bn = g.querySelector(".cf-gal__b--n"), num = g.querySelector(".cf-gal__n"), dw = g.querySelector(".cf-gal__ds"), ds = [];
    var go = function (j) { k = Math.max(0, Math.min(pages - 1, j)); tr.style.transform = "translateX(" + (-100 * k) + "%)"; bp.hidden = k === 0; bn.hidden = k === pages - 1;
      num.innerHTML = "<b>" + (k + 1) + "</b> / " + pages; ds.forEach(function (d, i) { d.classList.toggle("is-on", i === k); });
      for (var i = 0; i < Math.min(n, (k + 2) * per); i++) sl[i].querySelector("img").loading = "eager"; };
    var lay = function () { var p = matchMedia("(max-width: 760px)").matches ? 2 : 5; if (p === per && ds.length) return; var first = k * per; per = p; pages = Math.ceil(n / per);
      dw.innerHTML = Array.apply(null, Array(pages)).map(function (x, i) { return '<button type="button" class="cf-gal__d" aria-label="' + (i + 1) + '번째 묶음"></button>'; }).join("");
      ds = [].slice.call(dw.children); ds.forEach(function (d, i) { d.addEventListener("click", function () { go(i); }); }); g.style.setProperty("--per", per); go(Math.floor(first / per)); };
    bp.addEventListener("click", function () { go(k - 1); }); bn.addEventListener("click", function () { go(k + 1); });
    g.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") { go(k - 1); e.preventDefault(); } if (e.key === "ArrowRight") { go(k + 1); e.preventDefault(); } });
    var x0 = null, v = g.querySelector(".cf-gal__v");
    v.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    v.addEventListener("touchend", function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(k + (dx < 0 ? 1 : -1)); x0 = null; });
    lay(); addEventListener("resize", lay);
  });
  /* 영상: 화면 근처에서 받고, 화면 안에서만 재생 */
  var vids = [].slice.call(cs.querySelectorAll("video[data-src]"));
  /* 12/10 폰 영상 로딩: 폰에선 같은 영상을 작게 다시 구운 가벼운 판(-m.mp4, 원본 축소만)을 쓰고, 첫 프레임 포스터는 처음부터 깔아 둔다 */
  var VM = /(abbvie-reel-[123]|theraflu-reel(-1|-3)?|crocs\/(calling-friends|day-night|put-finger)|samsung\/tip-[134]|kt-diary\/pages-2021)\.mp4/;
  var load = function (vd) { if (vd.dataset.on) return; vd.dataset.on = 1; vd.poster = vd.dataset.poster; vd.src = MOB && VM.test(vd.dataset.src) ? vd.dataset.src.replace(".mp4", "-m.mp4") : vd.dataset.src; vd.preload = "auto"; };
  if (MOB) vids.forEach(function (vd) { if (vd.dataset.poster) vd.poster = vd.dataset.poster; });
  if (io) {
    var near = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { load(e.target); near.unobserve(e.target); } }); }, { rootMargin: MOB ? "1600px 0px" : "900px 0px" });
    var see = new IntersectionObserver(function (es) { es.forEach(function (e) { var vd = e.target; if (e.isIntersecting) { load(vd); var pr = vd.play(); if (pr && pr.catch) pr.catch(function () {}); } else vd.pause(); }); }, { threshold: 0.15 });
    vids.forEach(function (vd) { near.observe(vd); see.observe(vd); });
  } else vids.forEach(function (vd) { load(vd); vd.autoplay = true; });
  /* 캐러셀: 첫 장은 다음만, 마지막은 이전만 */
  cs.querySelectorAll(".cf-car").forEach(function (c) {
    var t = c.querySelector(".cf-car__t"), n = t.children.length, k = 0, bp = c.querySelector(".cf-car__b--p"), bn = c.querySelector(".cf-car__b--n");
    var go = function (d) { k = Math.max(0, Math.min(n - 1, k + d)); t.style.transform = "translateX(" + (-100 * k) + "%)"; bp.hidden = k === 0; bn.hidden = k === n - 1; };
    bp.addEventListener("click", function () { go(-1); }); bn.addEventListener("click", function () { go(1); }); go(0);
    /* 12/10 폰: 카드뉴스 캐러셀도 옆으로 밀어서 넘김(터치에서만 동작, PC 화면은 그대로) */
    var x0 = null; c.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    c.addEventListener("touchend", function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); x0 = null; });
  });
  /* 12/10 예리 "릴스는 릴스끼리 묶어서 크게, 그리드가 정신없어": 폰 + 디지털 페이지에서만, 한 묶음 안의 세로 영상(릴스)을 빼서
     옆으로 넘기는 띠(cf-reels)로 크게 모으고, 남은 사진은 한 줄로 합쳐 아래 2열 계산에 맡긴다. PC로 넓히면 새로고침해 원래 배치로 */
  (function () {
    if (!MOB || p.slug !== "digital-design") return;
    var groups = [].slice.call(cs.querySelectorAll(".cf-rows")).concat([].slice.call(cs.querySelectorAll(".cf-row")).filter(function (r) { return !r.parentElement.classList.contains("cf-rows"); }));
    groups.forEach(function (g) {
      var rows = g.classList.contains("cf-row") ? [g] : [].slice.call(g.children).filter(function (r) { return r.classList.contains("cf-row"); });
      if (!rows.length || rows.some(function (r) { return [].some.call(r.children, function (e) { return !e.classList.contains("c2-m"); }); })) return;
      var items = []; rows.forEach(function (r) { items = items.concat([].slice.call(r.children)); });
      var reels = items.filter(function (e) { return e.querySelector("video") && (parseFloat(e.style.getPropertyValue("--a")) || 1) <= 0.8; });
      if (reels.length < 2) return;
      var strip = document.createElement("div"); strip.className = "cf-reels";
      reels.forEach(function (e) { strip.appendChild(e); });
      var first = rows[0];
      items.forEach(function (e) { if (reels.indexOf(e) < 0) first.appendChild(e); });
      rows.slice(1).forEach(function (r) { r.remove(); });
      (g.classList.contains("cf-row") ? g.parentNode : g).insertBefore(strip, g.classList.contains("cf-row") ? g : first);
      if (!first.children.length) first.remove();
    });
    var mq = matchMedia("(max-width: 760px)"), re = function () { if (!mq.matches) location.reload(); };
    if (mq.addEventListener) mq.addEventListener("change", re);
  })();
  /* 12/10 폰 사진 묶음: 한 줄(PC)을 폰에선 두 장씩(2열, 홀수면 마지막 장 반 칸) 끊고, 같은 줄 사진 높이를 같게 맞출 폭 비율(--w)만 계산해 둔다.
     m.css(폰 전용)만 --w를 쓰므로 PC 화면에는 영향 없음 */
  (function () {
    var rows = [].slice.call(cs.querySelectorAll(".cf-row"));
    rows.forEach(function (r) {
      var it = [].slice.call(r.children).filter(function (e) { return e.classList.contains("c2-m"); });
      if (it.length !== r.children.length) return;
      var n = it.length, lines = [], i = 0;
      for (; i < n; i += 2) lines.push(it.slice(i, i + 2));   /* 12/10 예리 "2열 그리드로 통일": 한 줄 두 장, 홀수면 마지막 장은 반 칸 */
      lines.forEach(function (ln) {
        if (ln.length === 1 && n > 1) { ln[0].style.setProperty("--w", "100%"); return; }   /* 12/10 예리 "이빨이 뚫려 있어": 홀수 마지막 장은 반 칸 대신 한 줄 꽉 */
        var S = ln.reduce(function (t, e) { return t + (parseFloat(e.style.getPropertyValue("--a")) || 1); }, 0);
        ln.forEach(function (e) { var a = parseFloat(e.style.getPropertyValue("--a")) || 1; e.style.setProperty("--w", "calc((100% - " + (ln.length - 1) + " * var(--mg, 0px)) * " + (a / S).toFixed(5) + ")"); });
      });
    });
  })();
  /* 12/10 예리 "표지가 하단에 있어서 이상": 폰에선 표지 사진을 제목·한글 제목 바로 아래(정보 표 위)로 옮긴다. PC로 넓히면 원래 자리로 */
  (function () {
    var hero = cs.querySelector(".c3-main > .cf-hero"), kor = cs.querySelector(".c3-side .c2-kor"); if (!hero || !kor) return;
    var home = hero.parentNode, next = hero.nextSibling, mq = matchMedia("(max-width: 760px)");
    var put = function () { if (mq.matches) { if (hero.parentNode !== kor.parentNode) { kor.parentNode.insertBefore(hero, kor.nextSibling); hero.classList.add("cf-hero--up"); } }
      else if (hero.parentNode !== home) { home.insertBefore(hero, next); hero.classList.remove("cf-hero--up"); } };
    put(); if (mq.addEventListener) mq.addEventListener("change", put);
  })();
  /* 12/10 예리 "1줄 접기로": 폰에선 긴 상세페이지 기둥(cf-mas)을 한 줄로 이어 붙이고, 화면 한 장 반만 보이다가 "전체 보기"로 펼친다.
     버튼은 폰일 때만 만들고 PC로 넓히면 지운다(PC 화면은 그대로) */
  (function () {
    var mq = matchMedia("(max-width: 760px)"), mas = [].slice.call(cs.querySelectorAll(".cf-mas"));
    if (!mas.length) return;
    var set = function () {
      mas.forEach(function (m) {
        var b = m.nextElementSibling && m.nextElementSibling.classList.contains("cf-more") ? m.nextElementSibling : null;
        if (!mq.matches) { m.classList.remove("cf-mas--fold", "is-open"); if (b) b.remove(); return; }
        if (b) return;
        m.classList.add("cf-mas--fold");
        b = document.createElement("button"); b.type = "button"; b.className = "cf-more"; b.setAttribute("aria-expanded", "false");
        b.innerHTML = '<span>상세페이지 전체 보기</span><i aria-hidden="true"></i>';
        b.addEventListener("click", function () {
          var open = !m.classList.contains("is-open"); m.classList.toggle("is-open", open); b.setAttribute("aria-expanded", open ? "true" : "false");
          b.firstChild.textContent = open ? "접기" : "상세페이지 전체 보기";
          if (!open) { var y = m.getBoundingClientRect().top + scrollY - 80; if (y < scrollY) scrollTo(0, y); }
        });
        m.parentNode.insertBefore(b, m.nextSibling);
      });
    };
    set(); if (mq.addEventListener) mq.addEventListener("change", set);
  })();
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
