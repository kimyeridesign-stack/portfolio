// 소개 3D 캐릭터(v16): 예리를 닮은 비닐 아트토이 머리(GLB) 하나를 소개 왼쪽 칸에 크게 띄운다.
// 몸 없이 머리만 천천히 둥실 떠 있고, 마우스(손가락) 쪽으로 고개를 돌린다. 화면에 보일 때만 그린다.
// 휴대폰·움직임 줄이기·?still·WebGL 실패면 같은 머리를 찍어 둔 정지 이미지(img/about/yeri-toy.webp)만 보인다.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

const box = document.querySelector(".about__photo");
const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]still/.test(location.search);
const SMALL = matchMedia("(max-width: 760px)").matches;
const GLB = new URL("img/about/yeri-toy.glb?v=6", import.meta.url).href;

if (box && !STILL && !SMALL) {
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); start().catch(() => {}); } }, { rootMargin: "600px 0px" });
  io.observe(box);
}

async function start() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;   // ACES는 살구빛 피부를 하얗게 바래게 해서 색을 살리는 쪽으로
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);
  const cv = renderer.domElement; cv.className = "about__3d"; cv.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  scene.environmentIntensity = 1.0;

  // 시안처럼 밝고 확산된 스튜디오 빛: 부드러운 환경광 위주, 키는 약하게, 뒤 테두리는 머리 윤곽만 살짝(번들거림·색 번짐 없음)
  scene.add(new THREE.HemisphereLight(0xffffff, 0xf3ece6, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 0.7); key.position.set(0.6, 2, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.5); rim.position.set(-1, 2, -3); scene.add(rim);

  const gltf = await new GLTFLoader().loadAsync(GLB);
  const model = gltf.scene;
  model.traverse(o => {
    if (!o.isMesh) return;
    const m = o.material;
    // 울퉁불퉁하게 만드는 노멀맵은 버린다(GLB에서 미리 뺌). 거칠기 지도는 머리=광택·피부=반광으로 새로 그려 넣음
    // 색 지도 조각 경계가 밉맵에서 번져 머리카락에 흰 점이 생기지 않게 밉맵을 끈다
    for (const t of [m.map, m.roughnessMap]) if (t) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
    // 비닐 아트토이: 머리카락은 넓고 부드러운 광만(작은 번들 하이라이트 없이), 피부는 거의 매트
    const p = new THREE.MeshPhysicalMaterial({ map: m.map, roughnessMap: m.roughnessMap, roughness: 1, metalness: 0, envMapIntensity: 1.0 });
    o.material = p; m.dispose();
    // 세로로 쪼개진 색 지도 경계에서 면이 각져 보이지 않게, 같은 자리 점끼리 법선을 매끈하게 다시 계산
    o.geometry = toCreasedNormals(o.geometry, Math.PI / 3);
  });

  // 크기 맞추기: 머리 높이 1, 머리 가운데 = 원점(여기를 축으로 고개를 돌린다)
  const b = new THREE.Box3().setFromObject(model), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
  const k = 1 / s.y; model.scale.setScalar(k); model.position.set(-c.x * k, -c.y * k, -c.z * k);
  const pivot = new THREE.Group(); pivot.add(model); scene.add(pivot);

  // 아래 바닥 그림자(머리가 떠오르면 옅고 작아진다)
  const sh = document.createElement("canvas"); sh.width = sh.height = 128;
  const g = sh.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,.2)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.scale.y = 0.3; shadow.position.y = -0.82; scene.add(shadow);

  const cam = new THREE.PerspectiveCamera(22, 1, 0.1, 50);
  const fit = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    // 얼굴+둘레 오브제가 캔버스(칸보다 크게 잡힘, css) 가운데에 들어오도록. 얼굴이 칸 폭을 거의 채운다
    const vw = 2.3, vh = 1.8;
    const tf = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const d = Math.max(vh / 2 / tf, vw / 2 / (tf * cam.aspect));
    cam.position.set(0, 0.04, d); cam.lookAt(0, -0.02, 0); cam.updateProjectionMatrix();
  };

  // 얼굴 둘레에 디자인 툴 아이콘(커서·펜툴·T·컬러칩·레이어·베지어 핸들)을 캐릭터와 같은 말랑한 매트 재질로 띄운다
  const P = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.62, metalness: 0, sheen: 0.6, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xffffff) });
  const C = { white: 0xf7f5f2, cream: 0xfff3bf, lilac: 0xa996ff, sky: 0x9fd8ff, pink: 0xff9ec7, lime: 0xd6f56a, orange: 0xff8a4c };
  const ext = (pts, holes = [], depth = 0.26) => {
    const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    for (const [hx, hy, hr] of holes) { const h = new THREE.Path(); h.absarc(hx, hy, hr, 0, Math.PI * 2, true); sh.holes.push(h); }
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 8, curveSegments: 24 });
    g.center(); return g;
  };
  const mesh = (g, c) => new THREE.Mesh(g, P(c));
  // 마우스 커서
  const cursor = mesh(ext([[0, 0], [0, -1], [0.27, -0.76], [0.46, -1.16], [0.62, -1.08], [0.43, -0.69], [0.78, -0.69]]), C.white);
  // 펜툴 펜촉(가운데 구멍)
  const pen = mesh(ext([[-0.34, 0.55], [0.34, 0.55], [0.34, 0.12], [0.06, -0.62], [-0.06, -0.62], [-0.34, 0.12]], [[0, 0.02, 0.1]]), C.lilac);
  // 텍스트 툴 T
  const text = mesh(ext([[-0.5, 0.5], [0.5, 0.5], [0.5, 0.26], [0.13, 0.26], [0.13, -0.5], [-0.13, -0.5], [-0.13, 0.26], [-0.5, 0.26]]), C.orange);
  // 컬러칩 부채
  const swatch = new THREE.Group();
  [C.pink, C.orange, C.lime, C.sky].forEach((c, i) => {
    const g = new RoundedBoxGeometry(0.3, 0.95, 0.06, 4, 0.05); g.translate(0, 0.42, 0);
    const m = mesh(g, c); m.rotation.z = 0.5 - i * 0.33; m.position.z = i * 0.07; swatch.add(m);
  });
  swatch.children.forEach(m => m.position.y -= 0.35);
  // 레이어 판 3장
  const layers = new THREE.Group();
  [C.cream, C.lilac, C.white].forEach((c, i) => { const m = mesh(new RoundedBoxGeometry(0.85, 0.08, 0.85, 4, 0.04), c); m.position.y = (i - 1) * 0.2; layers.add(m); });
  // 베지어 핸들: 가운데 앵커 + 양쪽 손잡이
  const bez = new THREE.Group();
  const bar = mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 16), C.white); bar.rotation.z = Math.PI / 2; bez.add(bar);
  const anchor = mesh(new RoundedBoxGeometry(0.22, 0.22, 0.22, 4, 0.05), C.white); anchor.rotation.z = Math.PI / 4; bez.add(anchor);
  for (const sx of [-0.56, 0.56]) { const k = mesh(new THREE.SphereGeometry(0.09, 32, 20), C.lime); k.position.x = sx; bez.add(k); }

  // [오브제, 크기, x, y, z, 기본 기울기(x,y,z)]: 왼쪽 위 커서·오른쪽 아래 컬러칩이 크고, 나머지는 작게
  const props = [
    [cursor, 0.32, -0.56, 0.5, 0.25, [0.25, 0.6, 0.25]],
    [swatch, 0.38, 0.78, -0.3, 0.2, [0.15, -0.4, -0.1]],
    [layers, 0.28, -0.56, -0.5, -0.05, [0.55, 0.6, 0.1]],
    [pen, 0.28, 0.72, 0.5, -0.25, [0.2, -0.65, -0.5]],
    [text, 0.17, -0.12, 0.8, 0.3, [0.25, 0.6, 0.15]],
    [bez, 0.32, 0.4, -0.7, 0.45, [0.3, -0.3, 0.25]],
  ].map(([m, sc, x, y, z, r], i) => {
    m.scale.setScalar(sc); m.position.set(x, y, z); m.rotation.set(...r);
    m.userData = { x, y, z, r, ph: i * 1.7, sp: 0.6 + (i % 3) * 0.18 }; scene.add(m); return m;
  });

  box.appendChild(cv); fit();
  new ResizeObserver(fit).observe(cv);

  // 포인터 방향(-1~1). 칸 가운데 기준, 화면 전체에서 따라온다
  const aim = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  addEventListener("pointermove", e => {
    const r = box.getBoundingClientRect();
    aim.x = THREE.MathUtils.clamp((e.clientX - (r.left + r.width / 2)) / (innerWidth * 0.5), -1, 1);
    aim.y = THREE.MathUtils.clamp((e.clientY - (r.top + r.height * 0.3)) / (innerHeight * 0.6), -1, 1);
  }, { passive: true });

  let on = false, raf = 0, t0 = performance.now();
  const tick = now => {
    raf = on ? requestAnimationFrame(tick) : 0;
    const t = (now - t0) / 1000;
    cur.x += (aim.x - cur.x) * 0.05; cur.y += (aim.y - cur.y) * 0.05;
    const bob = Math.sin(t * 0.8) * 0.06;
    pivot.position.y = bob;
    pivot.rotation.y = cur.x * 0.6 + Math.sin(t * 0.35) * 0.1;
    pivot.rotation.x = cur.y * 0.25;
    pivot.rotation.z = Math.sin(t * 0.8 + 0.8) * 0.07;   // 둥실 뜨면서 좌우로 갸웃
    for (const m of props) { const u = m.userData;
      m.position.set(u.x + cur.x * 0.05 * (u.z + 0.6), u.y + Math.sin(t * u.sp + u.ph) * 0.05 - cur.y * 0.03 * (u.z + 0.6), u.z);
      m.rotation.set(u.r[0] + Math.sin(t * 0.5 + u.ph) * 0.12, u.r[1] + Math.sin(t * 0.4 + u.ph) * 0.25, u.r[2] + Math.sin(t * 0.45 + u.ph * 0.7) * 0.08); }   // 빙빙 돌지 않고 살랑살랑만
    const f = 1 - bob * 2.5; shadow.scale.set(f, f * 0.3, 1); shadow.material.opacity = f;
    renderer.render(scene, cam);
  };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); }).observe(box);
  tick(performance.now());
  box.classList.add("is-3d");
}
