// 소개 3D 캐릭터(v16): 예리를 닮은 매끈한 클레이 머리(GLB) 하나를 소개 왼쪽 칸에 크게 띄운다.
// 몸 없이 머리만 천천히 둥실 떠 있고, 마우스(손가락) 쪽으로 고개를 돌린다. 화면에 보일 때만 그린다.
// 휴대폰·움직임 줄이기·?still·WebGL 실패면 같은 머리를 찍어 둔 정지 이미지(img/about/yeri-toy.webp)만 보인다.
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
    // 매끈한 말랑 플라스틱: 울퉁불퉁하게 만드는 노멀맵·거칠기맵은 버리고 색만 쓴다. 얇은 광택 막으로 장난감 느낌
    const p = new THREE.MeshPhysicalMaterial({
      map: m.map, roughness: 0.48, metalness: 0,
      clearcoat: 0.35, clearcoatRoughness: 0.35,
      sheen: 0.2, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffffff),
    });
    o.material = p; m.dispose();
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
  shadow.rotation.x = -Math.PI / 2; shadow.scale.y = 0.3; shadow.position.y = -0.78; scene.add(shadow);

  const cam = new THREE.PerspectiveCamera(22, 1, 0.1, 50);
  const fit = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    // 머리(가로 s.x·k)가 칸 폭의 약 80%(캔버스는 칸의 1.5배 폭)를 채우도록. 위아래는 머리+그림자가 다 들어오게
    const vw = s.x * k * 1.9, vh = 1.7;
    const tf = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const d = Math.max(vh / 2 / tf, vw / 2 / (tf * cam.aspect));
    cam.position.set(0, 0.05, d); cam.lookAt(0, -0.1, 0); cam.updateProjectionMatrix();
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
    const bob = Math.sin(t * 0.8) * 0.06;
    pivot.position.y = bob;
    pivot.rotation.y = cur.x * 0.6 + Math.sin(t * 0.35) * 0.1;
    pivot.rotation.x = cur.y * 0.25;
    pivot.rotation.z = Math.sin(t * 0.8 + 0.8) * 0.07;   // 둥실 뜨면서 좌우로 갸웃
    const f = 1 - bob * 2.5; shadow.scale.set(f, f * 0.3, 1); shadow.material.opacity = f;
    renderer.render(scene, cam);
  };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); }).observe(box);
  tick(performance.now());
  box.classList.add("is-3d");
}
