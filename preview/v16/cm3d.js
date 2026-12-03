// 체레미마카 리얼 0.035 콘돔 패키지 3D(v16 상세, PRODUCT PACKAGE 섹션 머리). 12/03 2차: 모든 면 + 여는 구조.
// 면: 모든 면을 실물 문구 그대로 다시 조판(Pretendard, 벡터 선, 바코드·데이터매트릭스 재생성). 사진은 글자를 읽는 데만 씀. 손 그림·인증 마크는 사진 선을 따서 깨끗하게 다시 그림.
// 실물 구조(사진 확인): 뒷면·양옆·바닥은 고정. 윗면+앞판이 한 장으로 뒤쪽 윗모서리를 축으로 들려 뒤로 넘어가고(앞판 안쪽에 사용목적·사용방법 인쇄),
//   앞판 아래 끝에 이어진 곡선 날개(바코드 인쇄, 가운데 반원 탭)가 바닥으로 접혀 들어가 뒷면 쪽에 스티커로 봉인된다.
//   속에는 위가 곡선으로 파인 안쪽 앞벽이 있고, 반으로 접힌 2장 연결 포일이 세로로 서 있다.
// 비율 가로:세로:깊이 = 1 : 0.527 : 0.2 (약 11.5 × 6.1 × 2.3cm로 추정, 홈페이지에 치수 없음). 판지는 비닐 코팅 없는 매트.
// 움직임: 화면에 들어오면 뒷면에서 반 바퀴 돌아 쉬는 자세로 → 날개 펴짐 → 앞판 젖혀짐 → 포일 살짝 올라옴, 한 번만(전부 ease-in-out, 튕김 없음).
// 드래그로 360도 돌려보기(5px 넘게 움직이면 드래그), 놓으면 쉬는 자세로. 그냥 누르면 열기/닫기. 움직임 줄이기 설정이면 열린 상태로 정지.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const Q = new URLSearchParams(location.search);
const STILL = Q.has("still"), WHITE = Q.has("white"); /* ?white: 그래픽 없는 흰 상자(구조 검수용) */
const host = document.querySelector("[data-cm3d]");

