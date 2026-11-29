// 체레미마카 리얼 0.035 패키지 3D, 4판.
// 2판 기반. 실물 비율(깊이 = 가로의 0.2)로 다시 잡고, 뒷면·바닥은 안 보이게
// 정면 기준 좌우 반바퀴 안에서만 돈다. 면 소재는 체레미마카 홈페이지·원본 패키지 최고화질만
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const q = new URLSearchParams(location.search);
const STILL = q.has("still");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

const canvas = document.getElementById("c3d");
const stage = document.getElementById("stage");
const hint = document.getElementById("hint");

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: STILL });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.setClearColor(0x000000, 1);

const scene = new THREE.Scene();

// ---- 스튜디오 환경: 검은 방에 소프트박스 세 개. 모서리와 면에 길고 부드러운 반사가 맺힌다
function studioEnv() {
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x050505);
  const box = (w, h, x, y, z, c, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  box(8, 5, -5, 6, 5, 0xffffff, 4.5);   // 왼쪽 위 큰 키 소프트박스
  box(1.2, 9, 7, 1, -2, 0xfff3bf, 2.4); // 오른쪽 뒤 크림 스트립(테두리 빛)
  box(10, 2, 0, -5, 4, 0xffffff, 0.9);
  box(6, 4, 2, 1, 8, 0xffffff, 1.4);   // 정면 넓은 채움  // 아래 반사판
  box(3, 3, 0, 8, 0, 0xffffff, 1.2);    // 천장
  const pm = new THREE.PMREMGenerator(renderer);
  return pm.fromScene(env, 0.02).texture;
}
scene.environment = studioEnv();
scene.environmentIntensity = 1;

const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
camera.position.set(0, 0.35, 8);

// 그림자를 만드는 위쪽 키 라이트 + 약한 채움
const key = new THREE.DirectionalLight(0xffffff, 1.9);
key.position.set(-2.5, 4, 5);
scene.add(key);
const fill = new THREE.DirectionalLight(0xdfe6ff, 0.35);
fill.position.set(4, 1, 5);
scene.add(fill);

const loader = new THREE.TextureLoader();
const aniso = renderer.capabilities.getMaxAnisotropy();
const IMG = "img/";
function tex(src) {
  const t = loader.load(IMG + src);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

// ---- 종이 결: 잔잔한 노이즈로 노멀맵·거칠기맵을 만든다 (빛이 비껴갈 때만 보일 정도)
function paperGrain() {
  const n = 512, c = document.createElement("canvas"); c.width = c.height = n;
  const x = c.getContext("2d"), d = x.createImageData(n, n);
  const h = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) h[i] = Math.random();
  // 살짝 번지게 해서 섬유 느낌
  const b = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let xx = 0; xx < n; xx++) {
    let s = 0; for (let k = -2; k <= 2; k++) s += h[y * n + ((xx + k + n) % n)] * (k === 0 ? 2 : 1);
    b[y * n + xx] = s / 6;
  }
  for (let y = 0; y < n; y++) for (let xx = 0; xx < n; xx++) {
    const i = y * n + xx;
    const dx = b[y * n + (xx + 1) % n] - b[i], dy = b[((y + 1) % n) * n + xx] - b[i];
    d.data[i * 4] = 128 + dx * 255; d.data[i * 4 + 1] = 128 + dy * 255; d.data[i * 4 + 2] = 255; d.data[i * 4 + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 3);
  return t;
}
const grain = paperGrain();

// ---- 박스 (정면은 원본 패키지, 윗면 로고는 상품 사진 그대로 뒤집힌 방향, 옆·뒤는 원본이 없어 무지 종이)
const W = 2, H = W * 452 / 858, D = W * 0.2;
function paper(map, opts = {}) {
  return new THREE.MeshPhysicalMaterial({
    map, roughness: 0.42, metalness: 0,
    normalMap: grain, normalScale: new THREE.Vector2(0.12, 0.12),
    clearcoat: 0.18, clearcoatRoughness: 0.55, // 무광 코팅지
    sheen: 0.3, sheenRoughness: 0.7, sheenColor: new THREE.Color(0xffffff),
    ...opts,
  });
}
const plain = tex("paper.webp");
const mats = [paper(plain), paper(plain), paper(tex("top.webp")), paper(plain), paper(tex("front.webp")), paper(plain)];
const box = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 6, 0.022), mats);

