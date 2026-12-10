/* v16(3D 글자 표지, 웰컴키트 구조 영상, 상세 페이지 연출 판. v15 인터랙션 판 기반). v12부터: 글은 전부 ../../assets/js/data.js(피그마 원문)에서 가져온다. 여기는 화면 그리기와 이미지 띠 구성만 있다. */
/* 민트 감싸기 공통(12/03 예리 "직선으로 떨어지는 걸 다 곡선으로, 전체 적용"): 사각 블록·띠 대신 SVG 필터 하나로 그린다.
   글자 모양을 가로로 길게 번지게(단어 사이·글자 속 구멍까지 메움) → 문턱값으로 자름 → 한 번 더 살짝 번져 0.5에서 잘라 윤곽을 매끈하게.
   결과는 글자 바깥 약 .1em을 따라가는 곡선 덩어리라 양끝도 글자 곡선대로 끝난다. px 단위라 글자 크기마다 필터를 만든다.
   CSS에서 각 자리(.hi__k span, .wt-k span, .nx__t span, .cml__it.is-on .cml__n, .c3-toc a.is-on, .rc__tot b span, .bye__mail b)가 filter: var(--hug)로 켠다. 민트는 글자 뒤에만. */
(function () {
  var SEL = ".hi__k > span, .wt-k > span, .nx__t > span, .cml__n, .c3-toc a, .rc__tot b > span, .rc__l--big i, .bye__mail > b, .cv__w, .cv__bg";  /* .cv__w: 홈 표지 Design·Portfolio(12/05 예리) */
  /* 12/03 예리 "양옆 뚱뚱해" → 가로 번짐 .11→.07. "테두리 울퉁불퉁"·"글자 속 빵꾸" → 닫기(크게 번졌다 다시 깎기)로 구멍 메우고, 마지막 윤곽은 넓게 번져 부드러운 경사로 잘라 매끈하게 */
  var K = { sx: .07, sy: .055, t1: .03, c: .07, s2: .07 };   /* 모두 글자 크기(em) 비율 */
  var defs = null, made = {};
  function filt(px) {
    var id = "hug" + px;
    if (made[id]) return id;
    if (!defs) {
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("aria-hidden", "true");
      svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
      defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
      svg.appendChild(defs); document.body.appendChild(svg);
    }
    var f = function (n) { return (px * n).toFixed(2); };
    var cut = function (t, k, r) { return '<feComponentTransfer' + (r ? ' result="' + r + '"' : "") + '><feFuncA type="linear" slope="' + k + '" intercept="' + (-k * t).toFixed(3) + '"/></feComponentTransfer>'; };
    var k2 = Math.max(3, Math.min(60, 3 * px * K.s2));   /* 마지막 경사: 경계 약 1px 안티에일리어싱 */
    var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.innerHTML = '<filter id="' + id + '" x="-25%" y="-60%" width="150%" height="220%" color-interpolation-filters="sRGB">' +
      '<feGaussianBlur in="SourceAlpha" stdDeviation="' + f(K.sx) + " " + f(K.sy) + '"/>' + cut(K.t1, 80, "m1") +
      '<feGaussianBlur in="m1" stdDeviation="' + f(K.c) + '"/>' + cut(.12, 40, "d") +
      '<feGaussianBlur in="d" stdDeviation="' + f(K.c) + '"/>' + cut(.88, 40, "e") +
      '<feComposite in="m1" in2="e" operator="over"/>' +
      '<feGaussianBlur stdDeviation="' + f(K.s2) + '"/>' + cut(.5, k2, "m") +
      '<feFlood style="flood-color: var(--accent, #00F5A1)"/><feComposite operator="in" in2="m" result="c"/>' +
      '<feMerge><feMergeNode in="c"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
    defs.appendChild(g.firstChild);
    made[id] = 1;
    return id;
  }
  var q = 0;
  function run() {
    q = 0;
    document.querySelectorAll(SEL).forEach(function (el) {
      var px = Math.round((parseFloat(getComputedStyle(el).fontSize) || 0) * (parseFloat(el.getAttribute("data-hug")) || 1));  /* data-hug: 아주 큰 글자에서 곡선 두께만 줄이는 배율(홈 표지 Portfolio) */
      if (px && el._hug !== px) { el._hug = px; el.style.setProperty("--hug", "url(#" + filt(px) + ")"); }
    });
  }
  function later() { if (!q) q = requestAnimationFrame(run); }
  function start() {
    run();
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
    addEventListener("resize", later);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();

/* 찌글 버튼(12/05 예리 "버튼들도 찌글찌글한 느낌"): 민트 채움 버튼은 바탕(::before)에만 이 필터를 걸어 가장자리를 물결처럼 흔든다. 글자는 그대로 선명 */
(function () {
  function mk() {
    if (document.getElementById("wob")) return;
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("aria-hidden", "true"); svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    svg.innerHTML = '<filter id="wob" x="-10%" y="-30%" width="120%" height="160%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".014 .03" numOctaves="1" seed="11" result="n"/><feDisplacementMap in="SourceAlpha" in2="n" scale="22" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="6"/><feComponentTransfer result="m"><feFuncA type="linear" slope="18" intercept="-8.5"/></feComponentTransfer><feFlood style="flood-color: var(--accent, #00F5A1)"/><feComposite operator="in" in2="m"/></filter>';  /* 흔들고 → 번졌다 문턱으로 잘라 매끈한 물렁 곡선(--hug와 같은 결) */
    document.body.appendChild(svg);
  }
  if (document.body) mk(); else document.addEventListener("DOMContentLoaded", mk);
})();

(function () {
  var P = window.PROJECTS || [];
  var IMG = "../v12/img/";
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var flat = function (s) { return esc(s).replace(/\s*\n\s*/g, " "); };
  var ARW = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 8.5 8.5 1.5M3 1.5h5.5V7" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';

  /* 홈의 프로젝트별 이미지 띠. v: 영상 파일 이름, 나머지는 img/ 아래 이미지 */
  var STRIPS = {
    /* 브랜드 골고루, 같은 브랜드 연달아 안 놓기(예리 12/01): 테라플루 피크닉 · 크록스 배 밀기 · 애브비 앨러간 · 삼성 서클 투 서치 · 테라플루 650mg */
    "social-content": [{ v: "theraflu-reel", poster: "theraflu-reel-poster", b: "theraflu" }, { vs: "img/crocs/put-finger", b: "crocs" }, { v: "abbvie-reel-3", poster: "abbvie-reel-3-poster", b: "abbvie" }, { v: "theraflu-reel-3", poster: "theraflu-reel-3-poster", b: "theraflu" }, { vs: "img/crocs/calling-friends", b: "crocs" }, { v: "abbvie-reel-2", poster: "abbvie-reel-2-poster", b: "abbvie" }],   // 높이를 줄인 만큼 영상 두 개 더(테라플루는 2개 그대로)
    "kt-diary": ["kt-diary/hero"],
    "digital-design": ["../../../assets/img/social-content/crocs-3", "strip/kv-cetaphil-m1", "strip/kv-dolcegusto-m1", "strip/kv-braun-m1"],   // 소셜+상세페이지 합침(예리 12/01). 다음 프로젝트 배경용
    "detail-pages": ["strip/kv-cetaphil-m1", "strip/kv-dolcegusto-m1", "strip/kv-braun-m1", "strip/kv-dolcegusto-m2", "strip/kv-braun-m3", "strip/kv-dolcegusto-m3"],
    "cheremimaka": ["strip/ph15", "../../v16/img/crop/package", "strip/ph14", "../../v16/img/crop/web", "strip/ph2", "strip/ph16"],
    "kt-jinro": ["../../v16/img/crop/w08", "../../v16/img/crop/w07", "strip/kt-jinro-collab1-2", "strip/kt-jinro-collab2-1", "strip/kt-jinro-collab2-3"],
    "welcome-kit": ["welcome-kit/hero", "../../v16/img/crop/welcome-kit-row2-1", "strip/welcome-kit-row3-2", "../../v16/img/crop/welcome-kit-row3-1", "strip/welcome-kit-row2-2"],
    "event-poster": ["../../v16/img/crop/event-poster-femi-1", "strip/event-poster-standup-1-2", "strip/event-poster-standup-2-1"]
  };
  /* 넓은 합본 이미지를 이미 잘라 둔 조각들 [파일, 가로, 세로]. d: 데스크톱에서도 두 장으로 나눠 보여 준다.
     페미와락은 원본 합본에서 티켓이 오른쪽 끝에 붙어 잘려 보여서, 포스터/티켓 판을 따로 잘라 티켓 양옆에 같은 회색 여백을 둔 파일(v15/img)을 쓴다 */
  var SPLIT = {
    "event-poster/femi": { d: true, parts: [["../../v15/img/ep-femi-poster", 805, 1136], ["../../v15/img/ep-femi-tickets", 1065, 1136]] },
    "event-poster/standup-1": { parts: [["strip/event-poster-standup-1-1", 893, 1187], ["strip/event-poster-standup-1-2", 890, 1187]] },
    "event-poster/standup-2": { parts: [["strip/event-poster-standup-2-1", 861, 1187], ["strip/event-poster-standup-2-2", 892, 1187]] },
    "welcome-kit/row2": { parts: [["strip/welcome-kit-row2-1", 742, 493], ["strip/welcome-kit-row2-2", 1040, 493]] },
    "welcome-kit/row3": { parts: [["strip/welcome-kit-row3-1", 778, 519], ["strip/welcome-kit-row3-2", 559, 519], ["strip/welcome-kit-row3-3", 425, 519]] }
  };
  /* 원본 영상이 있는 릴스 */
  /* 영상 주소: githack 미리보기는 mp4를 '파일 받기' 형식으로 넘겨서 브라우저가 재생을 못 하는 경우가 있다.
     커밋 주소로 열었을 때는 같은 파일을 영상 형식으로 주는 jsDelivr에서 받는다 */
  var vurl = function (u) {
    try {
      var a = new URL(u, location.href), m = /^\/([^/]+)\/([^/]+)\/([0-9a-f]{40})\/(.+)$/.exec(a.pathname);
      if (/(^|\.)githack\.com$/.test(a.hostname) && m) return "https://cdn.jsdelivr.net/gh/" + m[1] + "/" + m[2] + "@" + m[3] + "/" + m[4];
      return a.href;
    } catch (e) { return u; }
  };
  /* 상세페이지: 폰 없이 긴 상세페이지 원본(세타필·돌체구스토·브라운) 세 줄이 끊김 없이 위로 흘러간다. 위아래는 검정으로 스르르 사라짐(예리 12/01) */
  var dphones = function (alt) {
    return '<div class="dph rv">' + ["cetaphil", "dolcegusto", "braun"].map(function (b) {
      var DH = { cetaphil: [6221, 5270, 5280], dolcegusto: [4827, 4947, 4456], braun: [4369, 3469, 3145] };   // 원본 세로 길이(가로 1080). 자리를 미리 잡아야 지연 로딩이 제때 걸린다
      var set = [1, 2, 3].map(function (k) { return '<img src="' + IMG + "detail-pages/" + b + "-m" + k + '.webp?v=' + (b === "braun" ? 3 : 2) + '" width="1080" height="' + DH[b][k - 1] + '" alt="' + esc(alt) + '" loading="lazy" decoding="async">'; }).join("");
      return '<div class="dph__p"><div class="dph__col">' + set + set.replace(/alt="[^"]*"/g, 'alt="" aria-hidden="true"') + "</div></div>";
    }).join("") + "</div>";
  };
  /* 이벤트 포스터: 원본 이미지를 종이 포스터처럼(결·휘어짐 음영·반사광). 글씨는 원본 그대로 두고 빛과 질감만 위에 얹는다 */
  var POSTERS = [["femi", 1160, 1641], ["tikitaka-1", 1080, 1440], ["tikitaka-2", 1080, 1440]];
  var posters = function (alt) {
    return '<div class="pst rv" data-pst>' + POSTERS.map(function (x, i) {
      return '<div class="pst__p" style="aspect-ratio:' + x[1] + " / " + x[2] + '"><div class="pst__in"><img src="img/posters/' + x[0] + '.webp" width="' + x[1] + '" height="' + x[2] + '" alt="' + esc(alt) + '"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + ' decoding="async"><i class="pst__fx" aria-hidden="true"></i><i class="pst__gl" aria-hidden="true"></i></div></div>';
    }).join("") + "</div>";
  };
  /* 삼성 멤버스 팁 캐러셀: 예리가 준 원본 1~7(1·3·4번은 영상) */
  var PSEQ = { samsung: [["tip-cover"], ["tip-2"], ["tip-3", 1], ["tip-4", 1], ["tip-5"], ["tip-6"], ["tip-7"]] };
  var VIDEO = { "social-content/abbvie-reel-2": ["abbvie-reel-2", "abbvie-reel-2-poster"], "social-content/abbvie-reel-3": ["abbvie-reel-3", "abbvie-reel-3-poster"], "social-content/theraflu-reel-1": ["theraflu-reel-1", "theraflu-reel-1-poster"], "social-content/theraflu-reel-2": ["theraflu-reel", "theraflu-reel-poster"] };

  var card = function (it, alt) {
    if (it.vs) return '<div class="card"' + (it.b ? ' data-b="' + it.b + '"' : "") + '><video muted loop playsinline preload="none" data-poster="' + it.vs + '.webp" data-src="' + it.vs + '.mp4"></video></div>';
    if (it.v) return '<div class="card"' + (it.b ? ' data-b="' + it.b + '"' : "") + '><video muted loop playsinline preload="none" data-poster="' + IMG + "video/" + it.poster + '.webp" data-src="' + IMG + "video/" + it.v + '.mp4"></video></div>';
    /* 폰 한 대가 띠 높이를 꽉 채우고, 화면 안에서 원본이 순서대로 반복된다(영상 장은 영상으로) */
    /* 삼성 아티클: 같은 갤럭시 폰 안에서 긴 원본이 위에서 아래로 천천히 자동 스크롤, 끝나면 살짝 사라졌다 처음부터(예리 12/01) */
    if (it.art) return '<div class="card card--phone card--art" data-art><div class="gx__scr"><img class="art__im" src="' + it.art + '.webp" width="635" height="8000" alt="' + esc(alt) + '" loading="lazy" decoding="async"></div><img class="gx__frame" src="img/samsung/galaxy-frame.svg" alt=""></div>';
    if (it.pseq) return '<div class="card card--phone" data-pseq>' + '<div class="gx__scr">' + PSEQ[it.pseq].map(function (x, i) {
      var src = "img/" + it.pseq + "/" + x[0];
      return x[1] ? '<video class="pseq__s" muted playsinline preload="none" data-poster="' + src + '.webp" data-src="' + src + '.mp4"></video>' : '<img class="pseq__s" src="' + src + '.webp" alt="' + esc(alt) + '"' + (i ? ' loading="lazy"' : "") + ' decoding="async">';
    }).join("") + '</div><img class="gx__frame" src="img/samsung/galaxy-frame.svg" alt=""></div>';
    /* 크기가 제각각인 묶음(크록스): 4:5 칸 하나에 원본 비율 그대로 담고, 남는 자리는 같은 그림을 흐리게 깔아 채운다 */
    if (it.slides && it.fit) return '<div class="card card--auto card--fit" data-auto><div class="auto__t">' + it.slides.map(function (s, i) { var a = ' alt="' + esc(alt) + '"' + (i ? ' loading="lazy"' : "") + ' decoding="async"'; return '<div class="fit__s"><img class="fit__bg" src="' + IMG + s + '.webp" alt="" aria-hidden="true"' + (i ? ' loading="lazy"' : "") + '><img class="fit__im" src="' + IMG + s + '.webp"' + a + "></div>"; }).join("") + '</div><div class="auto__bar" aria-hidden="true">' + it.slides.map(function () { return "<i><b></b></i>"; }).join("") + "</div></div>";
    if (it.slides) return '<div class="card card--auto" data-auto><div class="auto__t">' + it.slides.map(function (s, i) { return '<img src="' + IMG + s + '.webp" alt="' + esc(alt) + '"' + (i ? ' loading="lazy"' : "") + ' decoding="async">'; }).join("") + '</div><div class="auto__bar" aria-hidden="true">' + it.slides.map(function () { return "<i><b></b></i>"; }).join("") + "</div></div>";
    if (it.long) return '<div class="card card--long" tabindex="0"><img src="' + IMG + it.long + '.webp" alt="' + esc(alt) + '" loading="lazy" decoding="async"></div>';
    return '<div class="card"><img src="' + IMG + it + '.webp" alt="' + esc(alt) + '" loading="lazy" decoding="async"></div>';
  };
  var chev = function (d) { return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + (d < 0 ? "M10 3 L5 8 L10 13" : "M6 3 L11 8 L6 13") + '"/></svg>'; };
  var strip = function (items, alt) {
    return '<div class="strip rv" data-strip><div class="strip__track">' + items.map(function (it) { return card(it, alt); }).join("") + "</div></div>";
  };
  var tags = function (p) { return '<div class="pj__tags">' + p.row.cat.split(" · ").map(function (t) { return '<span class="chip">' + esc(t) + "</span>"; }).join("") + "</div>"; };
  /* 값은 " · " 단위로만 줄이 바뀌게 묶는다(글자는 그대로) */
  var keep = function (v) { var a = flat(v).split(" · "); return a.map(function (t, i) { return '<span class="nw">' + t + (i < a.length - 1 ? " ·" : "") + "</span>"; }).join(" "); };
  var meta = function (p) { return '<ul class="pj__meta">' + p.info.filter(function (r) { return !/^\d+$/.test(r[1]); }).map(function (r) { return "<li><span>" + esc(r[0]) + "</span><b>" + keep(r[1]) + "</b></li>"; }).join("") + "</ul>"; };

  /* ───── 홈: 프로젝트 행 ───── */
  var works = document.querySelector("[data-works]");
  if (works) {
    var only = works.getAttribute("data-works");   // 홈은 WORK 표(wk3d.js)로 바꾸고 포스터 섹션만 남김(12/01). 비어 있으면 전부(예전 프로젝트별 섹션)
    works.innerHTML = P.filter(function (p) { return !only || only.split(" ").indexOf(p.slug) > -1; }).map(function (p) {
      var href = "case.html?p=" + p.slug;
      return '<article class="pj' + (p.slug === "social-content" ? " pj--social" : "") + '">' +
        '<div class="pj__head rv"><div class="pj__l"><h2 class="pj__title"><a href="' + href + '">' + esc(p.row.title) + '<span class="lt">' + esc(p.kor) + '</span></a></h2><a class="btn pj__go" href="' + href + '">View Case ' + ARW + "</a></div>" +
        '<div class="pj__txt"><div class="pj__d"><p>' + flat(p.summary) + "</p></div>" + meta(p) + "</div></div>" +
        (p.slug === "detail-pages" ? dphones(p.kor) : p.slug === "event-poster" ? posters(p.kor) : strip(STRIPS[p.slug] || [], p.kor)) + "</article>";
    }).join("");
  }

  /* 행의 이미지·제목 아무 데나 눌러도 케이스로(아래 넘어가기 연출은 그대로 타게 버튼을 대신 누른다) */
  document.querySelectorAll(".pj").forEach(function (a) {
    var go = a.querySelector(".pj__go"); if (!go) return;
    a.querySelectorAll(".strip, .dph, .pst").forEach(function (m) { m.style.cursor = "pointer"; m.addEventListener("click", function (e) {
      var c = e.target.closest && e.target.closest(".card[data-b]"), base = go.getAttribute("href");   // 소셜 카드는 상세의 그 브랜드로(#crocs 등)
      if (c) go.setAttribute("href", base + "#" + c.dataset.b);
      go.click(); go.setAttribute("href", base);
    }); });
  });

  /* ───── 홈 B안: 작업 목록 표 + 고정 미리보기 한 장 ───── */
  var wl = document.querySelector("[data-wl]"), pv = document.querySelector("[data-pv]");
  if (wl) {
    var first = function (slug) { var a = STRIPS[slug] || []; for (var i = 0; i < a.length; i++) if (typeof a[i] === "string") return a[i]; return ""; };
    wl.insertAdjacentHTML("beforeend", P.map(function (p, i) {
      return '<a class="wl__row" role="listitem" href="case.html?p=' + p.slug + '" data-i="' + i + '"><span class="wl__t">' + esc(p.row.title) + '</span><span class="wl__c1">' + esc(p.row.cat) + '</span><span class="wl__c2">' + esc(p.row.client) + '</span><span class="wl__c3">' + esc(p.row.period) + '</span><span class="wl__go" aria-hidden="true">' + ARW + "</span></a>";
    }).join(""));
    if (pv) pv.innerHTML = P.map(function (p) { return '<img src="' + IMG + first(p.slug) + '.webp" alt="" decoding="async">'; }).join("");
    var sec = wl.closest(".wl"), pics = pv ? pv.children : [];
    var show = function (i) { for (var k = 0; k < pics.length; k++) pics[k].classList.toggle("on", k === i); sec.classList.toggle("is-pv", i >= 0); };
    if (matchMedia("(hover: hover)").matches) {
      wl.querySelectorAll(".wl__row").forEach(function (r) {
        var i = +r.dataset.i;
        r.addEventListener("mouseenter", function () { show(i); });
        r.addEventListener("focus", function () { show(i); });
        r.addEventListener("blur", function () { show(-1); });
      });
      wl.addEventListener("mouseleave", function () { show(-1); });
    }
  }

  /* ───── 상세 ───── */
  var cs = document.querySelector("[data-case]");
  if (cs) {
    var slug = new URLSearchParams(location.search).get("p");
    if (slug === "social-content" || slug === "detail-pages") slug = "digital-design";   // 예전 주소(소셜·상세페이지)는 합친 디지털 디자인으로
    var idx = Math.max(0, P.findIndex(function (p) { return p.slug === slug; }));
    var p = P[idx], next = P[(idx + 1) % P.length];
    document.title = p.row.title + " — Kim Yeri";
    var pic = function (src, w, h) { return '<img src="' + IMG + src + '.webp"' + (w ? ' width="' + w + '" height="' + h + '"' : "") + ' alt="' + esc(p.kor) + '" loading="lazy" decoding="async">'; };
    var soc = function (src) {
      var m = /theraflu-c-(\d)$/.exec(src); if (m) return "../../v16/img/theraflu/tip-0" + m[1];   // 테라플루 카드: 예리가 준 원본(June_Tip_01~05)
      return "strip/s-" + src.split("/")[1];
    };
    var rowItems = function (rows) {
      var out = [], crocs = null;
      rows.forEach(function (r) {
        r.items.forEach(function (it) {
          if (it.src === "social-content/crocs-5") return;   // 지비츠 데이 카드는 뺌(예리 12/01)
          if (it.src && /^social-content\/crocs-/.test(it.src)) {   // 크록스: 묶음 풀고 한 장씩(예리 12/01 "합쳐져 있는 거 다 풀어"). 1·4번은 아래 영상 2개의 정지 컷이라 뺌
            if (!crocs) { crocs = true; out.push({ vs: "img/crocs/put-finger" }); out.push({ vs: "img/crocs/calling-friends" }); }   // 예리가 준 크록스 영상 2개(12/01)
            if (!/crocs-[14]$/.test(it.src)) out.push(soc(it.src));
            return;
          }
          if (it.slides && /samsung-1$/.test(it.slides[0])) out.push({ pseq: "samsung" });
          else if (it.slides) it.slides.forEach(function (x) { out.push(soc(x)); });   // 카드뉴스 묶음도 한 장씩
          else if (it.scroll) out.push({ long: it.scroll });
          else if (VIDEO[it.src]) out.push({ v: VIDEO[it.src][0], poster: VIDEO[it.src][1] });
          else out.push(soc(it.src));
        });
      });
      return out;
    };
    /* 모바일 전용 가로 띠: 높이는 가장 넓은 조각이 화면 폭에 들어오는 만큼(64vw~100vw) */
    var mstrip = function (items, wide) {
      var mh = wide ? "64vw" : "min(100vw, max(64vw, calc((100vw - var(--gut) * 2) / " + Math.max.apply(null, items.map(function (c) { return c[1] / c[2]; })).toFixed(3) + ")))";
      return '<div class="only-m rv">' + strip(items.map(function (c) { return c[0]; }), p.kor).replace('class="strip rv"', 'class="strip strip--m' + (wide ? " strip--pan" : "") + '" style="--mh:' + mh + '"') + "</div>";
    };
    /* 웰컴키트 구조도: 3D 구조 영상(kit3d.js) 자리 + 원래 이미지(WebGL이 안 되거나 움직임 줄이기면 이것만 보인다) */
    var KIT = '<div class="kit" data-kit><div class="kit__pin"><div class="kit__stage"></div></div></div>';
    /* 체레미마카(12/01 예리): 화보는 움직이는 사진 벽, 제품 상세는 세 창 롤링으로 짧게, 웹은 피그마 구성(PC·패키지·PC 하단·폰) 그대로 움직이게. 동작은 cm.js, 모양은 cm.css */
    var cmImg = function (f, w, h, alt) { return '<img src="img/cm/' + f + '.webp" width="' + w + '" height="' + h + '" alt="' + (alt ? esc(p.kor) : "") + '"' + (alt ? "" : ' aria-hidden="true"') + ' loading="lazy" decoding="async">'; };
    var CMN = [[1, 714, 952], [2, 1200, 1200], [3, 842, 1083], [4, 714, 952], [5, 960, 1280], [6, 1000, 1000], [7, 714, 952], [8, 932, 993], [9, 1200, 1195], [10, 492, 492]];
    var nwnCols = function (cols, cls) { return '<div class="nwn__cols ' + cls + '">' + cols.map(function (c, i) { return '<div class="nwn__col" data-dir="' + (i % 2 ? 1 : -1) + '">' + c.map(function (k) { var n = CMN[k - 1]; return '<figure class="nwn__it">' + cmImg("n" + n[0], n[1], n[2], true) + "</figure>"; }).join("") + "</div>"; }).join("") + "</div>"; };
    var cmBlock = function (bl) {
      if (bl.img === "cheremimaka/photo-1") return '<div class="nwn rv" data-nwn><div class="nwn__stage">' +
        nwnCols([[1, 5, 9], [2, 6, 10], [3, 7, 1], [4, 8, 6]], "only-d") + nwnCols([[1, 3, 5, 7, 9], [2, 4, 6, 8, 10]], "only-m") + "</div></div>";
      if (bl.img === "cheremimaka/photo-2" || bl.img === "cheremimaka/photo-3") return "";
      if (bl.img === "cheremimaka/product-page") return '<div class="cmpp rv">' + bl.m.map(function (c, i) {
        var im = pic(c[0], c[1], c[2]); return '<div class="cmpp__win"><div class="cmpp__col" style="--t:' + [120, 95, 112][i] + 's">' + im + im.replace(/alt="[^"]*"/, 'alt="" aria-hidden="true"') + "</div></div>"; }).join("") + "</div>";
      if (bl.img === "cheremimaka/web") return '<div class="cwb rv" data-cwb><div class="cwb__bd">' +
        '<div class="cwb__p cwb__p--pc" data-par="-36"><div class="cwb__win" data-t="26">' + cmImg("pc-main", 1832, 4096, true) + "</div></div>" +
        '<div class="cwb__p cwb__p--pkg" data-par="-64"><div class="cwb__float">' + cmImg("pkg", 858, 452, true) + "</div></div>" +
        '<div class="cwb__p cwb__p--btm" data-par="18"><div class="cwb__win" data-t="16">' + cmImg("pc-bottom", 1832, 1654, true) + "</div></div>" +
        '<div class="cwb__p cwb__p--ph" data-par="-48"><div class="cwb__phone"><div class="cwb__scr">' + cmImg("mob-bar", 715, 145) + '<div class="cwb__win" data-t="30">' + cmImg("mob-body", 715, 3676, true) + "</div></div></div></div>" +
        "</div></div>";
      return null;
    };
    var block = function (bl) {
      if (bl.img && bl.img.indexOf("cheremimaka/") === 0) { var cb = cmBlock(bl); if (cb !== null) return cb; }
      /* 웰컴키트 촬영 사진 5장(피그마 원본 고해상도): 썸네일 한 줄 중 지금 사진만 크게. 스크롤하면 다음 사진이 커지고 이전은 작아진다(wkgal.js). row3은 이 안에 같이 들어가 따로 안 그린다 */
      if (bl.img === "welcome-kit/row3") return "";
      if (bl.img === "welcome-kit/row2") return '<div class="wkg" data-wkg><div class="wkg__pin"><div class="wkg__row">' + [1, 2, 3, 4, 5].map(function (n) { return '<figure class="wkg__it"><img src="img/wk-photos/' + n + '.webp" width="2000" height="1333" alt="' + esc(p.kor) + '" loading="lazy" decoding="async"></figure>'; }).join("") + "</div></div></div>";
      if (bl.img === "welcome-kit/structure") { var b2 = Object.assign({}, bl); b2.img = bl.img + "#"; return KIT + '<div class="kit-fb">' + block(b2).split(bl.img + "#").join(bl.img) + "</div>"; }
      if (bl.img) {
        if (bl.m) return '<figure class="full rv"><div class="only-d">' + pic(bl.img, bl.w, bl.h) + '</div><div class="only-m">' + bl.m.map(function (c) { return pic(c[0], c[1], c[2]); }).join("") + "</div></figure>";
        var sp = SPLIT[bl.img];
        if (sp && sp.d) return '<div class="pair rv only-d">' + sp.parts.map(function (c) { return '<div class="pair__c" style="--a:' + (c[1] / c[2]).toFixed(4) + '">' + pic(c[0], c[1], c[2]) + "</div>"; }).join("") + "</div>" + mstrip(sp.parts);
        if (sp) return '<figure class="full rv only-d">' + pic(bl.img, bl.w, bl.h) + "</figure>" + mstrip(sp.parts);
        if (bl.w / bl.h > 1.45) return '<figure class="full rv only-d">' + pic(bl.img, bl.w, bl.h) + "</figure>" + mstrip([[bl.img, bl.w, bl.h]], true);
        return '<figure class="full rv">' + pic(bl.img, bl.w, bl.h) + "</figure>";
      }
      if (bl.sub) return '<h3 class="sub rv">' + esc(bl.sub) + "</h3>";
      if (bl.display) return '<p class="display rv">' + esc(bl.display) + "</p>";
      if (bl.cols) return '<div class="tcols tcols--' + bl.cols.length + ' rv">' + bl.cols.map(function (c) { return '<div><p class="tcol__h">' + esc(c[0]) + '</p><p class="tcol__b">' + flat(c[1]) + "</p></div>"; }).join("") + "</div>";
      if (bl.brand) {
        var d = bl.brand, cell = function (h, b, wide) { return '<div class="brand__cell' + (wide ? " brand__cell--wide" : "") + '"><p class="brand__h">' + h + "</p>" + b + "</div>"; };
        /* 원본은 두 로고 사이에 흰 띠가 있는 한 장이라, 둘로 나눈 파일(v15/img)을 쓴다 */
        var lg = function (f) { return '<img src="img/' + f + '.webp?v=2" width="592" height="558" alt="' + esc(p.kor) + '" loading="lazy" decoding="async">'; };
        return '<div class="brand rv"><div class="brand__logos">' + lg("cm-logo-eve") + lg("cm-logo-cm") + '</div><div class="brand__grid">' +
          cell("OVERVIEW", "<p>" + flat(d.overview) + "</p>") + cell("PROBLEM", "<p>" + flat(d.problem) + "</p>") +
          cell("LOGO CONCEPT", d.logo.map(function (t) { return "<p>" + flat(t) + "</p>"; }).join("")) +
          cell("CORE VALUE", '<div class="brand__core">' + d.core.map(function (c) { return '<span class="chip"><b>' + esc(c[0]) + "</b><span>" + esc(c[1]) + "</span></span>"; }).join("") + "</div>") +
          cell("BRAND STORY", '<div class="brand__two">' + d.story.map(function (t) { return "<p>" + flat(t) + "</p>"; }).join("") + "</div>", true) + "</div></div>";
      }
      return "";
    };
    /* 머리: 큰 제목(피그마 원문 줄바꿈 그대로) + 한글 부제 + 정보 한 줄. 그다음 대표 그림을 화면 끝까지, 그 아래 요약을 큰 글씨로(12/01 예리: 상세 페이지답게 힘 있게) */
    var facts = '<ul class="cfacts rv">' + p.info.filter(function (r) { return !/^\d{1,2}$/.test(r[1]); }).map(function (r) { return "<li><span>" + esc(r[0]) + "</span><b>" + keep(r[1]) + "</b></li>"; }).join("") + "</ul>";
    var html = '<header class="case-top"><h1 class="say ctitle">' + p.title.split("\n").map(esc).join("<br>") + "<i>" + esc(p.kor) + "</i></h1>" + facts + "</header>";
    /* 첫 묶음이 제목 없는 그림으로 시작하면 그 그림을 대표 그림으로 뺀다 */
    var s0 = p.sections[0], b0 = s0 && !s0.h && s0.blocks && s0.blocks[0];
    if (b0 && b0.img && !b0.m && !SPLIT[b0.img] && b0.img !== "welcome-kit/structure") {
      /* 모바일은 대표 이미지를 1200px 판으로(느린 망 LCP, case.html head의 preload 주소와 같아야 함) */
      var hsrc = /\/hero$/.test(b0.img) && matchMedia("(max-width: 760px)").matches ? b0.img + "-m" : b0.img;
      html += '<figure class="chero">' + pic(hsrc, b0.w, b0.h).replace(' loading="lazy"', ' fetchpriority="high"') + "</figure>";
      p = Object.assign({}, p, { sections: [Object.assign({}, s0, { blocks: s0.blocks.slice(1) })].concat(p.sections.slice(1)) });
    }
    /* 디지털 디자인은 첫 장 그림이 없어서, 상세페이지 대표 컷 세 장을 첫 화면 아래에 건다(톤 통일 12/01: 첫 화면에 작업이 보이게) */
    if (p.slug === "digital-design") html += '<div class="chero3">' + ["cetaphil", "dolcegusto", "braun"].map(function (b, i) { return '<figure><img src="img/dp/' + b + '-1.webp" width="1080" height="1350" alt="' + esc(p.kor) + '"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + ' decoding="async"></figure>'; }).join("") + "</div>";
    if (p.slug === "event-poster") html += '<div class="cposter">' + posters(p.kor).replace('class="pst rv"', 'class="pst"') + "</div>";   // 바람에 흩날리는 3D 포스터 세 장(poster3d.js, 예리 12/01 홈에서 상세 표지로 옮김)
    html += '<div class="clead"><p class="clead__p rv">' + flat(p.summary) + "</p>" + (p.result ? '<p class="clead__r rv">' + flat(p.result) + "</p>" : "") + "</div>";
    /* 프로젝트별 주인공 오브제: 소셜·상세페이지는 실사 폰 한 대 */
    /* 폰은 스크롤하는 동안 화면에 붙어 있는 뷰어: 소셜은 릴스 네 편이 차례로 바뀌고, 상세페이지는 긴 페이지가 스크롤만큼 내려간다 */
    var phone = function (kind, inner) { return '<div class="phx" data-phx="' + kind + '"><div class="phx__pin"><div class="phone rv"><div class="phone__scr">' + inner + '</div><img class="phone__frame" src="img/phone-frame.webp" alt=""></div></div></div>'; };
    var REELS = ["abbvie-reel-3", "theraflu-reel", "abbvie-reel-2", "theraflu-reel-1"];
    if (false) html += phone("reels", REELS.map(function (v, i) { return '<video class="phone__v' + (i ? "" : " on") + '" muted loop playsinline preload="none" poster="' + IMG + "video/" + v + '-poster.webp" data-psrc="' + IMG + "video/" + v + '.mp4"></video>'; }).join(""));
    /* 상세페이지(12/01 예리 "허접"): 요약 아래 폰은 빼고, 브랜드마다 한 화면짜리 챕터로(아래 dpch) */
    /* 상세페이지 챕터: 왼쪽 세로 프레임 안에서 긴 원본 전체가 천천히 위로 흐르고(끊김 없이 반복), 옆에 잘한 모듈 두 컷을 크게.
       컷은 원본(1080 폭)에서 4:5로 잘라 둔 img/dp/브랜드-1·2 */
    var dpch = function (bl) {
      var b = bl.img.split("/")[1], set = bl.m.map(function (c) { return pic(c[0], c[1], c[2]); }).join("");
      return '<div class="dpc rv"><div class="dpc__roll"><div class="dpc__col">' + set + set.replace(/alt="[^"]*"/g, 'alt="" aria-hidden="true"') + "</div></div>" +
        [1, 2].map(function (k) { return '<figure class="dpc__cut"><img src="img/dp/' + b + "-" + k + '.webp" width="1080" height="1350" alt="' + esc(p.kor) + '" loading="lazy" decoding="async"></figure>'; }).join("") + "</div>";
    };
    p.sections.forEach(function (s) {
      if (!s.h && !s.rows && !(s.blocks && s.blocks.length)) return;
      var sid = s.h ? s.h.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") : "";   // 앵커: case.html?p=social-content#crocs 처럼 섹션으로 바로
      html += '<section class="sec' + (s.h ? "" : " sec--flush") + '"' + (sid ? ' id="' + sid + '"' : "") + ">";
      var ddS = null;
      if (s.rows && p.slug === "digital-design") {
        /* 소셜(12/01 예리 "어떡하지"): 브랜드마다 영상(릴스·폰)을 먼저 크게 한 줄로, 카드뉴스·포스트는 그 아래 작은 줄로 */
        var its = rowItems(s.rows);
        if (s.h === "SAMSUNG MEMBERS") its.push({ art: "img/samsung/article" });
        if (s.h === "THERAFLU") its.splice(2, 0, { v: "theraflu-reel-3", poster: "theraflu-reel-3-poster" });   // 홈에 쓰던 테라플루 릴스 원본
        var isV = function (it) { return it.v || it.vs || it.pseq || it.long || it.fit; };   // 정지 이미지(애브비 릴스 1번은 영상 원본 없음)는 영상 줄에 안 넣는다   // 크록스 묶음(4:5)은 영상 옆에 같은 높이로
        its = its.filter(function (it) { return !it.long; });   // 삼성 아티클 이미지는 원본이 325px라 흐려서 뺌(12/01)
        var stage = its.filter(isV), rest = its.filter(function (it) { return !isV(it); });
        if (rest.length === 1) { stage = stage.concat(rest); rest = []; }   // 하나 남은 카드뉴스는 따로 떨어뜨리지 않고 영상 줄에
        ddS = { stage: stage, rest: rest };
      }
      /* 톤 통일(12/02 검수 A·B): 영상이 두 편 이하인 브랜드는 "왼쪽 영상 + 오른쪽 카드 묶음" 한 덩어리(dd). 카드가 없으면 오른쪽에 제목·설명 */
      var ddOn = !!(ddS && ddS.stage.length && ddS.stage.length <= 2), ddSolo = ddOn && !ddS.rest.length;
      var headH = s.h ? '<div class="sec__head rv' + (ddSolo ? " dd__head" : "") + '"><h2 class="sec__h">' + esc(s.h) + "</h2>" + (s.desc ? '<p class="sec__desc">' + flat(s.desc) + "</p>" : "") + "</div>" : "";
      if (!ddSolo) html += headH;
      if (s.rows && p.slug === "digital-design") {
        var stage = ddS.stage, rest = ddS.rest;
        if (ddOn) html += '<div class="dd' + (ddSolo ? " dd--solo" : "") + '">' + strip(stage, p.kor).replace('class="strip rv"', 'class="strip strip--stage strip--dd rv"') + (ddSolo ? headH : '<div class="dd__cards rv">' + rest.map(function (it) { return card(it, p.kor); }).join("") + "</div>") + "</div>";
        else {
          if (stage.length) html += strip(stage, p.kor).replace('class="strip rv"', 'class="strip strip--stage rv"');
          if (rest.length) html += strip(rest, p.kor).replace('class="strip rv"', 'class="strip strip--sub rv"');
        }
      } else if (s.rows) html += strip(rowItems(s.rows), p.kor);
      if (s.blocks && s.blocks[0] && s.blocks[0].m && /^detail-pages\//.test(s.blocks[0].img)) html += dpch(s.blocks[0]);
      else if (s.blocks) html += '<div class="sec__media">' + s.blocks.map(block).join("") + "</div>";
      html += "</section>";
    });
    /* 굿즈는 누끼로 한 칸씩 모아 보여준다 */
    /* 누끼마다 눈에 보이는 크기가 비슷하도록 칸 안 크기(가로 %, 세로 %)를 따로 준다. 불투명 면적과 비율로 계산한 값 */
    var GSIZE = {"kt-bag": [27.3, 76.0], "kt-bottle": [23.6, 76.0], "kt-bottle2": [23.7, 76.0], "kt-case": [60.9, 52.1], "kt-game": [68.1, 54.4], "kt-glass": [51.5, 58.9], "kt-speaker": [44.9, 65.5], "kt-towel": [69.8, 40.3], "wk-card-1": [74.7, 50.2], "wk-card-2": [72.5, 51.2], "wk-card-4": [71.0, 52.0], "wk-card-box": [69.8, 48.3], "wk-frame-card": [76.0, 75.6], "wk-id-badge": [72.3, 62.4], "wk-mouse": [76.0, 48.7], "wk-mug": [75.2, 49.5], "wk-number-cards": [76.0, 35.0], "wk-quest-card-3": [70.9, 52.4], "wk-quest-guide-card": [73.2, 51.1], "wk-sticker-set": [76.0, 58.4], "wk-tin-case": [66.3, 53.1], "wk-usb-hub": [76.0, 42.6]};
    var GOODS = { "kt-jinro": ["kt-bag", "kt-game", "kt-bottle", "kt-case", "kt-glass", "kt-towel", "kt-bottle2", "kt-speaker"] };   /* 웰컴키트 누끼 무대는 뺐다(12/01 예리: 허접해서) */
    if (GOODS[p.slug]) html += '<section class="sec"><div class="goods"' + (p.slug === "welcome-kit" ? ' style="--tile:#c5352f"' : "") + '>' + GOODS[p.slug].map(function (g) { var z = GSIZE[g] || [62, 62]; return '<div class="goods__c rv"><img style="--w:' + z[0] + "%;--h:" + z[1] + '%" src="img/goods/' + g + '.webp" alt="' + esc(p.kor) + '" loading="lazy"></div>'; }).join("") + "</div></section>";
    var nimg = (STRIPS[next.slug] || []).filter(function (x) { return typeof x === "string"; })[0];
    html += '<a class="next" href="case.html?p=' + next.slug + '">' + (nimg ? '<span class="next__bg" aria-hidden="true"><img src="' + IMG + nimg + '.webp" alt="" loading="lazy" decoding="async"></span>' : "") + '<p class="say rv">Next<i>' + esc(next.row.title) + "</i></p></a>";
    cs.innerHTML = html;
    /* 주소에 #브랜드가 있으면 그 브랜드 섹션으로 바로(격자가 자리 잡은 뒤 한 번 더 맞춘다) */
    var tgt = location.hash && document.getElementById(location.hash.slice(1));
    if (tgt) {
      var jump = function () { var y = tgt.getBoundingClientRect().top + scrollY - 24; scrollTo({ top: y, behavior: "instant" }); };
      requestAnimationFrame(jump); addEventListener("load", function () { setTimeout(jump, 60); });
    }
  }

  /* ───── 이미지 묶음: 가로로 흐르지 않고, 줄마다 높이를 맞춘 정돈된 격자(사진 비율 그대로, 줄 양끝을 딱 맞춤).
     마지막 줄은 늘리지 않고 왼쪽부터. 모바일의 상세 전용 가로 띠(strip--m)는 그대로 둔다 ───── */
  var aspectOf = function (c, done) {
    if (c.classList.contains("card--phone")) return done(664 / 1380);
    if (c.classList.contains("card--fit")) return done(4 / 5);
    if (c.classList.contains("card--long")) return done(9 / 16);
    var im = c.querySelector("img"), v = c.querySelector("video");
    var src = im ? im.currentSrc || im.src : v && (v.getAttribute("poster") || v.getAttribute("data-poster"));
    if (im && im.complete && im.naturalWidth) return done(im.naturalWidth / im.naturalHeight);
    var raw = im ? im.getAttribute("src") : v && (v.getAttribute("poster") || v.getAttribute("data-poster")), sz = window.IMGSZ && window.IMGSZ[raw];
    if (sz) return done(sz[0] / sz[1]);   // 원본 크기를 미리 알면 이미지를 받지 않고 비율만 쓴다(늦게 불러오기가 살아 있게)
    if (!src) return done(4 / 5);
    var t = new Image(); t.onload = function () { done(t.naturalWidth / t.naturalHeight || 0.8); }; t.onerror = function () { done(0.8); }; t.src = src;
  };
  var grids = [];
  document.querySelectorAll("[data-strip]").forEach(function (s) {
    if (s.classList.contains("strip--m")) return;
    var flow = !!s.closest(".pj");
    s.classList.add(flow ? "strip--flow" : "strip--grid");
    var t = s.querySelector(".strip__track"), cards = [].slice.call(t.children), left = cards.length;
    var g = { t: t, cards: cards, flow: flow, stage: s.classList.contains("strip--stage"), sub: s.classList.contains("strip--sub"), a: cards.map(function () { return 0.8; }) };
    cards.forEach(function (c, k) { aspectOf(c, function (a) { g.a[k] = a; if (--left === 0) lay(g); }); });
    grids.push(g); lay(g);
  });
  /* 디지털 디자인 브랜드 덩어리(dd): 영상 + 카드 묶음이 본문 폭을 꽉 채우는 한 줄 높이를 계산한다.
     카드는 한 브랜드 안에서 같은 크기, 두 장씩 위아래로 쌓고, 홀수면 첫 장을 두 칸 높이로 크게(남는 줄 없게) */
  function ddLay(g, W, gap, mob) {
    var dd = g.t.closest(".dd"), box = dd.querySelector(".dd__cards"), R = box ? [].slice.call(box.children) : [];
    R.forEach(function (c) { if (c._a == null) { c._a = 0; aspectOf(c, function (a) { c._a = a; ddLay(g, W, gap, innerWidth <= 760); }); } });
    var known = R.map(function (c) { return c._a; }).filter(Boolean).sort(), A = known.length ? known[known.length >> 1] : 0.8;
    var n = R.length, feat = n % 2, pairs = n >> 1, sumS = g.a.reduce(function (p, q) { return p + q; }, 0);
    var setS = function (H) { g.cards.forEach(function (c, k) { c.style.height = H.toFixed(2) + "px"; c.style.width = (H * g.a[k]).toFixed(2) + "px"; }); };
    if (mob) {
      setS(Math.min(innerHeight * 0.62, 560));
      R.forEach(function (c, k) { c.style.width = ""; c.style.height = ""; c.style.aspectRatio = String(A); c.style.gridRow = ""; c.style.gridColumn = feat && k === 0 ? "span 2" : ""; });
      if (box) { box.style.gridTemplateRows = ""; box.style.gridTemplateColumns = ""; }
      return;
    }
    var dcs = getComputedStyle(dd); W = dd.clientWidth - parseFloat(dcs.paddingLeft) - parseFloat(dcs.paddingRight);
    if (!n) { setS(Math.min(680, Math.max(420, innerHeight * 0.64))); return; }
    var cols = g.cards.length + feat + pairs, k1 = sumS + feat * A;
    var h = (W - gap * (cols - 1) - k1 * gap) / (2 * k1 + pairs * A), H2 = 2 * h + gap;
    if (H2 > 680) { H2 = 680; h = (H2 - gap) / 2; }
    setS(H2);
    box.style.gridTemplateRows = h.toFixed(2) + "px " + h.toFixed(2) + "px";
    R.forEach(function (c, k) { var f = feat && k === 0; c.style.aspectRatio = ""; c.style.gridColumn = ""; c.style.gridRow = f ? "span 2" : ""; c.style.height = (f ? H2 : h).toFixed(2) + "px"; c.style.width = ((f ? H2 : h) * A).toFixed(2) + "px"; });
  }
  function lay(g) {
    var cs = getComputedStyle(g.t), W = g.t.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (W <= 0) return;
    var gap = parseFloat(cs.columnGap) || 10, mob = innerWidth <= 760;
    /* 홈 프로젝트 행: 높이 고정 박스가 한 줄로 이어지고(사진 비율 그대로), 스크롤에 맞춰 옆으로 천천히 흘러간다(아래 flows). 모바일은 손가락으로 넘긴다 */
    if (g.flow) {
      var FH = g.t.clientHeight;
      g.cards.forEach(function (c, k) { c.style.height = ""; c.style.width = (FH * Math.min(g.a[k], 1.9)).toFixed(2) + "px"; });
      return;
    }
    if (g.stage && g.t.closest(".dd")) return ddLay(g, W, gap, mob);
    if (g.stage) {
      var tot = g.a.reduce(function (p, q) { return p + q; }, 0), SH = mob ? Math.min(innerHeight * 0.62, 560) : Math.min(Math.max(420, innerHeight * 0.64), 680, (W - gap * (g.cards.length - 1)) / tot);   // 모바일은 한 줄로 옆으로 넘김
      g.cards.forEach(function (c, k) { c.style.height = SH.toFixed(2) + "px"; c.style.width = (SH * g.a[k]).toFixed(2) + "px"; });
      return;
    }
    var target = mob ? Math.max(170, W * 0.62) : Math.max(240, Math.min(g.sub ? 340 : 420, innerHeight * (g.sub ? 0.36 : 0.42)));
    /* 줄 수를 먼저 정하고 기준 높이를 거기 맞춰, 마지막 줄만 덩그러니 남지 않게 한다 */
    var all = g.a.reduce(function (p, q) { return p + q; }, 0), n = !mob && g.cards.length <= 4 ? 1 : Math.max(1, Math.ceil(all * target / W - 0.15));   // 몇 장 안 되면 PC는 한 줄로
    target = Math.min(n === 1 && !mob ? 1e9 : target * 1.35, (W - gap * (g.cards.length / n - 1)) * n / all);
    var row = [], sum = 0;
    var flush = function (last) {
      var h = last ? target : (W - gap * (row.length - 1)) / sum;
      if (g.sub && !mob) h = Math.min(h, 400);   // 카드뉴스 줄은 영상 줄보다 작게
      row.forEach(function (k) { var c = g.cards[k]; c.style.height = h.toFixed(2) + "px"; c.style.width = (h * g.a[k]).toFixed(2) + "px"; });
      row = []; sum = 0;
    };
    g.cards.forEach(function (c, k) {
      row.push(k); sum += g.a[k];
      if (sum * target + gap * (row.length - 1) >= W * 0.97) flush(false);
    });
    if (row.length) flush(sum * target + gap * (row.length - 1) < W * 0.6);
  }
  var gr; addEventListener("resize", function () { clearTimeout(gr); gr = setTimeout(function () { grids.forEach(lay); artFit(); }, 120); });
  /* 아티클 폰: 화면 높이를 뺀 만큼만 내려가게(원본 폭에 맞춘 높이 기준) */
  var artFit = function () {
    document.querySelectorAll("[data-art]").forEach(function (c) {
      var sc = c.querySelector(".gx__scr"), im = c.querySelector(".art__im");
      var d = sc.clientWidth * 8000 / 635 - sc.clientHeight;
      im.style.setProperty("--d", (-Math.max(0, d)).toFixed(1) + "px");
      im.style.animationDuration = Math.max(20, d / 70).toFixed(1) + "s";   // 초당 약 70px
    });
  };
  artFit(); setTimeout(artFit, 400);
  var aio = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("on", e.isIntersecting); }); }, { threshold: 0.3 });   // 보일 때만 흐르고, 처음 보일 때는 맨 위부터
  document.querySelectorAll("[data-art]").forEach(function (c) { aio.observe(c); });

  /* ───── 영상 첫 장면(포스터): 화면 가까이 오면 그때 받는다(속도 점검 12/01) ───── */
  var setPoster = function (v) { if (v.dataset.poster && !v.getAttribute("poster")) v.setAttribute("poster", v.dataset.poster); };
  var posterIO = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { setPoster(e.target); posterIO.unobserve(e.target); } });
  }, { rootMargin: "900px 0px" }) : null;
  document.querySelectorAll("video[data-poster]").forEach(function (v) { posterIO ? posterIO.observe(v) : setPoster(v); });

  /* ───── 영상: 화면에 들어오면 재생 ───── */
  var vio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { if (!v.src) v.src = vurl(v.dataset.src); var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); v.classList.add("vin"); }
      else if (v.src) v.pause();
    });
  }, { threshold: 0.35 });
  document.querySelectorAll("video[data-src]").forEach(function (v) { vio.observe(v); });

  /* ───── 여러 장짜리 콘텐츠: 화면에 들어오면 영상처럼 자동으로 다음 장으로 넘어간다 ───── */
  var AUTO_MS = 2600, autoRM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var aio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { var c = e.target; if (e.isIntersecting) c.__play(); else c.__stop(); });
  }, { threshold: 0.5 });
  document.querySelectorAll("[data-auto]").forEach(function (c) {
    var t = c.querySelector(".auto__t"), n = t.children.length, bars = c.querySelectorAll(".auto__bar i"), i = 0, tm = 0;
    c.style.setProperty("--ms", AUTO_MS + "ms");
    var show = function () {
      [].forEach.call(t.children, function (im, k) { im.style.transform = "translateX(" + (k < i ? -100 : k > i ? 100 : 0) + "%)"; });
      bars.forEach(function (b, k) { b.className = k < i ? "done" : k === i && tm ? "on" : ""; });
    };
    var step = function () { i = (i + 1) % n; show(); };
    c.__play = function () { if (tm || autoRM || n < 2) return; tm = setInterval(step, AUTO_MS); show(); };
    c.__stop = function () { clearInterval(tm); tm = 0; };
    show(); aio.observe(c);
  });

  /* ───── 폰 속 순서 재생: 사진은 2.6초, 영상은 끝까지 본 뒤 다음 장. 화면에 보일 때만 돈다 ───── */
  var pio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) e.target.__play(); else e.target.__stop(); });
  }, { threshold: 0.4 });
  document.querySelectorAll("[data-pseq]").forEach(function (c) {
    var sl = [].slice.call(c.querySelectorAll(".pseq__s")), i = 0, tm = 0, on = false;
    var next = function () { clearTimeout(tm); tm = 0; i = (i + 1) % sl.length; show(); };
    var show = function () {
      sl.forEach(function (el, k) { el.classList.toggle("on", k === i); if (k !== i && el.tagName === "VIDEO") el.pause(); });
      if (!on) return;
      var el = sl[i];
      if (el.tagName === "VIDEO" && !autoRM) {
        if (!el.src) el.src = vurl(el.dataset.src);
        el.currentTime = 0;
        var pr = el.play(); if (pr && pr.catch) pr.catch(function () { tm = setTimeout(next, AUTO_MS); });
        tm = setTimeout(next, 15000);                       // 영상이 멈춰 버려도 다음 장으로
      } else if (!autoRM) tm = setTimeout(next, AUTO_MS);
    };
    sl.forEach(function (el) { if (el.tagName === "VIDEO") el.addEventListener("ended", function () { if (on && sl[i] === el) next(); }); });
    c.__play = function () { if (on) return; on = true; show(); };
    c.__stop = function () { on = false; clearTimeout(tm); tm = 0; sl.forEach(function (el) { if (el.tagName === "VIDEO") el.pause(); }); };
    show(); pio.observe(c);
  });

  /* ───── 등장 ───── */
  var rio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });
  /* 소개 큰 글자는 화면에 40% 들어왔을 때 열린다(일찍 열려 안 보이고 지나가던 것) */
  var hio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); hio.unobserve(e.target); } });
  }, { threshold: 0.4 });
  document.querySelectorAll(".rv").forEach(function (n) { (n.classList.contains("hi--k") ? hio : rio).observe(n); });

  /* ───── 표지를 지나면 아래 메뉴가 나온다 ───── */
  var dock = document.querySelector(".dock");
  if (dock && document.body.classList.contains("has-cover")) {
    var dk = function () { dock.classList.toggle("show", scrollY > innerHeight * 0.7); };
    addEventListener("scroll", dk, { passive: true }); dk();
  }

  /* ───── 경력 접고 펴기 ───── */
  document.querySelectorAll(".acc:not(.acc--plain) .acc__q").forEach(function (q) {
    q.addEventListener("click", function () { var a = q.parentNode, o = a.classList.toggle("open"); q.setAttribute("aria-expanded", o); });
  });

  /* 경력·학력 묶음 자체도 접고 편다(예리 12/03: 왼쪽 빈 칸을 없애고 접히는 구조로) */
  document.querySelectorAll(".cv__g .cv__h").forEach(function (q) {
    q.addEventListener("click", function () { var g = q.closest(".cv__g"), o = g.classList.toggle("open"); q.setAttribute("aria-expanded", o); if (window.__lenis && window.__lenis.resize) setTimeout(function () { window.__lenis.resize(); }, 450); });
  });

  /* 소개 아래 Education 접고 펴기(12/05 예리) */
  document.querySelectorAll(".abx__t--fold .abx__tg").forEach(function (q) {
    q.addEventListener("click", function () { var t = q.closest(".abx__t--fold"), o = t.classList.toggle("open"); q.setAttribute("aria-expanded", o); if (window.__lenis && window.__lenis.resize) setTimeout(function () { window.__lenis.resize(); }, 450); });
  });

  /* ═════ v15 인터랙션. 움직임 줄이기 설정이면 아무것도 붙이지 않는다(내용은 그냥 보인다) ═════ */
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var HOVER = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var STILL = /[?&]still/.test(location.search);
  /* 움직임 줄이기: 폰은 첫 릴스만 화면에 들어오면 재생(v15와 같게) */
  var pv0 = document.querySelector(".phone__v");
  if (RM && pv0) { pv0.dataset.src = pv0.dataset.psrc; vio.observe(pv0); }
  if (RM) return;
  var root = document.documentElement;

  /* 1. 큰 문장을 낱말 단위로: 흐림 + 아래에서 올라오며 선명해진다(한 번만). <br>, 낙서 svg, <i> 세리프는 그대로 둔다 */
  var split = function (el) {
    var n = 0;
    var walk = function (box) {
      var kids = [].slice.call(box.childNodes), cur = null;
      kids.forEach(function (k) {
        if (k.nodeType === 3) {
          var parts = k.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
          parts.forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { cur = null; frag.appendChild(document.createTextNode(t)); return; }
            if (!cur) { cur = document.createElement("span"); cur.className = "w"; cur.style.setProperty("--i", n++); frag.appendChild(cur); }
            cur.appendChild(document.createTextNode(t));
          });
          box.replaceChild(frag, k);
        } else if (k.nodeType === 1) {
          var tag = k.tagName.toLowerCase();
          if (tag === "br") { cur = null; return; }
          if (tag === "i") { cur = null; walk(k); return; }
          /* 괄호·낙서처럼 붙어 있는 조각은 앞뒤 글자와 한 낱말로 묶는다 */
          if (!cur) { cur = document.createElement("span"); cur.className = "w"; cur.style.setProperty("--i", n++); box.insertBefore(cur, k); }
          cur.appendChild(k);
        }
      });
    };
    var lab = el.cloneNode(true); [].forEach.call(lab.querySelectorAll("br"), function (b) { b.replaceWith(" "); }); [].forEach.call(lab.querySelectorAll("i"), function (b) { b.before(" "); });
    el.setAttribute("aria-label", lab.textContent.replace(/\s+/g, " ").trim());
    walk(el);
    [].forEach.call(el.querySelectorAll(".w"), function (w) { w.setAttribute("aria-hidden", "true"); });
    el.classList.add("wr");
  };
  document.querySelectorAll(".say, .wl__t, .sec__h, .sub, .display").forEach(split);
  var wio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); wio.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll(".wr").forEach(function (n) { wio.observe(n); });

  /* 스크롤에 맞춰 도는 일들은 한 rAF에서 처리 */
  var tasks = [], ticking = false;
  var run = function () { ticking = false; tasks.forEach(function (f) { f(); }); };
  var kick = function () { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", kick);

  /* 2. 표지 ↔ 스크롤: 내용이 표지를 덮어 올라오는 만큼 큰 제목이 조금 작아지고 물러난다 */
  var cover = document.querySelector(".cover"), cmid = cover && cover.querySelector(".cover__mid");
  if (cover) {
    tasks.push(function () {
      var p = Math.max(0, Math.min(1, scrollY / (cover.offsetHeight || innerHeight)));
      if (window.__cover3d) window.__cover3d.setScroll(p);
      /* WebGL이 없으면 글자 자체를 줄인다(있으면 캔버스 안 글자가 같은 일을 한다) */
      if (cmid) cmid.style.transform = cover.classList.contains("has-gl") || p === 0 ? "" : "translateY(" + (-p * 6).toFixed(2) + "vh) scale(" + (1 - p * 0.06).toFixed(4) + ")";
    });
  }

  /* 3. 홈 이미지 띠: 화면을 지나가는 동안 왼쪽으로 살짝 흘러간다(최대 화면 폭의 42%, 부드럽게 따라감). 모바일은 손가락 스와이프 그대로 */
  var flows = [].slice.call(document.querySelectorAll(".strip--flow")).map(function (s) { return { s: s, t: s.querySelector(".strip__track"), x: 0, tx: 0 }; });
  if (flows.length) {
    var floop = 0, fstep = function () {
      floop = 0; var more = false;
      flows.forEach(function (f) { f.x += (f.tx - f.x) * 0.09; if (Math.abs(f.tx - f.x) > 0.3) more = true; else f.x = f.tx; f.t.style.transform = "translate3d(" + (-f.x).toFixed(1) + "px,0,0)"; });
      if (more) floop = requestAnimationFrame(fstep);
    };
    tasks.push(function () {
      if (M760.matches) { flows.forEach(function (f) { f.x = f.tx = 0; f.t.style.transform = ""; }); return; }
      flows.forEach(function (f) {
        var r = f.s.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return;
        var over = Math.min(Math.max(0, f.t.scrollWidth - f.s.clientWidth), innerWidth * 0.42), k = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1);
        f.tx = over * k;
      });
      if (!floop) floop = requestAnimationFrame(fstep);
    });
  }

  /* 4. 폰 오브제: 스크롤로 들어오면 일어서며 자리 잡고, 그 뒤엔 마우스 쪽으로 살짝 기운다(최대 8도) */
  document.querySelectorAll(".phone").forEach(function (ph) {
    ph.classList.add("phone--3d");
    return; /* 마우스 기울기 뺌(예리 12/03 움직임 정리) */
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, live = false;
    var loop = function () {
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      ph.style.transform = "perspective(1400px) rotateX(" + cy.toFixed(3) + "deg) rotateY(" + cx.toFixed(3) + "deg)";
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.01 ? requestAnimationFrame(loop) : 0;
    };
    ph.addEventListener("transitionend", function (e) { if (e.propertyName === "transform" && ph.classList.contains("in")) { live = true; ph.classList.add("live"); } });
    addEventListener("pointermove", function (e) {
      if (!live) return;
      var r = ph.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      var nx = (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2), ny = (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2);
      tx = Math.max(-1, Math.min(1, nx)) * 8; ty = Math.max(-1, Math.min(1, ny)) * -8;
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
  });

  /* 5. 이미지 띠: 카드가 오른쪽에서 차례로 들어오고, 마우스를 올리면 안 이미지만 살짝 커진다. 데스크톱은 띠 위에서만 둥근 커서 */
  var sio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("go"); sio.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -10% 0px" });
  document.querySelectorAll("[data-strip]").forEach(function (s) {
    [].forEach.call(s.querySelectorAll(".card"), function (c, i) { c.style.setProperty("--i", Math.min(i, 7)); });
    s.classList.add("st");
    sio.observe(s);
  });

  /* 포스터: 마우스 쪽으로 종이가 살짝 돌아보고(최대 7도), 반사광이 따라 움직인다. 화면에 보일 때만 계산 */
  document.querySelectorAll("[data-pst]").forEach(function (box) {
    return; /* 마우스 기울기·반사광 뺌(예리 12/03 움직임 정리) */
    var ps = [].slice.call(box.querySelectorAll(".pst__p")), tx = 0, ty = 0, cx = 0, cy = 0, vis = false, raf = 0;
    var tick = function () {
      cx += (tx - cx) * 0.07; cy += (ty - cy) * 0.07;
      ps.forEach(function (p) {
        p.style.setProperty("--ry", (cx * 7).toFixed(3) + "deg");
        p.style.setProperty("--rx", (-cy * 4.5).toFixed(3) + "deg");
        p.style.setProperty("--gx", (50 + cx * 38).toFixed(2) + "%");
        p.style.setProperty("--gy", (34 + cy * 30).toFixed(2) + "%");
      });
      raf = vis && (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) ? requestAnimationFrame(tick) : 0;
    };
    var kick = function () { if (!raf && vis) raf = requestAnimationFrame(tick); };
    new IntersectionObserver(function (es) { vis = es[0].isIntersecting; kick(); }).observe(box);
    addEventListener("pointermove", function (e) {
      if (!vis) return;
      var r = box.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 2)));
      ty = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (innerHeight / 2)));
      kick();
    }, { passive: true });
  });

  /* 6. 버튼: 마우스 쪽으로 살짝 끌려오고(최대 6px) 화살표가 한 번 더 움직인다 */
  if (false) { /* 자석 버튼 뺌(예리 12/03 움직임 정리) */
    document.querySelectorAll(".btn, .dock__cta").forEach(function (b) {
      b.classList.add("mag");
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect(), dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = (e.clientY - r.top - r.height / 2) / (r.height / 2);
        b.style.setProperty("--mx", (Math.max(-1, Math.min(1, dx)) * 6).toFixed(2) + "px");
        b.style.setProperty("--my", (Math.max(-1, Math.min(1, dy)) * 4).toFixed(2) + "px");
      });
      b.addEventListener("pointerleave", function () { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
    });
  }
  /* 아래 메뉴: 지금 보고 있는 구역(Work / About)에 표시 */
  if (dock) {
    var dl = [].slice.call(dock.querySelectorAll('.dock__p a[href^="#"]')).map(function (a) { return [a, document.querySelector(a.getAttribute("data-sec") || a.getAttribute("href"))]; }).filter(function (x) { return x[1]; });
    if (dl.length) tasks.push(function () {
      var mid = innerHeight * 0.5, on = null;
      dl.forEach(function (x) { var r = x[1].getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) on = x[0]; });
      dl.forEach(function (x) { x[0].classList.toggle("is-on", x[0] === on); });
    });
  }

  /* 7. 홈 ↔ 상세 넘어갈 때: 크림색 판이 아래에서 덮고, 새 페이지에서 위로 걷힌다 */
  var wipe = document.createElement("div");
  wipe.className = "pt"; wipe.setAttribute("aria-hidden", "true");
  document.body.appendChild(wipe);
  if (root.classList.contains("pt-in")) {
    wipe.classList.add("cover-now");
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.remove("pt-in"); wipe.classList.remove("cover-now"); wipe.classList.add("leave"); }); });
    setTimeout(function () { wipe.classList.remove("leave"); }, 700);
  }
  addEventListener("pageshow", function (e) { if (e.persisted) { wipe.className = "pt"; root.classList.remove("pt-in"); } });
  var here = location.pathname + location.search;
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target || a.hasAttribute("download")) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !/(case|index|index-b)\.html$|\/$/.test(u.pathname)) return;
    if (u.pathname + u.search === here) return;                  // 같은 페이지 안의 #이동은 그대로
    e.preventDefault();
    wipe.className = "pt enter";
    try { sessionStorage.setItem("pt", "1"); } catch (x) {}
    setTimeout(function () { location.href = u.href; }, 520);
  });


  /* ═════ v16 상세 페이지 연출 ═════ */
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var M760 = matchMedia("(max-width: 760px)");
  if (cs) {
    /* 첫 그림: 둥근 작은 창에서 화면 폭까지 스크롤만큼 커진다(폰이 있는 소셜·상세페이지는 폰이 주인공) */
    var hero = cs.querySelector(".chero") || (cs.querySelector(".phx") ? null : cs.querySelector(".sec .full:not(.only-m), .sec .pair")), bleed = hero && hero.classList.contains("chero");
    if (hero) {
      hero.classList.add("hero-rv");
      tasks.push(function () {
        var r = hero.getBoundingClientRect(), k = clamp((innerHeight - r.top) / (innerHeight * 0.85), 0, 1), e = 1 - Math.pow(1 - k, 2);
        var side = (M760.matches ? 7 : 16) * (1 - e), rad = (bleed ? 0 : 14) + (bleed ? 36 : 26) * (1 - e);
        hero.style.clipPath = "inset(" + (side * 0.5).toFixed(2) + "% " + side.toFixed(2) + "% round " + rad.toFixed(1) + "px)";
        if (!bleed) hero.style.transform = "scale(" + (0.96 + 0.04 * e).toFixed(4) + ")";
      });
    }
    /* 정보 표: 줄이 왼쪽에서 그어지고 글자가 뒤따른다 */
    var info = cs.querySelector(".case-info");
    if (info) { info.classList.add("drw"); [].forEach.call(info.querySelectorAll(".pj__meta li"), function (li, i) { li.style.setProperty("--i", i); }); }
    /* 큰 그림: 아래에서 위로 열리고, 창 안에서 그림이 천천히 따로 움직인다(그림이 창보다 8% 길다). 아주 긴 상세 이미지는 자르지 않는다 */
    var pxs = [];
    cs.querySelectorAll(".sec .full").forEach(function (f) {
      if (f.classList.contains("hero-rv")) return;
      f.classList.add("clip");
      var im = f.children.length === 1 && f.firstElementChild.tagName === "IMG" ? f.firstElementChild : null;
      var w = im && +im.getAttribute("width"), h = im && +im.getAttribute("height");
      if (im && w && h && h / w < 1.2) { f.classList.add("px"); f.style.setProperty("--ar", (w / (h / 1.08)).toFixed(4)); pxs.push([f, im]); }
    });
    cs.querySelectorAll(".pair").forEach(function (pr) { pr.classList.add("clip"); [].forEach.call(pr.children, function (c, i) { c.style.setProperty("--i", i); }); });
    if (pxs.length) tasks.push(function () {
      pxs.forEach(function (x) {
        var r = x[0].getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) return;
        var k = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1);
        x[1].style.transform = "translate3d(0," + (-k * 7.4).toFixed(3) + "%,0)";
      });
    });
    /* 폰 뷰어 */
    var phx = cs.querySelector("[data-phx]");
    if (phx) {
      phx.classList.add("is-on");
      var vids = [].slice.call(phx.querySelectorAll(".phone__v")), lng = phx.querySelector(".phone__long"), act = -1, pin = false;
      if (lng) lng.classList.add("scrub");
      var setV = function (i) {
        if (i === act) return; act = i;
        vids.forEach(function (v, k) {
          v.classList.toggle("on", k === i);
          if (k === i && pin) { if (!v.src) v.src = vurl(v.dataset.psrc); var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
          else if (v.src) v.pause();
        });
      };
      tasks.push(function () {
        var r = phx.getBoundingClientRect(), k = clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
        var near = r.top < innerHeight && r.bottom > 0;
        if (near !== pin) { pin = near; act = -1; }
        if (vids.length) setV(near ? Math.min(vids.length - 1, Math.floor(k * vids.length * 0.999)) : -1);
        if (lng && near) { var scr = lng.parentNode, d = lng.offsetHeight - scr.clientHeight; lng.style.transform = "translate3d(0," + (-k * Math.max(0, d)).toFixed(1) + "px,0)"; }
      });
    }
  }

  /* ?still: 캡처용으로 모든 등장을 끝난 상태로 */
  if (STILL) { document.querySelectorAll(".wr").forEach(function (n) { n.classList.add("in"); }); document.querySelectorAll(".st").forEach(function (n) { n.classList.add("go"); }); }
  kick();
  if (STILL) run();
})();

