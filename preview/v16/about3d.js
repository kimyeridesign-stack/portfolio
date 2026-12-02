// 소개 3D 캐릭터(v16): 예리 페르소나 캐릭터(단발·동그란 눈·펜과 태블릿을 든 디자이너, GLB) 하나를 소개 왼쪽 칸에 띄운다.
// 천천히 둥실 떠 있고, 몸 전체가 마우스 쪽으로 살짝(최대 약 20도) 돈다. 화면에 보일 때만 그린다.
// 휴대폰·움직임 줄이기·?still·WebGL 실패면 같은 캐릭터를 찍어 둔 정지 이미지(img/about/yeri-toy.webp)만 보인다.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const box = document.querySelector(".about__photo");
const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]still/.test(location.search);
const SMALL = matchMedia("(max-width: 760px)").matches;
const GLB = new URL("img/about/yeri-toy.glb?v=8", import.meta.url).href;

if (box && !STILL && !SMALL) {
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); start().catch(e => console.warn("about3d", e)); } }, { rootMargin: "600px 0px" });
  io.observe(box);
}

async function start() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;   // 피부·옷 색이 바래지 않게
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);
  const cv = renderer.domElement; cv.className = "about__3d"; cv.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  scene.environmentIntensity = 0.9;

  // 시안처럼 밝고 부드러운 스튜디오 빛: 넓은 확산광 + 약한 키 + 뒤 윤곽(번들거림 없음)
  scene.add(new THREE.HemisphereLight(0xffffff, 0xeee6de, 1.0));
  const key = new THREE.DirectionalLight(0xffffff, 0.8); key.position.set(-1, 2.5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.6); rim.position.set(1.5, 2, -3); scene.add(rim);

  const model = (await new GLTFLoader().loadAsync(GLB)).scene;
  model.traverse(o => {
    if (!o.isMesh) return;
    const m = o.material, t = m.map;
    // 색 지도 조각 경계가 밉맵에서 번져 흰 점이 생기지 않게 밉맵을 끈다. 울퉁불퉁한 노멀맵은 GLB에서 미리 뺐다
    if (t) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
    o.material = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, metalness: 0, envMapIntensity: 0.8 });
    m.dispose();
  });

  // 크기 맞추기: 키 1, 가운데 = 원점
  const b = new THREE.Box3().setFromObject(model), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
  const k = 1 / s.y; model.scale.setScalar(k); model.position.set(-c.x * k, -c.y * k, -c.z * k);
  const pivot = new THREE.Group(); pivot.add(model); scene.add(pivot);

  // 발밑 그림자(떠오르면 옅고 작아진다)
  const sh = document.createElement("canvas"); sh.width = sh.height = 128;
  const g = sh.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,.12)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.scale.y = 0.35; shadow.position.y = -0.56; scene.add(shadow);

  const cam = new THREE.PerspectiveCamera(22, 1, 0.1, 50);
  const fit = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    const vh = 1.38, vw = 1.1;   // 전신이 캔버스(칸보다 크게 잡힘, css) 가운데에 여유 있게
    const tf = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const d = Math.max(vh / 2 / tf, vw / 2 / (tf * cam.aspect));
    cam.position.set(0, 0.05, d); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
  };
  box.appendChild(cv); fit();
  new ResizeObserver(fit).observe(cv);

  const aim = { x: 0 }, cur = { x: 0 };
  addEventListener("pointermove", e => {
    const r = box.getBoundingClientRect();
    aim.x = THREE.MathUtils.clamp((e.clientX - (r.left + r.width / 2)) / (innerWidth * 0.5), -1, 1);
  }, { passive: true });

  let on = false, raf = 0, t0 = performance.now();
  const tick = now => {
    raf = on ? requestAnimationFrame(tick) : 0;
    const t = (now - t0) / 1000;
    cur.x += (aim.x - cur.x) * 0.04;
    const bob = Math.sin(t * 0.9) * 0.025;
    pivot.position.y = bob;
    pivot.rotation.y = cur.x * 0.35 + Math.sin(t * 0.3) * 0.08;
    pivot.rotation.z = Math.sin(t * 0.9 + 0.8) * 0.02;
    const f = 1 - bob * 4; shadow.scale.set(f, f * 0.35, 1); shadow.material.opacity = f;
    renderer.render(scene, cam);
  };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); }).observe(box);
  tick(performance.now());
  box.classList.add("is-3d");
}
