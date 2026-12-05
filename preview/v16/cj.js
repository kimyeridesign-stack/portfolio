/* CJ THE MARKET 상세(12/05 예리): 채용 실기 과제로 만든 더세페 6월 프로모션 모바일 웹을 코드로 다시 짠 "After" + 피그마 원본 "Before" 나란히, 비비고 브랜드관 웹(바이브 코딩) 화면.
   글은 피그마 원문 그대로 다시 쳐 넣었고(이미지에 박힌 글 아님), 모바일에서 작아 보이던 글자만 키웠다. 숫자·이름이 안 맞던 곳은 아래 FIX 주석 참고.
   case2.js가 window.CJ.page()를 불러 HTML을 받고, window.CJ.init(root)가 동작(자동 스크롤·카운트다운)을 붙인다. */
(function () {
  var I = function (n) { return "img/cj/" + n + ".webp"; };
  var img = function (n, w, h, alt) { return '<img src="' + I(n) + '" width="' + w + '" height="' + h + '" alt="' + (alt || "") + '" loading="eager" decoding="async">'; };

  /* 인기랭킹. FIX: 1번은 이름이 닭가슴살인데 사진은 붕어빵이라 사진(비비고 슈크림붕어빵 300g)에 맞춤 / 4번 쌀은 정상가(33,900)가 할인가(33,915)보다 낮아 39,900으로 / 이름 잘림은 CSS 두 줄 말줄임 */
  var RANK = [
    ["p-bibigo", "UP TO 50%", "[비비고] 슈크림붕어빵 300g", "2,240원", "4,480원"],
    ["p-berry", "UP TO 12%", "[오늘특가]냉동 트리플베리(블루베리+블랙베리+라즈", "30,184원", "34,300원"],
    ["p-hotdog", "UP TO 30%", "[핫도그세트]고메 포테이토치즈 핫도그 400g+통모짜", "21,903원", "31,290원"],
    ["p-rice", "UP TO 15%", "[더마켓 ONLY]햇반 천지향미 쌀 5kg", "33,915원", "39,900원"],
    ["p-chicken", "UP TO 34%", "소바바 황금홀릭 순살 375gX2개", "14,493원", "21,906원"],
    ["p-sandwich", "UP TO 15%", "[특가]그로서리서울 저당 대만샌드위치 3종 딸기X4", "28,050원", "33,000원"]
  ];
  var THUMBS = [["t-dumpling", "6월 13일"], ["t-maeil", "6월 14일 - 15일"], ["t-collard", "6월 16일"], ["t-kimchi", "6월 17일"], ["t-rocket", "6월 18일"]];   /* FIX: 다섯 번째 날짜가 첫 번째와 같은 6월 13일이라 순서대로 6월 18일 */

  var coupon = function (amt, cond, chips) {
    return '<div class="cj-cp"><div class="cj-cp__l">' + chips + '<b>' + amt + '</b><span>중복 할인 쿠폰</span><em>' + cond + '</em></div><div class="cj-cp__r"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m-5-4 5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></div></div>';
  };
  var chip = function (t, c) { return '<i class="cj-chip' + (c ? " " + c : "") + '">' + t + "</i>"; };
  var bonus = function (amt, cond, when, logo, lw, lh) {
    return '<li class="cj-bn"><div class="cj-bn__a"><b>' + amt + "</b><em>" + cond + '</em></div><div class="cj-bn__w">' + when + '</div><div class="cj-bn__l">' + img(logo, lw, lh) + "</div></li>";
  };

  function after() {
    return '<div class="cj" data-cj data-keepcase>' +
      '<div class="cj-bar">종료까지 남은 시간 <b data-cjtime>00일 00시간 00분 00초</b></div>' +
      '<div class="cj-kv"><video src="img/cj/kv.mp4" poster="img/cj/kv-poster.webp" muted loop playsinline autoplay preload="metadata" width="720" height="852"></video></div>' +
      '<nav class="cj-tabs" aria-label="바로가기"><a>최대 20%<br>중복 쿠폰</a><a>보너스<br>결제혜택</a><a>인증<br>이벤트</a><a>MD<br>추천상품</a><a>실시간<br>BEST</a></nav>' +

      '<section class="cj-s cj-coupon"><p class="cj-eb">매일매일 혜택 받으세요!</p><h3 class="cj-h">장바구니 중복 <i class="cj-pur">할인 쿠폰</i></h3>' +
        '<div class="cj-cps">' + coupon("3,000원", "3만원 이상 구매 시", chip("APP 전용")) + coupon("7,000원", "5만원 이상 구매 시", chip("APP 전용")) + coupon("20%", "3만원 이상 구매 시", chip("APP 전용", "is-pur") + chip("첫 구매 혜택", "is-pur")).replace("cj-cp\"", "cj-cp is-pur\"") + "</div>" +
        '<a class="cj-btn">쿠폰 한 번에 받기</a><div class="cj-btns"><a class="cj-btn is-line">쿠폰 적용 상품</a><a class="cj-btn is-line">내 쿠폰 함</a></div></section>' +

      '<a class="cj-ship"><div class="cj-ship__t"><i>6월, 물가 안정 프로젝트</i><b>온도 구분 없이<br><em>4만원 이상 무료배송</em></b><span>자세히보기 ›</span></div>' + img("truck", 400, 325) + "</a>" +

      '<section class="cj-s cj-gray"><p class="cj-eb">잊지 말고 챙기세요</p><h3 class="cj-h"><i class="cj-pur">보너스</i> 결제 혜택</h3>' +
        '<ul class="cj-bns">' + bonus("5,000원 캐시백", "4만원 이상 결제 시", "6월 1일~3일<br>단 3일만", "logo-shinhan", 360, 106) + bonus("8,000원 결제일 할인", "7만원 이상 결제 시", "6월 5일<br>단 하루", "logo-lotte", 358, 90) + bonus("8,000원 결제일 할인", "7만원 이상 결제 시", "6월 10일<br>단 하루", "logo-samsung", 354, 78) + "</ul>" +   /* FIX: 6월 프로모션인데 날짜가 4월 */
        '<p class="cj-note">* 상세 유의사항은 각 카드사 혜택 클릭 후 확인 부탁드립니다.</p><a class="cj-more">꼭 확인하세요 ›</a>' + img("cloud", 400, 294, "") .replace("<img", '<img class="cj-deco cj-deco--cloud" aria-hidden="true"') + "</section>" +

      '<section class="cj-s cj-fridge"><h3 class="cj-h">상반기 결산 <i class="cj-blue">냉장고 정리</i> 이벤트</h3><p class="cj-sub">우리 집 부엌의 유물을 인증해 주세요!</p>' +
        '<div class="cj-rl"><div class="cj-rl__c"><span class="cj-rl__e">작성 예시</span><i class="cj-hash">#우리집유물인증</i><p>나 아직 안 먹었어 😢 우리 집 냉장고에서 유통기한이 16년 4월 까지인 10년 된 햇반 유물을 발견했어요..!</p>' + img("relic-rice", 700, 976).replace("<img", '<img class="cj-rl__i"') + '</div>' +
        '<div class="cj-rl__c"><span class="cj-rl__e">작성 예시</span><i class="cj-hash">#우리집유물인증</i><p>6년 묵은 어묵이에요 😭 언젠가 먹겠다고 아껴둔 어묵..6년이 지났네요 더마켓 덕분에 구출되었네요!</p>' + img("relic-fishcake", 700, 1150).replace("<img", '<img class="cj-rl__i"') + '</div></div>' +
        '<dl class="cj-info"><dt>작성 기간</dt><dd>6/1(수) ~ 6/10(금)</dd><dt>경품</dt><dd><span>1등 더마켓 적립금 10만원 (1명)</span><span>2등 더마켓 적립금 3만원 (10명)</span><span>3등 더마켓 적립금 1만원 (100명)</span><span>아차상 더마켓 적립금 1천원 (300명)</span></dd>' +
        '<dt>당첨자 발표</dt><dd>6/17(금) CJ더마켓 공지사항</dd><dt>참여 방법</dt><dd><ol><li>아래 버튼을 클릭하여 <b>THE라운지</b>로 간다!</li><li>‘+글쓰기 버튼’을 클릭 후 ‘게시글 남기기’ 클릭!</li><li>‘#우리집유물인증’ 해시태그와 함께 우리 집 부엌에서 발견된 유물 사진과 이야기를 올린다</li></ol><p class="cj-tip">TIP 하트를 많이 받으면 당첨 확률이 높아져요.<br>CJ제일제당 상품을 올리면 당첨 확률이 더 높아져요!</p></dd></dl>' +
        '<a class="cj-btn">인증 사진 올리러 가기</a>' + img("gift", 154, 140).replace("<img", '<img class="cj-deco cj-deco--gift" aria-hidden="true"') + "</section>" +

      '<section class="cj-s cj-gray cj-gongu"><p class="cj-eb">친구들아 같이 사자!</p><h3 class="cj-h">더마켓 <i class="cj-grn">공동구매</i></h3>' +
        '<p class="cj-bub"><b>상반기 인기템 PICK!</b>상품들을 공구 특가로 구매하세요!<br>공구 기간 내 목표 수량을 달성하면 공구 성공!</p>' +   /* FIX: "달성하면공구" 띄어쓰기 */
        '<ul class="cj-th">' + THUMBS.map(function (t) { return "<li>" + img(t[0], 400, 400) + "<span>" + t[1] + "</span></li>"; }).join("") + "</ul>" +
        '<div class="cj-gc"><div class="cj-gc__h">[ 공구기간 ] 6월 13일</div><div class="cj-gc__p">' + img("big-dumpling", 949, 540) + '<i class="cj-off"><b>47</b><span>%<br>OFF</span></i></div>' +   /* FIX: 11,180원은 21,180원 대비 47% 할인인데 40으로 적혀 있었음 */
        '<div class="cj-gc__b"><h4>대한민국 1등 만두왕교자의 색다른 변신</h4><p>그거 아세요? 더마켓에서만 파는 왕교자가 있어요! 얇아진 피로 더 쫄깃하고, 속은 더 꽉차게!</p>' +
        '<div class="cj-gc__n">비비고 왕교자</div><div class="cj-gc__pr"><span>정상가</span><s>21,180원</s><span class="is-t">공구 목표가</span><b>11,180원</b></div></div></div>' +   /* FIX: 만두 사진인데 상품명이 호떡믹스 */
        '<p class="cj-hint">↑ 이미지를 클릭하면 공구 페이지로 이동해요</p></section>' +

      '<section class="cj-s cj-rank"><h3 class="cj-h cj-h--k">상반기 인기랭킹</h3><p class="cj-sub">최근 6개월동안 가장 많이 사랑받은 상품이에요</p>' +
        '<div class="cj-cats"><span class="is-on">모든 상품</span><span>밥/죽</span><span>만두</span><span>분식</span><span>국물/메인요리</span><span>스팸</span></div>' +
        '<ul class="cj-pg">' + RANK.map(function (r) {
          return '<li><div class="cj-pg__i">' + img(r[0], 700, 700) + '<i class="cj-pg__b">' + r[1] + '</i><i class="cj-pg__p" aria-hidden="true">+</i></div><p class="cj-pg__n">' + r[2] + '</p><p class="cj-pg__pr"><b>' + r[3] + "</b><s>" + r[4] + "</s></p></li>";
        }).join("") + '</ul><div class="cj-dots" aria-hidden="true"><i class="is-on"></i><i></i><i></i><i></i></div><a class="cj-btn">인기랭킹 전체보기</a></section>' +   /* FIX: 랭킹 버튼이 이벤트 버튼 문구("인증 사진 올리러 가기") 그대로였음 */

      '<section class="cj-s cj-live"><p class="cj-eb">친구들아 같이 사자!</p><h3 class="cj-h cj-h--live"><i class="cj-grn">냠냠</i> LIVE</h3><div class="cj-live__i">' + img("live", 468, 407) + '</div><a class="cj-btn is-grn">라이브 사전혜택 받기</a></section>' +
      "</div>";
  }

  /* 피그마 원본 전체 화면(글자 크기를 키우기 전). 같은 폭에서 After와 나란히 */
  function before() { return '<img class="cj-before" src="img/cj/before.webp" width="720" height="6253" alt="" loading="lazy" decoding="async">'; }

  function phone(cls, inner) { return '<div class="cj-ph ' + cls + '"><div class="cj-ph__s" data-cjs>' + inner + "</div></div>"; }

  window.CJ = {
    page: function () {
      return '<div class="cj-pair"><div class="cj-col"><h3 class="cf-lab">AFTER</h3>' + phone("cj-ph--after", after()) + '</div><div class="cj-col"><h3 class="cf-lab">BEFORE</h3>' + phone("cj-ph--before", before()) + "</div></div>";
    },
    bibigo: function () {
      return '<div class="cj-br"><div class="cj-br__bar" aria-hidden="true"><i></i><i></i><i></i></div><video src="img/cj/bibigo.mp4" poster="img/cj/bibigo-poster.webp" muted loop playsinline autoplay preload="metadata" width="1440" height="900"></video></div>' +
        '<a class="cj-open" href="https://kimyeridesign-stack.github.io/bibigo-brand-page/" target="_blank" rel="noopener"><span>Open live page</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8.5 7H17v8.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></a>';
    },
    init: function (root) {
      var scrs = [].slice.call(root.querySelectorAll("[data-cjs]"));
      if (scrs.length === 2) {
        var A = scrs[0], B = scrs[1], t0 = 0, run = true, paused = false, last = 0, drive = null;
        var ratio = function (e) { return e.scrollTop / Math.max(1, e.scrollHeight - e.clientHeight); };
        var setR = function (e, r) { e.scrollTop = r * (e.scrollHeight - e.clientHeight); };
        var r = 0, dir = 1, vis = false;
        var stop = function () { paused = true; clearTimeout(drive); drive = setTimeout(function () { paused = false; r = ratio(A); }, 4000); };
        scrs.forEach(function (s) {
          ["wheel", "touchstart", "pointerdown"].forEach(function (ev) { s.addEventListener(ev, stop, { passive: true }); });
          s.addEventListener("scroll", function () { if (paused) { var o = s === A ? B : A; setR(o, ratio(s)); } }, { passive: true });
        });
        var tick = function (t) {
          if (vis && !paused && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
            var dt = Math.min(64, t - last); r += dir * dt * 0.000028;   /* 한 화면 길이를 약 36초에 */
            if (r >= 1) { r = 1; dir = -1; } else if (r <= 0) { r = 0; dir = 1; }
            setR(A, r); setR(B, r);
          }
          last = t; requestAnimationFrame(tick);
        };
        if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }, { threshold: 0.25 }).observe(A.parentNode);
        else vis = true;
        requestAnimationFrame(tick);
      }
      /* 카운트다운(데모): 원본의 00일 00시간… 자리에 숫자가 흐르게 */
      var tm = root.querySelector("[data-cjtime]");
      if (tm) {
        var end = Date.now() + (12 * 864e5 + 5 * 36e5 + 30 * 6e4);
        var z = function (n) { return (n < 10 ? "0" : "") + n; };
        setInterval(function () { var d = Math.max(0, end - Date.now()), s = Math.floor(d / 1e3); tm.textContent = z(Math.floor(s / 86400)) + "일 " + z(Math.floor(s % 86400 / 3600)) + "시간 " + z(Math.floor(s % 3600 / 60)) + "분 " + z(s % 60) + "초"; }, 1000);
      }
      /* 영상은 화면에 들어올 때만 재생 */
      [].slice.call(root.querySelectorAll("video")).forEach(function (vd) {
        if (!("IntersectionObserver" in window)) return;
        new IntersectionObserver(function (es) { if (es[0].isIntersecting) vd.play().catch(function () {}); else vd.pause(); }, { threshold: 0.15 }).observe(vd);
      });
    }
  };
})();
