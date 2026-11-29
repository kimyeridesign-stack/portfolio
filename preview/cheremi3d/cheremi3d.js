// 체레미마카 리얼 0.035 패키지 3D. 드래그로 돌리고, 스크롤하면 한 바퀴 돈다.
// 모델 셋: 실제 패키지 면을 입힌 박스 / AI(Meshy) / AI(Hunyuan) 비교용
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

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
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.85;

const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
camera.position.set(0, 0.15, 8);

const key = new THREE.DirectionalLight(0xffffff, 1.4);
key.position.set(-3, 4, 5);
scene.add(key);
const rim = new THREE.DirectionalLight(0xfff3bf, 1.2);
rim.position.set(4, 1.5, -3);
scene.add(rim);
const top = new THREE.DirectionalLight(0xffffff, 1.6);
top.position.set(1, 6, 2);
scene.add(top);

const loader = new THREE.TextureLoader();
const aniso = renderer.capabilities.getMaxAnisotropy();
function tex(src) {
  const t = loader.load(src);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

// ---- 1. 실제 패키지 면을 입힌 박스 (정면은 원본 패키지, 윗면 로고는 상품 사진 그대로 뒤집힌 방향)
const W = 2, H = W * 452 / 858, D = W * 0.28;
function paper(map, opts = {}) {
  return new THREE.MeshPhysicalMaterial({ map, roughness: 0.62, metalness: 0, sheen: 0.25, sheenRoughness: 0.8, sheenColor: new THREE.Color(0xffffff), ...opts });
}
const side = tex("img/side.webp");
const mats = [
  paper(side), paper(side),               // +x, -x
  paper(tex("img/top.webp")),              // +y
  paper(tex("img/bottom.webp")),           // -y
  paper(tex("img/front.webp"), { roughness: 0.5 }), // +z 정면
  paper(tex("img/back.webp")),             // -z
];
const boxGeo = new RoundedBoxGeometry(W, H, D, 4, 0.012);
const box = new THREE.Mesh(boxGeo, mats);

// ---- 무대: 모델을 담는 그릇
const holder = new THREE.Group();
scene.add(holder);
const models = { box };
let current = box;
holder.add(box);

// ---- 2. 브랜드 모티프인 '지평선'을 유리 아치로. 패키지 뒤에 서서 뒤의 제목을 굴절시킨다
const archMat = new THREE.MeshPhysicalMaterial({
  color: 0xffffff, metalness: 0, roughness: 0.06,
  transmission: 1, thickness: 0.9, ior: 1.5, specularIntensity: 1,
  iridescence: 0.9, iridescenceIOR: 1.3, iridescenceThicknessRange: [180, 600],
  clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 2.2,
});
const arch = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.16, 48, 220, Math.PI), archMat);
arch.position.set(0, -0.95, -1.4);
scene.add(arch);
const arch2 = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.06, 32, 220, Math.PI), archMat);
arch2.position.set(0, -0.95, -2.0);
scene.add(arch2);

// ---- 뒤 배경 제목 (유리를 통해 휘어 보이도록 3D 장면 안에 그린다)
const titleCanvas = document.createElement("canvas");
const titleTex = new THREE.CanvasTexture(titleCanvas);
titleTex.colorSpace = THREE.SRGBColorSpace;
titleTex.anisotropy = aniso;
const title = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: titleTex, toneMapped: false }));
title.position.set(0, 0.1, -3.6);
scene.add(title);
function drawTitle() {
  const lines = ["Cheremimaka"];
  const fs = 300;
  const ctx = titleCanvas.getContext("2d");
  ctx.font = `600 ${fs}px "Clash Display"`;
  const tw = Math.max(...lines.map(l => ctx.measureText(l).width));
  const lh = fs * (lines.length > 1 ? 2.1 : 0.92);
  titleCanvas.width = Math.ceil(tw + fs * 0.2);
  titleCanvas.height = Math.ceil(lh * lines.length + fs * 0.3);
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, titleCanvas.width, titleCanvas.height);
  ctx.font = `600 ${fs}px "Clash Display"`;
  ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  lines.forEach((l, i) => ctx.fillText(l, titleCanvas.width / 2, titleCanvas.height / 2 + (i - (lines.length - 1) / 2) * lh));
  titleTex.needsUpdate = true;
  fitTitle();
}
function fitTitle() {
  const dist = camera.position.z - title.position.z;
  const vh = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const vw = vh * camera.aspect;
  const w = vw * (innerWidth < 760 ? 0.94 : 0.9);
  title.scale.set(w, w * titleCanvas.height / titleCanvas.width, 1);
  title.position.y = innerWidth < 760 ? vh * 0.2 : 0.1;
  // 검정 바닥판: 제목판 바깥도 검정으로 채워 유리가 굴절할 대상이 끊기지 않게
  backdrop.scale.set(vw * 1.6, vh * 1.6, 1);
}
const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x000000 }));
backdrop.position.z = -3.65;
scene.add(backdrop);