/* 홈 메뉴(검수 H): 상세처럼 아래로 내려가는 동안 숨고, 위로 올릴 때·맨 끝에서만 보인다 */
(function () {
  if (!document.body.classList.contains("has-cover")) return;
  var dock = document.querySelector(".dock"), ly = scrollY;
  if (dock) addEventListener("scroll", function () {
    var y = scrollY, end = y + innerHeight >= document.documentElement.scrollHeight - 4;
    if (Math.abs(y - ly) < 6) return;
    dock.classList.toggle("dock--off", y > ly && !end);
    ly = y;
  }, { passive: true });
})();

/* 톤 통일(12/01): 상세 페이지 전용 — 메뉴는 내려갈 때 숨고 올릴 때 보이고, 이미지는 다 읽힌 뒤 페이드로 */
(function () {
  var cs = document.querySelector("[data-case]");
  if (!cs) return;
  var dock = document.querySelector(".dock"), ly = scrollY;
  if (dock) addEventListener("scroll", function () {
    var y = scrollY, end = y + innerHeight >= document.documentElement.scrollHeight - 4;
    if (Math.abs(y - ly) < 6) return;
    dock.classList.toggle("dock--off", y > ly && y > 160 && !end);
    ly = y;
  }, { passive: true });
  var fade = function () {
    cs.querySelectorAll("img:not(.fi)").forEach(function (im) {
      if (im.closest(".dpc__roll, .chero, .chero3, .cposter")) return;   /* 첫 화면 대표 이미지는 페이드 없이 디코드되는 즉시(느린 망 LCP) */
      im.classList.add("fi");
      var on = function () { im.classList.add("ld"); };
      if (im.complete && im.naturalWidth) requestAnimationFrame(on); else { im.addEventListener("load", on, { once: true }); im.addEventListener("error", on, { once: true }); }
    });
  };
  fade(); new MutationObserver(fade).observe(cs, { childList: true, subtree: true });
})();

