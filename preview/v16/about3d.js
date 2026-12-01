// 소개 3D(v16): 예리 단발 머리 실루엣을 한 가지 재질로 된 조각 오브제처럼 소개 왼쪽 칸에 크게 띄운다.
// 색·눈코입 요철은 모두 버리고, 메시를 매끈하게 다듬어 단발+앞머리+얼굴 면+귀의 덩어리 실루엣만 남긴다.
// 아주 느리게 좌우로 ±15도만 돈다(마우스 따라 돌지 않음). 화면에 보일 때만 그린다.
// 재질 시안: ?mat=c 무광 크림(기본), a 프로스트 유리.
// 휴대폰·움직임 줄이기·?still·WebGL 실패면 같은 오브제를 찍어 둔 정지 이미지(img/about/yeri-toy.webp)만 보인다.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

const box = document.querySelector(".about__photo");
const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]still/.test(location.search);
const SMALL = matchMedia("(max-width: 760px)").matches;
const MAT = (location.search.match(/[?&]mat=([ac])/) || [, "c"])[1];
const GLB = new URL("img/about/yeri-toy.glb?v=6", import.meta.url).href;

if (box && !STILL && !SMALL) {
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); start().catch(e => console.warn("about3d", e)); } }, { rootMargin: "600px 0px" });
  io.observe(box);
}

function material() {
  const P = o => new THREE.MeshPhysicalMaterial(o);
  if (MAT === "c") // 무광 크림: 큰 면광으로 덩어리 음영이 확실히 지게
    return P({ color: 0xfff3bf, metalness: 0, roughness: 0.72, sheen: 0.35, sheenRoughness: 0.8, sheenColor: new THREE.Color(0xffffff), envMapIntensity: 0.45 });
  // 프로스트 유리: 안쪽 크림 기운 + 아주 약한 자체 빛(뒤가 검정인 귀가 까맣게 죽지 않게)
  return P({ color: 0xffffff, metalness: 0, roughness: 0.24, transmission: 1, thickness: 0.9, ior: 1.45,
    attenuationColor: new THREE.Color(0xfff6d4), attenuationDistance: 3.5, emissive: 0xfff3bf, emissiveIntensity: 0.07, specularIntensity: 0.7, envMapIntensity: 1.2 });
}

// 눈코입 요철을 지우는 스무딩: 같은 자리 점을 합쳐 이웃 평균으로 여러 번 다듬는다(Taubin, 부피가 줄지 않게 + - 번갈아)
function smooth(geo, iters, faceIters) {
  const src = geo.getAttribute("position"), f32 = new Float32Array(src.count * 3);   // 압축(정수)된 좌표를 실수로 풀어서 쓴다
  for (let i = 0; i < src.count; i++) { f32[i * 3] = src.getX(i); f32[i * 3 + 1] = src.getY(i); f32[i * 3 + 2] = src.getZ(i); }
  const g0 = new THREE.BufferGeometry(); g0.setAttribute("position", new THREE.BufferAttribute(f32, 3)); if (geo.index) g0.setIndex(geo.index);
  const g = mergeVertices(g0, 1e-4), pos = g.getAttribute("position"), idx = g.index.array, n = pos.count;
  const nb = Array.from({ length: n }, () => new Set());
  for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]]; nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
  const nbs = nb.map(s => [...s]); let p = Float32Array.from(pos.array);
  const step = (f, w) => { const q = new Float32Array(p.length);
    for (let v = 0; v < n; v++) { const L = nbs[v], k = L.length || 1, wf = f * (w ? w[v] : 1); let x = 0, y = 0, z = 0;
      for (const u of L) { x += p[u * 3]; y += p[u * 3 + 1]; z += p[u * 3 + 2]; }
      q[v * 3] = p[v * 3] + wf * (x / k - p[v * 3]); q[v * 3 + 1] = p[v * 3 + 1] + wf * (y / k - p[v * 3 + 1]); q[v * 3 + 2] = p[v * 3 + 2] + wf * (z / k - p[v * 3 + 2]); }
    p = q; };
  // 얼굴 앞면(앞머리 아래, 두 귀 사이, 앞쪽)만 아주 많이 다듬어 눈코입 불룩한 것을 평평한 얼굴 면으로 녹인다. 경계는 부드럽게 줄어듦
  g.computeBoundingBox(); const bb = g.boundingBox, sz = bb.getSize(new THREE.Vector3());
  const sm = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  const w = new Float32Array(n);
  for (let v = 0; v < n; v++) {
    const x = (p[v * 3] - (bb.min.x + bb.max.x) / 2) / sz.x, y = (p[v * 3 + 1] - bb.min.y) / sz.y, z = (p[v * 3 + 2] - bb.min.z) / sz.z;
    w[v] = sm(0.55, 0.7, z) * (1 - sm(0.27, 0.36, Math.abs(x))) * (1 - sm(0.54, 0.62, y)) * sm(0.04, 0.14, y);
  }
  for (let it = 0; it < faceIters; it++) step(0.6, w);
  for (let it = 0; it < iters * 2; it++) step(it % 2 ? -0.53 : 0.5);
  pos.array.set(p); pos.needsUpdate = true; g.computeVertexNormals(); return g;
}

