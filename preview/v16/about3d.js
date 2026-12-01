// 소개 3D 캐릭터(v16): 예리를 닮은 큰 머리 펠트 인형(GLB)를 소개 왼쪽 칸에 크게 세운다.
// 천천히 둥실 떠 있고, 마우스(손가락) 쪽으로 몸과 고개를 살짝 돌린다. 화면에 보일 때만 그린다.
// 휴대폰·움직임 줄이기·?still·WebGL 실패면 같은 피규어를 찍어 둔 정지 이미지(img/about/yeri-toy.webp)만 보인다.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const box = document.querySelector(".about__photo");
const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]still/.test(location.search);
const SMALL = matchMedia("(max-width: 760px)").matches;
const GLB = new URL("img/about/yeri-toy.glb", import.meta.url).href;

if (box && !STILL && !SMALL) {
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); start().catch(() => {}); } }, { rootMargin: "600px 0px" });
  io.observe(box);
}

async function start() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.setClearColor(0x000000, 0);
  const cv = renderer.domElement; cv.className = "about__3d"; cv.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  scene.environmentIntensity = 0.6;

  // 앞쪽 따뜻한 키 + 양옆 분홍·하늘 테두리 빛(표지 3D 글자 반사판 색과 맞춤)
  const key = new THREE.DirectionalLight(0xfff1e4, 1.15); key.position.set(1.5, 2.5, 4); scene.add(key);
  const rimL = new THREE.DirectionalLight(0xffc2e2, 1.1); rimL.position.set(-4, 1.5, -2.5); scene.add(rimL);
  const rimR = new THREE.DirectionalLight(0xbfe4ff, 1.1); rimR.position.set(4, 2, -2.5); scene.add(rimR);

  const gltf = await new GLTFLoader().loadAsync(GLB);
  const model = gltf.scene;
  model.traverse(o => {
    if (!o.isMesh) return;
    const m = o.material;
    // 펠트·니트 인형 느낌: 광택 막 없이, 털 끝이 빛을 받아 보송하게 빛나는 시인(sheen)을 더한다
    const p = new THREE.MeshPhysicalMaterial({
      map: m.map, normalMap: m.normalMap, roughnessMap: m.roughnessMap, metalnessMap: m.metalnessMap,
      roughness: m.roughnessMap ? 1 : 0.55, metalness: 0,
      clearcoat: 0,
      sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xfff8fb),
    });
    o.material = p; m.dispose();
  });

  // 크기 맞추기: 키 1, 발끝 = y 0, 가운데 = x·z 0
  const b = new THREE.Box3().setFromObject(model), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
  const k = 1 / s.y; model.scale.setScalar(k); model.position.set(-c.x * k, -b.min.y * k, -c.z * k);
  const pivot = new THREE.Group(); pivot.add(model); scene.add(pivot);

  // 발밑 그림자(떠오르면 옅고 작아진다)
  const sh = document.createElement("canvas"); sh.width = sh.height = 128;
  const g = sh.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,.22)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.scale.y = 0.32; shadow.position.y = -0.04; scene.add(shadow);

  const cam = new THREE.PerspectiveCamera(22, 1, 0.1, 50);
  const fit = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    // 캔버스는 칸보다 위아래로 크게 잡혀 있다(css). 피규어 키(1)+둥실 여유가 캔버스 높이의 약 90%를 채우도록 거리 계산. 칸이 좁으면 폭 기준
    const vh = 1.12, vw = s.x * k * 1.5;
    const dH = vh / 2 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const dW = vw / 2 / Math.tan(Math.atan(Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.aspect));
    cam.position.set(0, 0.52, Math.max(dH, dW)); cam.lookAt(0, 0.5, 0); cam.updateProjectionMatrix();
  };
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
    const bob = Math.sin(t * 0.9) * 0.025 + 0.03;
    pivot.position.y = bob;
    pivot.rotation.y = cur.x * 0.5 + Math.sin(t * 0.35) * 0.08;
    pivot.rotation.x = cur.y * 0.12;
    pivot.rotation.z = Math.sin(t * 0.9 + 0.8) * 0.045;   // 인형이 둥실 뜨면서 좌우로 살짝 갸웃
    const f = 1 - bob * 4; shadow.scale.set(f, f * 0.32, 1); shadow.material.opacity = f;
    renderer.render(scene, cam);
  };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); }).observe(box);
  tick(performance.now());
  box.classList.add("is-3d");
}
