/* CJ THE MARKET 상세(12/05 예리 재기획): 더세페 6월 프로모션 모바일 웹(코드로 짠 화면)을 섹션별로 꺼내 두 장씩 놓고, 비비고 브랜드관은 실제 페이지를 끝까지 스크롤하는 녹화 영상으로 보여 준다.
   글은 피그마 원문 그대로 다시 쳐 넣었고(이미지에 박힌 글 아님), 모바일에서 작아 보이던 글자만 키웠다. 숫자·이름이 안 맞던 곳은 아래 FIX 주석 참고.
   case2.js가 window.CJ.cuts()·scroll()로 HTML을 받고, window.CJ.init(root)가 등장 움직임과 영상 재생을 붙인다. */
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

  /* 섹션 컷(12/05 예리 "상세페이지 어떻게 올렸는지 보고 규칙대로"): 체레미 Web Design과 같은 문법 = 옅은 회색 무대 하나 위에 화면을 틈 없이.
     모든 섹션을 같은 폭(같은 배율)으로 두 줄기에 이어 붙이고(실제 페이지처럼 섹션끼리 맞닿음), 두 줄기는 아래 끝을 맞춘다. 모바일은 한 줄기.
     섹션마다 화면에 들어오면 16px·0.6초 올라온다. 박스 테두리·칸 사이 틈·섹션마다 다른 배율은 쓰지 않는다 */
  var COLS = [[".cj-coupon", ".cj-gray:not(.cj-gongu)", ".cj-fridge"], [".cj-gongu", ".cj-rank", ".cj-live"]];
  var BIBIGO_V = "img/cj/bb-scroll";


  /* 더세페 로고 가이드(12/05 예리 "로고 가이드 쳐서 보이도록"). 로고는 예리 원본 더세페로고.ai 아웃라인 벡터(img/cj/thesepe-logo.svg와 같은 패스, evenodd).
     레퍼: NASA Graphics Standards Manual(1975, Danne & Blackburn) — 모눈 위 그리드 드로잉 / 바탕색별 사용 / 크기 사다리. 치수는 모두 실제 로고에서 잰 배수(x = 세로획 굵기 52.75, 로고 1011.75×277.25 → 높이 5.3x·폭 19.2x).
     안내 글자(x·5.2x·19.1x)는 SVG 밖 HTML로 둬서 폰에서도 글자 크기가 유지된다. */
  var LOGO_D = "M550.83 0.2L502.67 0.24C500.49 0.25 498.34 2.94 498.34 5.18L498.35 68.19L457.61 67.99C455.99 68.94 454.63 71.12 454.25 73.11L453.29 103.01L451.56 128.21C452.26 130.49 454.23 132.55 456.53 132.7L498.38 135.26L498.09 194.38C490.89 179.73 483.09 167.78 471.25 157.72C459.55 147.02 444.83 140.93 428.49 140.43C442.92 97.56 446.9 50.08 446.6 5.32C446.62 2.6 444.46 0.21 441.77 0.21L389.7 0.17C386.81 0.17 384.48 2.34 384.45 5.13L384.18 32.87C383.84 67.39 377.04 113.59 360.34 143.84C351.52 159.82 339.52 173.02 323.3 182.95L323.31 4.75C323.31 1.99 320.06 0.22 317.81 0.22L252.77 0.23C249.43 0.54 247.69 2.96 247.69 6.27L247.75 96.88L172.74 96.81C169.58 96.8 167.31 99.11 167.49 102.2L167.55 164.27C167.88 166.28 169.72 168.14 171.75 168.14L247.61 168.18L247.79 270.14C247.8 275.1 252.22 274.97 255.71 275.35C283.9 278.47 310.14 271.99 334.55 258.02C359.48 243.75 379.8 224.58 397.38 201.82C404.04 193.2 417.29 192.6 426.29 197.77C446.62 209.45 456.06 244.77 460.68 268.32C461.57 272.88 463.8 275.66 468.79 275.66L550.71 275.62C553.37 275.61 555.05 272.75 555.05 270.08L555.07 4.43C555.07 2.1 552.66 0.2 550.83 0.2 M219.05 195C181.49 200.27 145.16 203 107.82 202.06L89.79 199.58C81.95 196.67 78.77 191.11 78.77 183.16L78.74 71.25L221.54 71.27C224.01 71.27 226 68.47 226.07 66.33L226.1 4.2C226.1 2.46 223.56 0.21 221.57 0.21L5.89 0.16C3.32 0.16 0.05 1.89 0.06 4.75L0.33 210.45C0.35 224.73 6.54 238.25 15.63 248.21C35.59 270.07 72.19 274.96 101.41 275.81C142.03 277 182.04 273.45 221.88 265.54C224.12 265.09 226.15 262.52 226.15 260.32L226.07 199.24C226.07 196.23 222.62 194.5 219.05 195 M615.82 0.13L570.78 0.24C569.26 0.25 566.96 2.72 566.96 4.55L567.02 270.91C567.02 273.63 569.34 275.69 571.62 275.68L615.32 275.64C618.4 275.63 619.8 272.78 619.8 270.07L619.68 5.43C619.68 2.55 618.54 0.12 615.82 0.13 M1011.57 5.43C1011.57 2.56 1010.42 0.12 1007.7 0.13L962.66 0.24C961.15 0.25 958.84 2.72 958.84 4.55L958.9 270.91C958.9 273.64 961.22 275.69 963.5 275.68L1007.21 275.64C1010.29 275.63 1011.69 272.78 1011.69 270.07ZM1011.57 5.43 M756.32 257.54L756.37 257.56C756.46 257.51 756.55 257.46 756.64 257.4C756.53 257.45 756.42 257.5 756.32 257.54 M948.17 5.5C948.17 2.1 945.54 0.17 942.82 0.16L890.73 0.09C888.12 0.09 885.77 2.7 885.77 5.36L885.79 105.33L849.65 105.28C849.04 105.28 847.89 105.73 847.08 106.3C846.63 106.62 846.28 106.97 846.19 107.3C845.68 109.25 847.52 117.52 847.8 131.02C848.02 141.8 847.24 155.93 843.46 172.86C843.08 174.58 843.13 177.32 843.75 178.5C844.37 179.67 847.2 180.86 848.7 180.88L885.81 181.3L885.76 270.1C885.75 273.55 888.55 275.69 891.69 275.69L942.75 275.64C946.78 275.64 948.23 272.74 948.23 268.9ZM948.17 5.5 M756.23 179.46C740.42 193.27 729.15 145.47 741.4 107.92C743.5 101.48 748.59 96.04 754.86 95.89C767.43 95.61 772.73 117.93 772.07 131.74C771.23 149.09 768.56 168.68 756.23 179.46M869.69 195.55C858.52 195.86 848.21 194.38 837.42 192.21L820.35 188.04C822.79 182.55 824.92 176.86 826.74 170.97C832.27 153.09 833.78 136.68 833.94 124.92C832.99 116.1 831.25 107.18 828.73 98.23C841.37 93.91 854.29 91.33 867.73 91.34C871.68 91.34 873.79 88.66 873.78 84.62L873.69 4.53C873.69 2.42 871.86 0.14 869.76 0.16C830.79 0.56 792.33 6.82 756.83 23.97C717 7.27 675.4-0.84 632.24 0.5L632.03 87.66C632.02 89.95 634.68 92.06 636.73 92.36C651.37 91.7 665.19 93.75 679.75 98.04C670.76 127.25 671.16 157.91 680.6 188C665.25 186.4 649.93 182.71 634.96 176.75C633.98 177.58 632.37 179.72 632.02 180.86L632.1 271.34C632.1 274.06 634.24 275.82 636.72 276.04C679.06 279.74 722.36 274.93 759.71 255.58C759.71 255.58 771 265.78 782.5 267.77C810.79 275.94 839.94 276.71 869.55 276.06C873.04 275.98 873.7 273.09 873.7 270.21L873.7 199.37C873.37 197.62 871.32 195.5 869.69 195.55";
  var LW = 1011.75, LH = 277.25, LX = 52.75, LBAR = 567, GK = 559 / LW;   /* 원본 ai 단위. 가이드 판은 559 폭 좌표계라 GK로 줄여 그린다 */
  var mark = function (fill) { return '<svg class="cj-lg__m" viewBox="0 0 ' + LW + " " + LH + '" aria-hidden="true"><path fill="' + fill + '" fill-rule="evenodd" d="' + LOGO_D + '"/></svg>'; };
  var guide = function () {
    var K0 = 1.25, VW = Math.round(819 * K0), VH = Math.round(362 * K0), dx = (VW - 819) / 2, dy = (VH - 362) / 2, ox = 130, oy = 105, x = LX * GK, bx = ox + LBAR * GK, LW = 559, LH = 277.25 * GK;
    var P = function (v, t) { return (v / t * 100).toFixed(3) + "%"; };
    var n = ' vector-effect="non-scaling-stroke"';
    var tick = function (x1, y1, x2, y2) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"' + n + "/>"; };
    var svg = '<svg class="cj-lg__g" viewBox="0 0 ' + VW + " " + VH + '" aria-hidden="true"><defs><pattern id="cjlgGrid" width="' + x / 2 + '" height="' + x / 2 + '" patternUnits="userSpaceOnUse" patternTransform="translate(' + (ox + dx) + " " + (oy + dy) + ')"><path d="M' + x / 2 + ' 0H0V' + x / 2 + '" fill="none" class="cj-lg__gl"' + n + "/></pattern></defs>" +
      '<rect width="' + VW + '" height="' + VH + '" fill="url(#cjlgGrid)"/>' +
      '<g transform="translate(' + dx + " " + dy + ')"><g class="cj-lg__ln">' +
        '<rect x="' + (ox - x) + '" y="' + (oy - x) + '" width="' + (LW + 2 * x) + '" height="' + (LH + 2 * x) + '" fill="none"' + n + "/>" +
        '<rect class="cj-lg__dash" x="' + ox + '" y="' + oy + '" width="' + LW + '" height="' + LH + '" fill="none"' + n + "/>" +
        '<rect class="cj-lg__sq" x="' + (ox - x) + '" y="' + (oy - x) + '" width="' + x + '" height="' + x + '"' + n + "/>" +
        '<rect class="cj-lg__sq" x="' + (ox + LW) + '" y="' + (oy + LH) + '" width="' + x + '" height="' + x + '"' + n + "/>" +
        '<g class="cj-lg__dash">' + tick(bx, oy, bx, 40) + tick(bx + x, oy, bx + x, 40) + "</g>" +
        tick(bx, 48, bx + x, 48) +
        tick(60, oy, 60, oy + LH) + tick(52, oy, 68, oy) + tick(52, oy + LH, 68, oy + LH) +
        tick(ox, 322, ox + LW, 322) + tick(ox, 314, ox, 330) + tick(ox + LW, 314, ox + LW, 330) +
      "</g>" +
      '<g transform="translate(' + ox + " " + oy + ") scale(" + GK + ')"><path fill="currentColor" fill-rule="evenodd" d="' + LOGO_D + '"/></g></g></svg>';
    var lab = function (l, t, s, c) { return '<i class="cj-lg__k' + (c ? " " + c : "") + '" style="left:' + P(l + dx, VW) + ";top:" + P(t + dy, VH) + '">' + s + "</i>"; };
    return '<div class="cj-lg__p cj-lg__p--grid">' + svg +
      lab(bx + x / 2, 30, "x") + lab(ox - x / 2, oy - x / 2, "x", "is-sq") + lab(ox + LW + x / 2, oy + LH + x / 2, "x", "is-sq") +
      lab(36, oy + LH / 2, "5.3x") + lab(ox + LW / 2, 342, "19.2x") + "</div>";
  };

  window.CJ = {
    logo: function () {
      return '<div class="cj-lg" data-cjlg>' + guide() + "</div>";
    },
    cuts: function () {
      /* 12/05 예리 "비포로, 핸드폰 목업에 스크롤 내려서": 디자인을 고친 코드 재현(after) 대신 원래 시안 이미지(before.webp 720×6253, 원본 그대로)를 폰 한 대 화면에 넣고 init의 폰 스크롤로 위→아래로 흘린다.
         폰은 홈 화면에서 쓰던 3D 아이폰 틀(img/phone-frame.webp, v16.css .phone과 같은 화면 자리)을 그대로 쓴다. 무대는 직각 */
      /* 12/05 예리 "핸드폰 2개, 하나는 KV 움직이는 거, 하나는 스크롤" → "KV만 꽉 차게": 왼쪽 = 예리가 준 배경 영상에서 누끼 딴 오브제를 폰 비율에 맞게 다시 배치한 코드 모션(파란 그라데이션 + 둥둥), 그 위에 글자·더세페 로고(원본 벡터)·UP TO 70% 원을 진짜 텍스트로 얹음. 위치·크기 비율은 원래 KV(720×852)에서 잰 값. 오른쪽 = 비포 전체가 천천히 스크롤 */
      var KVO = ["basket", "milk", "gift", "cloud-r", "gift2", "cloud", "cup", "tub", "cloud-2"];   /* 비포 이미지는 before-v3(12/05 예리 "피그마에서 작은 것만 키워, 인상 바뀌면 냅둬": 피그마 비포 2x 내보내기 위에 퀵메뉴 탭 16·17→20, 버튼 20→24, 보너스 조건·유의사항·꼭 확인하세요·이미지 클릭 안내 12→15, 공구 날짜 13→15, 쿠폰 조건 14.7→17, TIP 13→15, 작성 예시 7→10을 Pretendard 같은 색으로. APP 전용 칩·UP TO 배지·취소선 가격은 인상 바뀌어서 그대로). 12/05 예리 "누끼 따서 비슷하게 영상": 배경 영상(kv-bg.mp4)의 한 프레임에서 오브제 8개를 누끼(img/cj/kvo), 폰 화면 비율에 맞춰 위아래 고르게 다시 배치하고 CSS로 둥둥 띄움. -2는 같은 그림 재사용 */
      var bf = '<img src="' + I("before-v3") + '" width="720" height="6253" alt="" loading="eager" decoding="async">';
      var ph = function (inner, scroll, label) { return '<div class="cj-col cj-rv"><div class="cj-ph" role="img" aria-label="' + label + '"><div class="cj-ph__scr"' + (scroll ? " data-cjph" : "") + ">" + inner + '</div><img class="cj-ph__f" src="img/phone-frame.webp" width="615" height="1200" alt="" aria-hidden="true"></div></div>'; };
      return '<div class="cj-stage cj-stage--ph"><div class="cj-scr">' +
        ph('<div class="cj-ph__kv" data-keepcase><div class="cj-kv__o" aria-hidden="true">' + KVO.map(function (o) { return '<img class="cj-kv__' + o + '" src="img/cj/kvo/' + o.replace(/-\d$/, "") + '.webp" alt="">'; }).join("") + "</div>" +
          '<i class="cj-kv__b" aria-hidden="true"><span>UP TO</span><b>70%</b></i><div class="cj-kv__t"><p>상반기 결산 프로모션</p>' + mark("#fff").replace('class="cj-lg__m"', 'class="cj-kv__m"') + "<p>6.01 - 6.30</p></div></div>", 0, "CJ 더마켓 앱 더세페 프로모션 KV, 움직이는 화면") +
        ph(bf, 1, "CJ 더마켓 앱 더세페 프로모션 페이지 전체를 위에서 아래로 스크롤") +
        "</div></div>";
    },
    /* 12/05 예리 "띡띡 멈춤 → 빠르고 자연스럽게": 녹화 영상의 멈춤·중복 프레임을 빼고 스크롤 구간을 일정 속도(초당 화면 0.7장, 시작·끝만 부드럽게)로 다시 짜 60fps로 구움(25초 → 13초).
       비비고 브랜드관(12/05 예리 "스크롤 되면서 애니메이션 나오는 거 스크롤 내려가는 것까지"): 실제 페이지를 1440×900 화면으로 위에서 끝까지 스크롤하며 녹화한 영상.
       히어로 슬라이드(로고 → 사진)와 섹션 등장 움직임이 그대로 담김. 같은 회색 무대 위, 기기 틀 없이(체레미 Web Design과 같은 문법). PC 2160px·폰 1440px 영상 */
    scroll: function (mob) {
      return '<div class="cj-stage cj-stage--web"><div class="cj-web"><video src="' + BIBIGO_V + (mob ? "-m" : "") + '.mp4?v=2" poster="' + BIBIGO_V + '-poster.webp" width="1440" height="900" muted loop playsinline autoplay preload="metadata" aria-label="비비고 브랜드관 페이지를 위에서 아래로 스크롤하는 화면"></video></div></div>';
    },
    init: function (root) {
      /* 폰 화면 자동 스크롤: 화면 높이의 13%/초로 끊김 없이 내려가고, 끝에서 1.2초 쉬었다 되감기 없이 맨 위에서 바로 다시.
         화면에 보일 때만(12/05 예리: 마우스 올려도 멈추지 않음). 모션 줄이기면 자동 없이 화면 안 스크롤만 */
      var rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      [].slice.call(root.querySelectorAll("[data-cjph]")).forEach(function (scr, k) {
        var pg = scr.firstElementChild, pos = 0, hold = 600 + k * 500, last = 0, vis = false, hov = false, raf = 0, back = null, run0 = 0;
        if (rm) { scr.classList.add("is-free"); return; }
        var max = function () { return Math.max(0, pg.offsetHeight - scr.clientHeight); };
        var put = function () { pg.style.transform = "translate3d(0," + (-pos).toFixed(2) + "px,0)"; };
        var step = function (t) {
          raf = 0; if (!vis) return;
          var dt = last ? Math.min(t - last, 64) : 0; last = t;
          if (!hov) {
            var m = max();
            if (hold > 0) hold -= dt;
            else if (back) { pos = 0; back = null; }   /* 12/05 예리 "비비고처럼 바로 다시": 끝에서 1.2초 멈춘 뒤 되감기 없이 맨 위로 바로 */
            else {
              /* 비비고 영상과 같은 모션: 일정 속도(초당 화면 0.13장, 예리 "천천히"), 출발 0.6초만 서서히 붙고 끝 0.6초만 서서히 멈춤 */
              var vm = scr.clientHeight * .13, run = (run0 += dt) / 600, left = (m - pos) / (vm * .3);
              pos += vm * Math.max(.06, Math.min(1, run, Math.sqrt(Math.max(0, left)))) * dt / 1000;
              if (pos >= m - .5) { pos = m; back = 1; hold = 1200; run0 = 0; }
            }
            put();
          }
          raf = requestAnimationFrame(step);
        };
        var go = function () { if (!raf && vis) { last = 0; raf = requestAnimationFrame(step); } };
        if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; go(); }, { threshold: .15 }).observe(scr);
        else { vis = true; go(); }
      });
      /* 영상은 화면에 있을 때만 재생 */
      [].slice.call(root.querySelectorAll(".cj-web video, .cj-ph video")).forEach(function (v) {
        if (!("IntersectionObserver" in window)) return;
        new IntersectionObserver(function (es) { if (es[0].isIntersecting) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else v.pause(); }, { threshold: 0.2 }).observe(v);
      });
      var rv = [].slice.call(root.querySelectorAll(".cj-rv, .cj-web"));
      if (!rv.length || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      [].slice.call(root.querySelectorAll(".cj-stage")).forEach(function (s) { s.classList.add("is-js"); });
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
      rv.forEach(function (e) { io.observe(e); });
      /* 로고 가이드 판: 화면에 들어오면 16px 올라오기(사이트 공통 움직임) */
      var lg = root.querySelector("[data-cjlg]");
      if (lg && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        var ps = [].slice.call(lg.querySelectorAll(".cj-lg__p"));
        lg.classList.add("is-js");
        var lio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); lio.unobserve(e.target); } }); }, { threshold: 0.2 });
        ps.forEach(function (p) { lio.observe(p); });
      }
    }
  };
})();
