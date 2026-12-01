// 소개 3D(v16): 예리 단발 머리 실루엣을 한 가지 재질로 된 조각 오브제처럼 소개 왼쪽 칸에 크게 띄운다.
// 피부색·볼터치·흰자 같은 색은 버리고 형태만 쓴다. 눈·입은 색 지도를 얕은 요철로만 남긴다.
// 아주 느리게 좌우로 ±15도만 돈다(마우스 따라 돌지 않음). 화면에 보일 때만 그린다.
// 재질 시안: ?mat=a 반투명 유리(기본), b 크롬, c 무광 크림 도자.
// 휴대폰·움직임 줄이기·?still·WebGL 실패면 같은 오브제를 찍어 둔 정지 이미지(img/about/yeri-toy.webp)만 보인다.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

const box = document.querySelector(".about__photo");
const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]still/.test(location.search);
const SMALL = matchMedia("(max-width: 760px)").matches;
const MAT = (location.search.match(/[?&]mat=([abc])/) || [, "a"])[1];
const GLB = new URL("img/about/yeri-toy.glb?v=6", import.meta.url).href;

if (box && !STILL && !SMALL) {
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); start().catch(() => {}); } }, { rootMargin: "600px 0px" });
  io.observe(box);
}

function material(bump) {
  const P = o => new THREE.MeshPhysicalMaterial({ bumpMap: bump, ...o });
  if (MAT === "b") // 크롬: 표지 금속 글자와 같은 계열
    return P({ color: 0xdfe3ea, metalness: 1, roughness: 0.16, bumpScale: 0.5, envMapIntensity: 1.25 });
  if (MAT === "c") // 무광 크림 도자
    return P({ color: 0xfff3bf, metalness: 0, roughness: 0.78, bumpScale: 1.2, sheen: 0.5, sheenRoughness: 0.7, sheenColor: new THREE.Color(0xffffff), envMapIntensity: 0.9 });
  // 반투명 프로스트 유리: 안쪽에서 크림 기운이 은은하게
  return P({ color: 0xffffff, metalness: 0, roughness: 0.22, transmission: 1, thickness: 0.9, ior: 1.45,
    attenuationColor: new THREE.Color(0xfff6d4), attenuationDistance: 3.5, specularIntensity: 0.7, bumpScale: 0.6, envMapIntensity: 1.2 });
}

async function start() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);
  const cv = renderer.domElement; cv.className = "about__3d"; cv.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();

  // 큰 면광원 느낌: 위앞 넓은 확산광 + 뒤 부드러운 테두리(점 하이라이트 없이)
  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2622, 0.8));
  const key = new THREE.DirectionalLight(0xffffff, 0.9); key.position.set(0.8, 2.5, 3); scene.add(key);
  const rim = new THREE.DirectionalLight(0xfff3bf, 0.9); rim.position.set(-1.5, 1.5, -3); scene.add(rim);

  const gltf = await new GLTFLoader().loadAsync(GLB);
  const model = gltf.scene;
  model.traverse(o => {
    if (!o.isMesh) return;
    const m = o.material, t = m.map;
    if (t) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
    o.material = material(t); m.dispose();
    o.geometry = toCreasedNormals(o.geometry, Math.PI / 3);
  });

  // 크기 맞추기: 머리 높이 1, 가운데 = 원점
  const b = new THREE.Box3().setFromObject(model), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
  const k = 1 / s.y; model.scale.setScalar(k); model.position.set(-c.x * k, -c.y * k, -c.z * k);
  const pivot = new THREE.Group(); pivot.add(model); scene.add(pivot);

  // 유리 시안: 검정 배경에선 유리가 비칠 게 없어 탁해 보인다. 머리 뒤에 가장자리가 검정으로 사라지는 크림 빛 원판을 두어
  // 유리 너머로 크림 기운이 굴절되어 보이게 한다(원판 가장자리는 페이지 검정과 같아 경계가 안 보임)
  if (MAT === "a") {
    const g = document.createElement("canvas"); g.width = g.height = 256;
    const x = g.getContext("2d"), r = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, "#fffbe9"); r.addColorStop(0.3, "#d8d2b8"); r.addColorStop(0.62, "#24221c"); r.addColorStop(0.8, "#000");
    x.fillStyle = r; x.fillRect(0, 0, 256, 256);
    const tx = new THREE.CanvasTexture(g); tx.colorSpace = THREE.SRGBColorSpace;
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }));
    halo.position.z = -1.2; scene.add(halo);
  }

  const cam = new THREE.PerspectiveCamera(22, 1, 0.1, 50);
  const fit = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    const vw = 2.1, vh = 1.75;   // 오브제 하나가 칸 가운데를 크게 차지하도록
    const tf = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const d = Math.max(vh / 2 / tf, vw / 2 / (tf * cam.aspect));
    cam.position.set(0, 0.04, d); cam.lookAt(0, -0.02, 0); cam.updateProjectionMatrix();
  };
  box.appendChild(cv); fit();
  new ResizeObserver(fit).observe(cv);

  let on = false, raf = 0, t0 = performance.now();
  const tick = now => {
    raf = on ? requestAnimationFrame(tick) : 0;
    const t = (now - t0) / 1000;
    pivot.rotation.y = -0.2 + Math.sin(t * 0.25) * 0.26;   // ±15도, 아주 느리게
    pivot.position.y = Math.sin(t * 0.6) * 0.025;
    renderer.render(scene, cam);
  };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); }).observe(box);
  tick(performance.now());
  box.classList.add("is-3d");
}