const holder = new THREE.Group();
holder.add(box);
scene.add(holder);

// ---- 바닥: 크림빛 은은한 원 + 박스 그림자 + 흐려지는 반사
const FLOOR = -0.66;
function radial(stops) {
  const c = document.createElement("canvas"); c.width = c.height = 512;
  const x = c.getContext("2d"), g = x.createRadialGradient(256, 256, 0, 256, 256, 256);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(c);
}
const floor = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.2), new THREE.MeshStandardMaterial({
  color: 0x8f8873, roughness: 1, metalness: 0, transparent: true, depthWrite: false,
  alphaMap: radial([[0, "#9a9a9a"], [0.25, "#555"], [0.6, "#111"], [1, "#000"]]),
}));
floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR; scene.add(floor);

// 닿는 그림자: 박스 바로 밑의 부드러운 어둠. 박스와 같이 돈다
const blob = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.35, D * 3.2), new THREE.MeshBasicMaterial({
  color: 0x000000, transparent: true, depthWrite: false, opacity: 0.85,
  alphaMap: radial([[0, "#fff"], [0.35, "#999"], [0.7, "#222"], [1, "#000"]]),
}));
blob.rotation.x = -Math.PI / 2; blob.position.y = FLOOR + 0.002;
const blobRig = new THREE.Group(); blobRig.add(blob); scene.add(blobRig);

