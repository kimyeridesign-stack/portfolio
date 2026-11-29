// 표지 3D 글자(v16): K·I·M / Y·E·R·I 일곱 글자를 서로 다른 재질(파란 액체 크롬, 금, 무지갯빛 유리, 분홍 털, 크림 도자기, 빨간 사탕 플라스틱, 진주)로 띄운다.
// 처음엔 화면 밖에서 날아와 자리 잡고, 천천히 떠다니며 돈다. 마우스가 가까이 오면 밀려나고, 잡아서 던질 수 있다(손가락도: 글자를 짚었을 때만 화면 스크롤을 막는다).
// 큰 흰 글자(DESIGN PORTFOLIO)는 WebGL 안에 다시 그려 유리 글자가 굴절해 보이게 한다. 스크롤로 내용이 덮어 올라오면 글자들이 속도를 달리해 위로 흩어진다.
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
/* 글자마다 다른 재질 */
function letterObj(geo, kind) {
  const P = o => new THREE.MeshPhysicalMaterial(o);
  const g = new THREE.Group();
  if (kind === "fur") return furGroup(geo);
  const M = {
    chrome: P({ color: 0x2a62ff, metalness: 1, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.7 }),
    gold: P({ color: 0xffc640, metalness: 1, roughness: 0.16, clearcoat: 0.6, clearcoatRoughness: 0.06, envMapIntensity: 1.6 }),
    glass: P({ color: 0xeaf6ff, transmission: 1, thickness: 0.9, attenuationColor: new THREE.Color(0x9fdcff), attenuationDistance: 1.2, roughness: 0.03, ior: 1.45, dispersion: 6, iridescence: 1, iridescenceIOR: 1.5, iridescenceThicknessRange: [180, 820], clearcoat: 1, envMapIntensity: 1.8 }),
    ceramic: P({ color: 0xf6eddb, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.1 }),
    candy: P({ color: 0xff1430, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.3 }),
    pearl: P({ color: 0xf3e6ff, metalness: 0.35, roughness: 0.22, iridescence: 1, iridescenceIOR: 1.8, iridescenceThicknessRange: [280, 720], sheen: 1, sheenColor: new THREE.Color(0xff9ad5), clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.5 })
  };
  g.add(new THREE.Mesh(geo, M[kind]));
  if (kind === "chrome") g.add(new THREE.Mesh(geo, rimMat(0xb8ff2e, 1.25, 2.6, false)));   // 연두 테
  if (kind === "glass") g.add(new THREE.Mesh(geo, rimMat(0xffffff, 1.05, 1.35, true)));   // 검은 배경에서도 빛나 보이게 넓은 무지갯빛 테     // 무지갯빛 테
  if (kind === "pearl") g.add(new THREE.Mesh(geo, rimMat(0xffffff, 0.35, 2.4, true)));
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
  for (const sel of TXT) {
    const el = cover.querySelector(sel); if (!el) continue;
    for (const L of lines(el)) {
      x.font = `${L.cs.fontWeight} ${L.cs.fontSize} ${L.cs.fontFamily}`;
      try { x.letterSpacing = L.cs.letterSpacing; } catch (e) {}
      x.fillStyle = L.cs.color; x.textBaseline = "alphabetic";
      const m = x.measureText(L.text), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent;
      const sx = (L.r - L.l) / m.width, by = L.top - R.top + L.h * a / (a + d);
      x.save(); x.translate(L.l - R.left, by); x.scale(sx, 1); x.fillText(L.text, 0, 0); x.restore();
    }
  }
}
/* 자리: x, y는 표지 가로·세로 비율, h는 글자 높이(표지 높이 비율), z 깊이, r 기본 기울기, k 스크롤 때 흩어지는 빠르기 */
const LETTERS = [["K", "chrome"], ["I", "gold"], ["M", "glass"], ["Y", "fur"], ["E", "ceramic"], ["R", "candy"], ["I", "pearl"]];
const LAYOUT_D = [
  { x: 0.105, y: 0.305, h: 0.19, z: 0.6, r: [0.12, 0.26, -0.12], k: 1.2 },
  { x: 0.185, y: 0.245, h: 0.15, z: -0.4, r: [-0.12, -0.2, 0.14], k: 1.8 },
  { x: 0.27, y: 0.3, h: 0.18, z: 1.0, r: [0.08, -0.24, 0.06], k: 1.0 },
  { x: 0.665, y: 0.865, h: 0.17, z: 1.0, r: [-0.1, 0.24, 0.1], k: 1.5 },
  { x: 0.745, y: 0.89, h: 0.145, z: 0.0, r: [0.14, -0.16, -0.08], k: 2.1 },
  { x: 0.83, y: 0.86, h: 0.165, z: 0.7, r: [-0.08, 0.2, -0.12], k: 1.3 },
  { x: 0.9, y: 0.885, h: 0.14, z: -0.3, r: [0.12, -0.26, 0.14], k: 1.9 }
];
const LAYOUT_M = [
  { x: 0.25, y: 0.22, h: 0.1, z: 0.6, r: [0.12, 0.26, -0.12], k: 1.2 },
  { x: 0.42, y: 0.185, h: 0.082, z: -0.4, r: [-0.12, -0.2, 0.14], k: 1.8 },
  { x: 0.6, y: 0.225, h: 0.096, z: 1.0, r: [0.08, -0.24, 0.06], k: 1.0 },
  { x: 0.26, y: 0.72, h: 0.095, z: 1.0, r: [-0.1, 0.24, 0.1], k: 1.5 },
  { x: 0.44, y: 0.75, h: 0.08, z: 0.0, r: [0.14, -0.16, -0.08], k: 2.1 },
  { x: 0.62, y: 0.715, h: 0.092, z: 0.7, r: [-0.08, 0.2, -0.12], k: 1.3 },
  { x: 0.78, y: 0.745, h: 0.078, z: -0.3, r: [0.12, -0.26, 0.14], k: 1.9 }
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
  let W = 0, H = 0, top = 0, gut = 20, mobile = null, txtScale = [1, 1];
  const wppAt = z => 2 * Math.tan(cam.fov * Math.PI / 360) * (CZ - z) / H;
  function fit() {
    const R = cover.getBoundingClientRect(); W = Math.round(R.width); H = Math.round(R.height);
    paintText(tc, dpr, R); tex.needsUpdate = true;
    renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    const vh = 2 * Math.tan(cam.fov * Math.PI / 360) * (CZ - TZ); txtScale = [vh * cam.aspect, vh]; txt.scale.set(txtScale[0], txtScale[1], 1);
    mobile = W < 760; gut = parseFloat(getComputedStyle(cover).paddingLeft) || 20;
    const nav = cover.querySelector(".cover__strip") || cover.querySelector(".cover__nav"); top = nav ? nav.getBoundingClientRect().bottom - R.top + 8 : 90;
    const LAY = mobile ? LAYOUT_M : LAYOUT_D;
    L.forEach((o, i) => {
      o.s = LAY[i]; o.hp = o.s.h * H; o.rp = 0.5 * o.hp * Math.max(1, o.ga);
      o.home = [o.s.x * W, o.s.y * H];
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
  const easeOut = k => 1 - Math.pow(1 - k, 3);
  function step(t, dt) {
    for (const o of L) {
      const dx = Math.sin(t * 0.5 + o.ph) * 0.03 * o.hp, dy = Math.cos(t * 0.42 + o.ph * 1.3) * 0.04 * o.hp;
      if (!o.born) {                                     // 화면 밖에서 날아 들어온다
        const k = Math.max(0, Math.min(1, (t - 0.25 - o.i * 0.11) / 1.5)), e = easeOut(k);
        const cx = W / 2, cy = H / 2, ang = Math.atan2(o.home[1] - cy, o.home[0] - cx), far = Math.max(W, H) * 0.85;
        const sx = o.home[0] + Math.cos(ang) * far, sy = o.home[1] + Math.sin(ang) * far + H * 0.2;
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
      const sz = o.hp * wpp / o.gh * (1 + (o.fly || 0) * 0.3); o.g.scale.setScalar(sz);
      const fly = o.fly || 0, bob = STILL ? 0 : 1;
      o.g.rotation.set(
        s.r[0] + bob * Math.sin(t * 0.37 + o.ph) * 0.12 - o.vel[1] * 0.0004 + lean[1] * 0.35 + fly * 1.4 + sc * k * 0.9,
        s.r[1] + bob * Math.sin(t * 0.29 + o.ph * 1.7) * 0.22 + o.vel[0] * 0.0005 + lean[0] * 0.6 - fly * 2.2 + sc * k * 1.3,
        s.r[2] + bob * Math.sin(t * 0.23 + o.ph) * 0.06 + o.spin + fly * (o.i % 2 ? 1 : -1) * 1.2);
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

/* ───── 맺음 위: 글자 두 개(Y 파란 크롬, I 금). SVG 낙서 자리 ───── */
function initBye(font) {
  const svg = document.querySelector(".bye .doodle--big"); if (!svg) return;
  const renderer = newRenderer(); if (!renderer) return;
  const el = renderer.domElement; el.className = "bye__gl"; el.setAttribute("aria-hidden", "true");
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#000"); scene.environment = makeEnv(renderer); lights(scene);
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 100); cam.position.z = 10;
  const W = 240, H = 180; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
  const wpp = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z / H;
  const spec = [["Y", "chrome", 0.4, 0.52, 0.78, [0.1, 0.35, -0.12]], ["I", "gold", 0.7, 0.5, 0.62, [-0.12, -0.4, 0.16]]];
  const objs = spec.map(([ch, kind, u, v, h, r], i) => {
    const geo = letterGeo(font, ch), g = letterObj(geo, kind); scene.add(g);
    const gh = geo.boundingBox.max.y - geo.boundingBox.min.y; g.scale.setScalar(h * H * wpp / gh);
    return { g, home: [(u * W - W / 2) * wpp, (H / 2 - v * H) * wpp], r, ph: i * 2.1 };
  });
  let lx = 0, ly = 0, tx = 0, ty = 0;
  const frame = t => {
    lx += (tx - lx) * 0.06; ly += (ty - ly) * 0.06;
    objs.forEach(o => {
      o.g.position.set(o.home[0] + Math.sin(t * 0.5 + o.ph) * 0.04, o.home[1] + Math.sin(t * 0.7 + o.ph) * 0.07, 0);
      o.g.rotation.set(o.r[0] + Math.sin(t * 0.4 + o.ph) * 0.12 + ly * 0.4, o.r[1] + Math.sin(t * 0.3 + o.ph) * 0.3 + lx * 0.7, o.r[2]);
    });
    renderer.render(scene, cam);
  };
  try { frame(1.2); } catch (e) { renderer.dispose(); return; }
  svg.replaceWith(el);
  if (!STILL) addEventListener("pointermove", e => { const r = el.getBoundingClientRect(); tx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / innerWidth * 2)); ty = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / innerHeight * 2)); }, { passive: true });
  let vis = false; new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis && STILL) frame(1.2); }).observe(el);
  const t0 = performance.now();
  (function loop(now) { requestAnimationFrame(loop); if (STILL || !vis || document.hidden) return; frame((now - t0) / 1000); })(t0);
}

async function init() {
  try { await document.fonts.ready; } catch (e) {}
  let font; try { font = await loadFont(); } catch (e) { console.warn("cover3d: font", e); return; }
  initCover(font); initBye(font);
}
init();
