/* 체레미마카 WEB DESIGN 시연영상 연출(12/05 예리 "긴 화면 말고 스틸컷이 메뉴 넘어가듯 샥샥샥").
   긴 캡처(PC 1832×4096, 폰 715×3676)에서 한 화면 크기씩만 보여 주고(새로 늘리지 않음), 메뉴 탭 순서대로 왼쪽에서 곧게 닦이며(0.5초) 바뀐다. 탭 활성(민트)도 같이.
   자동으로 1.7초마다 다음 화면, 탭을 누르면 그 화면으로(잠시 자동 멈춤). 화면에 보일 때만, 모션 줄이기면 자동 없음. */
(function () {
  var box = document.querySelector(".cf-wd");
  if (!box) return;
  var pcVp = box.querySelector(".cf-wd__pc .cf-wd__vp"), mVp = box.querySelector(".cf-wd__m .cf-wd__vp");
  var tabs = [].slice.call(box.querySelectorAll(".cf-wd__tab"));
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PCH = 4096, MH = 3676;
  /* 탭 순서 = 스틸컷 순서: Cheremi Maka 첫 화면 · Shop Best Seller · SRHR 문구 · 지속가능성(로고 띠+Sustainability) · 브랜드(푸터) — 캡처 y(픽셀) */
  var PC = [0, 1600, 1024, 2444, 2951], MO = [0, 560, 560, 1384, 2268];
  var cur = 0, seen = false, timer = 0, hold = 0, DWELL = 1700;
  var put = function (pg, y, H) { pg.style.transform = "translate3d(0," + (-y / H * 100).toFixed(4) + "%,0)"; };
  put(pcVp.querySelector(".cf-wd__pg"), 0, PCH); put(mVp.querySelector(".cf-wd__pg"), 0, MH);
  function wipe(vp, y, H) {
    var old = vp.querySelector(".cf-wd__pg:last-child"), nu = old.cloneNode(true);
    nu.classList.add("is-wipe"); put(nu, y, H); vp.appendChild(nu);
    nu.getBoundingClientRect(); nu.classList.add("is-in");
    setTimeout(function () { [].slice.call(vp.querySelectorAll(".cf-wd__pg")).forEach(function (p) { if (p !== nu) p.remove(); }); nu.classList.remove("is-wipe", "is-in"); }, 560);
  }
  function go(k) {
    if (k === cur) return;
    var samePh = MO[k] === MO[cur];
    cur = k;
    tabs.forEach(function (t, i) { t.classList.toggle("is-on", i === k); t.setAttribute("aria-selected", i === k ? "true" : "false"); });
    wipe(pcVp, PC[k], PCH);
    if (!samePh) wipe(mVp, MO[k], MH);
  }
  function tick() { clearTimeout(timer); if (!seen || reduce) return; timer = setTimeout(function () { go((cur + 1) % PC.length); tick(); }, Math.max(DWELL, hold - Date.now())); }
  tabs.forEach(function (t, i) { t.addEventListener("click", function () { hold = Date.now() + 6000; go(i); tick(); }); });
  new IntersectionObserver(function (es) { seen = es[0].isIntersecting; tick(); }, { threshold: .35 }).observe(box);
})();
