/* 체레미 제품 목록 + 사진: 줄에 올리거나(마우스) 누르면(터치) 그 제품 사진이 왼쪽부터 곧게 닦이며 바뀐다 */
(function () {
  var el = document.querySelector("[data-cml]"); if (!el) return;
  var its = el.querySelectorAll(".cml__it"), ims = el.querySelectorAll(".cml__im"), cur = 0;
  var go = function (k) {
    if (k === cur) return;
    ims.forEach(function (im) { im.classList.remove("is-was"); });
    ims[cur].classList.remove("is-on"); ims[cur].classList.add("is-was"); its[cur].classList.remove("is-on");
    ims[k].classList.add("is-on"); its[k].classList.add("is-on"); cur = k;
  };
  ims.forEach(function (im) { im.loading = "eager"; });   /* 바꿀 때 빈칸이 안 보이게 미리 받아 둔다 */
  its.forEach(function (b, k) {
    b.addEventListener("click", function () { go(k); });
    b.addEventListener("mouseenter", function () { if (matchMedia("(hover: hover)").matches) go(k); });
    b.addEventListener("focus", function () { go(k); });
  });
})();
