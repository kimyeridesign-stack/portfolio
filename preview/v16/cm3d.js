// 체레미마카 리얼 0.035 콘돔 패키지 3D(v16 상세, PRODUCT PACKAGE 섹션 머리). 12/03 3차: 감도 끌어올리기 + 스크롤 연출.
// 면: 모든 면을 실물 문구 그대로 다시 조판. 정면·윗면 로고는 공식 벡터 로고(img/cm-logo-cm.svg)를 한 줄로 앉힘, 남색·브라운·빨강은 실물 인쇄색으로.
// 실물 구조(사진 확인): 뒷면·양옆·바닥은 고정. 윗면+앞판이 한 장으로 뒤쪽 윗모서리를 축으로 들려 뒤로 넘어가고(앞판 안쪽에 사용목적·사용방법 인쇄),
//   앞판 아래 끝에 이어진 곡선 날개(바코드 인쇄, 가운데 반원 탭)가 바닥으로 접혀 들어가 뒷면 쪽에 붙는다.
//   속에는 두 겹으로 접힌 안쪽 앞벽(오른쪽이 높고 왼쪽으로 완만하게 파여 내려감)이 있고, 반으로 접힌 포일 5묶음이 왼쪽으로 기대 부채꼴로 꽂혀 있다.
// 비율 가로:세로:깊이 = 1 : 0.527 : 0.2 (약 11.5 × 6.1 × 2.3cm). 판지는 비닐 코팅 없는 매트, 접힌 모서리는 둥글게.
// 연출(12/03 3차): 무대가 화면에 고정된 채 스크롤만큼 진행. 닫힌 정면(제품 사진 구도) → 탭이 떨어지고 날개 펴짐 → 뚜껑이 뒤로 넘어감 + 카메라가 위로 올라가 속을 내려다봄
//   → 포일이 앞에서부터 하나씩 올라와 부채꼴로 펼쳐짐 → 정지. 튕김 없이 ease-in-out. 드래그로 돌려보고 놓으면 제자리. 움직임 줄이기 설정이면 열린 정지 화면.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";

const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const Q = new URLSearchParams(location.search);
const STILL = Q.has("still"), WHITE = Q.has("white"); /* ?white: 그래픽 없는 흰 상자(구조 검수용) */
const host = document.querySelector("[data-cm3d]");

