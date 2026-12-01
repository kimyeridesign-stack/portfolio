// 표지 3D 글자(v16): K·I·M / Y·E·R·I 일곱 글자를 질감이 확실히 다른 재질로 띄운다.
// K 맑은 유리(굴절·분산), I 헤어라인 브러시 금속, M 오렌지 젤리(반투명), Y 분홍 털, E 코발트 벨벳, R 홀로그램 호일, I 라벤더 무광 고무.
// 처음엔 화면 아래에서 풍선처럼 하나씩 떠올라 하늘 곳곳에 자리 잡고, 느리게 둥실 떠다니며 기운다. 큰 글자(DESIGN PORTFOLIO, 클라이언트 줄)는 피해 다닌다.
// 마우스가 가까이 오면 밀려나고, 잡아서 던질 수 있다(손가락도: 글자를 짚었을 때만 화면 스크롤을 막는다).
// 큰 흰 글자는 WebGL 안에 다시 그려 유리 글자가 굴절해 보이게 한다. 스크롤로 내용이 덮어 올라오면 글자들이 속도를 달리해 위로 흩어진다.
// 스크롤 연동: window.__cover3d.setScroll(p) (p: 0 = 표지 그대로, 1 = 내용이 표지를 다 덮음)
// ?still 이나 움직임 줄이기 설정이면 정해진 자세 한 장만 그린다. WebGL이 안 되거나 글꼴을 못 불러오면 원래 DOM 표지 그대로.
// 글자 모양: Titan One(SIL OFL, fonts/OFL.txt)
import * as THREE from "three";
import { TTFLoader } from "three/addons/loaders/TTFLoader.js";
import { Font } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]still/.test(location.search);
const FONT_URL = new URL("fonts/TitanOne-Regular.ttf", import.meta.url).href;