// 단발 조각: 큰 머리카락 덩어리에서 일자 밑단(아래)과 얼굴 창(앞, 일자 앞머리 아래)을 잘라 내고, 안쪽 얼굴 덩어리가 창으로 드러나게 한다.
// 눈코입 없음. 잘린 면은 각을 살려 조각처럼 또렷하게
async function sculpt(mat) {
  const { Brush, Evaluator, SUBTRACTION } = await import("https://esm.sh/three-bvh-csg@0.0.17?external=three&bundle&deps=three-mesh-bvh@0.8.3");
  const ev = new Evaluator(); ev.attributes = ["position", "normal"];
  const brush = (geo, f) => { const m = new Brush(geo); f && f(m); m.updateMatrixWorld(); return m; };
  let hair = brush(new THREE.SphereGeometry(1, 128, 96), m => m.scale.set(1.08, 1, 1.02));
  hair = ev.evaluate(hair, brush(new THREE.BoxGeometry(4, 2, 4), m => m.position.y = -1.62), SUBTRACTION);            // 단발 일자 밑단 y=-0.62
  hair = ev.evaluate(hair, brush(new THREE.BoxGeometry(1.26, 1.6, 2), m => m.position.set(0, 0.26 - 0.8, 1.15)), SUBTRACTION); // 얼굴 창: 앞머리 끝선 y=0.26
  const G = new THREE.Group();
  const h = new THREE.Mesh(hair.geometry, mat); G.add(h);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.78, 128, 96), mat); face.position.set(0, -0.16, -0.02); face.scale.set(1, 1.06, 1); G.add(face);
  return G;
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

  // 큰 면광원 느낌(점 하이라이트 없이): 좌상단 큰 키 + 반대쪽 약한 림 + 낮은 바닥 반사로 덩어리 음영을 또렷하게
  scene.environmentIntensity = MAT === "c" ? 0.5 : 1.0;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x1c1915, MAT === "c" ? 0.35 : 0.8));
  const key = new THREE.DirectionalLight(0xffffff, MAT === "c" ? 2.4 : 0.9); key.position.set(-2.5, 3, 2.5); scene.add(key);
  // 앞머리·옆머리가 얼굴에 드리우는 부드러운 그림자로 덩어리 깊이를 만든다
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.bias = -0.0015; key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5, near: 0.5, far: 10 });
  const rim = new THREE.DirectionalLight(0xfff3bf, MAT === "c" ? 0.7 : 0.9); rim.position.set(2.2, 1, -2.5); scene.add(rim);

  // 형태: 기본은 단발 실루엣을 직접 빚은 조각(눈코입 없음). ?shape=mesh면 기존 GLB를 매끈하게 다듬은 것
  let model;
  if (/[?&]shape=mesh/.test(location.search)) {
    model = (await new GLTFLoader().loadAsync(GLB)).scene;
    model.traverse(o => { if (!o.isMesh) return; o.material.map?.dispose(); o.material.dispose(); o.material = material(); o.geometry = smooth(o.geometry, 10, 160); });
  } else model = await sculpt(material());
  model.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });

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
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }));
    halo.position.z = -1.2; scene.add(halo);
  }

  const cam = new THREE.PerspectiveCamera(22, 1, 0.1, 50);
  const fit = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    const vw = 2.47, vh = 2.06;   // 오브제 하나가 칸 가운데에(직전보다 15% 작게)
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
    pivot.rotation.y = -0.4 + Math.sin(t * 0.25) * 0.26;   // 왼쪽 3/4(약 23도) 기준으로 ±15도, 아주 느리게
    pivot.rotation.x = 0.1;   // 살짝 위에서 내려다봄
    pivot.position.y = Math.sin(t * 0.6) * 0.025;
    renderer.render(scene, cam);
  };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); }).observe(box);
  tick(performance.now());
  box.classList.add("is-3d");
}
