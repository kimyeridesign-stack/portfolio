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
  scene.environmentIntensity = 0.32;
  /* 제품 촬영 조명: 왼쪽 위 키(부드러운 그림자) + 오른쪽 낮은 보조 + 뒤에서 모서리를 따는 림 */
  scene.add(new THREE.HemisphereLight(0xfffaf2, 0x0a0a0a, 0.18));
  const key = new THREE.DirectionalLight(0xfff6ec, 3.1); key.position.set(-4, 9, 4); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.01;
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
  const grain = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"), im = g.createImageData(256, 256);
    for (let i = 0; i < im.data.length; i += 4) { const n = 118 + Math.random() * 20; im.data[i] = im.data[i + 1] = im.data[i + 2] = n; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 14); return t; })();
  const white = std({ color: 0xf3f2ee, roughness: 0.62, bumpMap: grain, bumpScale: 0.35 }), inner = std({ color: 0xdfdedb, roughness: 0.75, bumpMap: grain, bumpScale: 0.25 });
  /* 슬리브: 위·아래·앞·뒤 네 면이 이어진 통, 양쪽 끝은 뚫려 있다 */
  const sleeve = new THREE.Group(); scene.add(sleeve);
  const SW_ = W + T * 2, SD = D + T * 4, SH_ = H + T * 3;
  const topM = [white, white, std({ map: tex("kit-layer1.webp"), roughness: 0.5, bumpMap: grain, bumpScale: 0.3 }), white, white, white];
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
  const IW = W - T * 2, ID = D - T * 2, IY = H * 0.7 + 0.006, itemM = std({ map: floorM[2].map, roughness: 0.5 }), sideM = std({ color: 0xe8e8e6, roughness: 0.55 });
  const item = (geo, x0, y0, x1, y1, h) => {
    const w = (x1 - x0) / 554 * IW, d = (y1 - y0) / 251 * ID, cx = ((x0 + x1) / 2 / 554 - 0.5) * IW, cz = ((y0 + y1) / 2 / 251 - 0.5) * ID;
    const m = new THREE.Mesh(geo, geo.groups.length === 6 ? [sideM, sideM, itemM, sideM, sideM, sideM] : itemM); m.scale.set(w, h, d); m.position.set(cx, IY, cz); m.castShadow = true; m.receiveShadow = true; tray.add(m);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (cx + pos.getX(i) * w) / IW + 0.5, 1 - ((cz + pos.getZ(i) * d) / ID + 0.5));
    uv.needsUpdate = true; return m;
  };
  const slabG = () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  item(slabG(), 25, 68, 73, 165, 0.03);
  item(slabG(), 95, 69, 216, 137, 0.11);
  item(slabG(), 100, 152, 212, 230, 0.09);
  /* 마우스: 원본 사진(goods/wk-mouse) 그대로 납작한 아크 마우스 — 위에서 보면 둥근 알약 모양, 길이 방향으로 살짝 휜 낮은 몸통 + 밑에 짙은 회색 밑판 */
  const mouse = (x0, y0, x1, y1) => {
    const w = (x1 - x0) / 554 * IW, d = (y1 - y0) / 251 * ID, cx = ((x0 + x1) / 2 / 554 - 0.5) * IW, cz = ((y0 + y1) / 2 / 251 - 0.5) * ID;
    const geo = (iw, id, th, bv) => {
      const r = iw * 0.42, a = iw / 2, b = id / 2, sh = new THREE.Shape();
      sh.moveTo(-a + r, -b); sh.lineTo(a - r, -b); sh.quadraticCurveTo(a, -b, a, -b + r); sh.lineTo(a, b - r); sh.quadraticCurveTo(a, b, a - r, b);
      sh.lineTo(-a + r, b); sh.quadraticCurveTo(-a, b, -a, b - r); sh.lineTo(-a, -b + r); sh.quadraticCurveTo(-a, -b, -a + r, -b);
      const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 5, curveSegments: 24, steps: 1 }).rotateX(-Math.PI / 2);
      g.translate(0, bv, 0);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), k = Math.min(1, Math.abs(2 * z / id)), q = Math.min(1, Math.abs(2 * x / iw));
        pos.setY(i, y + 0.05 * (1 - k * k) + (y > th * 0.5 ? 0.025 * (1 - q * q) : 0));
      }
      g.computeVertexNormals(); return g;
    };
    const body = new THREE.Mesh(geo(w - 0.02, d - 0.02, 0.05, 0.03), [itemM, sideM]), base = new THREE.Mesh(geo(w - 0.06, d - 0.06, 0.006, 0.006), std({ color: 0x8e9398, roughness: 0.5 }));
    const uv = body.geometry.attributes.uv, pos = body.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (cx + pos.getX(i)) / IW + 0.5, 1 - ((cz + pos.getZ(i)) / ID + 0.5));
    uv.needsUpdate = true;
    body.position.set(cx, IY + 0.012, cz); base.position.set(cx, IY, cz);
    [body, base].forEach(m => { m.castShadow = true; m.receiveShadow = true; tray.add(m); });
  };
  mouse(238, 62, 305, 221);
  item(slabG(), 330, 86, 431, 204, 0.16); /* 머그: 그림이 옆모습이라 볼록한 원통 대신 반듯한 덩어리로(원통에 감으면 그림이 접혀 깨져 보였다) */
  item(slabG(), 486, 70, 530, 210, 0.13);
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
  /* 투명판: 선 그림만 남긴 판 + 아주 옅은 유리 몸 */
  const plate = new THREE.Group(); tray.add(plate);
  const PW = W - T * 2.4, PD = D - T * 2.4;
  const glass = new THREE.Mesh(new THREE.BoxGeometry(PW, 0.014, PD), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.06, depthWrite: false }));
  const lines3 = new THREE.Mesh(new THREE.PlaneGeometry(PW, PD), new THREE.MeshBasicMaterial({ map: tex("kit-acrylic.png"), transparent: true, depthWrite: false }));
  lines3.rotation.x = -Math.PI / 2; lines3.position.y = 0.009; plate.add(glass); plate.add(lines3);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.75 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  /* 바닥에 닿는 부분의 진한 접지 그림자(AO): 가장자리로 갈수록 흐려지는 판을 슬리브·트레이 밑에 하나씩 */
  const aoT = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d");
    for (let i = 0; i < 24; i++) { const k = i / 24; g.fillStyle = `rgba(0,0,0,${0.06})`; const r = 10 + k * 44; g.beginPath(); g.roundRect(r * 1.2, r * 0.6, 256 - r * 2.4, 128 - r * 1.2, 50); g.fill(); }
    return new THREE.CanvasTexture(c); })();
  const ao = (parent, w, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: aoT, transparent: true, depthWrite: false, opacity: 0.9 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.003; m.renderOrder = -1; parent.add(m); };
  ao(sleeve, SW_ + 0.5, SD + 0.45); ao(tray, W + 0.45, D + 0.4);

  let SW = 1, SH = 1, mobile = false;
  function fit() {
    SW = stage.clientWidth; SH = stage.clientHeight; mobile = SW < 700;
    renderer.setSize(SW, SH, false); cam.aspect = SW / SH; cam.fov = mobile ? 2 * Math.atan(Math.tan(11.4 * Math.PI / 180) / cam.aspect) * 180 / Math.PI : 2 * Math.atan(Math.max(Math.tan(13 * Math.PI / 180), 0.4 / cam.aspect)) * 180 / Math.PI;   /* 데스크톱: 무대가 좁아도(12/03 상세 좌우 단, 오른쪽 단 폭) 가로 화각을 넓은 무대 때만큼 지켜, 서랍이 다 열려도 양끝이 안 잘린다 */   /* 모바일은 가로 화각 고정(검수 1차 E: 패널이 짧아져도 박스는 패널 폭의 85% 안팎) */ cam.updateProjectionMatrix();
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  function draw(p) {
    const e1 = ease(seg(p, 0.05, 0.42)), e2 = ease(seg(p, 0.42, 0.74)), ec = ease(seg(p, 0, 0.78));
    const S = W * 0.94 * e1;
    sleeve.position.x = -S * 0.5;
    tray.position.set(S * 0.5, T * 1.5, 0);
    plate.position.set(0, H - 0.03, 0);
    /* 카메라: 처음엔 낮은 3/4, 서랍이 빠지면 물러서고, 판이 들리면 위에서 내려다본다 */
    const az = ((mobile ? 30 : 30) - 16 * ec) * Math.PI / 180, el = (26 + 26 * e2 + 10 * e1) * Math.PI / 180, dist = (mobile ? 15 : 9.2) + e1 * (mobile ? 12 : 4.6);
    const ty = 0.35 + e2 * 0.25;
    cam.position.set(Math.sin(az) * Math.cos(el) * dist, ty + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
    cam.lookAt(0, ty, 0);
    renderer.render(scene, cam);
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
