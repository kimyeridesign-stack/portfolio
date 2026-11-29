// 웰컴키트 구조 영상(v16): 원본 구조도(structure)의 세 판 — layer 1 뚜껑, layer 2 칼선 트레이, layer 3 구성품 시트 — 을 얇은 상자로 쌓아 두고,
// 슬라이드 박스라서 스크롤을 내리면 뚜껑이 옆으로 밀리고 이어서 구성품 판이 반대쪽으로 밀려 나와 세 층이 펼쳐진다(스크롤에 맞춰 앞뒤로 감김). 다 벌어지면 잠시 멈춰 보여 준다.
// 판 그림은 structure.webp에서 잘라 낸 것(img/kit-layer1~3). layer 2는 원본에서 다른 판에 가려진 귀퉁이만 같은 회색과 테두리 선으로 메웠다.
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
  const W = 4.6, D = W * 252 / 560;
  const std = o => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o));
  const slab = (w, h, d, top, side, rough) => {
    const sm = std({ color: side, roughness: rough });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [sm, sm, std({ map: top, roughness: rough }), sm, sm, sm]);
    m.castShadow = true; m.receiveShadow = true; scene.add(m); return m;
  };
  const sheet = slab(W, 0.05, D, tex("kit-layer3.webp"), 0x9c9c9c, 0.7);
  const tray = slab(W, 0.34, D, tex("kit-layer2.webp"), 0x7f7f7f, 0.65);
  const lid = slab(W * 1.012, 0.15, D * 1.012, tex("kit-layer1.webp"), 0xf1f1f1, 0.35);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.45 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  /* 이름표: 각 판의 오른쪽 앞 모서리에서 가는 선을 끌어 낸다 */
  const labs = [...kit.querySelectorAll(".kit__lab")];
  const svg = kit.querySelector(".kit__lines"), lines = labs.map(() => { const l = document.createElementNS("http://www.w3.org/2000/svg", "line"); svg.appendChild(l); return l; });
  const layers = [lid, tray, sheet], heights = [0.15, 0.34, 0.05];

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
    const e1 = ease(seg(p, 0.06, 0.42)), e2 = ease(seg(p, 0.3, 0.66)), ec = ease(seg(p, 0, 0.8));
    /* 슬라이드 박스: 들어 올리지 않고 옆으로 밀어서 연다. 뚜껑(layer 1)이 먼저 왼쪽으로, 이어서 구성품 판(layer 3)이 오른쪽으로 밀려 나와 계단처럼 펼쳐진다 */
    const S = W * 0.66;
    sheet.position.set(e2 * S, 0.025, e2 * D * 0.16);
    tray.position.set(0, 0.05 + 0.17, 0);
    lid.position.set(-e1 * S, 0.05 + 0.34 + 0.075 + 0.02 * Math.sin(e1 * Math.PI), -e1 * D * 0.16);
    /* 카메라: 3/4 위에서, 벌어지는 동안 조금 돌며 물러선다 */
    const ex = Math.max(e1, e2);
    const az = ((mobile ? 30 : 26) - 8 * ec) * Math.PI / 180, el = (40 - 4 * ec) * Math.PI / 180, dist = (mobile ? 14.8 : 10.6) + ex * (mobile ? 16 : 6.2);
    const ty = 0.3;
    cam.position.set(Math.sin(az) * Math.cos(el) * dist, ty + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
    cam.lookAt(0, ty, 0);
    renderer.render(scene, cam);
    /* 이름표 */
    const shown = [e1 > 0.55, e2 > 0.55, e2 > 0.55];
    layers.forEach((m, i) => {
      m.updateMatrixWorld();
      v.set(i === 2 ? W / 4 : i === 1 ? 0 : -W / 4, heights[i] / 2, -D / 2).applyMatrix4(m.matrixWorld).project(cam);
      const ax = (v.x * 0.5 + 0.5) * SW, ay = (-v.y * 0.5 + 0.5) * SH;
      const right = ax + 100 < SW, lx = ax + (right ? 1 : -1) * (mobile ? 10 : 36), ly = ay - (mobile ? 30 : 56);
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