// 반사: 같은 박스를 바닥 아래로 뒤집어 그리고, 바닥에서 멀어질수록 사라지게
const fadeChunk = (sh) => {
  sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vWY;")
    .replace("#include <project_vertex>", "#include <project_vertex>\nvWY = (modelMatrix * vec4(transformed, 1.0)).y;");
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>\nvarying float vWY;\nuniform float uFloor;`)
    .replace("#include <dithering_fragment>", "#include <dithering_fragment>\ngl_FragColor.a *= 0.16 * smoothstep(uFloor - 0.55, uFloor, vWY);");
  sh.uniforms.uFloor = { value: FLOOR };
};
const rMats = mats.map(m => { const r = m.clone(); r.transparent = true; r.depthWrite = false; r.onBeforeCompile = fadeChunk; return r; });
const mirror = new THREE.Group(); mirror.scale.y = -1; mirror.position.y = 2 * FLOOR;
const rHolder = new THREE.Group(); rHolder.add(new THREE.Mesh(box.geometry, rMats));
mirror.add(rHolder); scene.add(mirror);

// ---- 뒤 큰 제목 (3D 장면 안, 박스 뒤)
const titleCanvas = document.createElement("canvas");
const titleTex = new THREE.CanvasTexture(titleCanvas);
titleTex.colorSpace = THREE.SRGBColorSpace; titleTex.anisotropy = aniso;
const title = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: titleTex, transparent: true, toneMapped: false, depthWrite: false }));
title.position.set(0, 0.1, -3.2);
title.renderOrder = -1;
scene.add(title);
function drawTitle() {
  const fs = 300, ctx = titleCanvas.getContext("2d");
  ctx.font = `600 ${fs}px "Clash Display"`;
  const tw = ctx.measureText("Cheremimaka").width;
  titleCanvas.width = Math.ceil(tw + fs * 0.2); titleCanvas.height = Math.ceil(fs * 1.25);
  ctx.font = `600 ${fs}px "Clash Display"`;
  ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("Cheremimaka", titleCanvas.width / 2, titleCanvas.height / 2);
  titleTex.needsUpdate = true;
  fitTitle();
}
function fitTitle() {
  const dist = camera.position.z - title.position.z;
  const vh = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const vw = vh * camera.aspect;
  const mob = innerWidth < 760;
  const w = vw * (mob ? 0.94 : 0.9);
  title.scale.set(w, w * titleCanvas.height / titleCanvas.width, 1);
  title.position.y = mob ? vh * 0.2 : 0.18;
}

// ---- 드래그 회전 (관성 있음)
// 뒷면이 안 보이게: 정면에서 좌우로 최대 65도까지만
const YMAX = 1.13;
const clampYaw = (v) => THREE.MathUtils.clamp(v, -YMAX, YMAX);
let yaw = parseFloat(q.get("yaw") || 0), pitch = 0, vYaw = 0, vPitch = 0, drag = null, lastInput = -1e9;
canvas.addEventListener("pointerdown", (e) => {
  drag = { x: e.clientX, y: e.clientY, id: e.pointerId, axis: e.pointerType === "touch" ? null : "free" };
  canvas.classList.add("is-drag");
  hint.classList.add("is-off");
});
addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  // 휴대폰: 세로로 밀면 스크롤, 가로로 밀면 회전
  if (!drag.axis) { if (Math.abs(dx) + Math.abs(dy) < 6) return; drag.axis = Math.abs(dx) > Math.abs(dy) ? "free" : "scroll"; if (drag.axis === "free") canvas.setPointerCapture(e.pointerId); }
  if (drag.axis === "scroll") return;
  drag.x = e.clientX; drag.y = e.clientY;
  vYaw = dx * 0.0085; vPitch = dy * 0.006;
  yaw = clampYaw(yaw + vYaw); pitch = THREE.MathUtils.clamp(pitch + vPitch, -0.15, 0.5);
  lastInput = performance.now();
});
const end = () => { drag = null; canvas.classList.remove("is-drag"); };
addEventListener("pointerup", end); addEventListener("pointercancel", end);

// ---- 스크롤 진행도
let prog = 0;
function onScroll() {
  const r = stage.getBoundingClientRect();
  prog = THREE.MathUtils.clamp(-r.top / (stage.offsetHeight - innerHeight), 0, 1);
  if (prog > 0.04) hint.classList.add("is-off");
}
addEventListener("scroll", onScroll, { passive: true });

// ---- 크기 맞추기
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const mob = innerWidth < 760;
  const target = mob ? 0.9 : 0.48;
  const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  camera.position.z = Math.max((W * 1.08) / (target * 2 * tanH * camera.aspect), (H * 2.8) / (2 * tanH));
  camera.lookAt(0, -0.05, 0);
  camera.updateProjectionMatrix();
  fitTitle();
}
addEventListener("resize", () => { resize(); drawTitle(); });

// ---- 그리기
const clock = new THREE.Clock();
let pop = 0, auto = 0;
const ease = (t) => 1 - Math.pow(1 - t, 3);
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = STILL ? 0 : clock.elapsedTime;
  pop = STILL ? 1 : Math.min(1, pop + dt / 1.6);
  const idle = performance.now() - lastInput > 1800;
  if (!drag) { yaw = clampYaw(yaw + vYaw); vYaw *= 0.94; pitch = THREE.MathUtils.clamp(pitch + vPitch * 0.2, -0.15, 0.5); vPitch *= 0.9; }
  // 손을 떼면 천천히 기본 각도로 돌아오며 좌우로 살짝 흔들림(계속 돌지 않음)
  if (idle && !reduce && !STILL) { auto += dt; yaw += (0 - yaw) * 0.015; pitch += (0 - pitch) * 0.02; }
  const sway = STILL ? 0 : Math.sin(auto * 0.45) * 0.22;
  const intro = (1 - ease(pop)) * -0.9;
  // 스크롤: 왼쪽 3/4 → 오른쪽 3/4 (정면 ±0.55)
  const base = -0.55 + prog * 1.1;
  const ry = clampYaw(base + yaw + sway + intro);
  holder.rotation.set(0.16 + pitch * 0.8 + Math.sin(t * 0.6) * 0.012, ry, Math.sin(t * 0.45) * 0.01);
  holder.position.y = 0.02 + Math.sin(t * 0.9) * 0.035 + (1 - ease(pop)) * -0.2;
  holder.scale.setScalar(0.9 + ease(pop) * 0.1);
  blobRig.rotation.y = holder.rotation.y;
  const lift = holder.position.y - H / 2 - FLOOR;
  blob.material.opacity = 0.9 - lift * 0.9; blob.scale.setScalar(0.85 + lift * 0.6);
  rHolder.position.copy(holder.position); rHolder.rotation.copy(holder.rotation); rHolder.scale.copy(holder.scale);
  title.material.opacity = 0.15 + ease(pop) * 0.85;
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

function start() {
  resize(); drawTitle(); onScroll();
  frame();
  setTimeout(() => { document.body.dataset.ready = "1"; }, 1500);
}
(document.fonts?.load ? Promise.race([document.fonts.load('600 100px "Clash Display"'), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve()).then(start);
