/* 체레미마카 WEB DESIGN(12/05 예리 "스크롤·폰 틀 없이 전체 한 판, 전환 없이 띡띡띡").
   PC·모바일 캡처 전체가 잘림 없이 보이고, 메뉴 탭 순서대로 그 메뉴 구간만 밝게(나머지는 옅은 종이색으로 덮음) 즉시 바뀐다. 전환 효과 없음.
   구간(캡처 픽셀): PC 4096 / 모바일 본문 3676. 모바일엔 Best Seller·SRHR 문구가 없어 Shop·SRHR은 첫 화면 구간을 밝힌다. 1.8초마다 자동, 탭 클릭 시 그 컷(잠시 자동 멈춤). 화면에 보일 때만, 모션 줄이기면 자동 없음. */
(function () {
  var box = document.querySelector(".cf-wd");
  if (!box) return;
  var tabs = [].slice.call(box.querySelectorAll(".cf-wd__tab"));
  var dimPC = box.querySelector(".cf-wd__pc .cf-wd__dim"), dimM = box.querySelector(".cf-wd__m .cf-wd__dim");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PCH = 4096, MH = 3676;
  /* 탭 순서: Cheremi Maka(첫 화면) · Shop(Best Seller) · SRHR(문구) · 지속가능성 · 브랜드(로고 띠 + 푸터) */
  var PC = [[[0, 1024]], [[1560, 2444]], [[1024, 1560]], [[2808, 3536]], [[2444, 2808], [3536, 4096]]];
  var MO = [[[0, 996]], [[0, 996]], [[0, 996]], [[1384, 2840]], [[996, 1384], [2840, 3676]]];
  function bands(rs, H) {   /* 하드 스톱: 옅은 면은 덮개 색, 밝은 구간은 투명 */
    var s = [], at = 0, c = "color-mix(in srgb, var(--paper) 80%, transparent)", t = "transparent";
    var p = function (v) { return (v / H * 100).toFixed(3) + "%"; };
    rs.forEach(function (r) { if (r[0] > at) s.push(c + " " + p(at) + " " + p(r[0])); s.push(t + " " + p(r[0]) + " " + p(r[1])); at = r[1]; });
    if (at < H) s.push(c + " " + p(at) + " 100%");
    return "linear-gradient(to bottom," + s.join(",") + ")";
  }
  var cur = -1, seen = false, timer = 0, hold = 0, DWELL = 1800;
  function go(k) {
    cur = k;
    tabs.forEach(function (t, i) { t.classList.toggle("is-on", i === k); t.setAttribute("aria-selected", i === k ? "true" : "false"); });
    dimPC.style.background = bands(PC[k], PCH); dimM.style.background = bands(MO[k], MH);
  }
  function tick() { clearTimeout(timer); if (!seen || reduce) return; timer = setTimeout(function () { go((cur + 1) % PC.length); tick(); }, Math.max(DWELL, hold - Date.now())); }
  tabs.forEach(function (t, i) { t.addEventListener("click", function () { hold = Date.now() + 6000; go(i); tick(); }); });
  go(0);
  new IntersectionObserver(function (es) { seen = es[0].isIntersecting; tick(); }, { threshold: .35 }).observe(box);
})();
