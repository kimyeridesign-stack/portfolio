/* 체레미마카 상세 전용 동작(12/01). 화보 사진 벽: 기둥이 스크롤에 맞춰 서로 반대로 흐른다. 웹 디자인: 창 안 페이지가 천천히 오르내리고, 조각마다 스크롤 깊이가 조금씩 다르다 */
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var walls = [].slice.call(document.querySelectorAll("[data-nwn]"));
  var webs = [].slice.call(document.querySelectorAll("[data-cwb]"));
  if (!walls.length && !webs.length) return;

  /* 창마다 페이지 길이만큼 오르내릴 거리 */
  var measure = function () {
    webs.forEach(function (w) {
      w.querySelectorAll(".cwb__win").forEach(function (win) {
        var im = win.querySelector("img"); if (!im) return;
        var d = Math.max(0, im.offsetHeight - win.clientHeight);
        im.style.setProperty("--dy", -d + "px");
        im.style.setProperty("--t", (win.getAttribute("data-t") || 24) + "s");
      });
    });
  };
  webs.forEach(function (w) { w.querySelectorAll("img").forEach(function (im) { if (!im.complete) im.addEventListener("load", measure, { once: true }); }); });
  measure(); addEventListener("resize", measure);
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("on", e.isIntersecting && !reduce); }); }, { threshold: 0.15 });
  webs.forEach(function (w) { io.observe(w); });
  if (reduce) return;

  var cur = new Map();
  var prog = function (el) { var r = el.getBoundingClientRect(), vh = innerHeight; return { p: Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height))), on: r.bottom > -200 && r.top < vh + 200, w: r.width }; };
  var tick = function () {
    var busy = false;
    walls.forEach(function (w) {
      var st = w.querySelector(".nwn__stage"), g = prog(st); if (!g.on) return;
      w.querySelectorAll(".nwn__col").forEach(function (c) {
        if (!c.offsetParent) return;
        var travel = Math.max(0, c.scrollHeight - st.clientHeight), dir = +c.getAttribute("data-dir");
        var goal = dir < 0 ? -travel * g.p : -travel * (1 - g.p);
        var v = cur.has(c) ? cur.get(c) : goal; v += (goal - v) * 0.12; if (Math.abs(goal - v) > 0.3) busy = true; cur.set(c, v);
        c.style.transform = "translate3d(0," + v.toFixed(1) + "px,0)";
      });
    });
    webs.forEach(function (w) {
      var g = prog(w); if (!g.on) return;
      w.querySelectorAll("[data-par]").forEach(function (pc) {
        var goal = +pc.getAttribute("data-par") * (g.p - 0.5) * 2 * (g.w / 1600);
        var v = cur.has(pc) ? cur.get(pc) : goal; v += (goal - v) * 0.12; if (Math.abs(goal - v) > 0.3) busy = true; cur.set(pc, v);
        pc.style.translate = "0 " + v.toFixed(1) + "px";
      });
    });
    raf = busy ? requestAnimationFrame(tick) : 0;
  };
  var raf = 0, kick = function () { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener("scroll", kick, { passive: true }); addEventListener("resize", kick); kick();
})();
