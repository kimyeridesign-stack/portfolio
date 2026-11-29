// 웰컴키트 구조 영상(v16): 실물 구조대로 — 흰 슬리브 케이스에서 빨간 탭을 당기면 속 트레이가 서랍처럼 옆으로 빠지고,
// 트레이를 덮은 투명판(구성품 선 그림)을 들어 올리면 회색 트레이 안 구성품이 보인다. 스크롤에 맞춰 앞뒤로 감긴다.
// 그림은 structure.webp에서 잘라 낸 것(img/kit-layer1, kit-layer3)과 layer 2에서 선만 남긴 투명 그림(kit-acrylic.png).
// 이름표는 원본에 있는 글자(layer 1, layer 2, layer 3)만 쓴다.
// WebGL이 안 되거나 움직임 줄이기 설정이면 원래 구조도 이미지를 그대로 둔다.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const STILL = /[?&]still/.test(location.search);
const kit = document.querySelector("[data-kit]");

function init() {
  if (!kit || RM) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); } catch (e) { return; }
  if (!renderer.getContext()) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const stage = kit.querySelector(".kit__stage");
  kit.classList.add("is-3d");
  stage.prepend(renderer.domElement); renderer.domElement.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(getComputedStyle(stage).backgroundColor || "#0f0f0f");
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  scene.environmentIntensity = 0.55;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x202020, 0.5));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-3, 9, 5); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 }); scene.add(key);

  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  const loader = new THREE.TextureLoader();
  const tex = f => { const t = loader.load(new URL("img/" + f, import.meta.url).href, () => { dirty = true; }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };
  /* 실물 구조: ① 흰 슬리브 케이스에서 빨간 탭을 당기면 속 트레이가 서랍처럼 옆으로 빠진다 ② 트레이 위를 덮은 투명판(구성품 선 그림)을 들어 올리면 ③ 회색 트레이 안 구성품이 보인다 */
  const W = 4.6, D = W * 252 / 560, H = 1.02, T = 0.04;
  const std = o => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o));
  const box = (parent, w, h, d, x, y, z, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const white = std({ color: 0xf4f4f2, roughness: 0.42 }), inner = std({ color: 0xdcdcda, roughness: 0.7 });
  /* 슬리브: 위·아래·앞·뒤 네 면이 이어진 통, 양쪽 끝은 뚫려 있다 */
  const sleeve = new THREE.Group(); scene.add(sleeve);
  const SW_ = W + T * 2, SD = D + T * 4, SH_ = H + T * 3;
  const topM = [white, white, std({ map: tex("kit-layer1.webp"), roughness: 0.38 }), white, white, white];
  box(sleeve, SW_, T, SD, 0, SH_ - T / 2, 0, topM);
  box(sleeve, SW_, T, SD, 0, T / 2, 0, white);
  box(sleeve, SW_, SH_, T, 0, SH_ / 2, SD / 2 - T / 2, white);
  box(sleeve, SW_, SH_, T, 0, SH_ / 2, -SD / 2 + T / 2, white);
  /* 트레이(서랍): 흰 벽 + 회색 바닥(구성품) + 빨간 탭 */
  const tray = new THREE.Group(); scene.add(tray);
  const floorM = [inner, inner, std({ map: tex("kit-layer3.webp"), roughness: 0.75 }), inner, inner, inner];
  box(tray, W, T, D, 0, T / 2, 0, inner);
  box(tray, W - T * 2, 0.012, D - T * 2, 0, H * 0.7, 0, floorM); /* 간지: 구성품이 놓인 회색 판 */
  box(tray, W, H, T, 0, H / 2, D / 2 - T / 2, white);
  box(tray, W, H, T, 0, H / 2, -D / 2 + T / 2, white);
  box(tray, T, H, D, W / 2 - T / 2, H / 2, 0, white);
  box(tray, T, H, D, -W / 2 + T / 2, H / 2, 0, white);
  /* 구성품: 간지 그림을 위에서 그대로 입힌 볼록한 덩어리(사원증·카드 상자·틴 케이스·마우스·머그·허브) */
  const IW = W - T * 2, ID = D - T * 2, IY = H * 0.7 + 0.006, itemM = std({ map: floorM[2].map, roughness: 0.5 });
  const item = (geo, x0, y0, x1, y1, h) => {
    const w = (x1 - x0) / 554 * IW, d = (y1 - y0) / 251 * ID, cx = ((x0 + x1) / 2 / 554 - 0.5) * IW, cz = ((y0 + y1) / 2 / 251 - 0.5) * ID;
    const m = new THREE.Mesh(geo, itemM); m.scale.set(w, h, d); m.position.set(cx, IY, cz); m.castShadow = true; m.receiveShadow = true; tray.add(m);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (cx + pos.getX(i) * w) / IW + 0.5, 1 - ((cz + pos.getZ(i) * d) / ID + 0.5));
    uv.needsUpdate = true; return m;
  };
  const slabG = () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const domeG = () => new THREE.SphereGeometry(0.5, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 2, 1);
  const rollG = () => new THREE.CylinderGeometry(0.5, 0.5, 1, 40, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).scale(1, 2, 1);
  item(slabG(), 25, 68, 73, 165, 0.03);
  item(slabG(), 95, 69, 216, 137, 0.11);
  item(slabG(), 100, 152, 212, 230, 0.09);
  item(domeG(), 238, 62, 304, 221, 0.2);
  item(rollG(), 327, 85, 430, 205, 0.24);
  item(slabG(), 486, 70, 530, 210, 0.13);
  box(tray, 0.26, 0.05, 0.24, W / 2 + 0.12, H * 0.5, 0, std({ color: 0xe5392e, roughness: 0.55 }));
  /* 투명판: 선 그림만 남긴 판 + 아주 옅은 유리 몸 */
  const plate = new THREE.Group(); tray.add(plate);
  const PW = W - T * 2.4, PD = D - T * 2.4;
  const glass = new THREE.Mesh(new THREE.BoxGeometry(PW, 0.014, PD), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.13, depthWrite: false }));
  const lines3 = new THREE.Mesh(new THREE.PlaneGeometry(PW, PD), new THREE.MeshBasicMaterial({ map: tex("kit-acrylic.png"), transparent: true, depthWrite: false }));
  lines3.rotation.x = -Math.PI / 2; lines3.position.y = 0.009; plate.add(glass); plate.add(lines3);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.4 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  /* 이름표: layer 1 슬리브, layer 2 투명판, layer 3 트레이 */
  const labs = [...kit.querySelectorAll(".kit__lab")];
  const svg = kit.querySelector(".kit__lines"), lines = labs.map(() => { const l = document.createElementNS("http://www.w3.org/2000/svg", "line"); svg.appendChild(l); return l; });
  const anchors = [[sleeve, -W * 0.28, SH_, -SD / 2], [plate, 0, 0, -PD / 2], [tray, W * 0.3, 0, D / 2]];

  let SW = 1, SH = 1, mobile = false;
  function fit() {
    SW = stage.clientWidth; SH = stage.clientHeight; mobile = SW < 700;
    renderer.setSize(SW, SH, false); cam.aspect = SW / SH; cam.fov = mobile ? 34 : 26; cam.updateProjectionMatrix();
    svg.setAttribute("viewBox", `0 0 ${SW} ${SH}`);
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const v = new THREE.Vector3();
  function draw(p) {
    const e1 = ease(seg(p, 0.05, 0.42)), e2 = ease(seg(p, 0.42, 0.74)), ec = ease(seg(p, 0, 0.78));
    const S = W * 0.94 * e1;
    sleeve.position.x = -S * 0.5;
    tray.position.set(S * 0.5, T * 1.5, 0);
    plate.position.set(0, H - 0.03 + e2 * 0.55, 0);
    plate.rotation.x = -0.14 * e2;
    /* 카메라: 처음엔 낮은 3/4, 서랍이 빠지면 물러서고, 판이 들리면 위에서 내려다본다 */
    const az = ((mobile ? 30 : 30) - 16 * ec) * Math.PI / 180, el = (26 + 26 * e2 + 10 * e1) * Math.PI / 180, dist = (mobile ? 15 : 10.4) + e1 * (mobile ? 13 : 5.2);
    const ty = 0.35 + e2 * 0.25;
    cam.position.set(Math.sin(az) * Math.cos(el) * dist, ty + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
    cam.lookAt(0, ty, 0);
    renderer.render(scene, cam);
    const shown = [e1 > 0.5, e2 > 0.5, e2 > 0.5];
    anchors.forEach((a, i) => {
      a[0].updateWorldMatrix(true, false);
      v.set(a[1], a[2], a[3]).applyMatrix4(a[0].matrixWorld).project(cam);
      const ax = (v.x * 0.5 + 0.5) * SW, ay = (-v.y * 0.5 + 0.5) * SH, down = i === 2;
      const right = ax + 100 < SW, lx = ax + (right ? 1 : -1) * (mobile ? 10 : 36), ly = ay + (down ? 1 : -1) * (mobile ? 30 : 56);
      lines[i].setAttribute("x1", ax); lines[i].setAttribute("y1", ay); lines[i].setAttribute("x2", lx); lines[i].setAttribute("y2", ly);
      lines[i].classList.toggle("on", shown[i]);
      labs[i].style.transform = `translate(${(right ? lx + 8 : lx - 8).toFixed(1)}px, ${ly.toFixed(1)}px) translate(${right ? "0" : "-100%"}, -50%)`;
      labs[i].classList.toggle("on", shown[i]);
    });
  }

  const prog = () => { const r = kit.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1); };
  let cur = STILL ? prog() : 0, vis = false, dirty = true;
  fit(); draw(cur);
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { fit(); dirty = true; }, 120); });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; dirty = true; }, { rootMargin: "100px 0px" }).observe(kit);
  (function loop() {
    requestAnimationFrame(loop);
    if (!vis || document.hidden) return;
    const p = prog(), d = p - cur;
    if (Math.abs(d) < 1e-4 && !dirty) return;
    cur = STILL ? p : cur + d * 0.12; dirty = false;
    draw(cur);
  })();
  window.__kit3d = { draw, prog };
}
init();