/* 부드러운 스크롤(예리 12/03 승인, Skinny Pop 수준): 마우스 쓰는 화면에서만. 실제 스크롤 위치를 그대로 움직이므로 고정(sticky)·스크롤 연출과 같이 돈다 */
(function () {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]still/.test(location.search)) return;
  var sc = document.createElement("script");
  sc.src = "https://cdn.jsdelivr.net/npm/lenis@1.1.14/dist/lenis.min.js";
  sc.onload = function () {
    if (!window.Lenis) return;
    var l = new window.Lenis({ lerp: 0.22, wheelMultiplier: 1.15, anchors: true });
    window.__lenis = l;
    (function raf(t) { l.raf(t); requestAnimationFrame(raf); })(performance.now());
  };
  document.head.appendChild(sc);
})();

/* (12/03 A안) 끝인사 이메일: 첫 줄이 여백선 안쪽 폭을 꽉 채우게 크기 맞춤 + 이 화면에서 도크 CONTACT 끄기 */
(function () {
  var m = document.querySelector(".bye__mail"), bye = document.querySelector(".bye");
  if (!m || !bye || !m.querySelector("b")) return;
  var fit = function () {
    var cs = getComputedStyle(bye), w = bye.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    m.style.setProperty("--mfs", "100px");
    var bw = m.querySelector("b").getBoundingClientRect().width;
    var k = parseFloat(getComputedStyle(m).getPropertyValue("--mail-fill")) || 1; /* 폭 대비 비율(예리 12/03 "너무 크다") */
    if (bw) m.style.setProperty("--mfs", (100 * w / bw * 0.985 * k) + "px");
  };
  fit(); addEventListener("resize", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  var cta = document.querySelector(".dock__cta");
  if (cta && "IntersectionObserver" in window) new IntersectionObserver(function (e) {
    cta.classList.toggle("here", e[0].isIntersecting);
  }, { threshold: 0.35 }).observe(bye);
})();

/* 폰 전용(12/10 예리 "상세 경력을 접을 수 있게"): 경력 칸마다 세부 목록(ul)은 접어 두고 "상세 경력 +" 버튼으로 펼침. PC는 손대지 않음 */
(function () {
  var mq = matchMedia("(max-width: 760px)");
  function set() {
    document.querySelectorAll(".abx__w > ul").forEach(function (ul) {
      var b = ul.previousElementSibling && ul.previousElementSibling.classList.contains("abx__more") ? ul.previousElementSibling : null;
      if (mq.matches && !b) {
        b = document.createElement("button");
        b.type = "button"; b.className = "abx__more"; b.setAttribute("aria-expanded", "false");
        b.innerHTML = '<span>상세 경력</span><i class="acc__plus" aria-hidden="true"></i>';
        b.addEventListener("click", function () {
          var o = b.getAttribute("aria-expanded") !== "true";
          b.setAttribute("aria-expanded", o ? "true" : "false");
          ul.classList.toggle("is-open", o);
        });
        ul.parentNode.insertBefore(b, ul);
      } else if (!mq.matches && b) { b.remove(); ul.classList.remove("is-open"); }
    });
  }
  set();
  mq.addEventListener ? mq.addEventListener("change", set) : mq.addListener(set);
})();
