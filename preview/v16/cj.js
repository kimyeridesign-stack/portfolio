/* CJ THE MARKET 상세(12/05 예리 재기획): 더세페 6월 프로모션 모바일 웹(코드로 짠 화면)을 섹션별로 꺼내 두 장씩 놓고, 비비고 브랜드관은 실제 페이지를 작게 연다(웹 속의 웹).
   글은 피그마 원문 그대로 다시 쳐 넣었고(이미지에 박힌 글 아님), 모바일에서 작아 보이던 글자만 키웠다. 숫자·이름이 안 맞던 곳은 아래 FIX 주석 참고.
   case2.js가 window.CJ.cuts()·embed()로 HTML을 받고, window.CJ.init(root)가 동작(섹션 높이 맞춤·웹 속 웹)을 붙인다. */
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
    return '<div class="cj">' +
      '<section class="cj-s cj-coupon"><p class="cj-eb">매일매일 혜택 받으세요!</p><h3 class="cj-h">장바구니 중복 <i class="cj-pur">할인 쿠폰</i></h3>' +
        '<div class="cj-cps">' + coupon("3,000원", "3만원 이상 구매 시", chip("APP 전용")) + coupon("7,000원", "5만원 이상 구매 시", chip("APP 전용")) + coupon("20%", "3만원 이상 구매 시", chip("APP 전용", "is-pur") + chip("첫 구매 혜택", "is-pur")).replace("cj-cp\"", "cj-cp is-pur\"") + "</div>" +
        '<a class="cj-btn">쿠폰 한 번에 받기</a><div class="cj-btns"><a class="cj-btn is-line">쿠폰 적용 상품</a><a class="cj-btn is-line">내 쿠폰 함</a></div></section>' +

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

  /* 섹션 컷: 코드 화면에서 섹션을 하나씩 꺼내 각자 폰 폭(720 기준) 틀에 넣는다. 줄마다 높이가 같도록 init에서 폭을 각 컷의 가로세로비만큼 나눈다 */
  var ROWS = [[".cj-coupon", ".cj-gray:not(.cj-gongu)"], [".cj-fridge", ".cj-gongu"], [".cj-rank", ".cj-live"]];
  var BIBIGO = "https://kimyeridesign-stack.github.io/bibigo-brand-page/";


  /* 더세페 로고 가이드(12/05 예리 "로고 가이드 쳐서 보이도록"). 로고는 KV 영상 마지막 프레임(720폭)에서 다시 그린 벡터(img/cj/thesepe-logo.svg와 같은 패스).
     레퍼: NASA Graphics Standards Manual(1975, Danne & Blackburn) — 모눈 위 그리드 드로잉 / 바탕색별 사용 / 크기 사다리. 치수는 모두 실제 로고에서 잰 배수(x = 세로획 굵기 29.2, 로고 559×152.25).
     안내 글자(x·5.2x·19.1x)는 SVG 밖 HTML로 둬서 폰에서도 글자 크기가 유지된다. */
  var LOGO_D = "M354.7 152.2C350.8 151.8 349.9 151.3 349.5 149.3C349.4 148.6 349.3 100.8 349.4 100C349.9 97.7 351.1 97.2 353.9 98.3C355 98.7 357.3 99.4 361.1 100.6C361.7 100.7 362.8 101 363.6 101.2C364.5 101.4 366.1 101.7 367.1 102C375.8 103.9 376.3 103.6 374.6 97.9C374 96 372.9 89.2 372.4 85.4C372 81.1 372 74.2 372.4 69.9C372.8 66.2 374 59.7 374.7 57.3C375.6 54.1 375.4 53.8 370.9 52.7C365.6 51.4 362.3 51 355.1 50.8C351.5 50.7 351.2 50.6 350.3 49.6C349.3 48.5 349.4 50.5 349.4 24.8L349.4 1.9L349.7 1.4C350.1 0.6 350.6 0.3 351.5 0.1C353.2-0.1 362.3 0.1 365.9 0.4C367 0.5 369.2 0.7 370.9 0.9C375.4 1.2 378.7 1.7 382.1 2.4C383.1 2.6 385.1 2.9 386.5 3.2C387.9 3.4 389.9 3.9 391 4.2C392.1 4.4 394 4.9 395.2 5.2C396.5 5.5 398.3 6 399.1 6.2C400 6.5 401.2 6.9 401.9 7.1C403.3 7.4 409.8 9.6 411.1 10.2C412.2 10.6 415.6 11.9 416.9 12.3C417.9 12.7 418.6 12.7 419.4 12.4C420.2 12.1 423.9 10.6 424.9 10.1C425.4 9.9 426.5 9.4 427.5 9.1C428.5 8.7 429.9 8.2 430.5 8C431.1 7.7 432.5 7.3 433.4 7C434.4 6.7 435.5 6.3 436 6.2C436.4 6 438 5.6 439.4 5.2C440.9 4.8 442.9 4.3 444 4C445.1 3.8 447 3.3 448.2 3.1C449.5 2.9 451.1 2.6 451.7 2.5C456.5 1.4 467.2 0.3 474.7 0.1C481-0.1 481.7 0.1 482.6 1.6L482.9 2.3L483 17.4C483.2 52.3 483.6 49.9 477.8 50.2C471.7 50.6 467.4 51.3 462.8 52.6C458.4 53.9 458.2 54.2 459.1 57.7C459.3 58.5 459.6 59.9 459.8 60.8C459.9 61.7 460.2 63.4 460.4 64.5C461.2 69.4 461.2 70.9 460.2 79.1C459.6 83.8 459.2 85.7 458.6 88.2C458.3 89.1 457.9 90.7 457.7 91.7C457.4 92.8 457.1 94.1 456.8 94.7C456.6 95.3 456.2 96.6 455.9 97.5C455.6 98.4 455.1 99.7 454.8 100.3C453.4 103.4 454 103.8 463.4 105.8C464.4 106 465.7 106.2 466.4 106.4C467.4 106.6 471.1 107.1 473.5 107.3C474 107.3 475.8 107.4 477.5 107.5C481.5 107.6 482.2 107.9 482.8 109.9C483.1 111 483 149.3 482.7 150.1C482 151.6 481.3 151.9 476.8 152C466.6 152.3 450.9 151.4 444.7 150.1C444.1 150 442.8 149.8 442 149.6C439.4 149.2 437.2 148.7 435.9 148.3C435.2 148.2 433.6 147.7 432.3 147.4C429 146.5 426.7 145.5 423.6 143.4C420.8 141.6 420.6 141.4 420 141.3C419.3 141.2 418.5 141.4 417.1 142.1C416.4 142.5 415.2 143 414.4 143.4C413.5 143.7 412.4 144.2 411.9 144.4C411.4 144.7 410.3 145.1 409.6 145.3C408.8 145.6 407.6 146 406.9 146.3C406.2 146.5 404.8 147 403.9 147.2C403 147.5 401.5 147.9 400.6 148.2C398.9 148.7 397.1 149.2 395.1 149.6C394.5 149.7 393.1 150 391.8 150.2C389.2 150.8 386.3 151.3 382.6 151.6C381.2 151.8 379.3 152 378.4 152.1C376.2 152.4 357.4 152.4 354.7 152.2ZM146.4 151.9C138.5 151.4 137.8 151.3 137.2 149.4C136.9 148.5 136.9 148.2 136.8 121C136.8 93.8 136.8 94.1 136.2 93.5C135.6 92.6 137.3 92.7 115.2 92.6C98.5 92.6 95.1 92.5 94.7 92.4C94 92.1 93.2 91.3 92.8 90.7L92.6 90.1L92.6 72.9L92.6 55.7L92.8 55.1C93.2 54.4 93.8 53.8 94.5 53.5C95.1 53.2 95.1 53.2 115.2 53.1C137.6 53.1 135.7 53.1 136.4 52.2C136.9 51.6 136.9 50.9 136.9 26.8C136.9 0.7 136.8 2.5 137.7 1.3C138.3 0.6 138.9 0.3 140.2 0.1C142.4-0.1 175.7 0 176.4 0.3C177.3 0.6 177.9 1.1 178.3 2L178.7 2.7L178.8 50.5L178.8 98.4L179.1 98.7C179.7 99.6 180.6 99.4 182.6 97.9C187.4 94.4 193.5 88.2 195.8 84.4C195.9 84.2 196.3 83.7 196.5 83.3C198.6 80.5 202.3 72.8 203.8 68.5C204.1 67.6 204.6 66.4 204.8 65.8C205 65.1 205.4 63.8 205.7 62.9C205.9 62 206.4 60.5 206.7 59.5C207 58.5 207.5 56.4 207.9 54.8C208.2 53.3 208.7 51.3 208.9 50.4C210.1 45.3 211.5 34 211.9 26.8C211.9 25.4 212 24 212.1 23.6C212.1 23.1 212.2 18.4 212.2 12.9C212.4 2.1 212.4 2.3 213.1 1.3C214.3-0.1 213.8-0 230.4 0L244.2 0.1L244.9 0.4C245.6 0.7 246.4 1.5 246.6 2.2C247.4 4.5 246.2 32.6 244.9 40.8C244.7 41.6 244.3 44.5 243.9 47.2C243.6 49.9 243.1 52.6 243 53.2C242.9 53.8 242.4 56.1 241.9 58.3C241.5 60.5 241 62.8 240.8 63.4C240.6 64.1 240.2 65.6 239.9 66.9C239.6 68.2 239.2 69.7 239 70.3C237.5 75 237.3 76 238 76.7C238.5 77.1 238.6 77.2 241.6 77.6C253.4 79.4 265 88.3 272.2 101.1C273.7 103.7 274.7 104.3 275.1 102.9C275.3 102.3 275.5 76.6 275.3 75.9C274.9 74.4 273.6 74.2 265.5 73.8C251.6 73.1 251.6 73.1 250.4 71.7C249.5 70.6 249.5 69.2 250.3 59.3C250.3 58.4 250.5 54.8 250.6 51.2C251 40.4 251.1 40.1 251.7 38.9C252.5 37.2 251.9 37.3 263.6 37.3L273.7 37.3L274.2 37C275.4 36.5 275.3 38.2 275.4 19.3C275.4 0.8 275.4 2 276.3 1.1C277.4-0 277.4-0 291.9 0L304.3 0.1L304.9 0.3C305.7 0.7 306.1 1.1 306.5 1.9L306.8 2.6L306.9 75C306.9 123.4 306.8 147.8 306.8 148.4C306.6 149.9 306.1 150.8 305.1 151.3L304.6 151.6L282.7 151.6C270.7 151.7 260.2 151.7 259.4 151.6C255.8 151.4 255 150.3 253.7 144C253.4 142.3 252.9 140.2 252.6 139.2C252.4 138.2 251.9 136.6 251.6 135.5C251.4 134.4 250.9 133 250.6 132.2C250.4 131.5 249.9 130.3 249.7 129.5C247.2 121.8 242.4 114.2 237.9 110.5C232.8 106.4 226.1 106 221.4 109.5C220.6 110.1 219.9 110.8 216.6 114.8C215.9 115.7 215 116.8 214.7 117.1C214.3 117.5 213.4 118.5 212.7 119.4C205.2 127.8 195.1 136.2 185.8 141.5C182.3 143.5 177.6 145.9 175 146.9C171.9 148.1 169.4 148.9 167.9 149.3C166.9 149.6 165.5 149.9 164.6 150.2C159.9 151.4 151.3 152.2 146.4 151.9ZM54.8 151.8C47.5 151.5 43.6 151.2 40.2 150.6C37.5 150.2 31.2 148.9 30 148.5C25.6 147.2 24.4 146.8 23.3 146.3C22.6 146 21.6 145.6 20.9 145.3C17.2 143.8 11.9 140.2 9.1 137.2C4.6 132.6 1.1 125.6 0.2 119.5C0.1 118.2 0.1 2.8 0.2 2.1C0.4 1.4 1.3 0.6 2.1 0.3C2.8 0 118.2-0.2 121.3 0.1C122.9 0.2 123.5 0.5 124.2 1.2C125.1 2.2 125 1.2 125 19.6L124.9 36.2L124.7 36.9C124.3 37.8 123.6 38.5 123 38.8C122.4 39 121.2 39.1 83.8 39.1L45.1 39.2L44.6 39.5C44.3 39.6 44 39.9 43.8 40.2L43.6 40.7L43.6 71.4C43.6 106.1 43.5 103.3 44.5 105.3C46.2 108.7 48.2 109.7 56.4 110.8C61.4 111.4 83.1 111.2 91.3 110.4C92.3 110.3 95.8 110 98.9 109.8C107.6 109 110.7 108.7 113.3 108.2C122.2 106.9 123.8 107.1 124.7 109.5C125.1 110.5 125.1 142.8 124.7 143.8C124 145.9 122.8 146.3 115.6 147.5C113.8 147.8 111.3 148.2 109.9 148.4C107.6 148.8 104 149.3 101.5 149.6C101 149.6 99.7 149.8 98.5 149.9C92.1 150.8 85.9 151.3 77.6 151.6C73.2 151.8 58.3 151.9 54.8 151.8ZM316.3 151.6C314.9 151.4 314 150.8 313.6 149.6C313.3 148.9 313.3 3.1 313.6 2.2C314.2 0 313.7 0.1 328.2 0.1L340.3 0.1L340.9 0.4C341.6 0.7 342.1 1.3 342.3 2.2C342.6 3 342.8 146.4 342.5 148.3C342.3 150.2 341.7 151.1 340.5 151.4C339.7 151.6 317.9 151.8 316.3 151.6ZM492.6 151.6C491.6 151.4 490.7 150.9 490.3 150.4C489.6 149.3 489.6 150.5 489.6 125.3C489.6 100.7 489.6 101.1 489 100.4C488.5 99.7 488.4 99.7 478.6 99.6C472.9 99.6 469.2 99.5 468.8 99.4C466.5 98.9 465.7 97.2 466.4 94.1C467.4 89 467.7 87.5 468.1 82.4C468.6 76.3 468.7 71.6 468.2 66.9C467.6 60 467.6 59.5 468.6 58.6C469.5 57.8 469.2 57.8 479.1 57.8C489.4 57.7 488.8 57.7 489.3 56.7L489.6 56.2L489.6 29.3C489.7-0.5 489.6 2 490.5 1.1C491.5-0 491.3 0 506.8 0C523.5 0 522.9-0.1 523.8 1.9L524.1 2.6L524.1 75.8L524.1 149.1L523.8 149.8C523.4 150.6 522.9 151.2 522 151.4C521.2 151.7 493.9 151.8 492.6 151.6ZM532.7 151.6C531.5 151.4 530.6 150.7 530.2 149.7C529.9 148.8 530 2.5 530.3 1.9C531.3-0.1 531.1-0 545.6 0L556.9 0.1L557.6 0.4C558.4 0.8 558.9 1.5 559 2.5C559.3 4.2 559.1 149.4 558.8 149.9C558.5 150.7 557.9 151.2 557.2 151.4C556.6 151.6 533.8 151.8 532.7 151.6ZM416.6 99.4C420.1 98 424.3 90.5 425.6 83.3C427.1 74.4 426.9 66.3 425.2 61C422.6 53.4 417.5 50.7 413 54.6C406 60.7 404.9 89.2 411.3 97.5C413 99.6 414.6 100.2 416.6 99.4Z";
  var LW = 559, LH = 152.25, LX = 29.2;
  var mark = function (fill) { return '<svg class="cj-lg__m" viewBox="0 0 ' + LW + " " + LH + '" aria-hidden="true"><path fill="' + fill + '" fill-rule="evenodd" d="' + LOGO_D + '"/></svg>'; };
  var guide = function () {
    var VW = 819, VH = 362, ox = 130, oy = 105, x = LX, bx = ox + 313.4;
    var P = function (v, t) { return (v / t * 100).toFixed(3) + "%"; };
    var n = ' vector-effect="non-scaling-stroke"';
    var tick = function (x1, y1, x2, y2) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"' + n + "/>"; };
    var svg = '<svg class="cj-lg__g" viewBox="0 0 ' + VW + " " + VH + '" aria-hidden="true"><defs><pattern id="cjlgGrid" width="' + x / 2 + '" height="' + x / 2 + '" patternUnits="userSpaceOnUse" patternTransform="translate(' + ox + " " + oy + ')"><path d="M' + x / 2 + ' 0H0V' + x / 2 + '" fill="none" class="cj-lg__gl"' + n + "/></pattern></defs>" +
      '<rect width="' + VW + '" height="' + VH + '" fill="url(#cjlgGrid)"/>' +
      '<g class="cj-lg__ln">' +
        '<rect x="' + (ox - x) + '" y="' + (oy - x) + '" width="' + (LW + 2 * x) + '" height="' + (LH + 2 * x) + '" fill="none"' + n + "/>" +
        '<rect class="cj-lg__dash" x="' + ox + '" y="' + oy + '" width="' + LW + '" height="' + LH + '" fill="none"' + n + "/>" +
        '<rect class="cj-lg__sq" x="' + (ox - x) + '" y="' + (oy - x) + '" width="' + x + '" height="' + x + '"' + n + "/>" +
        '<rect class="cj-lg__sq" x="' + (ox + LW) + '" y="' + (oy + LH) + '" width="' + x + '" height="' + x + '"' + n + "/>" +
        '<g class="cj-lg__dash">' + tick(bx, oy, bx, 40) + tick(bx + x, oy, bx + x, 40) + "</g>" +
        tick(bx, 48, bx + x, 48) +
        tick(60, oy, 60, oy + LH) + tick(52, oy, 68, oy) + tick(52, oy + LH, 68, oy + LH) +
        tick(ox, 322, ox + LW, 322) + tick(ox, 314, ox, 330) + tick(ox + LW, 314, ox + LW, 330) +
      "</g>" +
      '<g transform="translate(' + ox + " " + oy + ')"><path fill="currentColor" fill-rule="evenodd" d="' + LOGO_D + '"/></g></svg>';
    var lab = function (l, t, s, c) { return '<i class="cj-lg__k' + (c ? " " + c : "") + '" style="left:' + P(l, VW) + ";top:" + P(t, VH) + '">' + s + "</i>"; };
    return '<div class="cj-lg__p cj-lg__p--grid">' + svg +
      lab(bx + x / 2, 30, "x") + lab(ox - x / 2, oy - x / 2, "x", "is-sq") + lab(ox + LW + x / 2, oy + LH + x / 2, "x", "is-sq") +
      lab(36, oy + LH / 2, "5.2x") + lab(ox + LW / 2, 342, "19.1x") + "</div>";
  };

  window.CJ = {
    logo: function () {
      return '<div class="cj-lg" data-cjlg>' + guide() +
        '<div class="cj-lg__r">' +
          '<div class="cj-lg__p cj-lg__p--neg">' + mark("#fff") + "</div>" +
          '<div class="cj-lg__p cj-lg__p--pos">' + mark("#0e6bfe") + "</div>" +
          '<div class="cj-lg__p cj-lg__p--size">' + [1, 2, 3, 4].map(function () { return mark("currentColor"); }).join("") + "</div>" +
        "</div></div>";
    },
    cuts: function () {
      var t = document.createElement("div"); t.innerHTML = after();
      return '<div class="cj-cuts">' + ROWS.map(function (r) {
        return '<div class="cj-cuts__r">' + r.map(function (q) { var e = t.querySelector(q); return '<div class="cj-cut"><div class="cj" data-keepcase>' + (e ? e.outerHTML : "") + "</div></div>"; }).join("") + "</div>";
      }).join("") + "</div>";
    },
    /* 웹 속의 웹(PC): 실제 페이지를 1440×900 화면 그대로 칸 폭에 맞게 줄여 넣는다. 처음엔 투명한 덮개가 있어 사이트 스크롤이 그냥 지나가고, 한 번 누르면 안에서 스크롤·클릭. 칸 밖으로 나가면 다시 덮개 */
    embed: function () {
      return '<div class="cj-emb" data-cjemb><iframe title="bibigo 브랜드관" data-src="' + BIBIGO + '" tabindex="-1"></iframe><button class="cj-emb__on" type="button" aria-label="비비고 브랜드관 페이지 안에서 둘러보기"></button></div>';
    },
    init: function (root) {
      /* 줄마다 같은 높이: 컷 폭 비율 = 가로/세로 (모든 크기가 폭 비례라 비율은 폭과 상관없이 같다) */
      var fit = function () {
        [].slice.call(root.querySelectorAll(".cj-cuts__r")).forEach(function (r) {
          [].slice.call(r.children).forEach(function (c) { var h = c.firstChild.offsetHeight, w = c.offsetWidth; if (h && w) c.style.flexGrow = (w / h).toFixed(4); });
        });
      };
      fit(); requestAnimationFrame(fit); if (document.fonts) document.fonts.ready.then(fit);
      /* 로고 가이드 판: 화면에 들어오면 16px 올라오기(사이트 공통 움직임) */
      var lg = root.querySelector("[data-cjlg]");
      if (lg && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        var ps = [].slice.call(lg.querySelectorAll(".cj-lg__p"));
        lg.classList.add("is-js");
        var lio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); lio.unobserve(e.target); } }); }, { threshold: 0.2 });
        ps.forEach(function (p) { lio.observe(p); });
      }
      var emb = root.querySelector("[data-cjemb]");
      if (emb) {
        var fr = emb.querySelector("iframe"), on = emb.querySelector(".cj-emb__on");
        var sz = function () { emb.style.setProperty("--s", (emb.clientWidth / 1440).toFixed(5)); };
        sz(); addEventListener("resize", sz);
        var load = function () { if (!fr.src) fr.src = fr.dataset.src; };
        if ("IntersectionObserver" in window) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { load(); o.disconnect(); } }, { rootMargin: "800px 0px" }).observe(emb);
        else load();
        on.addEventListener("click", function () { load(); emb.classList.add("is-on"); fr.tabIndex = 0; fr.focus(); });
        emb.addEventListener("mouseleave", function () { emb.classList.remove("is-on"); fr.tabIndex = -1; });
      }
    }
  };
})();
