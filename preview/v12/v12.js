/* v12: 글은 전부 ../../assets/js/data.js(피그마 원문)에서 가져온다. 여기는 화면 그리기와 이미지 띠 구성만 있다. */
(function () {
  var P = window.PROJECTS || [];
  var IMG = "img/";
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var flat = function (s) { return esc(s).replace(/\s*\n\s*/g, " "); };
  var ARW = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 8.5 8.5 1.5M3 1.5h5.5V7" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';

  /* 홈의 프로젝트별 이미지 띠. v: 영상 파일 이름, 나머지는 img/ 아래 이미지 */
  var STRIPS = {
    "social-content": ["strip/s-crocs-3", { v: "theraflu-reel", poster: "theraflu-reel-poster" }, "strip/s-crocs-6", "strip/s-abbvie-c1-1", "strip/s-crocs-8", { v: "abbvie-reel-3", poster: "abbvie-reel-3-poster" }, "strip/s-theraflu-c-2", "strip/s-samsung-1", "strip/s-crocs-5", "strip/s-abbvie-c3-1"],
    "detail-pages": ["strip/kv-cetaphil-m1", "strip/kv-dolcegusto-m1", "strip/kv-braun-m1", "strip/kv-dolcegusto-m2", "strip/kv-braun-m3", "strip/kv-dolcegusto-m3"],
    "cheremimaka": ["strip/hero", "strip/ph15", "strip/logo-cm", "strip/ph10", "strip/package", "strip/ph14", "strip/ph2", "strip/logo-eve", "strip/ph16", "strip/web"],
    "kt-jinro": ["strip/kt-hero-cut", "strip/w08", "strip/kt-jinro-collab1-2", "strip/w07", "strip/kt-jinro-collab2-1", "strip/kt-jinro-collab2-3"],
    "welcome-kit": ["welcome-kit/hero", "strip/welcome-kit-row3-1", "strip/welcome-kit-row2-1", "strip/welcome-kit-row3-2", "strip/welcome-kit-row2-2", "strip/welcome-kit-row3-3"],
    "event-poster": ["strip/event-poster-femi-1", "strip/event-poster-standup-1-2", "strip/event-poster-standup-2-1", "strip/event-poster-femi-2", "strip/event-poster-standup-2-2", "strip/event-poster-standup-1-1"]
  };
  /* 원본 영상이 있는 릴스 */
  var VIDEO = { "social-content/abbvie-reel-2": ["abbvie-reel-2", "abbvie-reel-2-poster"], "social-content/abbvie-reel-3": ["abbvie-reel-3", "abbvie-reel-3-poster"], "social-content/theraflu-reel-1": ["theraflu-reel-1", "theraflu-reel-1-poster"], "social-content/theraflu-reel-2": ["theraflu-reel", "theraflu-reel-poster"] };

  var card = function (it, alt) {
    if (it.v) return '<div class="card"><video muted loop playsinline preload="none" poster="' + IMG + "video/" + it.poster + '.webp" data-src="' + IMG + "video/" + it.v + '.mp4"></video></div>';
    if (it.long) return '<div class="card card--long" tabindex="0"><img src="' + IMG + it.long + '.webp" alt="' + esc(alt) + '" loading="lazy" decoding="async"></div>';
    return '<div class="card"><img src="' + IMG + it + '.webp" alt="' + esc(alt) + '" loading="lazy" decoding="async"></div>';
  };
  var chev = function (d) { return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + (d < 0 ? "M10 3 L5 8 L10 13" : "M6 3 L11 8 L6 13") + '"/></svg>'; };
  var strip = function (items, alt) {
    return '<div class="strip rv" data-strip><div class="strip__track">' + items.map(function (it) { return card(it, alt); }).join("") + "</div>" +
      '<button class="arrow arrow--prev" type="button" aria-label="이전" hidden>' + chev(-1) + "</button>" +
      '<button class="arrow arrow--next" type="button" aria-label="다음">' + chev(1) + "</button></div>";
  };
  var tags = function (p) { return '<div class="pj__tags">' + p.row.cat.split(" · ").map(function (t) { return '<span class="chip">' + esc(t) + "</span>"; }).join("") + "</div>"; };
  var meta = function (p) { return '<ul class="pj__meta">' + p.info.map(function (r) { return "<li><span>" + esc(r[0]) + "</span>" + flat(r[1]) + "</li>"; }).join("") + "</ul>"; };

  /* ───── 홈: 프로젝트 행 ───── */
  var works = document.querySelector("[data-works]");
  if (works) {
    works.innerHTML = P.map(function (p) {
      var href = "case.html?p=" + p.slug;
      return '<article class="pj">' +
        '<div class="pj__bar rv">' + tags(p) + '<a class="btn" href="' + href + '">View Case ' + ARW + "</a></div>" +
        '<div class="pj__head rv"><h2 class="pj__title"><a href="' + href + '">' + esc(p.row.title) + '<span class="lt">' + esc(p.kor) + "</span></a></h2>" +
        '<div class="pj__txt"><p>' + flat(p.summary) + "</p>" + meta(p) + "</div></div>" +
        strip(STRIPS[p.slug] || [], p.kor) + "</article>";
    }).join("");
  }

  /* ───── 상세 ───── */
  var cs = document.querySelector("[data-case]");
  if (cs) {
    var slug = new URLSearchParams(location.search).get("p");
    var idx = Math.max(0, P.findIndex(function (p) { return p.slug === slug; }));
    var p = P[idx], next = P[(idx + 1) % P.length];
    document.title = p.row.title + " — Kim Yeri";
    var pic = function (src, w, h) { return '<img src="' + IMG + src + '.webp"' + (w ? ' width="' + w + '" height="' + h + '"' : "") + ' alt="' + esc(p.kor) + '" loading="lazy" decoding="async">'; };
    var soc = function (src) { return "strip/s-" + src.split("/")[1]; };
    var rowItems = function (rows) {
      var out = [];
      rows.forEach(function (r) {
        r.items.forEach(function (it) {
          if (it.slides) it.slides.forEach(function (s) { out.push(soc(s)); });
          else if (it.scroll) out.push({ long: it.scroll });
          else if (VIDEO[it.src]) out.push({ v: VIDEO[it.src][0], poster: VIDEO[it.src][1] });
          else out.push(soc(it.src));
        });
      });
      return out;
    };
    var block = function (bl) {
      if (bl.img) {
        if (bl.m) return '<figure class="full rv"><div class="only-d">' + pic(bl.img, bl.w, bl.h) + '</div><div class="only-m">' + bl.m.map(function (c) { return pic(c[0], c[1], c[2]); }).join("") + "</div></figure>";
        return '<figure class="full rv">' + pic(bl.img, bl.w, bl.h) + "</figure>";
      }
      if (bl.sub) return '<h3 class="sub rv">' + esc(bl.sub) + "</h3>";
      if (bl.display) return '<p class="display rv">' + esc(bl.display) + "</p>";
      if (bl.cols) return '<div class="tcols tcols--' + bl.cols.length + ' rv">' + bl.cols.map(function (c) { return '<div><p class="tcol__h">' + esc(c[0]) + '</p><p class="tcol__b">' + flat(c[1]) + "</p></div>"; }).join("") + "</div>";
      if (bl.brand) {
        var d = bl.brand, cell = function (h, b, wide) { return '<div class="brand__cell' + (wide ? " brand__cell--wide" : "") + '"><p class="brand__h">' + h + "</p>" + b + "</div>"; };
        return '<div class="brand rv"><div class="brand__logos">' + pic(d.logos.img, d.logos.w, d.logos.h) + '</div><div class="brand__grid">' +
          cell("OVERVIEW", "<p>" + flat(d.overview) + "</p>") + cell("PROBLEM", "<p>" + flat(d.problem) + "</p>") +
          cell("LOGO CONCEPT", d.logo.map(function (t) { return "<p>" + flat(t) + "</p>"; }).join("")) +
          cell("CORE VALUE", '<div class="brand__core">' + d.core.map(function (c) { return '<span class="chip"><b>' + esc(c[0]) + "</b><span>" + esc(c[1]) + "</span></span>"; }).join("") + "</div>") +
          cell("BRAND STORY", '<div class="brand__two">' + d.story.map(function (t) { return "<p>" + flat(t) + "</p>"; }).join("") + "</div>", true) + "</div></div>";
      }
      return "";
    };
    var html = '<header class="case-top">' + tags(p) + '<h1 class="say">' + esc(p.row.title) + "<i>" + esc(p.kor) + "</i></h1></header>" +
      '<div class="case-info rv">' + meta(p) + '<div class="case-info__sum"><p>' + flat(p.summary) + "</p>" + (p.result ? "<p>" + flat(p.result) + "</p>" : "") + "</div></div>";
    p.sections.forEach(function (s) {
      html += '<section class="sec' + (s.h ? "" : " sec--flush") + '">';
      if (s.h) html += '<div class="sec__head rv"><h2 class="sec__h">' + esc(s.h) + "</h2>" + (s.desc ? '<p class="sec__desc">' + flat(s.desc) + "</p>" : "") + "</div>";
      if (s.rows) html += strip(rowItems(s.rows), p.kor);
      if (s.blocks) html += '<div class="sec__media">' + s.blocks.map(block).join("") + "</div>";
      html += "</section>";
    });
    html += '<a class="next" href="case.html?p=' + next.slug + '"><p class="say rv">Next<i>' + esc(next.row.title) + "</i></p></a>";
    cs.innerHTML = html;
  }

  /* ───── 이미지 띠: 끌어서 넘기기 + 화살표(첫 장은 다음만, 마지막은 이전만) ───── */
  document.querySelectorAll("[data-strip]").forEach(function (s) {
    var t = s.querySelector(".strip__track"), prev = s.querySelector(".arrow--prev"), nxt = s.querySelector(".arrow--next");
    var sync = function () {
      var max = t.scrollWidth - t.clientWidth;
      prev.hidden = t.scrollLeft < 8;
      nxt.hidden = max < 8 || t.scrollLeft > max - 8;
    };
    var step = function (d) {
      var cards = [].slice.call(t.children), mid = t.scrollLeft + t.clientWidth / 2, one = matchMedia("(max-width:760px)").matches;
      if (one) {
        var i = 0, best = 1e9;
        cards.forEach(function (c, k) { var m = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (m < best) { best = m; i = k; } });
        var c = cards[Math.max(0, Math.min(cards.length - 1, i + d))];
        t.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - t.clientWidth / 2, behavior: "smooth" });
      } else t.scrollBy({ left: d * t.clientWidth * 0.7, behavior: "smooth" });
    };
    prev.addEventListener("click", function () { step(-1); });
    nxt.addEventListener("click", function () { step(1); });
    t.addEventListener("scroll", sync, { passive: true });
    t.querySelectorAll("img").forEach(function (im) { im.addEventListener("load", sync); });
    addEventListener("resize", sync);
    var x0 = null, s0 = 0, moved = false;
    t.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; x0 = e.clientX; s0 = t.scrollLeft; moved = false; });
    addEventListener("pointermove", function (e) { if (x0 == null) return; var dx = e.clientX - x0; if (Math.abs(dx) > 4) { moved = true; t.classList.add("drag"); } t.scrollLeft = s0 - dx; });
    addEventListener("pointerup", function () { x0 = null; t.classList.remove("drag"); });
    sync();
  });

  /* ───── 영상: 화면에 들어오면 재생 ───── */
  var vio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
      else if (v.src) v.pause();
    });
  }, { threshold: 0.35 });
  document.querySelectorAll("video[data-src]").forEach(function (v) { vio.observe(v); });

  /* ───── 등장 ───── */
  var rio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".rv").forEach(function (n) { rio.observe(n); });

  /* ───── 첫 화면 릴: 천천히 넘어가고, 스크롤하면 살짝 커진다 ───── */
  var reel = document.querySelector("[data-reel]");
  if (reel) {
    var ims = reel.querySelectorAll("img"), k = 0;
    setInterval(function () { ims[k].classList.remove("on"); k = (k + 1) % ims.length; ims[k].classList.add("on"); }, 2800);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var grow = function () { var r = Math.max(0, Math.min(1, scrollY / (innerHeight * 0.55))); reel.style.transform = "scale(" + (0.9 + 0.1 * r) + ")"; };
      addEventListener("scroll", grow, { passive: true }); grow();
    }
  }

  /* ───── 경력 접고 펴기 ───── */
  document.querySelectorAll(".acc:not(.acc--plain) .acc__q").forEach(function (q) {
    q.addEventListener("click", function () { var a = q.parentNode, o = a.classList.toggle("open"); q.setAttribute("aria-expanded", o); });
  });
})();