function init() {
  if (!host) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: STILL }); } catch (e) { return; }
  if (!renderer.getContext()) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0);
  const cv = renderer.domElement; cv.setAttribute("aria-label", "체레미마카 리얼 0.035 패키지 3D. 끌어서 돌려보고, 누르면 열고 닫을 수 있음"); cv.setAttribute("role", "img");
  host.prepend(cv); host.classList.add("is-3d");

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  scene.environmentIntensity = 0.36;
  scene.add(new THREE.HemisphereLight(0xfaf8f4, 0x2e2c28, 0.26));
  const key = new THREE.DirectionalLight(0xfffcf6, 1.75); key.position.set(-3, 9, 6); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.blurSamples = 16; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.008;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 30 }); scene.add(key);
  const fill = new THREE.DirectionalLight(0xf7f5f1, 0.55); fill.position.set(7, 2, 6); scene.add(fill);
  const back = new THREE.DirectionalLight(0xf7f5f1, 0.55); back.position.set(-5, 3, -7); scene.add(back); /* 뒷면을 돌려 봤을 때 너무 어둡지 않게 */
  const rim = new THREE.DirectionalLight(0xffffff, 0.9); rim.position.set(3, 6, -8); scene.add(rim);

  const loader = new THREE.TextureLoader();
  let dirty = true;
  const tex = (f, rot = 0) => { if (WHITE) return null; const t = loader.load(new URL("img/cm3d/" + f, import.meta.url).href, () => { dirty = true; }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); if (rot) { t.center.set(0.5, 0.5); t.rotation = rot; } return t; };
  const grain = (() => { const N = 512, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d"), im = g.createImageData(N, N);
    const f = new Float32Array(N * N); for (let i = 0; i < f.length; i++) f[i] = Math.random();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, v = (f[i] * 2 + f[y * N + (x + 1) % N] + f[y * N + (x + 2) % N]) / 4, n = 122 + v * 12, o = i * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = n; im.data[o + 3] = 255; }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); return t; })();
  const paper = o => new THREE.MeshStandardMaterial(Object.assign({ color: 0xffffff, roughness: 0.84, metalness: 0, bumpMap: grain, bumpScale: 0.1, roughnessMap: grain }, o));
  const plain = paper({ color: 0xf1f0ec }), inside = paper({ color: 0xeae9e4 }), edge = paper({ color: 0xe5e3de }) /* 살짝 미색 판지(예리 12/03) */;

  /* 치수(장면 단위, 가로 2 = 11.5cm). 판지 두께 T */
  const W = 2, H = W * 0.527, D = W * 0.2, T = 0.008;
  const rig = new THREE.Group(); scene.add(rig);
  const box = new THREE.Group(); box.position.y = T * 0.6; rig.add(box); /* 바닥 밑에 접혀 들어간 날개 두께만큼 띄움 */
  /* 판 하나: BoxGeometry 면 순서 +x, -x, +y, -y, +z, -z */
  const slab = (parent, w, h, d, x, y, z, mats) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const six = (o = {}) => ["px", "nx", "py", "ny", "pz", "nz"].map(k => o[k] || edge);
  /* 고정 몸통: 윗면·뒷면·양옆·바닥(바닥 겉은 날개가 덮는 자리 말고는 무지) */
  slab(box, W, H - T, T, 0, (H - T) / 2, -D / 2 + T / 2, six({ nz: paper({ map: tex("back.webp") }), pz: inside }));
  slab(box, T, H - T, D, W / 2 - T / 2, (H - T) / 2, 0, six({ px: paper({ map: tex("side-right.webp") }), nx: inside }));
  slab(box, T, H - T, D, -W / 2 + T / 2, (H - T) / 2, 0, six({ nx: paper({ map: tex("side-left.webp") }), px: inside }));
  slab(box, W - 2 * T, T, D - T, 0, T / 2, -T / 2, six({ ny: plain, py: inside }));
  /* 안쪽 앞벽: 위쪽이 왼쪽은 낮고 오른쪽으로 곡선을 그리며 올라간다(실물 사진) */
  { const s = new THREE.Shape(), x0 = -W / 2 + T, x1 = W / 2 - T, lo = H * 0.56, hi = H * 0.95, c0 = x0 + (x1 - x0) * 0.52, c1 = x0 + (x1 - x0) * 0.8;
    s.moveTo(x0, 0); s.lineTo(x1, 0); s.lineTo(x1, hi); s.lineTo(c1, hi); s.bezierCurveTo(c1 - (c1 - c0) * 0.55, hi, c0 + (c1 - c0) * 0.45, lo, c0, lo); s.lineTo(x0, lo); s.lineTo(x0, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: T * 0.8, bevelEnabled: false, curveSegments: 24 });
    /* 겉면 UV를 벽 전체(가로 x0~x1, 세로 0~H)에 맞추고, 실물 문구를 실제 서체로 인쇄 */
    const uv = g.attributes.uv, ps = g.attributes.position; for (let i = 0; i < ps.count; i++) uv.setXY(i, (ps.getX(i) - x0) / (x1 - x0), ps.getY(i) / H);
    const wc = document.createElement("canvas"); wc.width = 2048; wc.height = Math.round(2048 * H / (x1 - x0));
    const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; wt.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const paint = () => { const c = wc.getContext("2d"); c.fillStyle = "#f1f0ec"; c.fillRect(0, 0, wc.width, wc.height);
      if (!WHITE) { c.fillStyle = "#3d4046"; c.font = "500 30px 'Wanted Sans Variable','Wanted Sans',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText("패키지의 재활용률을 높이기 위해 비닐코팅을 하지 않았습니다.", wc.width * 0.5, wc.height * 0.62); } /* 사진 25: 앞벽 가운데 아래쪽 */
      wt.needsUpdate = true; dirty = true; };
    paint(); if (document.fonts) document.fonts.load("500 30px 'Wanted Sans Variable'").then(paint, () => {});
    const m = new THREE.Mesh(g, [paper({ map: wt }), edge]); m.position.z = D / 2 - T * 2.2; m.castShadow = m.receiveShadow = true; box.add(m); }
  /* 포일: 2장 연결 포일을 반으로 접은 묶음 5개(10개입). 접혀서 양쪽 겉면 모두 인쇄면, 가장자리는 톱니(사진 23·25) */
  const FS = W * 5.6 / 11.5, foilT = tex("foil-u.webp"), foilM = new THREE.MeshStandardMaterial({ map: foilT, color: WHITE ? 0xf2f4f7 : 0xffffff, roughness: 0.5, metalness: 0.08, alphaTest: 0.5, side: THREE.DoubleSide });
  const foils = [], fg = new THREE.PlaneGeometry(FS, FS); fg.translate(0, FS / 2, 0);
  for (let k = 0; k < 5; k++) {
    const g = new THREE.Group(), m1 = new THREE.Mesh(fg, foilM), m2 = new THREE.Mesh(fg, foilM);
    m2.position.z = -0.004; m2.rotation.y = Math.PI; m1.castShadow = m2.castShadow = m1.receiveShadow = m2.receiveShadow = true; g.add(m1, m2);
    /* 앞(왼쪽)에서 뒤(오른쪽)로 비스듬히 엇갈려 꽂힘 */
    const x = -W / 2 + T + FS / 2 + 0.03 + k * (W - 2 * T - FS - 0.06) / 4, z = D / 2 - T * 5 - 0.03 - k * (D - T * 12 - 0.05) / 4;
    g.position.set(x, T * 1.5, z); box.add(g); foils.push({ g, k, x, z });
  }
  /* 앞판(뚜껑): 앞쪽 윗모서리에 경첩. 겉은 원본 정면, 안쪽은 사용목적·사용방법 */
  /* 뚜껑 = 윗면 + 앞판 + 곡선 날개 한 장. 뒤쪽 윗모서리가 경첩이라 위로 들려 뒤로 넘어간다(사진 19·25: 윗면 안쪽 저장방법, 앞판 안쪽 사용방법) */
  const lid = new THREE.Group(); lid.position.set(0, H, -D / 2); box.add(lid);
  slab(lid, W, T, D, 0, -T / 2, D / 2, six({ py: paper({ map: tex("top.webp") }), ny: inside }));
  slab(lid, W, H, T, 0, -H / 2, D - T / 2, six({ pz: paper({ map: tex("front.webp") }), nz: paper({ map: tex("lid-inner.webp", Math.PI), color: 0xe6e5e1 }) /* 위를 보는 면이라 빛을 많이 받아 글자가 날아가지 않게 살짝 낮춤 */ }));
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
    const out = paper({ map: tex("bottom.webp"), side: THREE.FrontSide }), inn = paper({ color: 0xeae9e4, side: THREE.BackSide });
    const a = new THREE.Mesh(g, out), b = new THREE.Mesh(g, inn); a.castShadow = b.castShadow = true; a.receiveShadow = b.receiveShadow = true;
    /* 날개 판은 앞판에서 이어져 나온다: 펼침 상태(각 0)에서 앞판과 같은 면, 아래로 */
    /* ShapeGeometry는 xy평면·앞(+z)을 향함 → z축 반 바퀴로 깊이(+y)가 아래(-y)로, 겉면은 그대로 앞을 향한다 */
    const fl = new THREE.Group(); fl.add(a, b); fl.position.z = T / 2; fl.rotation.z = Math.PI;
    /* 가운데 반원 탭(사진 19·37): 닫히면 뒷면 쪽으로 90도 꺾여 올라가 스티커로 붙는다 */
    const tr = W * 0.085, ts = new THREE.Shape(); ts.moveTo(-tr, 0); ts.absarc(0, 0, tr, Math.PI, 0, true); ts.lineTo(-tr, 0);
    const tg = new THREE.ShapeGeometry(ts, 24); const tab = new THREE.Group(); tab.position.y = FD;
    const t1 = new THREE.Mesh(tg, paper({ color: 0xf1f0ec })), t2 = new THREE.Mesh(tg, paper({ color: 0xeae9e4, side: THREE.BackSide })); t1.castShadow = true; tab.add(t1, t2); fl.add(tab);
    flap.add(fl); flap.userData.tab = tab; }

  /* 바닥: 부드러운 그림자 + 접촉 그림자 */
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.12, color: 0x47463f }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const aoTex = (w, d, m) => { const cw = 256, ch = Math.max(24, Math.round(cw * (d + 2 * m) / (w + 2 * m))), c = document.createElement("canvas"); c.width = cw; c.height = ch;
    const g = c.getContext("2d"), im = g.createImageData(cw, ch), sx = (w + 2 * m) / cw, sz = (d + 2 * m) / ch;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const px = Math.abs((x + 0.5) * sx - (w / 2 + m)) - w / 2, pz = Math.abs((y + 0.5) * sz - (d / 2 + m)) - d / 2, o = Math.hypot(Math.max(px, 0), Math.max(pz, 0)), k = Math.max(0, 1 - o / m), a = k * k * (3 - 2 * k), i = (y * cw + x) * 4;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = a * 255; }
    g.putImageData(im, 0, 0); return new THREE.CanvasTexture(c); };
  const aoPlane = (w, d, y, op, m) => { const mm = new THREE.Mesh(new THREE.PlaneGeometry(w + 2 * m, d + 2 * m), new THREE.MeshBasicMaterial({ color: 0x47463f, map: aoTex(w, d, m), transparent: true, depthWrite: false, opacity: op }));
    mm.rotation.x = -Math.PI / 2; mm.position.y = y; mm.renderOrder = -1; rig.add(mm); return mm; };
  aoPlane(W, D, 0.0035, 0.72, 0.016); aoPlane(W, D, 0.003, 0.26, 0.09); aoPlane(W, D, 0.002, 0.1, 0.4);

  /* 카메라: 망원. 열릴수록 조금 더 위에서 내려다봐 속이 보이게 */
  const cam = new THREE.PerspectiveCamera(16, 1, 0.1, 100);
  if (STILL && Q.get("fov")) cam.fov = +Q.get("fov"); /* 사진 대조용 화각(50mm ≈ 세로 27도) */
  let mobile = false, dist = 10;
  function fit() {
    const w = host.clientWidth, h = host.clientHeight; mobile = w < 700;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    const target = mobile ? 0.74 : 0.46, tanH = Math.tan(cam.fov * Math.PI / 360);
    dist = Math.max(W * 1.05 / (target * 2 * tanH * cam.aspect), H * 2.5 / (2 * tanH));
    dirty = true;
  }

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const ease = k => { if (k <= 0) return 0; if (k >= 1) return 1; let lo = 0, hi = 1, t = k; for (let i = 0; i < 20; i++) { t = (lo + hi) / 2; const x = 3 * (1 - t) * (1 - t) * t * 0.65 + 3 * (1 - t) * t * t * 0.2 + t * t * t; if (x < k) lo = t; else hi = t; } return 3 * (1 - t) * t * t + t * t * t; };
  const REST = -0.45;
  /* open: 0 닫힘 → 1 열림. 날개(0~0.3) → 앞판(0.25~0.75) → 포일(0.65~1) */
  function pose(open) {
    const fo = ease(seg(open, 0, 0.32)), lo = ease(seg(open, 0.25, 0.78)), po = ease(seg(open, 0.62, 1));
    flap.rotation.x = (1 - fo) * Math.PI / 2 + fo * 0.62; /* 다 열려도 날개는 접힘 자국대로 안쪽으로 굽어 있음(사진 19) */
    flap.userData.tab.rotation.x = -(1 - ease(seg(open, 0, 0.14))) * Math.PI / 2 - ease(seg(open, 0, 0.14)) * 0.5; /* 탭이 먼저 떨어지고 날개가 펴진다 */      /* 닫힘: 바닥 밑으로 90도 접힘(겉면이 아래를 향함) */
    lid.rotation.x = -lo * THREE.MathUtils.degToRad(210); /* 수직을 지나 30도 뒤로 기대 누움(사진 19·25): 앞판 안쪽 사용방법이 위·앞을 본다 */
    /* 사진 25: 묶음들이 살짝 들려 윗부분이 왼쪽으로 기운 부채꼴 */
    foils.forEach(f => { const up = 0.36 - f.k * 0.05; f.g.position.y = T * 1.5 + po * H * up; f.g.position.x = f.x + po * (0.16 - 0.01 * f.k); f.g.rotation.z = po * (0.3 + f.k * 0.05); f.g.rotation.x = po * (0.04 + 0.03 * f.k); /* 위가 뒤로 기댐(앞벽을 뚫지 않게) */ });
    const el = THREE.MathUtils.degToRad(9 + 17 * lo), dd = dist * (1 + 0.3 * lo);
    const ty = H * (0.42 + 0.46 * lo);
    cam.position.set(0, ty + Math.sin(el) * dd, Math.cos(el) * dd); cam.lookAt(0, ty, 0);
    const ov = STILL && window.__cmCam; if (ov) { cam.position.set(...ov.p); cam.lookAt(...ov.t); } /* 검수용 카메라(?still 때만) */
  }

  const qy = Q.get("yaw"), qo = Q.get("open");
  let yaw = qy !== null ? +qy : REST + Math.PI, open = qo !== null ? +qo : 0;
  let seq = null, back2 = null, drag = null, isOpen = open > 0.5;
  if (RM || STILL || qy !== null) { if (qy === null) yaw = REST; if (RM && qo === null) open = 1; seq = "done"; }

  cv.style.touchAction = "pan-y"; cv.style.cursor = "grab";
  cv.addEventListener("pointerdown", e => { if (e.button > 0) return; drag = { x0: e.clientX, y0: e.clientY, x: e.clientX, id: e.pointerId, mouse: e.pointerType !== "touch", moved: false }; if (drag.mouse) { cv.setPointerCapture(e.pointerId); e.preventDefault(); } });
  cv.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.moved) { if (Math.hypot(dx, dy) < 5) return; if (!drag.mouse && Math.abs(dx) <= Math.abs(dy)) { drag = null; return; } drag.moved = true; if (!drag.mouse) cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; back2 = null; if (seq && seq !== "done") seq = "done"; }
    yaw += (e.clientX - drag.x) * 0.009; drag.x = e.clientX; dirty = true;
  });
  const up = e => {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const wasDrag = drag.moved; drag = null; cv.style.cursor = "grab";
    if (wasDrag) { const tgt = REST + Math.round((yaw - REST) / (2 * Math.PI)) * 2 * Math.PI; back2 = { from: yaw, to: tgt, t: performance.now() }; }
    else if (e && e.type === "pointerup") { isOpen = !isOpen; seq = { kind: "toggle", from: open, to: isOpen ? 1 : 0, t: performance.now() }; } /* 누르기 = 열기/닫기 */
  };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);

  function draw() { rig.rotation.y = yaw; pose(open); renderer.render(scene, cam); }
  fit(); draw();
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(fit, 120); });
  let vis = false;
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && seq === null) { seq = { kind: "intro", t: performance.now() + 200 }; isOpen = true; } dirty = true; }, { threshold: 0.4 }).observe(host);
  (function loop(now) {
    requestAnimationFrame(loop);
    if (!vis || document.hidden) return;
    if (seq && seq.kind === "intro") {
      /* 반 바퀴(뒷면 → 쉬는 자세) 1.5초, 0.35초 쉬고, 열림 2.2초 */
      const k = (now - seq.t) / 1000;
      if (k >= 0) { yaw = REST + Math.PI * (1 - ease(seg(k, 0, 1.5))); open = seg(k, 1.85, 4.05); dirty = true; if (k >= 4.05) seq = "done"; }
    } else if (seq && seq.kind === "toggle") { const k = (now - seq.t) / 1600; open = seq.from + (seq.to - seq.from) * clamp(k, 0, 1); dirty = true; if (k >= 1) seq = "done"; }
    if (back2) { const k = (now - back2.t) / 700; yaw = back2.from + (back2.to - back2.from) * ease(k); dirty = true; if (k >= 1) { yaw = REST; back2 = null; } }
    if (!dirty) return; dirty = false; draw();
  })(performance.now());
  window.__cm3d = { draw, cam, scene, rig, set: (y, o) => { if (y != null) yaw = y; if (o != null) open = o; seq = "done"; dirty = true; } };
}
init();
