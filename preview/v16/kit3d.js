// 웰컴키트 구조 영상(v16): 실물 구조대로 — 흰 슬리브 케이스에서 빨간 탭을 당기면 속 트레이가 서랍처럼 옆으로 빠지고,
// 트레이를 덮은 투명판(구성품 선 그림)을 들어 올리면 회색 트레이 안 구성품이 보인다. 스크롤에 맞춰 앞뒤로 감긴다.
// 그림은 structure.webp에서 잘라 낸 것(img/kit-layer1, kit-layer3)과 layer 2에서 선만 남긴 투명 그림(kit-acrylic.png).
// 이름표(layer 1·2·3)와 지시선은 뺐다(12/1 예리). 빨간 탭은 천 고리, 투명판은 트레이 안에 그대로 있고 밖으로 튀어나오지 않는다.
// WebGL이 안 되거나 움직임 줄이기 설정이면 원래 구조도 이미지를 그대로 둔다.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const STILL = /[?&]still/.test(location.search);
const kit = document.querySelector("[data-kit]");

function init() {
  if (!kit || RM) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
  if (!renderer.getContext()) return;
  /* 12/05 예리 "애니메이션 뚝뚝 안 끊기게": 움직이는 동안만 해상도를 낮춰 그리고(LO), 멈추면 원래 선명도(HI)로 한 번 다시 그림 */
  const HI = Math.min(devicePixelRatio || 1, 2), LO = Math.max(1, HI * 0.6);
  renderer.setPixelRatio(HI);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; /* radius로 넓게 번지는 그림자(12/03 예리: 딱딱한 그림자 가짜 같음) */

  const stage = kit.querySelector(".kit__stage");
  kit.classList.add("is-3d");
  stage.prepend(renderer.domElement); renderer.domElement.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  /* 배경 투명(12/03): 무대는 페이지 배경을 그대로 비춘다(밝은 톤 전환). 그림자 진하기만 페이지 밝기에 맞춘다 */
  renderer.setClearColor(0x000000, 0);
  const pageLum = () => { for (let el = stage; el; el = el.parentElement) { const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g); if (m && (m.length < 4 || +m[3] > 0.5)) return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255; } return 1; };
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  scene.environmentIntensity = 0.5; /* 12/03 사진 비교 루프: 실물은 옆면도 거의 흰색(연회색 그늘 정도) → 0.34는 옆면이 회색 상자처럼 보였다 */ /* 환경광(방 안 소프트박스들) 비중을 올려 면마다 은은한 명암 차 */
  /* 제품 촬영 조명: 왼쪽 위 키(부드러운 그림자) + 오른쪽 낮은 보조 + 뒤에서 모서리를 따는 림 */
  scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x262b33, 0.22));
  const key = new THREE.DirectionalLight(0xfbfdff, 2.2); key.position.set(-0.35, 10, 0.7); /* 위에서 내려오는 큰 소프트박스: 그림자가 짧고 아래로 붙는다 */ key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.blurSamples = 16; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.01;
  const fill = new THREE.DirectionalLight(0xeef2ff, 0.22); fill.position.set(7, 2, 5); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 1.3); rim.position.set(3, 6, -8); scene.add(rim);
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 }); scene.add(key);

  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  const loader = new THREE.TextureLoader();
  const tex = f => { const t = loader.load(new URL("img/" + f, import.meta.url).href, () => { dirty = true; }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };
  /* 실물 구조: ① 흰 슬리브 케이스에서 빨간 탭을 당기면 속 트레이가 서랍처럼 옆으로 빠진다 ② 트레이 위를 덮은 투명판(구성품 선 그림)을 들어 올리면 ③ 회색 트레이 안 구성품이 보인다 */
  const W = 4.6, D = W * 252 / 560, H = 1.02, T = 0.04;
  const std = o => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o));
  /* 판지 모서리를 살짝 굴려 빛이 모서리를 타게 한다 */
  const box = (parent, w, h, d, x, y, z, mat) => { const r = Math.min(w, h, d) * 0.42, g = r > 0.004 ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, 0.016)) : new THREE.BoxGeometry(w, h, d); const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  /* 종이 결: 아주 고운 노이즈를 범프로 깔아 매트 코팅 판지 느낌만 낸다 */
  const grain = (() => { const N = 512, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d"), im = g.createImageData(N, N);
    /* 종이 섬유: 가로로 살짝 긴 고운 결(확대해야 보일 정도로 약하게) */
    const f = new Float32Array(N * N); for (let i = 0; i < f.length; i++) f[i] = Math.random();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, v = (f[i] * 2 + f[y * N + (x + 1) % N] + f[y * N + (x + 2) % N]) / 4; const n = 122 + v * 12; const o = i * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = n; im.data[o + 3] = 255; }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 9); return t; })();
  /* 재질 3종: 종이(따뜻한 미색, 거칠기 0.85) · 플라스틱(차가운 흰색 0.42) · 금속(0.35) */
  const white = std({ color: 0xf6f9fd, /* 12/03 예리 실물 사진: 노란기 없는 차가운 화이트(옆면 그늘도 푸른 연회색) */ roughness: 0.86, bumpMap: grain, bumpScale: 0.12, roughnessMap: grain }), inner = std({ color: 0xedf1f5, roughness: 0.9, bumpMap: grain, bumpScale: 0.1 });
  const plastic = o => new THREE.MeshPhysicalMaterial(Object.assign({ color: 0xf3f5f7, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.5 }, o));
  /* 슬리브: 위·아래·앞·뒤 네 면이 이어진 통, 양쪽 끝은 뚫려 있다 */
  const sleeve = new THREE.Group(); scene.add(sleeve);
  const SW_ = W + T * 2, SD = D + T * 4, SH_ = H + T * 3;
  /* 뚜껑(12/05 외장하드 원본 패키지지기구조.png 7661px에서 다시 조판): 구운 그라데이션 없이 흰 판지 + 빨간 Hello 인쇄 + WELCOME KIT 은박(진짜 금속 반사, I는 홀로) + 은박 자리만 눌린 디보싱 */
  const topM = [white, white, (() => { const rm = tex("kit-lid-rm.webp"), bp = tex("kit-lid-bump.webp"); rm.colorSpace = bp.colorSpace = THREE.NoColorSpace;
    return std({ map: tex("kit-lid.webp"), color: 0xf6f9fd, roughness: 1, metalness: 1, roughnessMap: rm, metalnessMap: rm, bumpMap: bp, bumpScale: 1.4, envMapIntensity: 1.7 }); })(), white, white, white];
  box(sleeve, SW_, T, SD, 0, SH_ - T / 2, 0, topM);
  box(sleeve, SW_, T, SD, 0, T / 2, 0, white);
  box(sleeve, SW_, SH_, T, 0, SH_ / 2, SD / 2 - T / 2, white);
  box(sleeve, SW_, SH_, T, 0, SH_ / 2, -SD / 2 + T / 2, white);
  /* 트레이(서랍): 흰 벽 + 회색 바닥(구성품) + 빨간 탭 */
  const tray = new THREE.Group(); scene.add(tray);
  const floorT = tex("kit-floor.webp"), floorM = std({ map: floorT, color: 0xcfcfcf, roughness: 0.8 }); /* 실물 간지: 중간 회색 */
  box(tray, W, T, D, 0, T / 2, 0, inner);
  /* 간지(회색 판)는 구성품 치수를 잰 뒤 아래에서 만든다 */
  box(tray, W, H, T, 0, H / 2, D / 2 - T / 2, white);
  box(tray, W, H, T, 0, H / 2, -D / 2 + T / 2, white);
  box(tray, T, H, D, W / 2 - T / 2, H / 2, 0, white);
  box(tray, T, H, D, -W / 2 + T / 2, H / 2, 0, white);
  /* 구성품(12/03 실물 사진 기준 재모델링): 간지 원본(kit-layer3, 1551×702)의 자리·크기를 그대로 재서 놓고, 높이는 실물 비율로 따로 준다.
     간지에서는 구성품 그림과 투명판 선을 지운 바닥(kit-floor), 구성품 윗면 인쇄는 원본에서 선만 지운 판(kit-items)을 위에서 비춰 입힌다 */
  const IW = W - T * 2, ID = D - T * 2, FY = 0.49, IY = FY + 0.012;  /* 회색 간지(종이)는 트레이 중간 높이: 누운 머그가 간지 구멍에 반쯤 끼워진다(12/03 예리) */
  const PX = x => (x / 1551 - 0.5) * IW, PZ = y => (y / 702 - 0.5) * ID;
  const itemsT = tex("kit-items.webp?v=2"), itemM = std({ map: itemsT, roughness: 0.8 }), sideM = std({ color: 0xf1efea, roughness: 0.85 }), plasM = plastic({ map: itemsT }), plasS = plastic({});
  /* 위에서 비추는 UV: 지오메트리의 (x, z) → 간지 원본 좌표 */
  const topUV = (g, ox = 0, oz = 0) => { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (ox + p.getX(i)) / IW + 0.5, 1 - ((oz + p.getZ(i)) / ID + 0.5)); uv.needsUpdate = true; return g; };
  /* 둥근 모서리 판: 위에서 본 둥근 사각형을 밀어 올리고 모든 모서리를 1mm 급으로 굴림(칼같은 모서리가 코드 모델 티의 대부분) */
  const rrect = (s, x0, y0, x1, y1, r) => { s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r); s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1); s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0); return s; };
  const slab = (w, d, h, r, bv = 0.006) => { const b = Math.min(bv, h * 0.3), g = new THREE.ExtrudeGeometry(rrect(new THREE.Shape(), -w / 2 + b, -d / 2 + b, w / 2 - b, d / 2 - b, Math.max(0.001, r - b)), { depth: h - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 8 }); g.rotateX(-Math.PI / 2).translate(0, b, 0); return g; };
  const put = (g, mats, x0, y0, x1, y1, y = IY) => { const cx = PX((x0 + x1) / 2), cz = PZ((y0 + y1) / 2); topUV(g, cx, cz); const m = new THREE.Mesh(g, mats); m.position.set(cx, y, cz); m.castShadow = m.receiveShadow = true; tray.add(m); return m; };
  const wpx = (x0, x1) => (x1 - x0) / 1551 * IW, dpx = (y0, y1) => (y1 - y0) / 702 * ID;
  const prt = [itemM, sideM]; /* Extrude: 0번 그룹 = 윗면·밑면, 1번 = 옆면 */
  /* 사원증: 얇은 카드(원본 앞면 인쇄) + 위쪽 투명 홀더 띠 + 줄 고리 핀 두 개 */
  put(slab(wpx(70, 205), dpx(190, 458), 0.018, 0.018, 0.004), [plasM, plasS], 70, 190, 205, 458);
  [[110, 118], [157, 165]].forEach(([a, b]) => put(slab(wpx(a, b), dpx(174, 194), 0.012, 0.004, 0.003), sideM, a, 174, b, 194, IY + 0.004));
  /* 명함 상자: 흰 몸통 + 살짝 큰 뚜껑(이음선이 보이게), 윗면 원본 문구 */
  const CB = [268, 193, 604, 372], cbH = 0.15, lidH = 0.055;
  put(slab(wpx(CB[0], CB[2]) - 0.012, dpx(CB[1], CB[3]) - 0.012, cbH - lidH + 0.004, 0.012, 0.004), std({ color: 0xb9bbbd, roughness: 0.85, bumpMap: grain, bumpScale: 0.1 }), ...CB); /* 실물: 흰 뚜껑 + 회색 몸통 */
  put(slab(wpx(CB[0], CB[2]), dpx(CB[1], CB[3]), lidH, 0.014, 0.005), prt, ...CB, IY + cbH - lidH);
  /* 틴 케이스(실물 사진: 은색 금속 통, 뚜껑에 QUEST CARD 부품 판 엠보) */
  const RN = [275, 418, 598, 645];
  put(slab(wpx(RN[0], RN[2]), dpx(RN[1], RN[3]), 0.04, 0.075, 0.008), [new THREE.MeshStandardMaterial({ map: itemsT, bumpMap: itemsT, bumpScale: 1.2, color: 0xc4c8cc, metalness: 0.6, roughness: 0.36, envMap: scene.environment, envMapIntensity: 1.2 }), new THREE.MeshStandardMaterial({ color: 0xc8cbcf, metalness: 0.75, roughness: 0.33, envMap: scene.environment, envMapIntensity: 1.3 })], ...RN);
  /* 마우스(12/03 예리 사진): Microsoft Arc 마우스를 편 상태 — 연회색 매트 몸통 하나(테두리 없음), 위에서 41% 지점에 접히는 이음선이 있어 그곳이 가장 높고 양끝으로 낮아지는 굽은 판. 위쪽 흰 작은 글씨, 아래 작은 로고(kit-mouse) */
  const mouse = (x0, y0, x1, y1) => {
    const w = (x1 - x0) / 554 * IW, d = (y1 - y0) / 251 * ID, cx = ((x0 + x1) / 2 / 554 - 0.5) * IW, cz = ((y0 + y1) / 2 / 251 - 0.5) * ID;
    const r = w * 0.48, a = w / 2, b = d / 2, sh = new THREE.Shape(), bv = 0.022, th = 0.035;
    sh.moveTo(-a + r, -b); sh.lineTo(a - r, -b); sh.quadraticCurveTo(a, -b, a, -b + r); sh.lineTo(a, b - r); sh.quadraticCurveTo(a, b, a - r, b);
    sh.lineTo(-a + r, b); sh.quadraticCurveTo(-a, b, -a, b - r); sh.lineTo(-a, -b + r); sh.quadraticCurveTo(-a, -b, -a + r, -b);
    const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: true, bevelThickness: bv, bevelSize: bv * 0.9, bevelSegments: 8, curveSegments: 32, steps: 1 }).rotateX(-Math.PI / 2).translate(0, bv, 0);
    const pos = g.attributes.position, uv = g.attributes.uv, cr = -b + d * 0.415;   /* 이음선 위치(뒤쪽이 -z) */
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), t = z < cr ? (z - cr) / (cr + b) : (z - cr) / (b - cr), lift = 0.055 * (1 - t * t), q = Math.min(1, Math.abs(2 * x / w));
      pos.setY(i, y + lift * (y > 0.005 ? 1 : 0.6) + (y > th ? 0.012 * (1 - q * q) : 0));
      uv.setXY(i, x / w + 0.5, 1 - (z / d + 0.5)); }
    g.computeVertexNormals();
    const mt = tex("kit-mouse.webp"), body = new THREE.Mesh(g, [std({ map: mt, color: 0xd6d8db, roughness: 0.72 }), std({ color: 0xc8cacd, roughness: 0.72 })]);
    body.position.set(cx, IY, cz); body.castShadow = body.receiveShadow = true; tray.add(body);
  };
  mouse(238, 62, 305, 221);
  /* 머그: 흰 원통 스테인리스 캠핑 머그(간지 원본 비율 지름:길이 = 286:340), 오른쪽에 각진 D자 손잡이, 옆면 눈금 인쇄, 안쪽 스테인리스, 투명 뚜껑 */
  const MR = wpx(917, 1203) / 2, MH = dpx(233, 573), MW = 0.022, mug = new THREE.Group(); tray.add(mug);
  /* 실물 사진처럼 옆으로 눕혀 간지 구멍에 끼움: 입구는 상자 안쪽(뒤), 바닥은 앞, 손잡이는 오른쪽으로 바닥과 나란히. 위에서 보면 눈금 인쇄가 있는 옆면이 보인다 */
  mug.rotation.x = -Math.PI / 2; mug.position.set(PX(1060), IY + 0.03, PZ(573)); /* 축이 간지 바로 위: 아래 반은 구멍 속, 손잡이는 간지 위에 납작하게 */
  const steel = new THREE.MeshStandardMaterial({ color: 0xaeb2b7, metalness: 0.9, roughness: 0.36, envMap: scene.environment, envMapIntensity: 1.6 });
  const mugTex = (() => { const c = document.createElement("canvas"); c.width = 4096; c.height = 1552; /* 둘레:길이 = π·286:340 (12/05 발주 PDF 벡터 눈금이라 2배 캔버스) */ const g = c.getContext("2d"); g.fillStyle = "#f6f6f4"; g.fillRect(0, 0, c.width, c.height);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const im = new Image(); im.onload = () => { const h = c.height * 0.715, w = h * im.width / im.height; g.drawImage(im, c.width * 0.88 - w / 2, c.height * 0.144, w, h); t.needsUpdate = true; dirty = true; };
    im.src = new URL("img/kit-mugprint.png", import.meta.url).href; return t; })();
  const lathe = (pts, mat, seg = 64) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg); const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setY(i, p.getY(i) / MH); uv.needsUpdate = true; const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; mug.add(m); return m; };
  const arc = (cx, cy, r, a0, a1, n = 5) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  lathe([[0, 0], ...arc(MR - 0.03, 0.03, 0.03, -Math.PI / 2, 0), [MR, MH - 0.004]], std({ map: mugTex, roughness: 0.55 }));
  lathe([[MR - MW, MH - 0.004], ...arc(MR - MW - 0.03, 0.08, 0.03, 0, -Math.PI / 2).slice(0), [0, 0.05]], Object.assign(steel.clone(), { side: THREE.DoubleSide }));
  const mugRim = new THREE.Mesh(new THREE.TorusGeometry(MR - MW / 2, MW / 2, 10, 64).rotateX(Math.PI / 2), steel); mugRim.position.y = MH - 0.004; mug.add(mugRim);
  /* 손잡이: 옆에서 본 각진 D자(둥근 모서리 사각 고리)를 손잡이 두께만큼 밀어냄. 간지 원본의 손잡이 위치(몸통 위 15%~아래 20%) */
  const hx0 = MR - 0.03, hx1 = MR + wpx(1203, 1297), hy0 = MH * 0.2, hy1 = MH * 0.84, hb = 0.024;
  /* 실물 사진: 가는 금속 막대를 각진 D자로 구부린 손잡이 */
  { const hr = 0.012, cr = 0.06, p = new THREE.CurvePath(), V = (x, y) => new THREE.Vector3(x, y, 0);
    p.add(new THREE.LineCurve3(V(MR - 0.01, hy1), V(hx1 - cr, hy1))); p.add(new THREE.QuadraticBezierCurve3(V(hx1 - cr, hy1), V(hx1, hy1), V(hx1, hy1 - cr)));
    p.add(new THREE.LineCurve3(V(hx1, hy1 - cr), V(hx1, hy0 + cr))); p.add(new THREE.QuadraticBezierCurve3(V(hx1, hy0 + cr), V(hx1, hy0), V(hx1 - cr, hy0))); p.add(new THREE.LineCurve3(V(hx1 - cr, hy0), V(MR - 0.01, hy0)));
    const handle = new THREE.Mesh(new THREE.TubeGeometry(p, 80, hr, 10, false), steel); handle.castShadow = handle.receiveShadow = true; mug.add(handle); }
  /* 입구 쪽 금속 테(사진에서 짙은 띠) */
  { const band = new THREE.Mesh(new THREE.CylinderGeometry(MR + 0.003, MR + 0.003, 0.028, 64, 1, true), steel); band.position.y = MH - 0.014; mug.add(band); }
  /* 투명 뚜껑: 굴절 없이 낮은 불투명도 + 가장자리 테두리만 또렷하게 */
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(MR + 0.008, MR + 0.008, 0.018, 64), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15, transparent: true, opacity: 0.08, depthWrite: false }));
  lid.position.y = MH + 0.009; mug.add(lid);
  const lidRim = new THREE.Mesh(new THREE.TorusGeometry(MR + 0.004, 0.01, 8, 64).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xdfe3e6, roughness: 0.3, transparent: true, opacity: 0.55 }));
  lidRim.position.y = MH + 0.012; mug.add(lidRim);
  /* 간지: 회색 종이판(구성품 그림을 지운 바닥 인쇄). 구성품이 이 위에 놓이고, 머그는 구멍에 끼워진다 */
  { const sh = rrect(new THREE.Shape(), -IW / 2, -ID / 2, IW / 2, ID / 2, 0.004), mx = PX(1060), m0 = 0.012;
    sh.holes.push(rrect(new THREE.Path(), mx - MR - m0, -(PZ(573) + m0), mx + MR + m0, -(PZ(233) - 0.03), 0.02)); /* 머그 몸통 자리 컷아웃(종이 두께가 구멍 가장자리로 보임) */
    const g = topUV(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false, curveSegments: 6 }).rotateX(-Math.PI / 2));
    const m = new THREE.Mesh(g, [floorM, inner]); m.position.y = FY; m.receiveShadow = true; tray.add(m); }
  /* USB·배터리: 세로로 누운 알루미늄 바(넓고 부드러운 반사만) + 위쪽 흰 케이블 끈 */
  const US = [1360, 226, 1480, 588];
  const alu = new THREE.MeshStandardMaterial({ map: itemsT, color: 0xb9bdc2, metalness: 0.55, roughness: 0.36, envMap: scene.environment, envMapIntensity: 1.3 });
  put(slab(wpx(US[0], US[2]), dpx(US[1], US[3]), 0.15, 0.06, 0.012), [alu, new THREE.MeshStandardMaterial({ color: 0xd4d6d9, metalness: 0.6, roughness: 0.4, envMap: scene.environment, envMapIntensity: 1.3 })], ...US);
  /* 위쪽 작은 은색 커넥터 + 짧은 목 */
  put(slab(wpx(1406, 1434), dpx(196, 228), 0.05, 0.008, 0.004), [steel, steel], 1406, 196, 1434, 228, IY + 0.05);
  put(slab(wpx(1411, 1429), dpx(160, 198), 0.03, 0.006, 0.003), [steel, steel], 1411, 160, 1429, 198, IY + 0.06);
  /* 빨간 당김 손잡이(레퍼 사진대로): 무광 실리콘 띠를 반으로 접은 고리. 띠 두 끝은 벽 안에 박히고, 바깥으로 통통한 물방울(D자) 고리가 나온다.
     옆에서 보면 고리 안쪽이 비어 있어 손가락을 걸 수 있다. 옆모습을 그려서 띠 폭만큼 밀어낸 덩어리 */
  const LR = 0.1, LX = 0.26, th = 0.03;
  const loopS = new THREE.Shape();
  loopS.moveTo(-0.03, -0.05); loopS.quadraticCurveTo(0.08, -0.05, LX, -LR); loopS.absarc(LX, 0, LR, -Math.PI / 2, Math.PI / 2, false); loopS.quadraticCurveTo(0.08, 0.05, -0.03, 0.05); loopS.lineTo(-0.03, -0.05);
  const gap = new THREE.Path(), r2 = LR - th;
  gap.moveTo(0.03, -0.006); gap.quadraticCurveTo(0.1, -0.012, LX, -r2); gap.absarc(LX, 0, r2, -Math.PI / 2, Math.PI / 2, false); gap.quadraticCurveTo(0.1, 0.012, 0.03, 0.006); gap.lineTo(0.03, -0.006);
  loopS.holes.push(gap);
  const TW = 0.26, tabG = new THREE.ExtrudeGeometry(loopS, { depth: TW - 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.008, bevelSegments: 6, curveSegments: 48 }).translate(0, 0, -(TW - 0.03) / 2);
  const tab = new THREE.Mesh(tabG, std({ color: 0xd2312a, roughness: 0.68 }));
  tab.position.set(W / 2 - 0.01, H * 0.55, 0); tab.rotation.z = -0.12; tab.castShadow = true; tab.receiveShadow = true; tray.add(tab);
  /* 탭 윗면 "ABC" 음각(12/03 예리): 고리 윗면 곡선을 따라 휘는 얇은 띠에 글자 높이 지도(범프)로 얕게 판다. 글자 안만 그려 띠 경계가 안 보이게 */
  { const cv = document.createElement("canvas"); cv.width = 840; cv.height = 512; const g = cv.getContext("2d");
    let fs = 470; const font = () => `700 ${fs}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    const paint = (bg, fg, blur) => { g.clearRect(0, 0, 840, 512); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, 840, 512); } g.filter = blur ? `blur(${blur}px)` : "none"; g.fillStyle = fg; g.font = font(); const mw = g.measureText("ABC").width; if (mw > 820) { fs *= 820 / mw; g.font = font(); } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ABC", 420, 270); g.filter = "none"; };
    const mk = () => { const t = new THREE.CanvasTexture(cv); t.anisotropy = 8; return t; };
    const draw = () => {
      paint("#fff", "#000", 5); const bump = mk();                 /* 검을수록 낮음: 글자 안이 파인다 */
      const c2 = document.createElement("canvas"); c2.width = 840; c2.height = 512; c2.getContext("2d").drawImage(cv, 0, 0);
      paint(null, "#fff", 0); const alpha = mk();                    /* 글자 모양(+살짝 번짐)만 보이게 */
      const tc = new THREE.CanvasTexture(c2); tc.anisotropy = 8;
      abcM.bumpMap = tc; abcM.alphaMap = alpha; abcM.needsUpdate = true; dirty = true; };
    const abcM = new THREE.MeshStandardMaterial({ color: 0x9c1f19, roughness: 0.8, transparent: true, bumpScale: 2.2, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
    /* 탭 윗면 바깥 곡선: (-0.03,0.05) → 제어점 (0.08,0.05) → (LX, LR) 베지어, 이어서 반지름 LR 호. 밀어낸 베벨(0.008)만큼 바깥으로 */
    const pts = [];
    for (let i = 0; i <= 24; i++) { const t = 0.05 + 0.95 * i / 24, u = 1 - t; pts.push([u * u * -0.03 + 2 * u * t * 0.08 + t * t * LX, u * u * 0.05 + 2 * u * t * 0.05 + t * t * LR]); }
    for (let i = 1; i <= 24; i++) { const a = Math.PI / 2 - (Math.PI / 2) * 1.5 * i / 24; pts.push([LX + Math.cos(a) * LR, Math.sin(a) * LR]); }
    const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const ci = pts.findIndex(p => p[0] >= 0.06), L0 = len[ci], LT = 0.37, ZH = 0.225;  /* 12/03 예리: 크게 — 윗면 거의 꽉, 정면에선 A·B만 보이고 C는 둥근 끝 너머로 넘어간다 */
    const pos = [], uv = [], idx = [];
    pts.forEach((p, i) => { const q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)], tx = q[0] - o[0], ty = q[1] - o[1], n = Math.hypot(tx, ty), nx = -ty / n, ny = tx / n, k = ny < 0 ? -1 : 1, off = 0.0085;
      [-ZH / 2, ZH / 2].forEach((z, j) => { pos.push(p[0] + nx * k * off, p[1] + ny * k * off, z); uv.push((len[i] - L0) / LT, j ? 0 : 1); }); });
    for (let i = 0; i < pts.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); gg.setIndex(idx); gg.computeVertexNormals();
    const decal = new THREE.Mesh(gg, abcM); decal.renderOrder = 2; tab.add(decal);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(draw); window.__abc = decal; }
  /* 투명판: 선 그림만 남긴 판 + 아주 옅은 유리 몸 */
  const plate = new THREE.Group(); tray.add(plate);
  const PW = W - T * 2.4, PD = D - T * 2.4;
  const glass = new THREE.Mesh(new THREE.BoxGeometry(PW, 0.014, PD), new THREE.MeshPhysicalMaterial({ color: 0xeef3f7, roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.24, envMapIntensity: 1.6, depthWrite: false }) /* 들렸을 때 유리처럼 빛을 받는 아크릴 */);
  const lines3 = new THREE.Mesh(new THREE.PlaneGeometry(PW, PD), new THREE.MeshBasicMaterial({ map: tex("kit-acrylic-hi.png"), transparent: true, depthWrite: false }));
  lines3.rotation.x = -Math.PI / 2; lines3.position.y = 0.009; plate.add(glass); plate.add(lines3);
  { const ed = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(PW, 0.014, PD)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })); plate.add(ed); } /* 판 모서리 하이라이트 한 줄 */
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.75, color: 0x47463f }) /* 미색 바탕을 어둡게 한 색 */);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  /* 바닥에 닿는 부분의 진한 접지 그림자(AO): 가장자리로 갈수록 흐려지는 판을 슬리브·트레이 밑에 하나씩 */
  /* 접촉 그림자 두 겹(짧고 진한 것 + 옅고 넓은 것), 순검정 말고 바탕을 어둡게 한 따뜻한 회색. 판마다 실제 크기로 번짐을 계산해 계단·타원 모양이 안 생기게 */
  const aoTex = (w, d, m) => { const cw = 256, ch = Math.max(24, Math.round(cw * (d + 2 * m) / (w + 2 * m))), c = document.createElement("canvas"); c.width = cw; c.height = ch;
    const g = c.getContext("2d"), im = g.createImageData(cw, ch), sx = (w + 2 * m) / cw, sz = (d + 2 * m) / ch;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const px = Math.abs((x + 0.5) * sx - (w / 2 + m)) - w / 2, pz = Math.abs((y + 0.5) * sz - (d / 2 + m)) - d / 2, o = Math.hypot(Math.max(px, 0), Math.max(pz, 0)), k = Math.max(0, 1 - o / m), a = k * k * (3 - 2 * k), i = (y * cw + x) * 4;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = a * 255; }
    g.putImageData(im, 0, 0); return new THREE.CanvasTexture(c); };
  const aoMs = [], aoPlane = (parent, w, d, y, op, m = 0.06) => { const t = aoTex(w, d, m), mat = new THREE.MeshBasicMaterial({ color: 0x47463f, map: t, transparent: true, depthWrite: false, opacity: op }), mm = new THREE.Mesh(new THREE.PlaneGeometry(w + 2 * m, d + 2 * m), mat);
    mat.userData.op = op; aoMs.push(mat); mm.rotation.x = -Math.PI / 2; mm.position.y = y; mm.renderOrder = -1; parent.add(mm); return mm; };
  /* 12/03 예리 그림자 2차: 바닥 접촉선은 아주 얇고 진하게 + 그 위로 넓고 부드러운 한 겹 */
  const ao = (parent, w, d) => [aoPlane(parent, w, d, 0.0035, 0.78, 0.022), aoPlane(parent, w, d, 0.003, 0.3, 0.12), aoPlane(parent, w, d, 0.002, 0.13, 0.55)];
  ao(sleeve, SW_, SD); const trayAO = ao(tray, W, D);
  /* 트레이 안: 간지가 벽에 닿는 네 모서리 그늘 + 구성품마다 접촉 그림자 */
  [[0, -ID / 2 + 0.08, IW - 0.16, 0.04], [0, ID / 2 - 0.08, IW - 0.16, 0.04], [-IW / 2 + 0.08, 0, 0.04, ID - 0.16], [IW / 2 - 0.08, 0, 0.04, ID - 0.16]].forEach(([x, z, w, d]) => { const m = aoPlane(tray, w, d, IY + 0.0015, 0.2, 0.06); /* 판 바깥 끝이 벽 안쪽 면에서 끝나게 */ m.position.x = x; m.position.z = z; });
  [[70, 190, 205, 458], [268, 193, 604, 372], [275, 418, 598, 645], [1360, 226, 1480, 588]].forEach(([x0, y0, x1, y1]) => { const w = wpx(x0, x1), d = dpx(y0, y1);
    [[0.035, 0.32], [0.14, 0.07]].forEach(([mg, op]) => { const m = aoPlane(tray, w, d, IY + 0.002, op, mg); m.position.x = PX((x0 + x1) / 2); m.position.z = PZ((y0 + y1) / 2); }); });
  { const m = aoPlane(tray, MR * 2, MH, IY + 0.002, 0.45, 0.05); m.position.x = PX(1060); m.position.z = PZ(403); } /* 머그 구멍 속 그늘 */
  /* 빨간 탭이 벽에 박히는 자리: 슬롯 그늘 */
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.16), new THREE.MeshBasicMaterial({ color: 0x3a342e, map: aoTex(0.24, 0.08, 0.04), transparent: true, depthWrite: false, opacity: 0.55 })); m.rotation.y = Math.PI / 2; m.position.set(W / 2 + 0.002, H * 0.55, 0); tray.add(m); }


  let SW = 1, SH = 1, mobile = false, fov0 = 26, FK = 1;
  function fit() {
    const lt = pageLum() > 0.5; ground.material.opacity = lt ? 0.16 : 0.45; aoMs.forEach(m => m.opacity = m.userData.op * (lt ? 0.8 : 1)); fill.intensity = lt ? 0.42 : 0.22; /* 미색 바탕(#e7e7e4)에서 흰 상자 앞면이 바탕에 묻히지 않게 보조광을 올린다 */
    SW = stage.clientWidth; SH = stage.clientHeight; mobile = SW < 700;
    renderer.setSize(SW, SH, false); cam.aspect = SW / SH; fov0 = mobile ? 2 * Math.atan(Math.tan(11.4 * Math.PI / 180) / cam.aspect) * 180 / Math.PI : 2 * Math.atan(Math.max(Math.tan(13 * Math.PI / 180), 0.4 / cam.aspect)) * 180 / Math.PI;   /* 데스크톱: 무대가 좁아도(12/03 상세 좌우 단, 오른쪽 단 폭) 가로 화각을 넓은 무대 때만큼 지켜, 서랍이 다 열려도 양끝이 안 잘린다 */   /* 모바일은 가로 화각 고정(검수 1차 E: 패널이 짧아져도 박스는 패널 폭의 85% 안팎) */ cam.fov = fov0 * 0.6; FK = Math.tan(fov0 * Math.PI / 360) / Math.tan(cam.fov * Math.PI / 360); cam.updateProjectionMatrix(); /* 12/03: 화각을 좁혀(망원) 원근 왜곡을 줄이고, 거리는 FK배로 물려 같은 구도 유지 */
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  /* 사이트 공통 --ease-io: cubic-bezier(.65, 0, .2, 1) */
  const ease = k => { if (k <= 0) return 0; if (k >= 1) return 1; let lo = 0, hi = 1, t = k; for (let i = 0; i < 20; i++) { t = (lo + hi) / 2; const x = 3 * (1 - t) * (1 - t) * t * 0.65 + 3 * (1 - t) * t * t * 0.2 + t * t * t; if (x < k) lo = t; else hi = t; } return 3 * (1 - t) * t * t + t * t * t; };
  function draw(p) {
    /* 12/03 예리 연출: 닫힌 상자 → 서랍이 끝까지 빠짐 → 잠깐 멈춤 → 슬리브가 비키며 카메라가 트레이 위로 내려앉음 → 투명판이 앞으로 들림(마지막 비트) → 딱 멈춰 선다(표류 없음) */
    const e1 = ease(seg(p, 0.04, 0.32)), e2 = ease(seg(p, 0.38, 0.6)), e3 = ease(seg(p, 0.62, 0.88)), ec = ease(seg(p, 0, 0.6));
    const S = W * 1.1 * e1; /* 트레이 폭보다 조금 더: 슬리브 끝을 완전히 벗어난다 */
    sleeve.position.set(-S * 0.5 - e2 * W * 1.8, 0, -e2 * D * 0.6);
    tray.position.set(S * 0.5, T * 1.5 * (1 - seg(e1, 0.93, 1)), 0); /* 슬리브 바닥판에서 내려와 바닥에 닿는다 */
    trayAO.forEach((m, i) => m.position.y = 0.0035 - i * 0.0007 - tray.position.y); /* 접촉 그림자는 늘 바닥에 */
    plate.position.set(0, H - 0.03 + e3 * 1.15, e3 * D * 0.5); /* 실물 사진처럼 판이 트레이 아래 절반 위로 들려 온다 */
    plate.rotation.x = e3 * 0.42; /* 뒤쪽 끝이 올라가며 판이 보는 사람 쪽으로 기운다 */
    /* 카메라: 처음엔 낮은 3/4로 크게, 서랍이 빠지면 물러섰다가, 슬리브가 비키면 트레이 앞쪽 위(약 66도)로 내려앉아 끝 컷은 트레이가 화면 폭 70~75% */
    const az = (30 - 30 * ec) * Math.PI / 180, el = (26 + 10 * e1 + 30 * e2) * Math.PI / 180;
    const dist = (mobile ? 14.2 : 7.5) + e1 * (mobile ? 12.8 : 6.3) - e2 * (mobile ? 12.6 : 5.6) + e3 * (mobile ? 0.6 : 0.3);
    const tx = e2 * S * 0.5, ty = 0.35 + e2 * 0.15 + e3 * 0.3;
    cam.position.set(tx + Math.sin(az) * Math.cos(el) * dist * FK, ty + Math.sin(el) * dist * FK, Math.cos(az) * Math.cos(el) * dist * FK);
    cam.lookAt(tx, ty, e3 * 0.25);
    center(e2);
    renderer.render(scene, cam);
  }

  /* 12/05 예리 "가운데에 맞춰줘": 매 장면 상자(슬리브+트레이+투명판)의 화면 속 테두리를 재서, 그 한가운데가 무대 한가운데에 오도록 화면만 평행이동(setViewOffset). 슬리브가 비켜나는 동안(e2)은 트레이+판 기준으로 부드럽게 넘어간다 */
  const _b = new THREE.Box3(), _v = new THREE.Vector3();
  const ndcBox = objs => { const r = [1e9, 1e9, -1e9, -1e9]; objs.forEach(o => { _b.setFromObject(o); if (_b.isEmpty()) return; for (let k = 0; k < 8; k++) { _v.set(k & 1 ? _b.max.x : _b.min.x, k & 2 ? _b.max.y : _b.min.y, k & 4 ? _b.max.z : _b.min.z).project(cam); r[0] = Math.min(r[0], _v.x); r[1] = Math.min(r[1], _v.y); r[2] = Math.max(r[2], _v.x); r[3] = Math.max(r[3], _v.y); } }); return [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]; };
  function center(e2) {
    cam.clearViewOffset(); cam.updateMatrixWorld();
    const a = ndcBox([sleeve, tray, plate]), b = e2 > 0 ? ndcBox([tray, plate]) : a;
    const cx = a[0] + (b[0] - a[0]) * e2, cy = a[1] + (b[1] - a[1]) * e2;
    cam.setViewOffset(SW, SH, cx * SW / 2, -cy * SH / 2, SW, SH);
  }
  const prog = () => { const r = kit.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1); };
  let cur = STILL ? prog() : 0, vis = false, dirty = true, lo = false, moved = 0;
  fit(); draw(cur);
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { fit(); dirty = true; }, 120); });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; dirty = true; }, { rootMargin: "100px 0px" }).observe(kit);
  (function loop() {
    requestAnimationFrame(loop);
    if (!vis || document.hidden) return;
    const p = prog(), d = p - cur;
    const now = performance.now();
    if (Math.abs(d) < 1e-4 && !dirty) { if (lo && now - moved > 140) { lo = false; renderer.setPixelRatio(HI); draw(cur); } return; }
    if (!STILL && !lo && LO < HI) { lo = true; renderer.setPixelRatio(LO); }
    moved = now;
    cur = STILL ? p : cur + d * 0.12; dirty = false;
    draw(cur);
  })();
  window.__kit3d = { draw, prog, cam, scene, renderer, tray };
}
init();
