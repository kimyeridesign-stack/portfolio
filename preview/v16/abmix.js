/* 소개 섞은 시안(12/03, 예리 선택 전 미리보기 전용): ?ab=a|b|c 일 때만 켜진다.
   큰 글자(.ab1)는 그대로 두고, 그 아래 정보 구조를 옛 About 판처럼 가볍게 다시 짠다.
   a = 사진 + 커리어 표 펼침 / b = 사진 없이 커리어 표 펼침 / c = 사진 + 커리어 표 접힘(지금 규칙) */
(function () {
  var m = /[?&]ab=([abc])/.exec(location.search); if (!m) return;
  var v = m[1], ab = document.querySelector("#about"); if (!ab) return;
  var grid = ab.querySelector(".about__grid"), cv = ab.querySelector(".about > .cv"); if (!grid || !cv) return;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var el = function (t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  document.documentElement.classList.add("abx-on", "abx-" + v);

  var x = el("div", "abx");
  var L = el("div", "abx__l rv"), Q = el("div", "abx__q rv"), C = el("div", "abx__cv");
  L.appendChild(el("h2", "abx__h", $(".ab1__h", grid).innerHTML));
  var rows = el("ul", "abx__rows");
  $$(".rows li", grid).forEach(function (li) { var r = li.cloneNode(true), s = r.querySelector("span"); var k = el("li"); k.appendChild(el("span", "", s.textContent)); s.remove(); k.appendChild(el("b", "", r.innerHTML)); rows.appendChild(k); });
  L.appendChild(rows);
  L.appendChild(el("p", "abx__bio", $(".about__bio", grid).innerHTML));
  Q.appendChild(el("p", "", $(".ab1__q", grid).innerHTML));
  x.appendChild(L); x.appendChild(Q);
  if (v !== "b") { var P = el("div", "abx__ph rv"); P.innerHTML = '<img src="img/about/profile-cut.webp" alt="김예리" width="685" height="801" loading="lazy">'; x.appendChild(P); }

  /* 커리어·학력 표: 기간 / 직책 / 회사(설명·담당) */
  function table(g, title, head) {
    var t = el("div", "abx__t"), hd = el("button", "abx__th rv"); hd.type = "button"; hd.innerHTML = "<span>" + title + "</span>";
    t.appendChild(hd);
    var body = el("div", "abx__tb"), inner = el("div", "abx__ti");
    if (head) inner.appendChild(el("div", "abx__tr abx__tr--h", "<span>Period</span><span>Role</span><span>Work</span>"));
    $$(".acc", g).forEach(function (a) {
      var nm = $(".acc__name", a).cloneNode(true), lt = nm.querySelector(".lt"), role = lt ? lt.textContent : ""; if (lt) lt.remove();
      var pad = $(".acc__pad", a), w = "<b>" + nm.textContent + "</b>";
      if (pad) { var p = $("p", pad), ul = $("ul", pad); if (p) w += "<p>" + p.innerHTML + "</p>"; if (ul) w += "<ul>" + ul.innerHTML + "</ul>"; }
      inner.appendChild(el("div", "abx__tr rv", "<span class='abx__when'>" + $(".acc__when", a).textContent + "</span><span class='abx__role'>" + role + "</span><div class='abx__w'>" + w + "</div>"));
    });
    body.appendChild(inner); t.appendChild(body);
    if (v === "c") { t.classList.add("is-fold"); hd.setAttribute("aria-expanded", "false"); hd.addEventListener("click", function () { var o = t.classList.toggle("open"); hd.setAttribute("aria-expanded", o ? "true" : "false"); }); }
    else hd.tabIndex = -1;
    return t;
  }
  var gs = $$(".cv__g", cv);
  C.appendChild(table(gs[0], "Career", true));
  if (gs[1]) C.appendChild(table(gs[1], "Education", false));
  x.appendChild(C);

  grid.parentNode.insertBefore(x, grid);
  /* 새로 만든 .rv도 화면에 들어오면 나타나게 */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" }) : null;
  $$(".rv", x).forEach(function (r) { io ? io.observe(r) : r.classList.add("in"); });
})();
