/* 홈 WORK (예리 12/03): 민트 WORK 글자 카드(예리가 좋다고 한 것) + 세로 카드 6장이 윗선을 맞춰 한 줄.
   PC: 세로 스크롤에 맞춰 카드 줄이 가로로 흐른다. 올리면 제목 뒤에 민트 블록.
   모바일: 옆으로 스와이프 + 얇은 진행 바. 움직임 줄이기: 옆 스크롤 띠 */
(function () {
  var box = document.querySelector("[data-wk]");
  if (!box) return;
  var P = window.PROJECTS || [];
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  /* 카드 컷: 첫 장이 대표 컷. 전부 3:4 세로로 잘리므로 피사체가 가운데 오게 위치를 잡는다. [주소, 가운데 맞출 위치] */
  var V12 = "../v12/img/", V16 = "img/";
  var SHOTS = {
    "digital-design": [[V12 + "strip/s-crocs-3"], [V12 + "strip/s-abbvie-c1-1"], [V12 + "strip/s-theraflu-reel-2"], [V16 + "dp/cetaphil-2"], [V16 + "dp/dolcegusto-2"], [V16 + "dp/braun-1"]],
    "cheremimaka": [[V12 + "strip/hero", "62% 50%"], [V12 + "strip/ph15"], [V12 + "strip/ph2"], [V12 + "strip/ph16"], [V12 + "strip/ph14"]],
    "kt-jinro": [[V12 + "kt-jinro/hero", "50% 50%"], [V16 + "crop/w08"], [V12 + "strip/kt-jinro-collab1-2"], [V12 + "strip/kt-jinro-collab2-1"]],
    "welcome-kit": [[V12 + "welcome-kit/hero", "38% 50%"], [V16 + "wk-photos/1"], [V16 + "wk-photos/2"], [V16 + "wk-photos/3"], [V16 + "wk-photos/4"]],
    "kt-diary": [[V12 + "kt-diary/hero", "50% 50%"], [V12 + "kt-diary/calendar"], [V12 + "kt-diary/pages"]],
    "cj-the-market": [[V16 + "cj/thumb-bb", "50% 50%"], [V16 + "cj/thumb-2"], [V16 + "cj/t-rocket"]],
    "event-poster": [[V12 + "strip/event-poster-standup-1-1"], [V16 + "posters/femi"], [V16 + "posters/tikitaka-1"], [V16 + "posters/tikitaka-2"]]
  };
  var list = P.filter(function (p) { return SHOTS[p.slug]; });

  box.innerHTML = '<div class="wk__pin"><div class="wk__in">' +
    '<div class="wk__rail"><div class="wk__track">' +
    '<div class="wk__c wk__c--ty"><h2 class="wk__im wk__ttl" aria-label="Work"><span>Wo<br>rk</span></h2></div>' +
    list.map(function (p, i) {
      var x = SHOTS[p.slug][0];
      return '<a class="wk__c" style="--i:' + (i + 1) + '" href="case.html?p=' + p.slug + '">' +
        '<span class="wk__im"><img loading="lazy" src="' + x[0] + '.webp" alt="' + esc(p.kor) + '" decoding="async"' + (x[1] ? ' style="object-position:' + x[1] + '"' : "") + "></span>" +
        '<span class="wk__cap"><span class="wk__t"><b>' + esc(p.row.title) + '</b></span><span class="wk__y">' + esc(p.row.period) + "</span></span>" +
        '<span class="wk__k">' + esc(p.row.cat) + "</span></a>";
    }).join("") + '</div></div><div class="wk__bar" aria-hidden="true"><i></i></div></div></div>';

  var pin = box.querySelector(".wk__rail"), track = box.querySelector(".wk__track"), bar = box.querySelector(".wk__bar i");
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]still/.test(location.search);
  var M = matchMedia("(max-width: 760px)");
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  if (RM) box.classList.add("wk--still");
  /* 등장: 섹션이 보이면 민트 카드가 왼쪽에서 닦이듯 열리고(표지 블록과 같은 움직임) 글자가 올라온 뒤, 카드가 왼쪽부터 차례로 선다 */
  if (RM || !("IntersectionObserver" in window)) box.classList.add("in");
  else { var eio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { box.classList.add("in"); eio.disconnect(); } }, { threshold: 0.3 }); eio.observe(box.querySelector(".wk__pin")); }

  /* PC: 띠가 화면보다 긴 만큼 섹션을 세로로 늘리고, 그 구간을 내려가는 동안 띠를 왼쪽으로 민다 */
  var over = 0, raf = 0;
  function measure() {
    if (M.matches || RM) { box.style.height = ""; track.style.transform = ""; over = 0; return; }
    over = Math.max(0, track.scrollWidth - pin.clientWidth);
    box.style.height = (innerHeight + over) + "px";
  }
  function frame() {
    raf = 0;
    if (M.matches || RM) {
      var mx = track.scrollWidth - track.clientWidth;
      if (bar) bar.style.transform = "scaleX(" + (mx > 0 ? clamp(track.scrollLeft / mx, 0, 1) * 0.82 + 0.18 : 1).toFixed(3) + ")";
      return;
    }
    var r = box.getBoundingClientRect();
    var p = over ? clamp(-r.top / over, 0, 1) : 0;
    track.style.transform = "translate3d(" + (-p * over).toFixed(1) + "px,0,0)";
  }
  function tick() { if (!raf) raf = requestAnimationFrame(frame); }
  function relay() { measure(); tick(); }
  addEventListener("scroll", tick, { passive: true });
  track.addEventListener("scroll", tick, { passive: true });
  addEventListener("resize", relay);
  addEventListener("load", relay);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relay);
  if (M.addEventListener) M.addEventListener("change", relay);
  relay();
})();
