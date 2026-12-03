// 체레미마카 리얼 0.035 콘돔 패키지 3D(v16 상세, PRODUCT PACKAGE 섹션 머리).
// 닫힌 상자 하나. 실물 비율 가로:세로:깊이 = 1 : 0.527 : 0.2 (약 11.5 × 6.1 × 2.3cm로 잡음, 상품 사진·연출 사진 비율 기준 추정).
// 재질: 비닐 코팅 없는 매트 판지(상품 정보 "종이 재활용률을 높이기 위해 비닐 코팅을 하지 않았습니다"), 차가운 화이트.
// 움직임(12/03 기준): 화면에 들어오면 왼쪽 3/4에서 쉬는 자세로 한 번(1.2초) 돌고 멈춤. 스크롤 연동·둥실·마우스 따라 기울기 없음.
// 드래그로 좌우 ±65도 안에서만 돌려봄(뒷면·바닥은 안 보임), 손 떼면 쉬는 자세로 돌아옴.
// WebGL이 안 되거나 움직임 줄이기 설정이면 무대를 감추고 원래 패키지 이미지만 둔다.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const Q = new URLSearchParams(location.search);
const STILL = Q.has("still");
const host = document.querySelector("[data-cm3d]");

function init() {
  if (!host || RM) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: STILL }); } catch (e) { return; }
  if (!renderer.getContext()) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.14; /* 실물 사진처럼 정면이 바탕보다 밝은 흰색 */
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0); /* 배경 투명: 페이지 미색이 그대로 비친다 */
  const cv = renderer.domElement; cv.setAttribute("aria-label", "체레미마카 리얼 0.035 패키지 3D. 좌우로 끌어서 돌려볼 수 있음"); cv.setAttribute("role", "img");
  host.prepend(cv); host.classList.add("is-3d");

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  scene.environmentIntensity = 0.36;
  /* 제품 촬영 조명: 위 큰 소프트박스(짧고 부드러운 그림자) + 오른쪽 낮은 보조 + 뒤 림 */
  scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x262b33, 0.24));
  const key = new THREE.DirectionalLight(0xfbfdff, 2.1); key.position.set(-3, 9, 6); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.blurSamples = 16; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.01;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 30 }); scene.add(key);
  const fill = new THREE.DirectionalLight(0xeef2ff, 0.5); fill.position.set(7, 2, 6); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 1.1); rim.position.set(3, 6, -8); scene.add(rim);

  const loader = new THREE.TextureLoader();
  let dirty = true;
  const tex = f => { const t = loader.load(new URL("img/cm3d/" + f, import.meta.url).href, () => { dirty = true; }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };
  /* 종이 결: 확대해야 보일 만큼 고운 섬유 노이즈(범프·거칠기) */
  const grain = (() => { const N = 512, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d"), im = g.createImageData(N, N);
    const f = new Float32Array(N * N); for (let i = 0; i < f.length; i++) f[i] = Math.random();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, v = (f[i] * 2 + f[y * N + (x + 1) % N] + f[y * N + (x + 2) % N]) / 4, n = 122 + v * 12, o = i * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = n; im.data[o + 3] = 255; }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); return t; })();
  const paper = o => new THREE.MeshStandardMaterial(Object.assign({ color: 0xffffff, roughness: 0.84, metalness: 0, bumpMap: grain, bumpScale: 0.1, roughnessMap: grain }, o));

  /* 상자: 가로 W(=11.5cm). 모서리는 0.6mm 굴림(칼같은 모서리 방지) */
  const W = 2, H = W * 0.527, D = W * 0.2, R = W * 0.006 / 1.15;
  const plain = paper({ color: 0xf6f8fb });
  /* RoundedBox 면 순서: +x, -x, +y(윗면), -y, +z(정면), -z */
  const box = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 4, R), [plain, plain, paper({ map: tex("top.webp") }), plain, paper({ map: tex("front.webp") }), plain]);
  box.position.y = H / 2; box.castShadow = true; box.receiveShadow = true;
  const rig = new THREE.Group(); rig.add(box); scene.add(rig);

  /* 바닥: 부드러운 그림자 받이 + 접촉 그림자 두 겹(얇고 진한 선 + 넓고 옅은 것) */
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

  /* 카메라: 망원(좁은 화각)으로 원근 왜곡을 줄이고, 상품 사진처럼 살짝 위에서 */
  const cam = new THREE.PerspectiveCamera(16, 1, 0.1, 100);
  const EL = 8 * Math.PI / 180;
  let mobile = false, dist = 10;
  function fit() {
    const w = host.clientWidth, h = host.clientHeight; mobile = w < 700;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    /* 상자(가로 W)가 무대 폭의 52%(모바일 78%) */
    const target = mobile ? 0.78 : 0.52, tanH = Math.tan(cam.fov * Math.PI / 360);
    dist = Math.max(W * 1.05 / (target * 2 * tanH * cam.aspect), H * 1.9 / (2 * tanH));
    cam.position.set(0, H * 0.42 + Math.sin(EL) * dist, Math.cos(EL) * dist); cam.lookAt(0, H * 0.42, 0);
    dirty = true;
  }

  /* 자세: 쉬는 자세는 상품 사진처럼 정면에서 오른쪽 옆면이 살짝 보이는 각. 음수 = 오른쪽 옆면이 보임 */
  const REST = -0.45, FROM = 0.62, YMAX = 1.13;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* 사이트 공통 --ease-io: cubic-bezier(.65, 0, .2, 1) */
  const ease = k => { if (k <= 0) return 0; if (k >= 1) return 1; let lo = 0, hi = 1, t = k; for (let i = 0; i < 20; i++) { t = (lo + hi) / 2; const x = 3 * (1 - t) * (1 - t) * t * 0.65 + 3 * (1 - t) * t * t * 0.2 + t * t * t; if (x < k) lo = t; else hi = t; } return 3 * (1 - t) * t * t + t * t * t; };
  const qy = Q.get("yaw");
  let yaw = qy !== null ? +qy : (STILL ? REST : FROM), introT = STILL || qy !== null ? -1 : null, back = null, drag = null;

  /* 드래그: 가로로만 돌린다. 세로로 밀면 페이지 스크롤(부드러운 스크롤과 안 싸우게 판정 전엔 아무것도 안 막음) */
  cv.style.touchAction = "pan-y"; cv.style.cursor = "grab";
  cv.addEventListener("pointerdown", e => { if (e.button > 0) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId, on: e.pointerType !== "touch" }; back = null; introT = -1; if (drag.on) { cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; e.preventDefault(); } });
  cv.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) { if (Math.abs(dx) + Math.abs(dy) < 8) return; if (Math.abs(dx) <= Math.abs(dy)) { drag = null; return; } drag.on = true; cv.setPointerCapture(e.pointerId); }
    drag.x = e.clientX; drag.y = e.clientY;
    yaw = clamp(yaw + dx * 0.008, -YMAX, YMAX); dirty = true;
  });
  const up = e => { if (!drag || (e && e.pointerId !== drag.id)) return; drag = null; cv.style.cursor = "grab"; back = { from: yaw, t: performance.now() }; };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("lostpointercapture", up);

  function draw() { rig.rotation.y = yaw; renderer.render(scene, cam); }
  fit(); draw();
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(fit, 120); });
  let vis = false;
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && introT === null) introT = performance.now() + 150; dirty = true; }, { threshold: 0.35 }).observe(host);
  (function loop(now) {
    requestAnimationFrame(loop);
    if (!vis || document.hidden) return;
    if (introT > 0) { const k = (now - introT) / 1200; if (k >= 0) { yaw = FROM + (REST - FROM) * ease(k); dirty = true; if (k >= 1) introT = -1; } }
    if (back) { const k = (now - back.t) / 600; yaw = back.from + (REST - back.from) * ease(k); dirty = true; if (k >= 1) back = null; }
    if (!dirty) return; dirty = false; draw();
  })(performance.now());
  window.__cm3d = { draw, cam, scene, rig, setYaw: v => { yaw = v; dirty = true; } };
}
init();