/* ───── 공통 ───── */
let fontP;
const loadFont = () => fontP || (fontP = new Promise((res, rej) => new TTFLoader().load(FONT_URL, j => res(new Font(j)), undefined, rej)));
const geoCache = {};
function letterGeo(font, ch) {
  if (geoCache[ch]) return geoCache[ch];
  let g = new TextGeometry(ch, { font, size: 1, depth: 0.36, curveSegments: 16, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.06, bevelOffset: 0, bevelSegments: 8 });
  g = toCreasedNormals(g, Math.PI / 3);              // 둥근 모서리는 매끈하게, 앞면과 옆면 사이 꺾임만 남긴다
  g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-c.x, -c.y, -c.z);
  g.computeBoundingBox(); g.computeBoundingSphere();
  return (geoCache[ch] = g);
}
/* 스튜디오 조명 반사판: 회색 방 + 분홍·하늘·노랑·연두 판. 금속이 풍부하게 비치도록 */
function makeEnv(renderer) {
  const room = new RoomEnvironment();
  const panel = (rgb, w, h, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...rgb), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 2, 0); room.add(m); };
  panel([9, 1.6, 4.5], 5, 6, [-8, 3, 4]);
  panel([1, 4.5, 9], 5, 6, [8, 2, 3]);
  panel([9, 6.5, 2], 9, 2.5, [0, 9, -2]);
  panel([3, 8, 1.4], 4, 3, [3, -4, 7]);
  panel([7, 7, 7], 7, 1.2, [-2, 6, 8]);
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(room, 0.035).texture; pm.dispose(); return t;
}
const RIM_V = `varying vec3 vN; varying vec3 vV;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const RIM_F = `uniform vec3 uC; uniform float uG; uniform float uP; uniform float uHolo; varying vec3 vN; varying vec3 vV;
vec3 pal(float t){ return 0.5 + 0.5 * cos(6.2832 * (t + vec3(0.0, 0.33, 0.67))); }
void main(){ vec3 n = normalize(vN); float f = pow(1.0 - abs(dot(n, normalize(vV))), uP);
  vec3 c = mix(uC, pal(f * 0.9 + n.y * 0.35 + n.x * 0.2), uHolo);
  gl_FragColor = vec4(c * f * uG, 1.0); }`;
function rimMat(color, gain, power, holo) {
  return new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Color(color) }, uG: { value: gain }, uP: { value: power }, uHolo: { value: holo ? 1 : 0 } },
    vertexShader: RIM_V, fragmentShader: RIM_F, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthFunc: THREE.LessEqualDepth });
}
/* 털: 같은 글자 모양을 법선 방향으로 조금씩 부풀린 껍질 28장(한 번에 그림). 껍질마다 점무늬 구멍을 뚫어 가닥처럼 보이게 */
const FUR_V = `uniform float uLen; uniform float uN; uniform float uT; uniform float uDen;
varying float vH; varying vec3 vP; varying vec3 vN; varying vec3 vV;
void main(){
  float h = (float(gl_InstanceID) + 1.0) / uN;
  vec3 p = position + normal * uLen * h;
  p.y -= 0.35 * uLen * h * h;
  p.x += 0.25 * uLen * h * h * sin(uT * 1.3 + position.y * 4.0);
  vH = h; vP = position * uDen;
  vec4 mv = modelViewMatrix * vec4(p, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz;
  gl_Position = projectionMatrix * mv; }`;
const FUR_F = `uniform vec3 cRoot; uniform vec3 cMid; uniform vec3 cTip;
varying float vH; varying vec3 vP; varying vec3 vN; varying vec3 vV;
float hash(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
void main(){
  vec3 c = floor(vP), f = fract(vP);
  float r = hash(c);
  vec3 o = vec3(hash(c + 11.0), hash(c + 23.0), hash(c + 37.0)) * 0.5 + 0.25;
  float th = 0.62 * (1.0 - vH * 0.8);
  if (length(f - o) > th || r * 1.08 < vH) discard;
  vec3 col = mix(cRoot, mix(cMid, cTip, smoothstep(0.45, 1.0, vH)), smoothstep(0.0, 0.5, vH));
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.35, 0.75, 0.6));
  float dif = 0.5 + 0.5 * max(dot(n, l), 0.0);
  float rim = pow(1.0 - max(dot(n, v), 0.0), 2.0);
  col = col * dif * (0.3 + 0.7 * vH) + rim * cTip * vH * 0.55;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
function furGroup(geo) {
  const N = 28, u = { uLen: { value: 0.05 }, uN: { value: N }, uT: { value: 0 }, uDen: { value: 95 },
    cRoot: { value: new THREE.Color(0xc23d76) }, cMid: { value: new THREE.Color(0xff92c2) }, cTip: { value: new THREE.Color(0xffe3f0) } };
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xd8558f, roughness: 1 })));
  const shells = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: FUR_V, fragmentShader: FUR_F }), N);
  shells.frustumCulled = false; g.add(shells);
  g.userData.tick = t => { u.uT.value = t; };
  return g;
}
/* 재질용 캔버스 무늬 */
function canvasTex(w, h, draw, rep) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); t.anisotropy = 8; return t;
}
let texCache = null;
function texes() {
  if (texCache) return texCache;
  /* 헤어라인: 가로로 가는 결 */
  const brush = canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = "#808080"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const y = Math.random() * h, v = 90 + Math.random() * 90 | 0; x.strokeStyle = `rgba(${v},${v},${v},${0.25 + Math.random() * 0.4})`; x.lineWidth = 0.4 + Math.random() * 1.2; x.beginPath(); x.moveTo(Math.random() * w - w * 0.5, y); x.lineTo(Math.random() * w + w * 0.5, y + (Math.random() - 0.5) * 2); x.stroke(); }
  }, [3, 3]);
  /* 홀로그램 호일: 비스듬한 무지개 띠 + 잔 회절 줄 */
  const holo = canvasTex(1024, 1024, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h);
    const hs = [0, 40, 70, 130, 190, 230, 280, 320, 360, 40, 130, 230, 320];
    hs.forEach((hh, i) => g.addColorStop(i / (hs.length - 1), `hsl(${hh},85%,72%)`));
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = "overlay";
    for (let i = 0; i < 220; i++) { const p = i / 220 * w * 2 - w * 0.5; x.strokeStyle = `hsla(${(i * 37) % 360},100%,${50 + (i % 3) * 15}%,0.35)`; x.lineWidth = 2 + (i % 4); x.beginPath(); x.moveTo(p, 0); x.lineTo(p - w * 0.6, h); x.stroke(); }
    x.globalCompositeOperation = "source-over";
  }, [1.4, 1.4]);
  /* 벨벳·고무 결: 잔 노이즈 */
  const noise = canvasTex(256, 256, (x, w, h) => {
    const d = x.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = 110 + Math.random() * 80; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0);
  }, [6, 6]);
  return (texCache = { brush, holo, noise });
}
/* 글자마다 다른 재질 */
function letterObj(geo, kind) {
  const P = o => new THREE.MeshPhysicalMaterial(o);
  const g = new THREE.Group();
  if (kind === "fur") return furGroup(geo);
  const T = texes();
  const M = {
    glass: () => P({ color: 0xf2fbff, emissive: 0x0c1c2a, transmission: 1, thickness: 1.4, roughness: 0.04, ior: 2.0, dispersion: 10, attenuationColor: new THREE.Color(0xbfe8ff), attenuationDistance: 2.4, iridescence: 0.55, iridescenceIOR: 1.4, iridescenceThicknessRange: [200, 700], clearcoat: 1, clearcoatRoughness: 0.02, specularIntensity: 1, envMapIntensity: 4.5 }),
    brushed: () => P({ color: 0xe9e3d8, metalness: 1, roughness: 0.42, roughnessMap: T.brush, anisotropy: 1, anisotropyRotation: 0, bumpMap: T.brush, bumpScale: 1.4, envMapIntensity: 1.6 }),
    jelly: () => P({ color: 0xff8a3d, emissive: 0xb02a00, emissiveIntensity: 0.55, transmission: 0.7, thickness: 1.2, roughness: 0.14, ior: 1.38, attenuationColor: new THREE.Color(0xff5a00), attenuationDistance: 0.9, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.5 }),
    velvet: () => P({ color: 0x0c1f86, roughness: 1, roughnessMap: T.noise, metalness: 0, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color(0x7d9bff), bumpMap: T.noise, bumpScale: 0.5, envMapIntensity: 0.3 }),
    holo: () => P({ color: 0xffffff, map: T.holo, metalness: 1, roughness: 0.12, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [200, 900], clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.7 }),
    rubber: () => P({ color: 0xb7a2ff, roughness: 0.68, roughnessMap: T.noise, metalness: 0, clearcoat: 0.15, clearcoatRoughness: 0.6, bumpMap: T.noise, bumpScale: 0.15, envMapIntensity: 0.8 })
  };
  const m = M[kind](); if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
  g.add(new THREE.Mesh(geo, m));
  if (kind === "glass") g.add(new THREE.Mesh(geo, rimMat(0xffffff, 0.95, 1.7, true)));     // 검은 배경에서도 윤곽이 읽히게 가는 무지갯빛 테
  if (kind === "holo") g.add(new THREE.Mesh(geo, rimMat(0xffffff, 0.45, 2.0, true)));
  if (kind === "jelly") g.add(new THREE.Mesh(geo, rimMat(0xffc27a, 0.6, 1.8, false)));    // 젤리 속에서 빛이 번지는 가장자리
  if (kind === "velvet") g.add(new THREE.Mesh(geo, rimMat(0x8fa9ff, 0.85, 1.4, false)));   // 벨벳 특유의 가장자리 솜털 빛
  return g;
}
function newRenderer() {
  let r; try { r = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" }); } catch (e) { return null; }
  if (!r.getContext()) return null;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.0;
  return r;
}
function lights(scene) {
  scene.add(new THREE.HemisphereLight(0xffffff, 0x221a2a, 0.35));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-4, 6, 8); scene.add(key);
  const pink = new THREE.DirectionalLight(0xff6fb5, 1.4); pink.position.set(6, -2, -3); scene.add(pink);
  const cyan = new THREE.DirectionalLight(0x6fd6ff, 1.1); cyan.position.set(-7, -1, 2); scene.add(cyan);
}

