/* 체레미마카 WEB DESIGN(12/05 예리 최종: 틀 안 화면이 탭 순서대로 통째로 띡띡 바뀜, 전환 효과 없음).
   원본 긴 캡처(PC 1832×4096, 모바일 715×3676)에서 틀 비율 한 화면씩 잘라 쓴다(새로 늘리지 않음). 탭은 지금 컷 하나만 민트. 1.8초마다 자동, 탭 클릭 시 그 컷(잠시 멈춤). 화면에 보일 때만, 모션 줄이기면 자동 없음. */
(function () {
  var box = document.querySelector(".cf-wd");
  if (!box) return;
  var tabs = [].slice.call(box.querySelectorAll(".cf-wd__tab"));
  var pcPg = box.querySelector(".cf-wd__pc .cf-wd__pg"), mPg = box.querySelector(".cf-wd__m .cf-wd__pg");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PCH = 4096, MH = 3676;
  /* 탭 순서: Cheremi Maka 첫 화면 · Shop Best Seller · SRHR 문구 · 지속가능성 · 브랜드(로고 띠) — 캡처 y(픽셀) */
  var PC = [0, 1560, 1024, 2808, 2444], MO = [0, 560, 996, 1384, 2268];
  var put = function (pg, y, H) { pg.style.transform = "translate3d(0," + (-y / H * 100).toFixed(4) + "%,0)"; };
  var cur = -1, seen = false, timer = 0, hold = 0, DWELL = 1800;
  function go(k) {
    cur = k;
    tabs.forEach(function (t, i) { t.classList.toggle("is-on", i === k); t.setAttribute("aria-selected", i === k ? "true" : "false"); });
    put(pcPg, PC[k], PCH); put(mPg, MO[k], MH);
  }
  function tick() { clearTimeout(timer); if (!seen || reduce) return; timer = setTimeout(function () { go((cur + 1) % PC.length); tick(); }, Math.max(DWELL, hold - Date.now())); }
  tabs.forEach(function (t, i) { t.addEventListener("click", function () { hold = Date.now() + 6000; go(i); tick(); }); });
  go(0);
  new IntersectionObserver(function (es) { seen = es[0].isIntersecting; tick(); }, { threshold: .35 }).observe(box);
})();