// ---- 바닥 그림자(부드러운 원)
const sh = document.createElement("canvas"); sh.width = sh.height = 256;
{ const c = sh.getContext("2d"); const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(255,243,191,0.22)"); g.addColorStop(1, "rgba(255,243,191,0)");
  c.fillStyle = g; c.fillRect(0, 0, 256, 256); }
const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false, toneMapped: false }));
glow.rotation.x = -Math.PI / 2;
glow.position.y = -0.95;
scene.add(glow);

// ---- AI 모델(GLB) 불러오기: 크기를 박스와 같게 맞춘다
const gltf = new GLTFLoader();
const pick = document.getElementById("pick");
function loadAI(name, done) {
  const btn = pick.querySelector(`[data-m="${name}"]`);
  btn.classList.add("is-wait");
  gltf.load(`img/${name}.glb`, (g) => {
    const m = g.scene;
    const b = new THREE.Box3().setFromObject(m);
    const s = new THREE.Vector3(); b.getSize(s);
    const c = new THREE.Vector3(); b.getCenter(c);
    m.position.sub(c);
    const wrap = new THREE.Group(); wrap.add(m);
    wrap.scale.setScalar(W / Math.max(s.x, s.z));
    models[name] = wrap;
    btn.classList.remove("is-wait");
    done(wrap);
  }, undefined, () => { btn.classList.remove("is-wait"); btn.disabled = true; });
}
function show(b, m) {
  pick.querySelectorAll("button").forEach(x => x.classList.toggle("is-on", x === b));
  holder.remove(current); holder.add(m); current = m;
  pop = 0;
}
// AI 모델은 무거워서(6~15MB) 누를 때만 불러온다
pick.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b || b.disabled || b.classList.contains("is-wait")) return;
  const name = b.dataset.m;
  if (models[name]) { if (models[name] !== current) show(b, models[name]); }
  else loadAI(name, (m) => show(b, m));
});
if (q.get("m")) pick.querySelector(`[data-m="${q.get("m")}"]`)?.click();

// ---- 드래그 회전 (관성 있음)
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
  yaw += vYaw; pitch = THREE.MathUtils.clamp(pitch + vPitch, -0.7, 0.7);
  lastInput = performance.now();
});
const end = () => { drag = null; canvas.classList.remove("is-drag"); };
addEventListener("pointerup", end); addEventListener("pointercancel", end);
canvas.style.touchAction = "pan-y";

// ---- 스크롤 진행도
let prog = 0;
function onScroll() {
  const r = stage.getBoundingClientRect();
  const span = stage.offsetHeight - innerHeight;
  prog = THREE.MathUtils.clamp(-r.top / span, 0, 1);
  if (prog > 0.04) hint.classList.add("is-off");
}
addEventListener("scroll", onScroll, { passive: true });

// ---- 크기 맞추기
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // 패키지 대각선이 화면 폭의 약 62%(모바일 86%)를 차지하도록 거리 조절
  const target = innerWidth < 760 ? 0.96 : 0.5;
  const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const byW = (W * 1.08) / (target * 2 * tanH * camera.aspect);
  const byH = (H * 2.6) / (2 * tanH);
  camera.position.z = Math.max(byW, byH);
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
  pop = STILL ? 1 : Math.min(1, pop + dt / 1.4);
  const idle = performance.now() - lastInput > 1800;
  if (!drag) { yaw += vYaw; vYaw *= 0.94; pitch += vPitch * 0.2; vPitch *= 0.9; }
  if (idle && !reduce && !STILL) { auto += dt * 0.22; pitch += (0 - pitch) * 0.02; }
  const sYaw = prog * Math.PI * 2;
  const intro = (1 - ease(pop)) * -1.4;
  holder.rotation.set(0.12 + pitch * 0.8 + Math.sin(t * 0.6) * 0.02, -0.55 + yaw + auto + sYaw + intro, Math.sin(t * 0.45) * 0.015);
  holder.position.y = 0.05 + Math.sin(t * 0.9) * 0.04 + (1 - ease(pop)) * -0.25;
  holder.scale.setScalar(0.86 + ease(pop) * 0.14);
  arch.rotation.y = Math.sin(t * 0.25) * 0.18 + prog * 0.6;
  arch2.rotation.y = -Math.sin(t * 0.2) * 0.12 - prog * 0.4;
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

function start() {
  resize(); drawTitle(); onScroll();
  frame();
  setTimeout(() => { document.body.dataset.ready = "1"; }, 1500);
}
(document.fonts?.load ? Promise.race([document.fonts.load('600 100px "Clash Display"'), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve()).then(start);