/* ───── 표지 ───── */
const cover = document.querySelector(".cover");
const TXT = [".cover__ttl", ".cover__cl"];
function lines(el) {
  const out = [], cs = getComputedStyle(el), up = cs.textTransform === "uppercase";
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange();
  let cur = null, n;
  while ((n = w.nextNode())) {
    for (let i = 0; i < n.length; i++) {
      const ch = n.data[i]; r.setStart(n, i); r.setEnd(n, i + 1);
      const b = r.getClientRects()[0]; if (!b || !b.width) continue;
      if (!cur || Math.abs(b.top - cur.top) > b.height * 0.5) { cur = { top: b.top, h: b.height, ch: [] }; out.push(cur); }
      cur.ch.push({ c: up ? ch.toUpperCase() : ch, l: b.left, r: b.right });
    }
  }
  return out.map(L => {
    while (L.ch.length && /\s/.test(L.ch[0].c)) L.ch.shift();
    while (L.ch.length && /\s/.test(L.ch[L.ch.length - 1].c)) L.ch.pop();
    return L.ch.length ? { text: L.ch.map(c => c.c).join(""), l: L.ch[0].l, r: L.ch[L.ch.length - 1].r, top: L.top, h: L.h, cs } : null;
  }).filter(Boolean);
}
/* 표지 배경색 위에 큰 글자를 그린다(불투명: 유리 글자가 이 판을 굴절해 보여 준다). 색은 표지의 계산된 색 */
function paintText(cv, dpr, R) {
  const W = Math.round(R.width), H = Math.round(R.height);
  cv.width = W * dpr; cv.height = H * dpr;
  const x = cv.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.fillStyle = getComputedStyle(cover).backgroundColor; x.fillRect(0, 0, W, H);
  /* 글자색은 표지 글자색으로. DOM 글자는 3D가 뜬 뒤 투명으로 감추므로, 다시 그릴 때(창 크기 변경 등) 그 투명색을 읽으면 제목이 사라진다(예리 12/01) */
  const INK = getComputedStyle(cover).color;
  for (const sel of TXT) {
    const el = cover.querySelector(sel); if (!el) continue;
    for (const L of lines(el)) {
      x.font = `${L.cs.fontWeight} ${L.cs.fontSize} ${L.cs.fontFamily}`;
      try { x.letterSpacing = L.cs.letterSpacing; } catch (e) {}
      x.fillStyle = INK; x.textBaseline = "alphabetic";
      const m = x.measureText(L.text), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent;
      const sx = (L.r - L.l) / m.width, by = L.top - R.top + L.h * a / (a + d);
      x.save(); x.translate(L.l - R.left, by); x.scale(sx, 1); x.fillText(L.text, 0, 0); x.restore();
    }
  }
}
/* 자리: x, y는 표지 가로·세로 비율, h는 글자 높이(표지 높이 비율), z 깊이, r 기본 기울기, k 스크롤 때 흩어지는 빠르기.
   큰 글자 자리를 비워 두고 하늘 곳곳(위 띠, 양옆, 아래)에 크기를 달리해 흩어 놓는다. 혹시 겹치면 fit()이 글자 밖으로 밀어낸다 */
