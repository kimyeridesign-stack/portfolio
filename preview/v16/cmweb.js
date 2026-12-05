/* 체레미마카 WEB DESIGN 화면 움직임(12/05 예리 "탭이 있다던가 해서 움직임을 조금씩 천천히").
   긴 페이지 캡처를 창 안에서 움직인다. 위치는 원본 캡처 픽셀(PC 1832×4096, 폰 본문 715×3676)의 섹션 시작선.
   a: 탭(원래 사이트 메뉴)이 차례로 켜지며 그 섹션으로 천천히 스크롤 / b: 탭 없이 섹션마다 멈추며 내려가는 자동 스크롤 / c: 탭 + 왼쪽에서 곧게 닦이는 화면 전환 */
(function () {
  var box = document.querySelector(".cf-wd[data-wd]");
  if (!box) return;
  var mode = box.getAttribute("data-wd");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PCH = 4096, PCV = 1145, MH = 3676, MV = 1402;
  /* 탭: 처음(로고) · SHOP=Best Seller · SRHR=SRHR 문구 · 지속가능성=Sustainability · 브랜드=Naked with Nature 띠 */
  var PC = [0, 1600, 1024, 2808, 2444];
  var MO = [0, 0, 996, 1384, 996];
  var pcVp = box.querySelector(".cf-wd__pc .cf-wd__vp"), mVp = box.querySelector(".cf-wd__m .cf-wd__vp");
  var tabs = [].slice.call(box.querySelectorAll(".cf-wd__tab"));
  var pct = function (y, H, V) { return -Math.min(y, H - V) / H * 100; };
  var place = function (pg, y, H, V) { pg.style.transform = "translate3d(0," + pct(y, H, V) + "%,0)"; };
  var cur = 0, seen = false, timer = 0, hold = 0, DWELL = 4200;

  function markTab(k) {
    tabs.forEach(function (t, i) { t.classList.toggle("is-on", i === k); t.setAttribute("aria-selected", i === k ? "true" : "false"); });
  }
  function wipe(vp, y, H, V) {
    var old = vp.querySelector(".cf-wd__pg:last-child");
    var nu = old.cloneNode(true);
    nu.classList.add("is-wipe"); nu.classList.remove("is-in");
    nu.style.transition = "none"; place(nu, y, H, V); nu.style.transition = "";
    vp.appendChild(nu);
    nu.getBoundingClientRect();
    nu.classList.add("is-in");
    setTimeout(function () { [].slice.call(vp.querySelectorAll(".cf-wd__pg")).forEach(function (p) { if (p !== nu) p.remove(); }); nu.classList.remove("is-wipe", "is-in"); }, 1000);
  }
  function go(k) {
    if (k === cur && box._init) return;
    box._init = 1;
    var same = MO[k] === MO[cur];
    cur = k; markTab(k);
    if (mode === "c") {
      wipe(pcVp, PC[k], PCH, PCV);
      if (!same) wipe(mVp, MO[k], MH, MV);
    } else {
      place(pcVp.querySelector(".cf-wd__pg"), PC[k], PCH, PCV);
      place(mVp.querySelector(".cf-wd__pg"), MO[k], MH, MV);
    }
  }
  function tick() { clearTimeout(timer); if (!seen || reduce) return; timer = setTimeout(function () { go((cur + 1) % PC.length); tick(); }, Math.max(DWELL, hold - Date.now())); }

  /* b: 섹션마다 멈추며 아래로(멈춤 1.8초, 이동 2.6초), 끝에서 맨 위로 천천히 돌아감 */
  var BP = [0, 1024, 1600, 2444, 2808, 2951], BM = [0, 560, 996, 1384, 1900, 2268];
  var bt = 0, last = 0, raf = 0, SEG = 4.4, MOVE = 2.6, BACK = 4;
  var ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  function bpos(t) {
    var n = BP.length - 1, total = n * SEG + SEG + BACK;
    t = t % total;
    var i = Math.floor(t / SEG);
    if (i < n) { var f = Math.max(0, (t - i * SEG - (SEG - MOVE)) / MOVE); f = ease(f); return [BP[i] + (BP[i + 1] - BP[i]) * f, BM[i] + (BM[i + 1] - BM[i]) * f]; }
    var r = t - n * SEG - SEG; if (r < 0) return [BP[n], BM[n]];
    var g = ease(Math.min(1, r / BACK)); return [BP[n] * (1 - g), BM[n] * (1 - g)];
  }
  function frame(now) {
    raf = 0; if (!seen) return;
    if (last) bt += Math.min(.1, (now - last) / 1000); last = now;
    var p = bpos(bt);
    place(pcVp.querySelector(".cf-wd__pg"), p[0], PCH, PCV);
    place(mVp.querySelector(".cf-wd__pg"), p[1], MH, MV);
    raf = requestAnimationFrame(frame);
  }

  tabs.forEach(function (t, i) { t.addEventListener("click", function () { hold = Date.now() + 9000; go(i); tick(); }); });
  go(0);
  new IntersectionObserver(function (es) {
    seen = es[0].isIntersecting;
    if (mode === "b") { if (seen && !reduce && !raf) { last = 0; raf = requestAnimationFrame(frame); } }
    else tick();
  }, { threshold: .35 }).observe(box);
})();
