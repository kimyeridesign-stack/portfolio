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
const GLB = new URL("img/about/yeri-toy.glb?v=5", import.meta.url).href;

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
  scene.environmentIntensity = 0.75;

  // 밝고 부드러운 스튜디오 빛: 위앞 큰 키 + 아래에서 받쳐 주는 반사 + 뒤 흰 테두리(색 섞지 않음)
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe9e2dc, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 1.3); key.position.set(1.2, 2.5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 1.6); rim.position.set(-1.5, 2.5, -3); scene.add(rim);   // 검은 머리 윤곽이 검은 배경에서 읽히게

  const gltf = await new GLTFLoader().loadAsync(GLB);
  const model = gltf.scene;
  model.traverse(o => {
    if (!o.isMesh) return;
    const m = o.material;
    // 울퉁불퉁하게 만드는 노멀맵은 버린다(GLB에서 미리 뺌). 거칠기 지도는 머리=광택·피부=반광으로 새로 그려 넣음
    // 색 지도 조각 경계가 밉맵에서 번져 머리카락에 흰 점이 생기지 않게 밉맵을 끈다
    for (const t of [m.map, m.roughnessMap]) if (t) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
    // 비닐 아트토이: 머리카락은 반들반들(거칠기 지도에서 낮게), 피부는 은은한 광. 얇은 코팅으로 장난감 표면 느낌
    const p = new THREE.MeshPhysicalMaterial({ map: m.map, roughnessMap: m.roughnessMap, roughness: 1, metalness: 0, clearcoat: 0.2, clearcoatRoughness: 0.42, envMapIntensity: 1.0 });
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

  // 얼굴 둘레에 크고 작은 오브제(표지 3D 글자와 같은 재질 계열): 앞뒤 깊이를 달리해 각자 박자로 둥실
  const ck = document.createElement("canvas"); ck.width = ck.height = 256;
  const cx = ck.getContext("2d"); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { cx.fillStyle = (i + j) % 2 ? "#9d8cff" : "#bfe6ff"; cx.fillRect(i * 32, j * 32, 32, 32); }
  const ckT = new THREE.CanvasTexture(ck); ckT.colorSpace = THREE.SRGBColorSpace; ckT.wrapS = ckT.wrapT = THREE.RepeatWrapping; ckT.repeat.set(2, 1);
  const P = o => new THREE.MeshPhysicalMaterial(o);
  const mats = {
    jelly: P({ color: 0xe8ff6e, transmission: 0.7, thickness: 0.6, roughness: 0.05, ior: 1.45, attenuationColor: new THREE.Color(0xc8ff3a), attenuationDistance: 0.6, clearcoat: 1, clearcoatRoughness: 0.03 }),
    checker: P({ map: ckT, roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    cream: P({ color: 0xfff3bf, roughness: 0.85, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffffff) }),
    chrome: P({ color: 0xe3e6ec, metalness: 1, roughness: 0.14 }),
    pink: P({ color: 0xff9ec7, roughness: 0.9, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xffd9ea) }),
    orange: P({ color: 0xff8a3d, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
  };
  const capsule = new THREE.CapsuleGeometry(0.11, 0.2, 12, 24), ball = new THREE.SphereGeometry(1, 40, 28), cube = new RoundedBoxGeometry(1, 1, 1, 6, 0.28), ring = new THREE.TorusGeometry(0.1, 0.045, 24, 48);
  // [지오메트리, 재질, 크기, x, y, z]: 얼굴(지름 약 1.3) 왼쪽 위·오른쪽 아래가 크고, 나머지는 작게
  const props = [
    [capsule, "jelly", 1.0, -0.66, 0.45, 0.25],
    [ball, "checker", 0.17, 0.8, -0.32, 0.25],
    [cube, "cream", 0.2, -0.64, -0.5, -0.1],
    [ring, "chrome", 0.9, 0.7, 0.55, -0.3],
    [ball, "pink", 0.06, -0.35, 0.78, 0.3],
    [cube, "orange", 0.08, 0.42, -0.68, 0.45],
    [ball, "jelly", 0.05, 0.95, 0.12, -0.4],
  ].map(([geo, mk, sc, x, y, z], i) => {
    const m = new THREE.Mesh(geo, mats[mk]); m.scale.setScalar(sc); m.position.set(x, y, z);
    m.rotation.set(i * 0.7, i * 1.1, i * 0.4); m.userData = { x, y, z, ph: i * 1.7, sp: 0.6 + (i % 3) * 0.18 }; scene.add(m); return m;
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
      m.rotation.x += 0.0025; m.rotation.y += 0.004; }
    const f = 1 - bob * 2.5; shadow.scale.set(f, f * 0.3, 1); shadow.material.opacity = f;
    renderer.render(scene, cam);
  };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); }).observe(box);
  tick(performance.now());
  box.classList.add("is-3d");
}
