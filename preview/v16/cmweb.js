/* 체레미마카 WEB DESIGN(12/05 예리 "풀 페이지로 가만히, 홈페이지 메뉴 따라 자동으로 느리게 띡띡 — 각 페이지 레이아웃을 보여줄 수 있게").
   PC·모바일 틀 안의 페이지 전체가 메인 → 브랜드 → 1% for SRHR → 지속가능성 순서로 3초마다 전환 효과 없이 바뀐다. 화면에 보일 때만, 모션 줄이기면 메인에 멈춤.
   다음 페이지 이미지는 틀이 화면 가까이 오면 미리 받아 둔다(바뀔 때 빈 화면 없게). */
(function () {
  var box = document.querySelector(".cf-wd");
  if (!box) return;
  var cols = [].slice.call(box.querySelectorAll(".cf-wd__fr")).map(function (f) { return [].slice.call(f.querySelectorAll(".cf-wd__pg")); });
  var n = cols[0].length, cur = 0, seen = false, timer = 0, DWELL = 3000;
  if (n < 2) return;   /* 12/05 메인 한 장 고정 */
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  function show(k) { cur = k; cols.forEach(function (pgs) { pgs.forEach(function (p, i) { p.classList.toggle("is-on", i === k); }); }); }
  function tick() { clearTimeout(timer); if (!seen) return; timer = setTimeout(function () { show((cur + 1) % n); tick(); }, DWELL); }
  var warm = false;
  new IntersectionObserver(function (es) {
    if (es[0].isIntersecting && !warm) { warm = true; box.querySelectorAll("img").forEach(function (im) { im.loading = "eager"; if (im.decode) im.decode().catch(function () {}); }); }
  }, { rootMargin: "800px 0px" }).observe(box);
  new IntersectionObserver(function (es) { seen = es[0].isIntersecting; tick(); }, { threshold: .2 }).observe(box);
})();
