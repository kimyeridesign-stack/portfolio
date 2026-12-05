/* 체레미마카 WEB DESIGN(12/05 예리 "전체 풀 페이지로, 그 다음 섹션별로 나오게").
   긴 풀페이지를 섹션 구간 조각으로 쌓아 두고, 조각이 화면에 들어오면 안쪽이 16px 올라오며 0.6초에 나타난다(사이트 공통 문법). 한 번 나타나면 그대로. 모션 줄이기면 처음부터 다 보임. */
(function () {
  var box = document.querySelector(".cf-wd");
  if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  box.classList.add("is-js");
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      if (e.target.parentNode.classList.contains("cf-wd__m") && e.target === e.target.parentNode.querySelector(".cf-wd__s")) e.target.parentNode.classList.add("is-in");
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -12% 0px", threshold: 0 });
  box.querySelectorAll(".cf-wd__s").forEach(function (s) { io.observe(s); });
})();
