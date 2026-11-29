// 체레미마카 리얼 0.035 패키지 3D, 3판.
// 2판에서 바뀐 것: 실물 리뷰 사진에서 펴낸 뒷면·옆면·바닥·뚜껑 안쪽(사용법)·포일을 입힘.
// 스크롤 흐름: 뒷면까지 한 바퀴 → 위에서 내려다보는 각도 → 뒤판이 뒤로 펼쳐지며 안쪽 사용법이 보임 → 포일이 하나씩 올라옴
import * as THREE from "three";

const q = new URLSearchParams(location.search);
const STILL = q.has("still");
const FORCE = q.has("p") ? parseFloat(q.get("p")) : null; // 캡처용: 스크롤 진행도 고정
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

// ---- 스튜디오 환경 (2판과 같음)
function studioEnv() {
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x050505);
  const box = (w, h, x, y, z, c, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  box(8, 5, -5, 6, 5, 0xffffff, 4.5);
  box(1.2, 9, 7, 1, -2, 0xfff3bf, 2.4);
  box(10, 2, 0, -5, 4, 0xffffff, 0.9);
  box(6, 4, 2, 1, 8, 0xffffff, 1.4);
  box(3, 3, 0, 8, 0, 0xffffff, 1.2);
  box(6, 4, -2, 2, -8, 0xffffff, 1.0); // 뒤쪽 채움(뒷면이 너무 어둡지 않게)
  return new THREE.PMREMGenerator(renderer).fromScene(env, 0.02).texture;
}
scene.environment = studioEnv();

const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
let camDist = 8;
const key = new THREE.DirectionalLight(0xffffff, 1.9); key.position.set(-2.5, 4, 5); scene.add(key);
const fill = new THREE.DirectionalLight(0xdfe6ff, 0.35); fill.position.set(4, 1, 5); scene.add(fill);
const back = new THREE.DirectionalLight(0xffffff, 0.8); back.position.set(1, 3, -5); scene.add(back);

const loader = new THREE.TextureLoader();
const aniso = renderer.capabilities.getMaxAnisotropy();
function tex(src, rot) {
  const t = loader.load(src);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  if (rot) { t.center.set(0.5, 0.5); t.rotation = rot; }
  return t;
}

