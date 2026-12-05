/* 모든 글은 피그마 원본(Yeri_Portfolio_2027)에서 그대로 옮김. 임의 작성 금지. */
window.PROJECTS = [
  {
    slug: "digital-design",
    title: "Digital\nDesign",
    kor: "디지털 디자인",
    row: { title: "Digital Design", cat: "콘텐츠 · 웹", client: "크록스 · 삼성 · 애브비 · 헤일리온 · 세타필 · 돌체구스토 · 브라운 · 체레미마카", period: "2022 – 2026" },
    info: [
      ["CLIENT", "크록스 · 삼성 · 애브비 · 헤일리온 ·\n세타필 · 돌체구스토 · 브라운 · 체레미마카"],
      ["TYPE", "릴스 · 포스트 · 카드뉴스 · 상세페이지"],
      ["PERIOD", "2022 – 2026"],
      ["CONTRIBUTION", "100%"]
    ],
    /* 예리 12/01: 소셜 콘텐츠 + 상세페이지를 '디지털 디자인' 하나로. 요약은 두 프로젝트 피그마 원문 첫 문장을 그대로 이음 */
    /* 12/05 예리 "콘셉트 먼저, 설명은 무엇을·누구를 위해·어떻게": 사실은 아래 섹션 원문에 있는 것만 */
    summary: "2022년부터 2026년까지 진행한 소셜 콘텐츠와 상세페이지 작업입니다. 애브비, 삼성 멤버스, 크록스, 테라플루는 브랜드마다 톤앤매너를 분석해 릴스·카드뉴스·포스트로 풀었고, 세타필, 돌체구스토, 브라운×모나미는 제품의 핵심 장점(USP)이 한눈에 읽히는 상세 이미지로 디자인했습니다.",
    result: "크록스는 외부 제작사가 하던 SNS 콘텐츠를 레오버넷 내부 제작으로 가져와 1억 원 규모의 추가 계약으로 이어졌고, 삼성 멤버스는 앱 콘텐츠 리뉴얼 제안으로 연간 계약을 수주했습니다.",
    concept: ["브랜드 톤은 지키고, 채널에 맞게 다르게 말하는 콘텐츠", "릴스는 몇 초 안에 제품 특징이 남도록, 카드뉴스와 포스트는 정보가 차례로 읽히도록, 상세페이지는 핵심 USP가 먼저 보이도록 설계했습니다. 같은 브랜드 안에서도 채널마다 보여 주는 순서와 속도를 다르게 잡았습니다."],
    sections: [
      {
        h: "ABBVIE",
        desc: "쥬비덤·스킨바이브 등 애브비 에스테틱스 제품을 카드뉴스, 포스트, 릴스로 풀어,\n제품마다 다른 효능 메시지가 채널에 맞게 전달되도록 콘텐츠를 기획하고 디자인했습니다.",
        rows: [
          { cols: 3, items: [
            { r: "436/775", video: true, src: "social-content/abbvie-reel-1" },
            { r: "436/775", video: true, src: "social-content/abbvie-reel-2" },
            { r: "436/775", video: true, src: "social-content/abbvie-reel-3" }
          ] },
          { cols: 3, items: [
            { r: "436/581", slides: ["social-content/abbvie-c1-1", "social-content/abbvie-c1-2"] },
            { r: "436/581", slides: ["social-content/abbvie-c2-1", "social-content/abbvie-c2-2"] },
            { r: "436/581", slides: ["social-content/abbvie-c3-1", "social-content/abbvie-c3-2"] }
          ] }
        ]
      },
      {
        h: "SAMSUNG MEMBERS",
        desc: "삼성 멤버스 앱에 올라가는 프로모션 콘텐츠를 디자인했습니다. 주제가 바뀌어도 챕터를 갈아 끼울 수 있는 모듈형 레이아웃으로 정보를 친근하게 전달하고,\n콘텐츠를 본 사용자가 구매와 피드백으로 자연스럽게 이어지도록 구성했습니다. 운영 중이던 삼성 멤버스 앱 콘텐츠의 리뉴얼 기획과 디자인을 제안해 연간 계약을 수주했습니다. 함께 운영한 팁스 시리즈는 갤럭시의 기능을 실제로 쓰는 장면 안에서 알려 주는 콘텐츠로, 업무나 컨퍼런스처럼 사용자가 마주하는 상황을 먼저 보여 주고 기능 소개와 실제 사용 화면 영상, 활용 예시로 이어지는 캐러셀로 처음 쓰는 사람도 그대로 따라 할 수 있게 구성했습니다. 표지에는 난이도와 소요 시간을 적어 부담 없이 시작하게 하고, 마지막 장의 '더 알아보기'로 제품 정보까지 이어지도록 했습니다.",
        rows: [
          { cols: 2, items: [
            { r: "662/820", slides: ["social-content/samsung-1", "social-content/samsung-2", "social-content/samsung-3", "social-content/samsung-4", "social-content/samsung-5", "social-content/samsung-6", "social-content/samsung-7"] },
            { r: "662/820", scroll: "social-content/samsung-article" }
          ] }
        ]
      },
      {
        h: "CROCS",
        desc: "크록스의 밝고 경쾌한 브랜드 톤앤매너에 맞는 SNS 콘텐츠를 제작했습니다. 외부 제작사에 맡기던 SNS 콘텐츠를 레오버넷 내부 제작으로 가져와\n퀄리티를 인정받았고, 레오버넷의 1억 원 규모 추가 계약으로 이어졌습니다. 글로벌 본사 우수 사례로도 선정되었습니다.",
        rows: [
          { cols: "248fr 442fr 354fr 248fr", items: [
            { r: "248/442", video: true, src: "social-content/crocs-1" },
            { r: "1/1", src: "social-content/crocs-2" },
            { r: "354/442", src: "social-content/crocs-3" },
            { r: "248/442", video: true, src: "social-content/crocs-4" }
          ] },
          { cols: "326fr 408fr 230fr 328fr", items: [
            { r: "326/408", src: "social-content/crocs-5" },
            { r: "1/1", src: "social-content/crocs-6" },
            { r: "230/408", video: true, src: "social-content/crocs-7" },
            { r: "328/408", src: "social-content/crocs-8" }
          ] }
        ]
      },
      {
        h: "THERAFLU",
        desc: "헤일리온 테라플루의 핵심 장점인 ‘차처럼 따뜻하게 마시는 감기약’을 릴스로 풀었습니다.\n짧은 시간에도 제품의 특징이 자연스럽게 각인되도록 제작했습니다.",
        rows: [
          { cols: "427fr 427fr 454fr", items: [
            { r: "427/569", video: true, src: "social-content/theraflu-reel-1" },
            { r: "427/569", video: true, src: "social-content/theraflu-reel-2" },
            { r: "454/569", slides: ["social-content/theraflu-c-1", "social-content/theraflu-c-2", "social-content/theraflu-c-3", "social-content/theraflu-c-4", "social-content/theraflu-c-5"] }
          ] }
        ]
      },
      { h: "CETAPHIL", desc: "세타필 세라마이드 로션 신제품 출시에 맞춰, 건조 피부 고민에서 트리플 배리어 성분, 수분량 증가 수치까지\n제품의 핵심 포인트가 차례로 읽히도록 설계했습니다.", blocks: [{ img: "detail-pages/cetaphil", w: 1800, h: 3124, m: [["detail-pages/cetaphil-m1", 1280, 7373], ["detail-pages/cetaphil-m2", 1280, 6246], ["detail-pages/cetaphil-m3", 1280, 6258]] }] },
      { h: "DOLCE GUSTO", desc: "네스카페 돌체구스토 네오의 스타벅스 카페 퀄리티, 앱 커넥티비티, 3가지 커피 등 제품의 USP를\n포인트별로 나눠 한눈에 읽히는 상세 이미지로 구성했습니다.", blocks: [{ img: "detail-pages/dolcegusto", w: 1800, h: 2608, m: [["detail-pages/dolcegusto-m1", 1080, 4827], ["detail-pages/dolcegusto-m2", 1080, 4947], ["detail-pages/dolcegusto-m3", 1080, 4456]] }] },
      { h: "BRAUN × MONAMI", desc: "브라운과 모나미의 콜라보 패키지 출시를 알리는 상세 이미지로, 제품 이미지와 핵심 메시지를\n또렷하게 강조해 콜라보의 특별함이 전달되도록 디자인했습니다.", blocks: [{ img: "detail-pages/braun", w: 1800, h: 2303, m: [["detail-pages/braun-m1", 1080, 4369], ["detail-pages/braun-m2", 1080, 3469], ["detail-pages/braun-m3", 1080, 3145]] }] },
      { h: "CHEREMIMAKA", blocks: [{ img: "cheremimaka/product-page", w: 1800, h: 3797, m: [["cheremimaka/product-page-m1", 1080, 7470], ["cheremimaka/product-page-m2", 1080, 5929], ["cheremimaka/product-page-m3", 1080, 6957]] }] }
    ]
  },
  {
    slug: "cheremimaka",
    title: "Cheremimaka\nRebranding\nProject",
    kor: "체레미마카 리브랜딩 프로젝트",
    row: { title: "Cheremimaka Rebranding Project", cat: "브랜딩 · 패키지 · 상세페이지 · 웹", client: "체레미마카", period: "2022" },
    info: [
      ["CLIENT", "체레미마카(인하우스)"],
      ["PERIOD", "2022.02 – 2022.07"],
      ["TYPE", "외주사 협업 + 내부 협업"],
      ["CONTRIBUTION", "70% (기획+외주 디렉팅+실무)"],
      ["ROLE", "전 제품 상세페이지 개발 · 브랜드 기획 / 디렉팅 ·\n포토그래피 총괄 · 패키지 디자인"]
    ],
    summary: "섹슈얼 헬스 브랜드 이브 콘돔을 체레미마카로 바꾼 리브랜딩 프로젝트입니다. 인하우스 디자이너로 브랜드 기획과 디렉팅을 맡아 외주사·내부 팀과 함께 아이덴티티, 패키지, 브랜드 촬영, 웹사이트를 하나의 톤으로 다시 설계했고, 전 제품의 상세페이지를 개발했습니다.",
    concept: ["밝고 발랄한 콘돔 브랜드에서, 지속가능한 섹슈얼 헬스케어 브랜드로", "후발 브랜드와 이미지가 겹치며 차별성을 잃은 이브의 도전적인 정체성은 이어 가고, 감도는 고급스럽게 끌어올렸습니다. 순환하는 지구의 지평선을 로고 모티프로 삼고, 쨍한 색 대신 차분한 중·저채도 색으로 브랜드의 목소리를 바꿨습니다."],
    /* 수상 이력은 넣지 않는다는 규칙에 따라 RESULT의 수상 문장은 제외 */
    result: "4일이라는 짧은 기간 안에 제품\n사진 222장을 새로 촬영해 완성도 높은 브랜드 자산을 확보했습니다.",
    feature: "package-3d",
    sections: [
      { blocks: [{ img: "cheremimaka/hero", w: 1800, h: 852 }] },
      { h: "REBRANDING", blocks: [{ brand: {
          logos: { img: "cheremimaka/logos", w: 652, h: 1265 },
          overview: "이브 콘돔은 여성이 주도하는 섹슈얼 헬스 브랜드로, 비건 인증과\n솔직한 메시지로 새로운 성 문화를 제시해 왔습니다. 그러나 후발\n브랜드들과 이미지가 겹치면서 밝고 발랄한 감도는 차별성을\n잃었습니다. 도전적인 이브의 정체성은 이어 가되, 지속가능하고\n세련된 방향으로 고급화하는 리브랜딩을 진행했습니다.",
          problem: "이브 콘돔은 초기에는 성에 대한 건강한 문화를 만들어냈지만,\n사회적 담론의 확산과 함께 브랜드 고유의 감도가 희미해졌습니다.\n밝고 윤리적인 이미지는 더 이상 차별점이 되지 않았고, 이슈\n중심의 브랜드로 인식되며 일상적 라이프스타일 브랜드로\n확장하기 어려웠습니다.",
          logo: ["브랜드의 ESG 경영 철학을\n나타낼 수 있는 모티프", "순환하며 지속적인\n지구의 지평선"],
          core: [["INCLUSIVE", "포괄적인"], ["HEALTHY", "건강한"], ["REFINED", "정제된"]],
          story: ["성과 관련된 시장과 제품의 수준, 사회문화적 규범과 편견, 정치경제적\n제도 및 제약과 관계없이 모두가 온전히 나를 위한 나다운 선택을 할 수\n있는 것. 이것이 체레미마카가 정의한 ‘성(性)의 지속가능성’입니다.", "모든 성적 존재가 삶에서 성적 니즈를 발현할 수 있도록 끊임없이\n고민하여 안전하고 수준 높은 솔루션을 제공합니다. 우리가 시장에서\n만드는 변화들은 더 나은 성(性)이 더 많은 사람들에게 조금씩\n당연해지고 있음을, 나아가 체레미마카가 사회에 미치는 영향력이\n커지고 있음을 의미합니다."]
        } }] },
      { h: "PRODUCT PACKAGE", desc: "로고의 지평선 곡선과 차분한 브랜드 컬러로 패키지 전체에 고급스러운 무드를 입혔습니다. 제품군이 많아도 제품명과 정보가 같은 자리에 오도록 모듈형으로 구성해 빠르게 읽히게 했습니다.\n지기 구조 설계부터 인쇄 감리까지 생산 전 과정을 직접 이끌었습니다.", blocks: [
          { img: "cheremimaka/package", w: 1800, h: 571 },
          { sub: "APPLICATION" },
          { img: "cheremimaka/application", w: 1800, h: 730 }
        ] },
      { h: "BRAND PHOTOGRAPHY", blocks: [
          { cols: [
            ["아트 디렉팅 총괄", "브랜드 무드에 맞는 화보 콘셉트 기획부터 최종 결과물까지\n아트 디렉팅 전 과정을 맡았습니다."],
            ["대규모 포토그래피 프로젝트 주도", "제품 사진 222장을 새로 촬영하는\n대규모 프로젝트를 이끌었습니다."],
            ["효율적인 프로세스 구축", "콘티 스케치, 외부 스튜디오 협업, 모델 섭외, 로케이션 선정, 분 단위\n타임테이블 작성 등으로 촬영 과정을 체계화해, 4일 만에 완성도 높은\n브랜드 자산을 확보했습니다."]
          ] },
          { display: "Naked with Nature" },
          { img: "cheremimaka/photo-1", w: 1800, h: 543 },
          { img: "cheremimaka/photo-2", w: 1800, h: 543 },
          { img: "cheremimaka/photo-3", w: 1800, h: 543 }
        ] },
      { h: "WEB DESIGN", desc: "체레미마카 공식 쇼핑몰의 PC·모바일 웹을 기획하고 디자인했습니다. 콘텐츠 영역을 명확히 나눈 레이아웃에 신규 브랜드 촬영 기획과 웹 이미지 제작까지\n맡아, 웹과 제품 패키지를 하나의 톤으로 이었습니다.", blocks: [{ img: "cheremimaka/web", w: 1800, h: 1177 }] }
    ]
  },
  {
    slug: "kt-jinro",
    title: "KT GiGA Genie\nBrand\nCollaboration",
    kor: "KT 기가지니 브랜드 콜라보 프로젝트",
    row: { title: "KT GiGA Genie Brand Collaboration", cat: "패키지 · 인쇄", client: "KT", period: "2020 – 2022" },
    info: [
      ["CLIENT", "KT"],
      ["PERIOD", "2020.02 – 2022.11"],
      ["CONTRIBUTION", "100%"]
    ],
    summary: "KT의 AI 스피커 기가지니가 다른 브랜드와 함께 선보인 시즌 콜라보 프로모션의 패키지 디자인입니다. 2020년부터 2022년까지 진로, 꾸까와의 콜라보마다 패키지를 기획하고, 에코백·소주병 라벨·폰케이스·볼펜 같은 굿즈까지 하나의 콘셉트로 이어 디자인했습니다.",
    concept: ["시즌마다 다른 브랜드와 만나는 기가지니", "여름에는 진로 두꺼비 캐릭터와, 추석에는 진로 선물세트로, 봄에는 꽃 브랜드 꾸까와 손잡았습니다. 콜라보 브랜드의 캐릭터와 상품을 기가지니 패키지와 굿즈 안에 담아, 시즌 한정으로 받아 보는 프로모션 패키지로 풀었습니다."],
    sections: [
      { blocks: [{ img: "kt-jinro/hero", w: 1800, h: 1367 }] },
      { h: "Jinro Summer Package", desc: "KT의 AI 스피커 ‘기가지니’와 진로 두꺼비 캐릭터의 콜라보레이션 여름 프로모션 패키지를 기획하고 디자인했습니다. 에코백, 소주병 라벨, 폰케이스, 볼펜 등 다양한 굿즈를\n하나의 콘셉트로 묶었습니다.", blocks: [{ img: "kt-jinro/collab1", w: 1800, h: 900 }] },
      { h: "Jinro Chuseok Gift Set", desc: "추석에 가족이 모이면 꺼내는 놀이, 윷놀이에서 출발했습니다. 기가지니와 진로 두꺼비의 추석 세트 ‘지니노리백’은 상자 뚜껑 안쪽이 그대로 윷놀이판이 되도록 기획하고 디자인했습니다. 안에는 윷과 윷말 피규어, 윷 파우치, 두꺼비 스피커 커버, 두꺼비 한방울잔, 판과 윷을 꾸미는 스티커북을 담아 상자를 열면 바로 판을 벌일 수 있게 했습니다.", blocks: [{ img: "kt-jinro/collab2", w: 1800, h: 813 }] },
      { h: "kukka Special Package", desc: "봄에 꽃을 건네며 편지 한 장을 같이 쓰는 마음에서 출발했습니다. 기가지니 미니와 꾸까의 스페셜 패키지는 상자 겉면을 들꽃 리스로 둘러 편지지처럼 꾸미고, 안에는 꾸까의 꽃다발과 유리 화병, 마음을 적는 감사카드를 함께 담았습니다. 상자를 여는 순간이 편지를 펼치는 순간이 되도록 디자인했습니다.", blocks: [] }
    ]
  },
  {
    slug: "welcome-kit",
    title: "KT Welcome\nKit Package\nDesign",
    kor: "KT 신입사원 웰컴키트",
    row: { title: "KT Welcome Kit Package Design", cat: "패키지", client: "KT", period: "2021" },
    info: [
      ["CLIENT", "KT"],
      ["PERIOD", "2021.01 – 2021.03"],
      ["CONTRIBUTION", "100%"]
    ],
    summary: "KT 신규 입사자에게 전달하는 웰컴키트의 콘셉트, 패키지 구조, 구성품 디자인을 맡았습니다. 머그컵, 마우스, USB 허브, 명함, 스티커, 퀘스트 카드처럼 크기와 쓰임이 다른 구성품을 한 상자에 담았습니다.",
    concept: ["입사 첫날, 회사를 조립하듯 하나씩 알아가는 키트", "‘디지털 플랫폼 기업(DIGICO)’을 내건 KT에 신입사원이 적응하는 과정을 프라모델 조립에 빗댔습니다. 부품을 하나씩 떼어 내듯 구성품을 차례로 꺼내 보게 해, 상자를 여는 순서가 곧 회사를 알아가는 순서가 되도록 설계했습니다."],
    feature: "box-unbox",
    sections: [
      { blocks: [
          { img: "welcome-kit/hero", w: 1800, h: 1013 },
          { cols: [
            ["BOX PACKAGE", "슬리브, 투명 커버, 트레이의 3단 구조입니다. 여러 제작 업체와 미팅하며 지기 구조를 설계해, 크기가 제각각인 구성품이 상자 안에서 흔들리지 않게 자리를 잡았습니다. 슬리브를 당기는 빨간 손잡이는 선물을 푸는 첫 동작이 됩니다."],
            ["CLEAR COVER", "트레이 위에 덮는 투명 커버에는 프라모델 부품 틀처럼 구성품마다 윤곽선을 그려 넣었습니다. 커버를 들어 올리면 윤곽선 아래로 실제 구성품이 드러나, 조립 설명서를 펼친 듯한 언박싱이 됩니다."]
          ], label: true },
          { img: "welcome-kit/structure", w: 1800, h: 577 },
          { img: "welcome-kit/row2", w: 1800, h: 493 },
          { img: "welcome-kit/row3", w: 1800, h: 519 }
        ] }
    ]
  },
  {
    slug: "kt-diary",
    title: "KT Diary\nDesign",
    kor: "KT 연간 캘린더 다이어리 디자인",
    row: { title: "KT Diary Design", cat: "인쇄 · 굿즈", client: "KT", period: "2019 – 2020" },
    info: [
      ["CLIENT", "KT"],
      ["PERIOD", "2018"],
      ["TYPE", "일러스트 작가 협업"],
      ["CONTRIBUTION", "60%"],
      ["ROLE", "작가 선정 · 스케치 제안 · 내지·굿즈 디자인"]
    ],
    /* 12/05 예리 확인 사실: 매년 이어서 진행, 작가와 메일로 콘셉트 아이디어·스케치본 전달 */
    summary: "KT 임직원용·마케팅용 캘린더와 다이어리, 굿즈를 2019년부터 해마다 이어서 맡은 프로젝트입니다. 작가 선정과 아이디어 스케치 제안부터 캘린더·다이어리 내지 디자인, 작가 일러스트를 활용한 굿즈 디자인까지 진행했습니다.",
    concept: ["해마다 새로운 해외 작가와 그리는 KT의 한\u00a0해", "매년 다른 해외 일러스트 작가와 협업했습니다. 작가와 메일을 주고받으며 그해의 콘셉트 아이디어를 내고 스케치본을 보내, 5G와 KT의 기술이 일상 속 장면으로 그려지도록 일러스트를 함께 기획했습니다. 완성된 그림은 캘린더와 다이어리, 굿즈까지 한 톤으로 이어 붙였습니다."],
    sections: [
      { blocks: [
          { img: "kt-diary/hero", w: 1340, h: 1019 },
          { img: "kt-diary/board", w: 1340, h: 1272 },
          { img: "kt-diary/calendar", w: 1340, h: 1110 },
          { img: "kt-diary/pages", w: 1340, h: 1030 },
          { img: "kt-diary/illustration", w: 1340, h: 3153 }
        ] },
      { h: "2021", desc: "Collaboration with Tiffany Beucher", blocks: [] },
      { h: "2020", desc: "Collaboration with Ruan van Vliet", blocks: [] },
      { h: "2019", desc: "Collaboration with Jean Jullien", blocks: [] }
    ]
  },
  {
    slug: "cj-the-market",
    title: "CJ THE MARKET\nPromotion Web",
    kor: "CJ더마켓 더세페 프로모션·비비고 브랜드관 웹 디자인",
    row: { title: "CJ THE MARKET Promotion Web", cat: "웹 · 프로모션", client: "CJ THE MARKET", period: "2026" },
    info: [
      ["CLIENT", "CJ THE MARKET"],
      ["PERIOD", "2026.04"],
      ["TYPE", "개인 프로젝트"],
      ["CONTRIBUTION", "100%"],
      ["ROLE", "KV · UI 디자인 · 모션 · 웹 코딩"]
    ],
    summary: "비비고 공식 웹과 CJ THE MARKET 앱을 다시 디자인해 본 개인 리뉴얼 프로젝트로, CJ THE MARKET 앱의 상반기 결산 프로모션 ‘더세페’와 비비고 브랜드 페이지, 두 작업으로 이루어져 있습니다. KV와 UI, 모션을 디자인하고 코드까지 직접 짜서, 실제로 스크롤하고 눌러 볼 수 있는 화면으로 완성했습니다.",
    concept: ["혜택은 가볍게, 브랜드는 선명하게. CJ THE MARKET과 비비고의 웹 리뉴얼", "CJ THE MARKET 앱과 비비고 공식 웹을 두 개의 작업으로 나눠 다시 디자인한 리뉴얼입니다. 앱의 6월 프로모션은 ‘6월의 장바구니를 가볍게’라는 한 문장 아래 하늘색 쿨톤과 구름, 선물 상자로 시원하게 풀고, 비비고 브랜드 페이지는 ‘bibigo, Live Delicious.’라는 메시지가 화면 위에서 살아 움직이도록 만들었습니다. 성격이 다른 두 화면이지만, 브랜드는 선명하게 보이고 정보는 한 흐름으로 읽히게 한다는 같은 기준으로 정리했습니다."],
    sections: [
      { h: "JUNE PROMOTION", desc: "CJ THE MARKET 앱에 들어가는 6월 상반기 결산 프로모션입니다. 쿠폰, 결제 혜택, 냉장고 정리 이벤트, 공동구매, 인기 랭킹, 라이브까지 혜택 영역을 하나의 모바일 페이지에 담고, 섹션마다 정보 위계를 정리해 끝까지 한 호흡으로 읽히게 했습니다.", blocks: [
          { cols: [
            ["KV", "더세페 로고를 직접 디자인했습니다. 프로모션마다 반복 노출되는 요소이기 때문에 가독성과 적용성을 고려해 깔끔하게 정리했습니다. 6월 상반기 프로모션이라는 시즌감을 살리기 위해 하늘색 계열의 쿨톤 컬러와 구름, 선물 모티프를 활용해 시원하고 경쾌한 분위기를 연출했으며, 깔끔한 그래픽에 어울리는 심플한 모션을 적용했습니다."],
            ["UI", "전체 레이아웃은 정보 위계에 따라 섹션을 명확히 구분하되, 여백을 확보해 시각적 혼잡도를 낮췄습니다. CJ THE MARKET의 브랜드 컬러인 그린과 프로모션 디자인 컬러를 섹션마다 번갈아 적용해 전체 웹 환경과 자연스럽게 어우러지도록 했습니다."],
            ["냠냠 Live", "라이브 방송 사전 혜택을 알리는 ‘냠냠 LIVE’ 영역은, 친구들과 모인 듯 북적이는 구성에 스티커 느낌을 더해 경쾌하고 귀엽게 만들었습니다."]
          ], label: true }
        ] },
      { h: "BIBIGO BRAND PAGE", desc: "비비고의 메시지 ‘bibigo, Live Delicious.’가 화면 위에서 살아 움직이도록, 비비고 공식 웹의 브랜드 페이지를 디자인했습니다. AI와 대화하며 코드를 짜는 바이브 코딩으로 실제 동작하는 페이지까지 직접 구현했습니다.", blocks: [] }
    ]
  },
  {
    /* 12/05 예리 "올영세일만, 캐릭터 디자인 쪽으로". 출처: 플래너리 PDF 6~8쪽(2018 세일천재 원문: 작가 선정·스케치 아이디어 제안·타이틀+아트웍 KV·바리에이션, 팀 작업 기여도 70%, 2018.08–2018.09),
       드라이브 디자인티스트/올리브영/블랙프라이데이(2020.09 디자인 제안 1·2차 보드, 스케치 아이디어.ai·아티스트전달). 블랙프라이데이 기여도·실제 집행 여부는 예리 확인 전이라 안 적음 */
    slug: "olive-young",
    hidden: true,   // 12/05 예리 "올영 페이지는 그냥 숨겨줘" → 목록·Next·표지 롤링에서 숨김(파일은 그대로, true를 지우면 돌아옴)
    title: "OLIVE YOUNG\nSale Graphic",
    kor: "올리브영 세일 캐릭터 그래픽",
    row: { title: "OLIVE YOUNG Sale Graphic", cat: "캐릭터 · 프로모션", client: "올리브영", period: "2018 – 2020" },
    info: [
      ["CLIENT", "올리브영"],
      ["PERIOD", "2018.08 – 2020.09"],
      ["TYPE", "일러스트 작가 협업"],
      ["CONTRIBUTION", "70%"],
      ["ROLE", "작가 선정 · 스케치 아이디어 제안 · 키비주얼 · 어플리케이션 바리에이션"]
    ],
    summary: "올리브영의 정기 세일 그래픽을 맡아, 세일마다 캐릭터와 타이틀로 키비주얼을 만든 작업입니다. 일러스트 작가를 직접 선정해 캐릭터의 포즈와 표정을 스케치로 제안하고, 완성된 아트웍과 타이틀을 조합한 키비주얼을 포스터·영상·배너·웹으로 펼쳤습니다.",
    concept: ["할인율보다 캐릭터의 이야기로 기억되는 세일", "다른 코스메틱 브랜드의 세일과 구별되도록, 숫자 대신 위트 있는 세일 스토리를 그래픽 방향으로 잡았습니다. 세일마다 한 명의 캐릭터를 세우고 그 캐릭터의 동작과 표정이 타이틀과 한 몸으로 움직이게 해, 매장에서도 화면에서도 같은 이야기로 읽히게 했습니다."],
    sections: [
      { h: "SALE GENIUS", desc: "2018 올리브영 세일천재 프로모션입니다. ‘19년간 세일을 연구했다, 넌 그냥 사면 돼!’라는 유머러스한 설정에 맞춰, 일러스트 페어에서 직접 만난 신진 작가와 세일천재 캐릭터를 만들었습니다. 캐릭터와 입체 타이틀을 묶은 키비주얼을 프로모션 영상, 매장 포스터, 쇼카드, X배너, 앱 배너와 이벤트 웹까지 이어 붙였습니다.", blocks: [] },
      { h: "BLACK FRIDAY", desc: "2020년 9월 올리브영 블랙프라이데이 디자인 제안입니다. ‘1년을 기다려 돌아온 올리브영 블랙프라이데이’라는 카피를 껍질을 깨고 나온 달걀 캐릭터로 풀었습니다. 포즈 스케치를 작가에게 전달해 캐릭터를 완성하고, 캐릭터와 타이틀이 한 덩어리로 움직이는 안, 입체 타이틀 안, 기존 타이틀을 발전시킨 안까지 세 방향의 포스터로 전개했습니다.", blocks: [] }
    ]
  },
  {
    slug: "event-poster",
    hidden: true,   // 12/03 예리 "이벤트 포스터 디자인은 일단 빼줘" → 목록·Next에서 숨김(파일은 그대로, true를 지우면 돌아옴)
    title: "Event Poster\nDesign",
    kor: "행사 포스터 디자인",
    row: { title: "Event Poster Design", cat: "포스터 · 그래픽", client: "한국성폭력상담소 외", period: "2025 – 2026" },
    info: [
      ["TYPE", "행사 · 공연 포스터"],
      ["PERIOD", "2025"],
      ["CONTRIBUTION", "100%"]
    ],
    summary: "각 행사와 공연의 성격에 맞는 콘셉트를 먼저 제안하고,\n그 콘셉트가 한눈에 드러나도록 포스터를 디자인했습니다.\n회사 업무에서 다루기 어려운 다양한 작업에 꾸준히 도전하며,\n디자이너로서의 표현 영역을 넓혀 가고 있습니다.",
    sections: [
      { h: "여성 단체 후원행사 〈페미와락〉 포스터", desc: "한국성폭력상담소 2025 후원의 밤 포스터와 후원 상품권입니다. 상담소의 캐릭터 ‘꼬마마녀’에서 착안해,\n마녀들의 페스티벌이 열리는 산맥을 신비로운 무드로 풀어냈습니다. ‘락’ 페스티벌의 느낌으로 크롬 질감을 더해 강렬함을 주었고,\n페미니즘을 대표하는 컬러인 보라색을 사용해 행사의 정체성을 담았습니다.", blocks: [{ img: "event-poster/femi", w: 1748, h: 1136 }] },
      { h: "스탠드업 코미디 소셜 포스터", desc: "‘티키타카’라는 재미있는 감각이 타이포로 드러나도록, 키치하고 유머러스한 느낌을 중점으로 포스터를 디자인했습니다.", blocks: [
          { img: "event-poster/standup-1", w: 1800, h: 1187 },
          { img: "event-poster/standup-2", w: 1800, h: 1187 }
        ] }
    ]
  }
];
/* 숨긴 프로젝트(hidden: true)는 사이트 어디에도 안 나온다 */
window.PROJECTS = window.PROJECTS.filter(function (p) { return !p.hidden; });