function init() {
  if (!host) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: STILL }); } catch (e) { return; }
  if (!renderer.getContext()) return;
  /* 12/05 끊김 줄이기: 움직이는 동안만 낮은 해상도(LO), 멈추면 원래 선명도(HI)로 다시 그림 */
  const HI = Math.min(devicePixelRatio || 1, 2), LO = Math.max(1, HI * 0.6);
  let lo = false, moved = 0;
  renderer.setPixelRatio(HI);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.12; /* 12/03 예리 "좀 더 뽀얗게" */
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0);
  const cv = renderer.domElement; cv.setAttribute("aria-label", "체레미마카 리얼 0.035 패키지 3D. 스크롤하면 열리고, 끌어서 돌려볼 수 있음"); cv.setAttribute("role", "img");
  /* 무대: 스크롤 길이(host) 안에서 화면에 붙어 있는 stage. 정지 모드(움직임 줄이기·검수)는 고정 비율 한 칸 */
  const pinned = !(RM || STILL);
  const stage = document.createElement("div"); stage.className = "cf-cm3d__stage"; stage.appendChild(cv);
  host.prepend(stage); host.classList.add("is-3d"); if (pinned) host.classList.add("is-pin");

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  scene.environmentIntensity = 0.3;
  RectAreaLightUniformsLib.init();
  /* 스튜디오: 왼쪽 위 앞 큰 소프트박스(면에 은은한 명암 흐름) + 그림자용 키 + 오른쪽 약한 반사판. 오른쪽 옆면은 한 톤 어둡게 */
  const soft = new THREE.RectAreaLight(0xffffff, 3.0, 7, 5); soft.position.set(-4.5, 6.5, 5.5); soft.lookAt(0, 0.4, 0); scene.add(soft);
  const top = new THREE.RectAreaLight(0xffffff, 1.2, 6, 6); top.position.set(0, 8, 1); top.lookAt(0, 0, 0); scene.add(top);
  scene.add(new THREE.HemisphereLight(0xf6f7f8, 0x3a3a38, 0.22));
  const key = new THREE.DirectionalLight(0xffffff, 1.05); key.position.set(-4, 9, 5); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 8; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.01;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 30 }); scene.add(key);
  const fill = new THREE.DirectionalLight(0xf3f2ef, 0.28); fill.position.set(7, 2, 5); scene.add(fill);
  const back = new THREE.DirectionalLight(0xf7f5f1, 0.45); back.position.set(-5, 3, -7); scene.add(back); /* 뒷면을 돌려 봤을 때 너무 어둡지 않게 */

  const loader = new THREE.TextureLoader();
  let dirty = true;
  const tex = (f, rot = 0) => { if (WHITE) return null; const t = loader.load(new URL("img/cm3d/" + f + "?v=4", import.meta.url).href, () => { dirty = true; }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); if (rot) { t.center.set(0.5, 0.5); t.rotation = rot; } return t; };
  const grain = (() => { const N = 512, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d"), im = g.createImageData(N, N);
    const f = new Float32Array(N * N); for (let i = 0; i < f.length; i++) f[i] = Math.random();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, v = (f[i] * 2 + f[y * N + (x + 1) % N] + f[y * N + (x + 2) % N]) / 4, n = 122 + v * 12, o = i * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = n; im.data[o + 3] = 255; }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); return t; })();
  const paper = o => new THREE.MeshStandardMaterial(Object.assign({ color: 0xfffefb, roughness: 0.86, metalness: 0, bumpMap: grain, bumpScale: 0.08, roughnessMap: grain }, o));
  const plain = paper({ color: 0xf8f6f0 }), inside = paper({ color: 0xf1eee7 }), edge = paper({ color: 0xebe8e0 }) /* 겉·속 모두 같은 살짝 미색 판지(예리 12/03 두 번 강조). 인쇄 면은 기본색 0xfffcf3을 곱해 같은 미색 */;

  /* 치수(장면 단위, 가로 2 = 11.5cm). 판지 두께 T, 접힌 모서리 반지름 R */
  const W = 2, H = W * 0.527, D = W * 0.2, T = 0.008, R = T * 1.6;
  const rig = new THREE.Group(); scene.add(rig);
  const box = new THREE.Group(); box.position.y = T * 0.6; rig.add(box); /* 바닥 밑에 접혀 들어간 날개 두께만큼 띄움 */
  /* 판 하나: BoxGeometry 면 순서 +x, -x, +y, -y, +z, -z */
  const slab = (parent, w, h, d, x, y, z, mats) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const six = (o = {}) => ["px", "nx", "py", "ny", "pz", "nz"].map(k => o[k] || edge);
  /* 접힌 모서리: 가로(x) 방향 1/4 원통. (y, z)는 둥근 모서리의 중심, a0는 시작 각(라디안, +z에서 +y 쪽으로) */
  const fold = (parent, y, z, a0) => { const g = new THREE.CylinderGeometry(R, R, W, 10, 1, true, a0, Math.PI / 2); g.rotateZ(Math.PI / 2);
    const m = new THREE.Mesh(g, plain); m.position.set(0, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  /* 고정 몸통: 뒷면·양옆·바닥 */
  slab(box, W, H - R, T, 0, (H - R) / 2, -D / 2 + T / 2, six({ nz: paper({ map: tex("back.webp") }), pz: inside }));
  slab(box, T, H - T, D, W / 2 - T / 2, (H - T) / 2, 0, six({ px: paper({ map: tex("side-right.webp") }), nx: inside }));
  slab(box, T, H - T, D, -W / 2 + T / 2, (H - T) / 2, 0, six({ nx: paper({ map: tex("side-left.webp") }), px: inside }));
  slab(box, W - 2 * T, T, D - T, 0, T / 2, -T / 2, six({ ny: plain, py: inside }));
  /* 양옆 먼지 날개(12/03 예리 "여기에도 날개"): 옆판 윗선에 붙은 둥근 모서리 날개. 닫히면 안쪽으로 눕혀 뚜껑 밑에 숨고, 열리면 일어나 살짝 바깥으로 기운다 */
  const dust = [];
  { const fw = D - 2 * T, fh = D * 0.78, r = fh * 0.55, sh = new THREE.Shape(); /* x = 깊이(앞 +), y = 날개 길이 */
    sh.moveTo(-fw / 2, 0); sh.lineTo(fw / 2, 0); sh.lineTo(fw / 2, fh - r); sh.quadraticCurveTo(fw / 2, fh, fw / 2 - r, fh); sh.lineTo(-fw / 2 + fh * 0.12, fh); sh.lineTo(-fw / 2, fh * 0.8); sh.lineTo(-fw / 2, 0);
    const g = new THREE.ShapeGeometry(sh, 16); g.rotateY(-Math.PI / 2); /* 모양의 x → 장면 z */
    const dm = paper({ color: 0xf8f6f0, side: THREE.DoubleSide });
    [1, -1].forEach(sd => { const h = new THREE.Group(); h.position.set(sd * (W / 2 - T), H - T * 1.6, 0); const m = new THREE.Mesh(g, dm); m.castShadow = m.receiveShadow = true; h.add(m); box.add(h); dust.push({ h, sd }); }); }
  /* 안쪽 앞판(실물 정면 사진 b2d92eac로 다시 읽음, 12/03 예리 세 번 지적): 양 끝은 거의 상자 높이의 '귀', 그 사이가 넓고 얕게 파인 홈.
     왼쪽 귀 폭 9.5%, 오른쪽 귀 폭 10%, 양쪽 모두 폭 8%의 같은 S자 어깨, 그 사이 17.5%~82%가 평평한 바닥선(정면 사진 픽셀 실측).
     홈 깊이는 상자 높이의 약 22%(정면 사진 실측: 홈 깊이 : 홈 바닥~문장 거리 = 0.6 : 1). 두 겹으로 접힌 판이라 윗선이 두툼하고 둥글다. 앞면 가운데 아래쪽에 비닐코팅 안내 한 줄 */
  { const x0 = -W / 2 + T * 1.6, x1 = W / 2 - T * 1.6, L = x1 - x0, X = f => x0 + L * f, tw = T * 1.1, hi = H * 0.95 - tw, lo = H * 0.73 - tw;
    const s = new THREE.Shape(); s.moveTo(x0, 0); s.lineTo(x1, 0); s.lineTo(x1, hi);
    s.lineTo(X(0.9), hi); s.bezierCurveTo(X(0.865), hi, X(0.855), lo, X(0.82), lo); /* 오른쪽 귀(폭 10%)에서 S자로 내려옴 */
    s.lineTo(X(0.175), lo);
    s.bezierCurveTo(X(0.14), lo, X(0.13), hi, X(0.095), hi); /* 왼쪽 귀(폭 9.5%)로 같은 S자로 올라감: 양쪽 어깨 폭 모두 8%(정면 사진 실측) */
    s.lineTo(x0, hi); s.lineTo(x0, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: T * 0.4, bevelEnabled: true, bevelThickness: tw, bevelSize: tw, bevelSegments: 4, curveSegments: 40 });
    const uv = g.attributes.uv, ps = g.attributes.position; for (let i = 0; i < ps.count; i++) uv.setXY(i, (ps.getX(i) - x0) / L, ps.getY(i) / H);
    const wc = document.createElement("canvas"); wc.width = 2048; wc.height = Math.round(2048 * H / L);
    const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; wt.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const paint = () => { const c = wc.getContext("2d"); c.fillStyle = "#f1f0ec"; c.fillRect(0, 0, wc.width, wc.height);
      if (!WHITE) { const line = "패키지의 재활용률을 높이기 위해 비닐코팅을 하지 않았습니다."; c.font = "500 40px 'Wanted Sans Variable','Wanted Sans',sans-serif";
        const fs = 40 * wc.width * 0.47 / c.measureText(line).width; /* 실물: 문장 폭이 앞판의 약 절반 */
        c.font = "500 " + fs.toFixed(1) + "px 'Wanted Sans Variable','Wanted Sans',sans-serif"; c.fillStyle = "#3f4246"; c.textAlign = "center"; c.textBaseline = "alphabetic";
        /* 12/05 예리 "가운데가 아니야": 홈 아래 흰 면(바닥 0 ~ 홈 바닥선 lo+두께)의 가로·세로 정중앙. 글자 실제 잉크 높이로 세로 중심을 맞춤 */
        const mt = c.measureText(line), cy = wc.height * (1 - (lo + tw) / 2 / H), base = cy + (mt.actualBoundingBoxAscent - mt.actualBoundingBoxDescent) / 2;
        c.fillText(line, wc.width * 0.5 + (mt.actualBoundingBoxLeft - mt.actualBoundingBoxRight) / 2, base); }
      wt.needsUpdate = true; dirty = true; };
    paint(); if (document.fonts) document.fonts.load("500 31px 'Wanted Sans Variable'").then(paint, () => {});
    const m = new THREE.Mesh(g, [paper({ map: wt }), paper({ color: 0xf8f6f0 })]); m.position.set(0, T, D / 2 - T * 3.2); m.castShadow = m.receiveShadow = true; box.add(m); }
  /* 포일: 2장 연결 포일을 반으로 접은 묶음 5개(10개입). 양쪽 겉면 모두 인쇄면, 가장자리는 톱니 */
  /* 포일 재질(12/03 예리 "포일 느낌"): 흰 인쇄 알루미늄 파우치. 은은한 금속 반사 + 결 방향 반사(anisotropy) + 잔구김 노멀맵,
     테두리 실링 자리는 잔 다이아몬드 엠보싱, 안쪽은 살짝 부푼 베개 모양. 노멀맵은 한 번 계산해 다섯 묶음이 같이 씀 */
  const foilN = (() => { const N = 768, h = new Float32Array(N * N), rnd = (a => () => (a = (a * 1664525 + 1013904223) >>> 0) / 4294967296)(7);
    const vn = (sz) => { const g = Math.ceil(N / sz) + 2, v = new Float32Array(g * g); for (let i = 0; i < v.length; i++) v[i] = rnd();
      return (x, y) => { const fx = x / sz, fy = y / sz, ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), at = (a, b) => v[b * g + a];
        return (at(ix, iy) * (1 - sx) + at(ix + 1, iy) * sx) * (1 - sy) + (at(ix, iy + 1) * (1 - sx) + at(ix + 1, iy + 1) * sx) * sy; }; };
    const n1 = vn(96), n2 = vn(28), n3 = vn(9), B = 0.066 * N; /* 테두리 폭(텍스처의 점무늬 띠와 같게) */
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const d = Math.min(x, y, N - 1 - x, N - 1 - y), inner = Math.min(1, Math.max(0, (d - B) / (0.12 * N)));
      const crink = Math.abs(n2(x, y) - 0.5) * 0.7 + n1(x, y) * 1.1 + n3(x, y) * 0.12; /* 접힌 자국처럼 각진 잔구김 */
      const knurl = d < B ? (Math.sin(x * 0.72) * Math.sin(y * 0.72)) * 0.22 : 0; /* 실링 엠보싱 */
      h[y * N + x] = crink * (0.25 + 0.75 * inner) + inner * inner * (3 - 2 * inner) * 2.2 + knurl; }
    const c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d"), im = g.createImageData(N, N), k = 2.4;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const xl = Math.max(0, x - 1), xr = Math.min(N - 1, x + 1), yu = Math.max(0, y - 1), yd = Math.min(N - 1, y + 1);
      let nx = -(h[y * N + xr] - h[y * N + xl]) * k, ny = (h[yd * N + x] - h[yu * N + x]) * k, nz = 1; const l = Math.hypot(nx, ny, nz), o = (y * N + x) * 4;
      im.data[o] = (nx / l * 0.5 + 0.5) * 255; im.data[o + 1] = (ny / l * 0.5 + 0.5) * 255; im.data[o + 2] = (nz / l * 0.5 + 0.5) * 255; im.data[o + 3] = 255; }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; })();
  const FS = W * 5.6 / 11.5, foilT = tex("foil-u.webp"), foilM = new THREE.MeshPhysicalMaterial({ map: foilT, normalMap: foilN, normalScale: new THREE.Vector2(0.38, 0.38), color: WHITE ? 0xf2f4f7 : 0xfff9ee,
    roughness: 0.3, metalness: 0.14, anisotropy: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.32, envMapIntensity: 1.7, alphaTest: 0.5, side: THREE.DoubleSide });
  const foils = [], fg = new THREE.PlaneGeometry(FS, FS, 120, 120);
  /* 12/05 예리 "포일 너무 납작해": 안에 얇은 링(콘돔)이 든 파우치처럼 — 톱니 실링 띠는 납작하게 눌리고, 안쪽은 살짝 부푼 베개,
     가운데 링 자리만 둥글게 도톰(링 지름 ≈ 포일의 54%), 링 둘레로 포일이 당겨진 잔주름. 앞뒤 두 장 모두 바깥으로 부푼다(같은 지오메트리, 뒷장은 반 바퀴 돌림) */
  { const p = fg.attributes.position, rnd = (a => () => (a = (a * 1664525 + 1013904223) >>> 0) / 4294967296)(11), B = 0.066, sm = t => (t = Math.min(1, Math.max(0, t))) * t * (3 - 2 * t);
    const cr = Array.from({ length: 7 }, () => ({ a: rnd() * Math.PI * 2, w: 0.5 + rnd() * 0.8, ph: rnd() * 6.28 })); /* 링에서 바깥으로 뻗는 당김 주름 몇 가닥 */
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / FS + 0.5, v = p.getY(i) / FS + 0.5, d = Math.min(u, v, 1 - u, 1 - v);
      const inner = sm((d - B) / 0.09), r = Math.hypot(u - 0.5, v - 0.5), ang = Math.atan2(v - 0.5, u - 0.5);
      const ring = Math.exp(-(((r - 0.27) / 0.034) ** 2)), disc = sm((0.27 - r) / 0.06) * 0.35; /* 말린 링 테두리 + 안쪽 고무막 */
      let wr = 0; cr.forEach(c => { const da = Math.atan2(Math.sin(ang - c.a), Math.cos(ang - c.a)); wr += Math.exp(-((da * 9 * c.w) ** 2)) * Math.sin(r * 38 + c.ph); });
      const z = inner * (0.0042 + 0.0095 * ring + 0.0026 * disc + 0.0009 * wr * sm((r - 0.3) / 0.05) * sm((0.48 - r) / 0.08));
      p.setZ(i, z); }
    fg.computeVertexNormals(); }
  fg.translate(0, FS / 2, 0);
  const IN0 = -W / 2 + T * 2, IN1 = W / 2 - T * 2, zF = D / 2 - T * 6.5, zB = -D / 2 + T * 4;
  for (let k = 0; k < 5; k++) {
    const g = new THREE.Group(), m1 = new THREE.Mesh(fg, foilM), m2 = new THREE.Mesh(fg, foilM);
    m2.position.z = -0.0012; /* 두 장 사이: 실링 띠끼리 맞붙음 */ m2.rotation.y = Math.PI; m1.castShadow = m2.castShadow = m1.receiveShadow = m2.receiveShadow = true; g.add(m1, m2);
    /* 닫힘: 바닥에 똑바로 서서 앞(0)→뒤(4)로 간격 두고. 열림(실물 사진): 앞 묶음일수록 높이 올라오고 왼쪽으로 더 기울며,
       왼쪽 가장자리가 왼쪽 벽 윗선에 기대고, 뒤 묶음일수록 오른쪽으로 비켜 부채꼴 */
    const z = zF - k * 0.032, x0 = IN0 + FS / 2 + 0.02 + k * (IN1 - IN0 - FS - 0.04) / 4;
    const th = 0.2 - k * 0.025, /* 왼쪽 먼지 날개(바깥 13도)보다 덜 기울어 날개를 뚫지 않고 기대게 */ by = T * 1.5 + H * (0.42 - k * 0.035);
    const bx = IN0 + 0.012 + Math.max(0, H - by) * Math.tan(th) + k * 0.2; /* 벽 윗선 높이에서 왼쪽 벽 안쪽에 닿도록 */
    const ox = bx + FS / 2 * Math.cos(th), oy = by + FS / 2 * Math.sin(th);
    box.add(g); foils.push({ g, k, x0, z, th, ox, oy });
  }
  /* 뚜껑 = 윗면 + 앞판 + 곡선 날개 한 장. 뒤쪽 윗모서리가 경첩이라 위로 들려 뒤로 넘어간다. 앞·뒤 윗모서리는 접힌 자리라 둥글게 */
  const lid = new THREE.Group(); lid.position.set(0, H, -D / 2); box.add(lid);
  { const topM = slab(lid, W, T, D - 2 * R, 0, -T / 2, D / 2, six({ py: paper({ map: tex("top.webp") }), ny: inside }));
    slab(lid, W, H - R, T, 0, -(H + R) / 2, D - T / 2, six({ pz: paper({ map: tex("front.webp") }), nz: paper({ map: tex("lid-inner.webp", Math.PI), color: 0xf2efe7 }) }));
    fold(lid, -R, D - R, 0); fold(lid, -R, R, Math.PI / 2); topM.userData.k = 1; }
  /* 곡선 날개: 앞판 아래 끝에 경첩, 닫히면 바닥 밑으로 접힘. 겉 인쇄(제조번호·바코드)는 바닥 사진에서 그대로 */
  const flap = new THREE.Group(); flap.position.set(0, -H, D - T / 2); lid.add(flap);
  { const prof = u => { const a = Math.min(u, 1 - u); /* 옆 끝에서 가운데로: 0.24D → 1.0D (바닥 사진의 곡선을 잰 값) */
      const P = [[0, 0.24], [0.025, 0.42], [0.05, 0.54], [0.085, 0.68], [0.12, 0.78], [0.16, 0.86], [0.2, 0.91], [0.25, 0.97], [0.3, 0.995], [0.5, 1]];
      for (let i = 1; i < P.length; i++) if (a <= P[i][0]) { const t = (a - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t; } return 1; };
    const s = new THREE.Shape(), N = 80, FD = D - T * 1.2;
    s.moveTo(-W / 2, 0); for (let i = 0; i <= N; i++) { const u = i / N; s.lineTo(-W / 2 + u * W, prof(u) * FD); } s.lineTo(W / 2, 0); s.lineTo(-W / 2, 0);
    const g = new THREE.ShapeGeometry(s, 1); const p = g.attributes.position, uv = g.attributes.uv;
    /* 바닥 사진: 위 = 앞 모서리, 왼쪽 = 상자 오른쪽 */
    for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 - p.getX(i) / W, 1 - p.getY(i) / D); /* 밑에서 봤을 때 글자가 바로 읽히게(검수: 밑면 카메라) */
    const out = paper({ map: tex("bottom.webp"), side: THREE.FrontSide }), inn = paper({ color: 0xf1eee7, side: THREE.BackSide });
    const a = new THREE.Mesh(g, out), b = new THREE.Mesh(g, inn); a.castShadow = b.castShadow = true; a.receiveShadow = b.receiveShadow = true;
    /* 날개 판은 앞판에서 이어져 나온다: 펼침 상태(각 0)에서 앞판과 같은 면, 아래로 */
    /* ShapeGeometry는 xy평면·앞(+z)을 향함 → z축 반 바퀴로 깊이(+y)가 아래(-y)로, 겉면은 그대로 앞을 향한다 */
    const fl = new THREE.Group(); fl.add(a, b); fl.position.z = T / 2; fl.rotation.z = Math.PI;
    /* 가운데 반원 탭(사진 19·37): 닫히면 뒷면 쪽으로 90도 꺾여 올라가 스티커로 붙는다 */
    const tr = W * 0.085, ts = new THREE.Shape(); ts.moveTo(-tr, 0); ts.absarc(0, 0, tr, Math.PI, 0, true); ts.lineTo(-tr, 0);
    const tg = new THREE.ShapeGeometry(ts, 24); const tab = new THREE.Group(); tab.position.y = FD;
    const t1 = new THREE.Mesh(tg, paper({ color: 0xf8f6f0 })), t2 = new THREE.Mesh(tg, paper({ color: 0xf1eee7, side: THREE.BackSide })); t1.castShadow = true; tab.add(t1, t2); fl.add(tab);
    flap.add(fl); flap.userData.tab = tab; }

  /* 바닥: 부드러운 그림자 + 접촉 그림자 */
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.1, color: 0x47463f }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const aoTex = (w, d, m) => { const cw = 256, ch = Math.max(24, Math.round(cw * (d + 2 * m) / (w + 2 * m))), c = document.createElement("canvas"); c.width = cw; c.height = ch;
    const g = c.getContext("2d"), im = g.createImageData(cw, ch), sx = (w + 2 * m) / cw, sz = (d + 2 * m) / ch;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const px = Math.abs((x + 0.5) * sx - (w / 2 + m)) - w / 2, pz = Math.abs((y + 0.5) * sz - (d / 2 + m)) - d / 2, o = Math.hypot(Math.max(px, 0), Math.max(pz, 0)), k = Math.max(0, 1 - o / m), a = k * k * (3 - 2 * k), i = (y * cw + x) * 4;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = a * 255; }
    g.putImageData(im, 0, 0); return new THREE.CanvasTexture(c); };
  const aoPlane = (w, d, y, op, m) => { const mm = new THREE.Mesh(new THREE.PlaneGeometry(w + 2 * m, d + 2 * m), new THREE.MeshBasicMaterial({ color: 0x47463f, map: aoTex(w, d, m), transparent: true, depthWrite: false, opacity: op }));
    mm.rotation.x = -Math.PI / 2; mm.position.y = y; mm.renderOrder = -1; rig.add(mm); return mm; };
  aoPlane(W, D, 0.0035, 0.72, 0.016); aoPlane(W, D, 0.003, 0.26, 0.09); aoPlane(W, D, 0.002, 0.1, 0.4);


  /* 카메라: 망원(제품 사진). 닫힘은 거의 정면 눈높이, 열릴수록 위로 올라가 속을 내려다봄(실물 열린 사진 구도) */
  const cam = new THREE.PerspectiveCamera(15, 1, 0.1, 100);
  if (STILL && Q.get("fov")) cam.fov = +Q.get("fov"); /* 사진 대조용 화각 */
  let mobile = false, dist = 10;
  function fit() {
    const w = stage.clientWidth, h = stage.clientHeight; mobile = w < 700;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    const tanH = Math.tan(cam.fov * Math.PI / 360), fw = mobile ? 0.86 : 0.7, fh = mobile ? 0.46 : 0.52;
    dist = Math.max(W * 1.06 / (fw * 2 * tanH * cam.aspect), H * 1.15 / (fh * 2 * tanH));
    if (!pinned) dist *= 1.12; /* 정지 화면은 열린 모습 전체가 들어오게 */
    dirty = true;
  }

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; /* ease-in-out, 튕김 없음 */
  const REST = -0.42;
  /* p: 0 닫힌 정면 → 1 다 열림. 탭(0.1~0.2) → 날개(0.12~0.32) → 뚜껑(0.24~0.62) + 카메라(0.22~0.7) → 포일 하나씩(0.5~0.9) */
  function pose(p) {
    const fo = ease(seg(p, 0.1, 0.27)), to = ease(seg(p, 0.08, 0.17)), lo = ease(seg(p, 0.24, 0.62)), co = ease(seg(p, 0.2, 0.7));
    flap.rotation.x = (1 - fo) * Math.PI / 2 + fo * 0.62; /* 다 열려도 날개는 접힘 자국대로 안쪽으로 굽어 있음 */
    flap.userData.tab.rotation.x = -(1 - to) * Math.PI / 2 - to * 0.5;
    lid.rotation.x = -lo * THREE.MathUtils.degToRad(210); /* 수직을 지나 30도 뒤로 기대 누움 */
    const du = ease(seg(p, 0.34, 0.6)); dust.forEach(d => { d.h.rotation.z = d.sd * ((1 - du) * Math.PI / 2 - du * 0.24); }); /* 닫힘: 안쪽으로 눕힘 → 열림: 서서 바깥으로 13도 */
    const eT = ease(seg(p, 0.5, 0.9)), TX = 0.13; /* 뒤로 젖힘은 다섯 묶음이 같은 각도로 함께(평행해야 서로 뚫지 않음) */
    foils.forEach(f => { const e = ease(seg(p, 0.5 + f.k * 0.07, 0.72 + f.k * 0.045));
      f.g.position.set(f.x0 + (f.ox - f.x0) * e, T * 1.5 + (f.oy - T * 1.5) * e, f.z - eT * (FS / 2) * Math.sin(0.2) * Math.sin(TX) - eT * 0.004); f.g.rotation.set(-eT * TX, 0, e * f.th); });
    const el = THREE.MathUtils.degToRad(7 + 39 * co), dd = dist * (1 + (mobile ? 0.8 : 0.5) * co), ty = H * (0.48 + 0.36 * co);
    cam.position.set(0, ty + Math.sin(el) * dd, Math.cos(el) * dd); cam.lookAt(0, ty, 0);
    const ov = STILL && window.__cmCam; if (ov) { cam.position.set(...ov.p); cam.lookAt(...ov.t); } /* 검수용 카메라(?still 때만) */
  }

  const qy = Q.get("yaw"), qo = Q.get("open");
  let yaw = qy !== null ? +qy : REST, prog = qo !== null ? +qo : (pinned ? 0 : 1), back2 = null, drag = null, dyaw = 0;
  /* 스크롤 진행: host 위끝이 화면 위에 닿을 때 0, stage가 host 아래끝에 닿을 때 1 */
  const readScroll = () => { if (!pinned) return; const r = host.getBoundingClientRect(), span = r.height - stage.clientHeight; const p = span > 0 ? clamp(-r.top / span, 0, 1) : 1; if (Math.abs(p - prog) > 1e-4) { prog = p; dirty = true; } };

  cv.style.touchAction = "pan-y"; cv.style.cursor = "grab";
  cv.addEventListener("pointerdown", e => { if (e.button > 0) return; drag = { x0: e.clientX, y0: e.clientY, x: e.clientX, id: e.pointerId, mouse: e.pointerType !== "touch", moved: false }; if (drag.mouse) { cv.setPointerCapture(e.pointerId); e.preventDefault(); } });
  cv.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.moved) { if (Math.hypot(dx, dy) < 5) return; if (!drag.mouse && Math.abs(dx) <= Math.abs(dy)) { drag = null; return; } drag.moved = true; if (!drag.mouse) cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; back2 = null; }
    dyaw += (e.clientX - drag.x) * 0.009; drag.x = e.clientX; dirty = true;
  });
  const up = e => { if (!drag || (e && e.pointerId !== drag.id)) return; const was = drag.moved; drag = null; cv.style.cursor = "grab";
    if (was) { const tgt = Math.round(dyaw / (2 * Math.PI)) * 2 * Math.PI; back2 = { from: dyaw, to: tgt, t: performance.now() }; } };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);

  /* 닫힌 정면에서 열리는 동안 상자가 아주 조금 돌아 옆면 두께가 드러남 */
  function draw() { rig.rotation.y = yaw + dyaw + (pinned ? 0.16 * (1 - ease(seg(prog, 0, 0.5))) : 0); pose(prog); renderer.render(scene, cam); }
  fit(); readScroll(); draw();
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { fit(); readScroll(); }, 120); });
  let vis = false;
  (function loop(now) {
    requestAnimationFrame(loop);
    const hr = host.getBoundingClientRect(), nv = hr.bottom > -100 && hr.top < innerHeight + 100; /* 화면 근처일 때만 그림(IO는 늦게 불러온 모듈에서 첫 알림을 놓치는 경우가 있어 직접 잼) */
    if (nv && !vis) dirty = true; vis = nv;
    if (!vis || document.hidden) return;
    readScroll();
    if (back2) { const k = (now - back2.t) / 700; dyaw = back2.from + (back2.to - back2.from) * ease(clamp(k, 0, 1)); dirty = true; if (k >= 1) { dyaw = 0; back2 = null; } }
    if (!dirty) { if (lo && now - moved > 140) { lo = false; renderer.setPixelRatio(HI); draw(); } return; }
    if (!STILL && !lo && LO < HI) { lo = true; renderer.setPixelRatio(LO); }
    moved = now; dirty = false; draw();
  })(performance.now());
  window.__cm3d = { draw, cam, scene, rig, st: () => ({ vis, prog, dirty }), set: (y, o) => { if (y != null) yaw = y; if (o != null) prog = o; dirty = true; } };
}
init();