// 종이 결
function paperGrain() {
  const n = 256, c = document.createElement("canvas"); c.width = c.height = n;
  const x = c.getContext("2d"), d = x.createImageData(n, n);
  const h = new Float32Array(n * n).map(() => Math.random());
  for (let i = 0; i < n * n; i++) {
    const xx = i % n, y = (i / n) | 0;
    const dx = h[y * n + (xx + 1) % n] - h[i], dy = h[((y + 1) % n) * n + xx] - h[i];
    d.data[i * 4] = 128 + dx * 60; d.data[i * 4 + 1] = 128 + dy * 60; d.data[i * 4 + 2] = 255; d.data[i * 4 + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 4);
  return t;
}
const grain = paperGrain();
const paper = (map, o = {}) => new THREE.MeshPhysicalMaterial({
  map, color: map ? 0xffffff : 0xe2e5ea, roughness: 0.44, metalness: 0,
  normalMap: grain, normalScale: new THREE.Vector2(0.1, 0.1),
  clearcoat: 0.15, clearcoatRoughness: 0.55, sheen: 0.3, sheenRoughness: 0.7, sheenColor: new THREE.Color(0xffffff), ...o,
});
const OLD = "../cheremi3d/img/";
const M = {
  front: paper(tex(OLD + "front.webp")),
  top: paper(tex(OLD + "top.webp")),
  back: paper(tex("img/back.webp")),
  sideR: paper(tex("img/side-r.webp", Math.PI / 2)),
  bottom: paper(tex("img/bottom.webp", Math.PI)),
  lidIn: paper(tex("img/lid-inner.webp"), { roughness: 0.6 }),
  plain: paper(null),
  inner: paper(null, { color: 0xc9ccd1, roughness: 0.8 }), // 상자 안쪽은 조금 어둡게
  foil: new THREE.MeshPhysicalMaterial({ map: tex("img/foil.webp"), roughness: 0.32, metalness: 0.15, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
  foilBack: new THREE.MeshPhysicalMaterial({ color: 0xd9dde2, roughness: 0.22, metalness: 0.75 }),
};

// ---- 상자 조립: 판지 한 장 한 장을 얇은 판으로
const W = 2, H = W * 452 / 858, D = W * 0.28, T = 0.01;
// BoxGeometry 면 순서: +x, -x, +y, -y, +z, -z
const slab = (w, h, d, mats) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
const P = M.plain, I = M.inner;

const boxRig = new THREE.Group();
// 앞판
const front = slab(W, H, T, [P, P, P, P, M.front, I]);
front.position.set(0, 0, D / 2 - T / 2);
// 옆판
const right = slab(T, H, D - 2 * T, [M.sideR, I, P, P, P, P]); right.position.set(W / 2 - T / 2, 0, 0);
const left = slab(T, H, D - 2 * T, [I, P, P, P, P, P]); left.position.set(-W / 2 + T / 2, 0, 0);
// 바닥
const bottom = slab(W - 2 * T, T, D - 2 * T, [P, P, I, M.bottom, P, P]); bottom.position.set(0, -H / 2 + T / 2, 0);
boxRig.add(front, right, left, bottom);

// 뚜껑: 뒤판 + 윗판이 한 장으로 이어져 있고, 뒤 아래 모서리를 축으로 뒤로 펼쳐진다
const lid = new THREE.Group();
lid.position.set(0, -H / 2, -D / 2);
const lidBack = slab(W, H, T, [P, P, P, P, M.lidIn, M.back]); lidBack.position.set(0, H / 2, T / 2);
const lidTop = slab(W, T, D, [P, P, M.top, I, P, P]); lidTop.position.set(0, H - T / 2, D / 2);
lid.add(lidBack, lidTop);
boxRig.add(lid);

// 포일 5장: 두 장씩 묶인 띠를 접어 꽂은 모양(정면엔 한 장만 보임)
const FS = H * 0.9;
const foils = [];
const fx = [-0.46, -0.23, 0, 0.23, 0.46];
fx.forEach((x, i) => {
  const f = slab(FS * 512 / 496, FS, 0.004, [M.foilBack, M.foilBack, M.foilBack, M.foilBack, M.foil, M.foilBack]);
  const z = D / 2 - 0.08 - i * ((D - 0.16) / 4);
  f.userData = { x, z, y0: -H / 2 + T + FS / 2 + 0.01, i };
  f.position.set(x * 0.3, f.userData.y0, z);
  boxRig.add(f); foils.push(f);
});

const holder = new THREE.Group();
holder.add(boxRig);
scene.add(holder);

// ---- 바닥빛 + 닿는 그림자
const FLOOR = -0.66;
function radial(stops) {
  const c = document.createElement("canvas"); c.width = c.height = 512;
  const x = c.getContext("2d"), g = x.createRadialGradient(256, 256, 0, 256, 256, 256);
  stops.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(c);
}
const floor = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.2), new THREE.MeshStandardMaterial({
  color: 0x8f8873, roughness: 1, transparent: true, depthWrite: false,
  alphaMap: radial([[0, "#9a9a9a"], [0.25, "#555"], [0.6, "#111"], [1, "#000"]]),
}));
floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR; scene.add(floor);
const blob = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.35, D * 2.6), new THREE.MeshBasicMaterial({
  color: 0, transparent: true, depthWrite: false, opacity: 0.8,
  alphaMap: radial([[0, "#fff"], [0.35, "#999"], [0.7, "#222"], [1, "#000"]]),
}));
blob.rotation.x = -Math.PI / 2; blob.position.y = FLOOR + 0.002;
const blobRig = new THREE.Group(); blobRig.add(blob); scene.add(blobRig);

// ---- 뒤 큰 제목
const titleCanvas = document.createElement("canvas");
const titleTex = new THREE.CanvasTexture(titleCanvas);
titleTex.colorSpace = THREE.SRGBColorSpace; titleTex.anisotropy = aniso;
const title = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: titleTex, transparent: true, toneMapped: false, depthWrite: false }));
title.position.set(0, 0.1, -3.4); title.renderOrder = -1; scene.add(title);
function drawTitle() {
  const fs = 300, ctx = titleCanvas.getContext("2d");
  ctx.font = `600 ${fs}px "Clash Display"`;
  titleCanvas.width = Math.ceil(ctx.measureText("Cheremimaka").width + fs * 0.2); titleCanvas.height = Math.ceil(fs * 1.25);
  ctx.font = `600 ${fs}px "Clash Display"`; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("Cheremimaka", titleCanvas.width / 2, titleCanvas.height / 2);
  titleTex.needsUpdate = true; fitTitle();
}
function fitTitle() {
  const dist = camDist - title.position.z;
  const vh = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), vw = vh * camera.aspect;
  const mob = innerWidth < 760, w = vw * (mob ? 0.94 : 0.9);
  title.scale.set(w, w * titleCanvas.height / titleCanvas.width, 1);
  title.position.y = mob ? vh * 0.2 : 0.18;
}