const LETTERS = [["K", "glass"], ["I", "brushed"], ["M", "jelly"], ["Y", "fur"], ["E", "velvet"], ["R", "holo"], ["I", "rubber"]];
const LAYOUT_D = [
  { x: 0.095, y: 0.35, h: 0.18, z: 0.8, r: [0.1, 0.42, -0.14], k: 1.2 },
  { x: 0.255, y: 0.19, h: 0.13, z: -0.4, r: [0.06, -0.5, 0.22], k: 1.8 },
  { x: 0.835, y: 0.3, h: 0.16, z: 0.6, r: [0.12, -0.38, 0.1], k: 1.0 },
  { x: 0.575, y: 0.885, h: 0.15, z: 1.0, r: [-0.1, 0.3, 0.12], k: 1.5 },
  { x: 0.905, y: 0.53, h: 0.12, z: -0.2, r: [0.16, -0.34, -0.16], k: 2.1 },
  { x: 0.745, y: 0.9, h: 0.13, z: 0.4, r: [-0.12, -0.32, -0.08], k: 1.3 },
  { x: 0.6, y: 0.17, h: 0.11, z: -0.7, r: [0.1, 0.55, -0.26], k: 1.9 }
];
const LAYOUT_M = [
  { x: 0.17, y: 0.18, h: 0.085, z: 0.8, r: [0.1, 0.42, -0.14], k: 1.2 },
  { x: 0.42, y: 0.15, h: 0.07, z: -0.4, r: [0.06, -0.5, 0.22], k: 1.8 },
  { x: 0.78, y: 0.19, h: 0.08, z: 0.6, r: [0.12, -0.38, 0.1], k: 1.0 },
  { x: 0.2, y: 0.71, h: 0.08, z: 1.0, r: [-0.1, 0.3, 0.12], k: 1.5 },
  { x: 0.45, y: 0.745, h: 0.06, z: -0.2, r: [0.16, -0.34, -0.16], k: 2.1 },
  { x: 0.68, y: 0.715, h: 0.072, z: 0.4, r: [-0.12, -0.32, -0.08], k: 1.3 },
  { x: 0.87, y: 0.755, h: 0.065, z: -0.7, r: [0.1, 0.55, -0.26], k: 1.9 }
];