// ---- 드래그
let yaw = parseFloat(q.get("yaw") || 0), pitch = 0, vYaw = 0, vPitch = 0, drag = null;
canvas.addEventListener("pointerdown", (e) => {
  drag = { x: e.clientX, y: e.clientY, id: e.pointerId, axis: e.pointerType === "touch" ? null : "free" };
  canvas.classList.add("is-drag"); hint.classList.add("is-off");
});
addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.axis) { if (Math.abs(dx) + Math.abs(dy) < 6) return; drag.axis = Math.abs(dx) > Math.abs(dy) ? "free" : "scroll"; if (drag.axis === "free") canvas.setPointerCapture(e.pointerId); }
  if (drag.axis === "scroll") return;
  drag.x = e.clientX; drag.y = e.clientY;
  vYaw = dx * 0.0085; vPitch = dy * 0.006;
  yaw += vYaw; pitch = THREE.MathUtils.clamp(pitch + vPitch, -0.5, 0.6);
});
const end = () => { drag = null; canvas.classList.remove("is-drag"); };
addEventListener("pointerup", end); addEventListener("pointercancel", end);

// ---- 스크롤
let prog = 0, sprog = 0;
function onScroll() {
  const r = stage.getBoundingClientRect();
  prog = THREE.MathUtils.clamp(-r.top / (stage.offsetHeight - innerHeight), 0, 1);
  if (prog > 0.02) hint.classList.add("is-off");
}
addEventListener("scroll", onScroll, { passive: true });

// ---- 크기
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  const mob = innerWidth < 760, target = mob ? 0.86 : 0.46;
  const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  camDist = Math.max((W * 1.1) / (target * 2 * tanH * camera.aspect), (H * 2.9) / (2 * tanH));
  camera.updateProjectionMatrix(); fitTitle();
}
addEventListener("resize", () => { resize(); drawTitle(); });

// ---- 그리기
const clock = new THREE.Clock();
let pop = 0;
const ease = (t) => 1 - Math.pow(1 - t, 3);
const seg = (p, a, b) => THREE.MathUtils.smoothstep(p, a, b);
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = STILL ? 0 : clock.elapsedTime;
  pop = STILL ? 1 : Math.min(1, pop + dt / 1.6);
  sprog += ((FORCE ?? prog) - sprog) * (STILL ? 1 : Math.min(1, dt * 6)); // 스크롤을 부드럽게 따라감
  const p = sprog;
  if (!drag) { yaw += vYaw; vYaw *= 0.94; vPitch *= 0.9; }
  if (!drag && !STILL) yaw *= 0.995; // 놓으면 정해진 동선으로 천천히 돌아옴

  // 동선: 한 바퀴 돌며 뒷면 보여주기(0~0.34) → 정면 3/4로 돌아오며 내려다보기(0.34~0.48) → 뚜껑 펼침(0.46~0.7) → 포일(0.62~0.95)
  const turn = seg(p, 0, 0.34) * Math.PI + seg(p, 0.34, 0.48) * (Math.PI + 0.15);
  const look = seg(p, 0.36, 0.5);
  const open = seg(p, 0.46, 0.7);
  const idle = reduce || STILL ? 0 : Math.sin(t * 0.35) * 0.18 * (1 - look);
  holder.rotation.set(0.08 + pitch * 0.8, -0.5 + turn + yaw + idle + (1 - ease(pop)) * -1.0, 0);
  holder.position.y = 0.02 + (STILL ? 0 : Math.sin(t * 0.9) * 0.03) * (1 - look) + (1 - ease(pop)) * -0.2 - look * 0.12;
  holder.scale.setScalar((0.9 + ease(pop) * 0.1) * (1 + look * 0.08));

  lid.rotation.x = -open * Math.PI * 0.5;
  foils.forEach((f) => {
    const { x, z, y0, i } = f.userData;
    const k = seg(p, 0.62 + i * 0.05, 0.8 + i * 0.03);
    f.position.set(x * (0.3 + k * 0.7), y0 + k * (0.42 + (2 - Math.abs(i - 2)) * 0.07), z);
    f.rotation.set(-k * 0.08, 0, -x * k * 0.25);
  });

  // 카메라: 내려다보는 각도로 올라감
  const el = 0.04 + look * 0.42;
  camera.position.set(0, Math.sin(el) * camDist, Math.cos(el) * camDist);
  camera.lookAt(0, -0.05 + look * 0.05, 0);

  blobRig.rotation.y = holder.rotation.y;
  title.material.opacity = (0.15 + ease(pop) * 0.85) * (1 - look * 0.88);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

function start() {
  resize(); drawTitle(); onScroll(); frame();
  setTimeout(() => { document.body.dataset.ready = "1"; }, 1500);
}
(document.fonts?.load ? Promise.race([document.fonts.load('600 100px "Clash Display"'), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve()).then(start);