function initCover(font) {
  if (!cover) return;
  const renderer = newRenderer(); if (!renderer) return;
  const dpr = renderer.getPixelRatio();
  const el = renderer.domElement; el.className = "cover__gl"; el.setAttribute("aria-hidden", "true");
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(getComputedStyle(cover).backgroundColor);
  scene.environment = makeEnv(renderer);
  lights(scene);
  const CZ = 20, cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100); cam.position.z = CZ;
  const tc = document.createElement("canvas"), tex = new THREE.CanvasTexture(tc);
  tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  const TZ = -4, txt = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  txt.position.z = TZ; scene.add(txt);

  const L = LETTERS.map(([ch, kind], i) => {
    const geo = letterGeo(font, ch), g = letterObj(geo, kind); scene.add(g);
    const bb = geo.boundingBox;
    return { g, i, gh: bb.max.y - bb.min.y, ga: (bb.max.x - bb.min.x) / (bb.max.y - bb.min.y), s: null, home: [0, 0], pos: [0, 0], vel: [0, 0], rp: 0, born: STILL ? 1 : 0, ph: i * 1.37 + 0.4, spin: 0, hp: 0 };
  });
  let W = 0, H = 0, top = 0, gut = 20, mobile = null, txtScale = [1, 1], boxes = [];
  /* (x, y) 중심, 반폭 hw·반높이 hh인 글자가 글자 상자와 겹치면 가장 짧은 쪽으로 빼낸 자리를 돌려준다 */
  const outOf = (x, y, hw, hh) => {
    for (const b of boxes) {
      if (x + hw < b[0] || x - hw > b[2] || y + hh < b[1] || y - hh > b[3]) continue;
      const c = [[b[0] - hw - x, 0], [b[2] + hw - x, 0], [0, b[1] - hh - y], [0, b[3] + hh - y]];
      c.sort((p, q) => Math.abs(p[0] + p[1]) - Math.abs(q[0] + q[1]));
      return [x + c[0][0], y + c[0][1]];
    }
    return null;
  };
  const wppAt = z => 2 * Math.tan(cam.fov * Math.PI / 360) * (CZ - z) / H;
  function fit() {
    const R = cover.getBoundingClientRect(); W = Math.round(R.width); H = Math.round(R.height);
    paintText(tc, dpr, R); tex.needsUpdate = true;
    renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    const vh = 2 * Math.tan(cam.fov * Math.PI / 360) * (CZ - TZ); txtScale = [vh * cam.aspect, vh]; txt.scale.set(txtScale[0], txtScale[1], 1);
    mobile = W < 760; gut = parseFloat(getComputedStyle(cover).paddingLeft) || 20;
    const nav = cover.querySelector(".cover__strip") || cover.querySelector(".cover__nav"); top = nav ? nav.getBoundingClientRect().bottom - R.top + 8 : 90;
    /* 피해 다닐 글자 상자(표지 좌표). 큰 제목·클라이언트 줄·아래 소개글 */
    const pad = mobile ? 6 : 14;
    boxes = [];
    for (const sel of TXT) { const e = cover.querySelector(sel); if (e) for (const ln of lines(e)) boxes.push([ln.l - R.left - pad, ln.top - R.top - pad * 0.5, ln.r - R.left + pad, ln.top - R.top + ln.h + pad * 0.5]); }
    const ds = cover.querySelector(".cover__ds"); if (ds) { const b = ds.getBoundingClientRect(); boxes.push([b.left - R.left - pad, b.top - R.top - pad, b.right - R.left + pad, b.bottom - R.top + pad]); }
    const LAY = mobile ? LAYOUT_M : LAYOUT_D;
    L.forEach((o, i) => {
      o.s = LAY[i]; o.hp = o.s.h * H; o.hw = 0.5 * o.hp * o.ga; o.rp = 0.5 * o.hp * Math.max(1, o.ga);
      let hx = o.s.x * W, hy = o.s.y * H;
      for (let it = 0; it < 6; it++) { const p = outOf(hx, hy, o.hw * 1.25, o.hp * 0.68); if (!p) break; hx = p[0]; hy = p[1]; }
      o.home = [hx, hy];
      if (o.born && !o.drag) { o.pos = o.home.slice(); }
    });
  }

  /* 포인터 */
  const P = { x: -1e4, y: -1e4, on: false, drag: null, off: [0, 0], hist: [], lean: [0, 0] };
  const local = e => { const r = cover.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const shown = o => [o.pos[0] + (o.scx || 0), o.pos[1] + (o.scy || 0)];
  const pick = (x, y) => { let best = null, bd = 1e9; for (const o of L) { if (!o.born) continue; const p = shown(o), d = Math.hypot(p[0] - x, p[1] - y); if (d < o.hp * 0.55 && d < bd) { bd = d; best = o; } } return best; };
  const grab = (x, y, id) => {
    if (sc > 0.15) return false;
    const o = pick(x, y); if (!o) return false;
    P.drag = o; o.drag = true; P.id = id; P.off = [o.pos[0] - x, o.pos[1] - y]; P.hist = [[performance.now(), x, y]]; return true;
  };
  const move = (x, y) => { P.x = x; P.y = y; P.on = true; if (P.drag) { P.hist.push([performance.now(), x, y]); if (P.hist.length > 6) P.hist.shift(); } };
  const release = () => {
    const o = P.drag; if (!o) return; P.drag = null; o.drag = false; cover.style.cursor = "";
    const h = P.hist; if (h.length > 1) { const a = h[0], b = h[h.length - 1], dt = Math.max(0.016, (b[0] - a[0]) / 1000); o.vel = [(b[1] - a[1]) / dt, (b[2] - a[2]) / dt]; const s = Math.hypot(...o.vel), mx = 2600; if (s > mx) o.vel = o.vel.map(v => v * mx / s); o.spin += o.vel[0] * 0.0012; }
  };
  if (!STILL) {
    cover.addEventListener("pointermove", e => {
      if (e.pointerType === "touch") return;
      const [x, y] = local(e); move(x, y);
      P.lean = [x / W - 0.5, y / H - 0.5];
      if (!P.drag) cover.style.cursor = pick(x, y) ? "grab" : "";
    });
    cover.addEventListener("pointerleave", () => { P.on = false; });
    cover.addEventListener("pointerdown", e => {
      if (e.pointerType === "touch" || e.button !== 0) return;
      const [x, y] = local(e); if (grab(x, y, e.pointerId)) { e.preventDefault(); cover.style.cursor = "grabbing"; try { cover.setPointerCapture(e.pointerId); } catch (x) {} }
    });
    cover.addEventListener("pointerup", release); cover.addEventListener("pointercancel", release);
    /* 손가락: 글자를 짚었을 때만 스크롤을 막는다 */
    cover.addEventListener("touchstart", e => { const t = e.changedTouches[0], [x, y] = local(t); if (grab(x, y, "t")) { e.preventDefault(); move(x, y); } }, { passive: false });
    cover.addEventListener("touchmove", e => { if (!P.drag) return; e.preventDefault(); const [x, y] = local(e.changedTouches[0]); move(x, y); }, { passive: false });
    cover.addEventListener("touchend", () => { release(); P.on = false; }); cover.addEventListener("touchcancel", () => { release(); P.on = false; });
  }

  let scroll = 0, sc = 0, lean = [0, 0], dirty = true;
  const ORDER = [0, 4, 2, 5, 1, 6, 3];   // 떠오르는 순서(왼쪽부터 차례로가 아니라 섞어서)
  function step(t, dt) {
    for (const o of L) {
      /* 둥실: 서로 다른 느린 주기를 겹쳐 하늘에 뜬 풍선처럼 천천히 떠돈다 */
      const dx = (Math.sin(t * 0.19 + o.ph) * 0.16 + Math.sin(t * 0.11 + o.ph * 2.3) * 0.08) * o.hp;
      const dy = (Math.cos(t * 0.16 + o.ph * 1.3) * 0.15 + Math.sin(t * 0.27 + o.ph * 0.7) * 0.05) * o.hp;
      if (!o.born) {                                     // 화면 아래에서 하나씩 둥실 떠오른다
        const k = Math.max(0, Math.min(1, (t - 0.2 - ORDER[o.i] * 0.22) / 2.6)), e = 1 - Math.pow(1 - k, 4);
        const sx = o.home[0] + (o.i % 2 ? 1 : -1) * o.hp * 0.4, sy = H + o.hp * 1.2 + (o.home[1] / H) * H * 0.35;
        o.pos = [sx + (o.home[0] + dx - sx) * e, sy + (o.home[1] + dy - sy) * e];
        o.fly = 1 - e;
        if (k >= 1) { o.born = 1; o.fly = 0; }
        continue;
      }
      if (o.drag) {
        const nx = P.x + P.off[0], ny = P.y + P.off[1];
        o.vel = [(nx - o.pos[0]) / Math.max(dt, 0.008), (ny - o.pos[1]) / Math.max(dt, 0.008)]; o.pos = [nx, ny];
      } else {
        const ax = (o.home[0] + dx - o.pos[0]) * 1.1 - o.vel[0] * 1.5, ay = (o.home[1] + dy - o.pos[1]) * 1.1 - o.vel[1] * 1.5;
        o.vel[0] += ax * dt; o.vel[1] += ay * dt;
        if (P.on && !P.drag) {                            // 가까운 포인터에서 밀려난다
          const ddx = o.pos[0] - P.x, ddy = o.pos[1] - P.y, l = Math.hypot(ddx, ddy), rr = o.rp + 70;
          if (l < rr && l > 1e-3) { const f = (rr - l) / l * 9 * dt; o.vel[0] += ddx * f; o.vel[1] += ddy * f; }
        }
        const out = outOf(o.pos[0], o.pos[1], o.hw, o.hp * 0.5);   // 큰 글자 위로 올라가면 살살 밀어낸다
        if (out) { o.vel[0] += (out[0] - o.pos[0]) * 6 * dt; o.vel[1] += (out[1] - o.pos[1]) * 6 * dt; }
        o.pos[0] += o.vel[0] * dt; o.pos[1] += o.vel[1] * dt;
      }
      const bx0 = gut + o.rp * 0.6, bx1 = W - gut - o.rp * 0.6, by0 = top + o.hp * 0.45, by1 = H - o.hp * 0.45;
      if (o.pos[0] < bx0) { o.pos[0] = bx0; o.vel[0] = Math.abs(o.vel[0]) * 0.5; } if (o.pos[0] > bx1) { o.pos[0] = bx1; o.vel[0] = -Math.abs(o.vel[0]) * 0.5; }
      if (o.pos[1] < by0) { o.pos[1] = by0; o.vel[1] = Math.abs(o.vel[1]) * 0.5; } if (o.pos[1] > by1) { o.pos[1] = by1; o.vel[1] = -Math.abs(o.vel[1]) * 0.5; }
      o.spin *= Math.pow(0.25, dt);
    }
    /* 부드러운 충돌: 너무 가까우면 서로 밀어낸다 */
    for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) {
      const A = L[a], B = L[b]; if (!A.born || !B.born) continue;
      const dx = B.pos[0] - A.pos[0], dy = B.pos[1] - A.pos[1], l = Math.hypot(dx, dy) || 1e-3, rr = (A.rp + B.rp) * 0.72;
      if (l < rr) { const k = (rr - l) / l * 6 * dt; if (!A.drag) { A.vel[0] -= dx * k; A.vel[1] -= dy * k; } if (!B.drag) { B.vel[0] += dx * k; B.vel[1] += dy * k; } }
    }
  }
  function place(t) {
    lean[0] += (P.lean[0] - lean[0]) * 0.06; lean[1] += (P.lean[1] - lean[1]) * 0.06;
    for (const o of L) {
      const s = o.s, k = s.k;
      o.scx = sc * (o.home[0] - W / 2) * 0.25 * k; o.scy = -sc * H * (0.55 + 0.35 * k);      // 스크롤: 속도를 달리해 위로 흩어진다
      const x = o.pos[0] + o.scx, y = o.pos[1] + o.scy, z = s.z + sc * 3 * (k - 1.4), wpp = wppAt(z);
      o.g.position.set((x - W / 2) * wpp, (H / 2 - y) * wpp, z);
      const sz = o.hp * wpp / o.gh * (1 - (o.fly || 0) * 0.25); o.g.scale.setScalar(sz);
      const fly = o.fly || 0, bob = STILL ? 0 : 1;
      o.g.rotation.set(
        s.r[0] + bob * Math.sin(t * 0.21 + o.ph) * 0.16 - o.vel[1] * 0.0004 + lean[1] * 0.35 + fly * 0.5 + sc * k * 0.9,
        s.r[1] + bob * Math.sin(t * 0.17 + o.ph * 1.7) * 0.38 + o.vel[0] * 0.0005 + lean[0] * 0.6 - fly * 1.1 + sc * k * 1.3,
        s.r[2] + bob * Math.sin(t * 0.14 + o.ph) * 0.1 + o.spin + fly * Math.sin(t * 2.2 + o.ph) * 0.25);
      if (o.g.userData.tick) o.g.userData.tick(t);
    }
    txt.scale.set(txtScale[0] * (1 - 0.06 * sc), txtScale[1] * (1 - 0.06 * sc), 1);
    txt.position.y = sc * H * wppAt(TZ) * 0.08;
  }
  try { fit(); place(1.2); renderer.render(scene, cam); } catch (e) { console.warn(e); renderer.dispose(); return; }
  cover.prepend(el); cover.classList.add("has-gl");   // 첫 장면이 그려진 뒤에만 DOM 글자를 감춘다

  window.__cover3d = { setScroll(p) { scroll = Math.max(0, Math.min(1, p)); dirty = true; } };
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { fit(); dirty = true; }, 120); });
  /* 표지는 sticky라 늘 화면 안에 있다고 잡히므로, 바로 다음 구역이 표지를 다 덮으면 그리기를 멈춘다 */
  const nx = cover.nextElementSibling, t0 = performance.now(); let last = t0;
  (function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    if (document.hidden || (nx && nx.getBoundingClientRect().top <= 0)) return;
    if (STILL) { if (dirty) { sc = scroll; place(1.2); renderer.render(scene, cam); dirty = false; } return; }
    sc += (scroll - sc) * 0.14;
    const t = (now - t0) / 1000; step(t, dt); place(t); renderer.render(scene, cam);
  })(t0);
}

async function init() {
  try { await document.fonts.ready; } catch (e) {}
  let font; try { font = await loadFont(); } catch (e) { console.warn("cover3d: font", e); return; }
  initCover(font);
}
init();
