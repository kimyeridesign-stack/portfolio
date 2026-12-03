// 표지 3D 글자(v16): K·I·M / Y·E·R·I 일곱 글자를 질감이 확실히 다른 재질로 띄운다.
// K 연두 젤리 유리(굴절), I 은박 풍선(구김), M 오렌지 스펀지(구멍), Y 분홍 털, E 파랑 퀼팅 패딩, R 보라·하늘 체커, I 흰 골지 플라스틱.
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
import { toCreasedNormals, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]still/.test(location.search);
const FONT_URL = new URL("fonts/TitanOne-Regular.ttf", import.meta.url).href;

/* ───── 공통 ───── */
let fontP;
const loadFont = () => fontP || (fontP = new Promise((res, rej) => new TTFLoader().load(FONT_URL, j => res(new Font(j)), undefined, rej)));
const geoCache = {};
/* 글자 형태: 빵빵하게 부푼 풍선/쿠션(예리 12/01 "글자가 너무 땅땅해").
   글자 윤곽을 그림으로 그려 안쪽 거리(가장자리에서 얼마나 들어왔는지)를 재고, 그 거리만큼 앞뒤로 둥글게 부풀린다.
   가장자리는 얇게 둥글고, 획 가운데로 갈수록 볼록. 윤곽은 원래 글자 그대로라 읽힘은 유지 */
const M_SHAPE = (() => {   // M은 가운데 V가 깊게 파인 모양으로 따로 그린다(부풀리면 Titan One의 얕은 홈이 묻혀 M으로 안 읽혀서)
  const s = new THREE.Shape(), P = [[0, 0], [0.27, 0], [0.27, 0.36], [0.42, 0.17], [0.58, 0.17], [0.73, 0.36], [0.73, 0], [1, 0], [1, 0.78], [0.75, 0.78], [0.5, 0.46], [0.25, 0.78], [0, 0.78]];
  const r = 0.05, n = P.length;
  for (let i = 0; i < n; i++) {   // 모서리마다 살짝 둥글게
    const p = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n];
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]), ra = Math.min(r, da * 0.45), rb = Math.min(r, db * 0.45);
    const p0 = [p[0] + (a[0] - p[0]) / da * ra, p[1] + (a[1] - p[1]) / da * ra], p1 = [p[0] + (b[0] - p[0]) / db * rb, p[1] + (b[1] - p[1]) / db * rb];
    if (i === 0) s.moveTo(p0[0], p0[1]); else s.lineTo(p0[0], p0[1]);
    s.quadraticCurveTo(p[0], p[1], p1[0], p1[1]);
  }
  s.closePath(); return [s];
})();
function edt1(f, n, d, v, z) {   // Felzenszwalb 1차원 거리 변환(제곱)
  let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s2; do { const r = v[k]; s2 = ((f[q] + q * q) - (f[r] + r * r)) / (2 * q - 2 * r); } while (s2 <= z[k] && --k >= 0);
    k++; v[k] = q; z[k] = s2; z[k + 1] = 1e20;
  }
  k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; d[q] = (q - r) * (q - r) + f[r]; }
}
function edt(mask, w, h, inside) {   // 각 칸에서 반대편(안↔밖)까지 거리
  const INF = 1e20, g = new Float64Array(w * h), n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let i = 0; i < w * h; i++) g[i] = (mask[i] > 127) === inside ? INF : 0;
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; edt1(f, h, d, v, z); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; edt1(f, w, d, v, z); for (let x = 0; x < w; x++) g[y * w + x] = Math.sqrt(d[x]); }
  return g;
}
function letterGeo(font, ch) {
  if (geoCache[ch]) return geoCache[ch];
  const shapes = ch === "M" ? M_SHAPE : font.generateShapes(ch, 1);
  const box = new THREE.Box2(); shapes.forEach(sh => sh.extractPoints(24).shape.forEach(p => box.expandByPoint(p)));
  const pad = 0.06, X0 = box.min.x - pad, Y0 = box.min.y - pad, BW = box.max.x - box.min.x + 2 * pad, BH = box.max.y - box.min.y + 2 * pad;
  /* 1) 윤곽을 촘촘한 그림으로 */
  const PX = 520 / BH, cw = Math.ceil(BW * PX), ch2 = Math.ceil(BH * PX);
  const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch2; const x = cv.getContext("2d");
  x.fillStyle = "#fff"; x.beginPath();
  for (const sh of shapes) {
    const { shape, holes } = sh.extractPoints(32);
    for (const loop of [shape, ...holes]) loop.forEach((p, i) => { const X = (p.x - X0) * PX, Y = ch2 - (p.y - Y0) * PX; i ? x.lineTo(X, Y) : x.moveTo(X, Y); });
  }
  x.fill("evenodd");
  const img = x.getImageData(0, 0, cw, ch2).data, mask = new Uint8Array(cw * ch2); for (let i = 0; i < mask.length; i++) mask[i] = img[i * 4];
  /* 2) 부호 거리(안쪽 +, 바깥 −), 글자 단위로 */
  const din = edt(mask, cw, ch2, true), dout = edt(mask, cw, ch2, false), sd = new Float32Array(cw * ch2);
  for (let i = 0; i < sd.length; i++) sd[i] = (mask[i] > 127 ? din[i] - 0.5 : -(dout[i] - 0.5)) / PX;
  const S = (u, v) => {   // 글자 좌표 (u, v)의 거리(겹선형)
    const fx = Math.max(0, Math.min(cw - 1.001, (u - X0) * PX - 0.5)), fy = Math.max(0, Math.min(ch2 - 1.001, ch2 - (v - Y0) * PX - 0.5));
    const i = fx | 0, j = fy | 0, a = fx - i, b = fy - j, k = j * cw + i;
    return (sd[k] * (1 - a) + sd[k + 1] * a) * (1 - b) + (sd[k + cw] * (1 - a) + sd[k + cw + 1] * a) * b;
  };
  /* 3) 격자를 깔고 윤곽 근처 점은 윤곽 위로 끌어다 붙인 뒤, 거리만큼 앞뒤로 부풀린다 */
  const N = 150, cell = BH / N, nx = Math.ceil(BW / cell) + 1, ny = N + 1, e = cell * 0.5;
  const R = 0.09, T = 0.15;   // R: 둥근 가장자리 폭, T: 가장 볼록한 곳 두께(한쪽)
  const prof = d => { const t = Math.max(0, Math.min(1, d / R)); return T * Math.sqrt(t * (2 - t)) * (0.78 + 0.22 * Math.min(1, d / (R * 1.6))); };
  const pos = [], uv = [], id = new Int32Array(nx * ny).fill(-1), hv = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    let u = X0 + i * cell, v = Y0 + j * cell, d = S(u, v);
    if (d < -cell * 0.9) continue;
    if (d < cell * 0.6) {   // 윤곽으로 끌어당김(거리 기울기 방향)
      for (let it = 0; it < 3; it++) { const gx = (S(u + e, v) - S(u - e, v)) / (2 * e), gy = (S(u, v + e) - S(u, v - e)) / (2 * e), gl = Math.hypot(gx, gy) || 1; const dd = S(u, v); u -= gx / gl * dd; v -= gy / gl * dd; }
      d = 0;
    }
    id[j * nx + i] = pos.length / 3; pos.push(u, v, 0); uv.push(u, v); hv.push(prof(d));
  }
  const nv = pos.length / 3, P = new Float32Array(nv * 6), U = new Float32Array(nv * 4);
  for (let k = 0; k < nv; k++) {
    P[k * 3] = pos[k * 3]; P[k * 3 + 1] = pos[k * 3 + 1]; P[k * 3 + 2] = hv[k];
    P[(nv + k) * 3] = pos[k * 3]; P[(nv + k) * 3 + 1] = pos[k * 3 + 1]; P[(nv + k) * 3 + 2] = -hv[k];
    U[k * 2] = uv[k * 2]; U[k * 2 + 1] = uv[k * 2 + 1]; U[(nv + k) * 2] = uv[k * 2]; U[(nv + k) * 2 + 1] = uv[k * 2 + 1];
  }
  const ix = [], inner = (a, b, c) => hv[a] > 0 || hv[b] > 0 || hv[c] > 0;   // 세 점 모두 윤곽 위인 조각(바깥 틈)은 버린다
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = id[j * nx + i], b = id[j * nx + i + 1], c = id[(j + 1) * nx + i], d = id[(j + 1) * nx + i + 1];
    const tri = (p, q, r) => { if (p < 0 || q < 0 || r < 0 || !inner(p, q, r)) return; ix.push(p, q, r, nv + p, nv + r, nv + q); };
    tri(a, b, d); tri(a, d, c);
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.BufferAttribute(U, 2)); g.setIndex(ix);
  g = mergeVertices(g, 1e-5); g.computeVertexNormals();   // 앞뒤가 만나는 테두리 점을 하나로 → 매끈한 둥근 옆면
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
/* ───── 재질(12/01 예리 레퍼런스: 연두 젤리 유리, 은박 풍선, 분홍 털, 오렌지 스펀지, 퀼팅 패딩, 체커, 흰 골지 플라스틱) ─────
   무늬는 전부 코드로 만든다: 높이 지도 → 이어 붙여도 이음새 없는 노멀맵(+ 색 맵) */
function canvasOf(n, put) {
  const c = document.createElement("canvas"); c.width = c.height = n;
  const x = c.getContext("2d"), d = x.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const p = put(i); d.data[i * 4] = p[0]; d.data[i * 4 + 1] = p[1]; d.data[i * 4 + 2] = p[2]; d.data[i * 4 + 3] = 255; }
  x.putImageData(d, 0, 0); return c;
}
function tex(c, rep, srgb) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
function field(n, f) { const h = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) h[y * n + x] = f(x / n, y / n, x, y); return h; }
function normalOf(h, n, str) {
  const v = new Float32Array(3);
  return canvasOf(n, i => {
    const x = i % n, y = (i / n) | 0;
    const L = h[y * n + (x - 1 + n) % n], R = h[y * n + (x + 1) % n], U = h[((y - 1 + n) % n) * n + x], D = h[((y + 1) % n) * n + x];
    v[0] = (L - R) * str; v[1] = (D - U) * str; v[2] = 1; const l = Math.hypot(v[0], v[1], v[2]);
    return [(v[0] / l * 0.5 + 0.5) * 255, (v[1] / l * 0.5 + 0.5) * 255, (v[2] / l * 0.5 + 0.5) * 255];
  });
}
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(20261201);   // 매번 같은 무늬
const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
let texCache = null;
function texes() {
  if (texCache) return texCache;
  const N = 512;
  /* 은박 풍선: 정수 방향 사인 주름을 겹쳐 꺾인 면(구김)을 만든다 */
  const fk = []; for (let i = 0; i < 16; i++) { let a = 0, b = 0; while (!a && !b) { a = Math.round(rnd() * 8 - 4); b = Math.round(rnd() * 8 - 4); } fk.push([a, b, rnd() * 6.283, 1 / Math.hypot(a, b)]); }
  const foilH = field(N, (u, v) => { let s = 0; for (const k of fk) s += k[3] * Math.abs(Math.sin(Math.PI * (k[0] * u + k[1] * v) + k[2])); return s; });
  /* 스펀지: 크기가 다른 오목한 구멍 수백 개 */
  const spH = new Float32Array(N * N).fill(1);
  for (let i = 0; i < 620; i++) {
    const cx = rnd() * N, cy = rnd() * N, r = 2.5 + Math.pow(rnd(), 2.2) * 11, dep = 0.55 + rnd() * 0.45, R = Math.ceil(r);
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const d2 = (x * x + y * y) / (r * r); if (d2 >= 1) continue;
      const j = ((Math.floor(cy) + y + N) % N) * N + (Math.floor(cx) + x + N) % N; spH[j] = Math.min(spH[j], 1 - dep * (1 - d2));
    }
  }
  for (let i = 0; i < N * N; i++) spH[i] += (rnd() - 0.5) * 0.06;
  /* 퀼팅 패딩: 45도 마름모 칸마다 볼록, 박음선은 깊게, 바늘땀 점선 + 잔 원단 결 */
  const QK = 2, quH = field(N, (u, v) => {
    const s = (u + v) * QK, t = (u - v) * QK, fs = s - Math.floor(s) - 0.5, ft = t - Math.floor(t) - 0.5;
    const d = Math.max(Math.abs(fs), Math.abs(ft)) * 2;
    let h = Math.sqrt(Math.max(0, 1 - Math.pow(d, 4)));
    h += 0.05 * Math.sin(38 * (fs + ft) + 9 * fs * ft) * d * d;                       // 박음선 쪽으로 잡히는 주름
    if (d > 0.9) { const along = Math.abs(fs) > Math.abs(ft) ? ft : fs; if (Math.sin(along * 70) > 0.2) h -= 0.12; }
    return h + 0.012 * Math.sin(u * N * 0.5 * 6.283) * Math.sin(v * N * 0.5 * 6.283);
  });
  /* 흰 골지: 둥근 세로 리브 */
  const ribH = field(N, u => Math.sqrt(Math.abs(Math.sin(Math.PI * u * 5))));

  const foilN = normalOf(foilH, N, 5), spN = normalOf(spH, N, 9), quN = normalOf(quH, N, 14), ribN = normalOf(ribH, N, 16);
  /* 색 맵 */
  const spC = canvasOf(N, i => mix3([120, 36, 6], [255, 128, 52], Math.max(0, Math.min(1, spH[i] * 1.15 - 0.1))));
  const fleck = new Uint8Array(N * N); for (let i = 0; i < 160; i++) { const c = (rnd() * N | 0) + (rnd() * N | 0) * N; fleck[c] = fleck[(c + 1) % (N * N)] = fleck[(c + N) % (N * N)] = 1; }
  const quC = canvasOf(N, i => fleck[i] ? [255, 214, 64] : mix3([18, 70, 190], [92, 160, 255], Math.max(0, Math.min(1, quH[i]))));
  const ckC = canvasOf(N, i => (((i % N) / 64 | 0) + ((i / N | 0) / 64 | 0)) % 2 ? [128, 66, 255] : [70, 214, 255]);
  return (texCache = {
    foilN: tex(foilN, 1.4), spN: tex(spN, 1.2), spC: tex(spC, 1.2, true), quN: tex(quN, 2.4), quC: tex(quC, 2.4, true),
    ckC: tex(ckC, 1.0, true), ribN: tex(ribN, 2.2)
  });
}
/* 은박 전용 반사판: 검은 방에 흰 띠 조명 몇 줄. 거울 면에 밝고 어두운 줄이 또렷이 비쳐 풍선 호일처럼 보이게 */
let foilEnv = null;
function makeFoilEnv(renderer) {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x5a5e66);
  const strip = (c, w, h, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); sc.add(m); };
  strip([6, 6, 6], 16, 3, [0, 7, 2]); strip([3, 3, 3.4], 2.4, 14, [-7, 0, 3]); strip([4, 4, 4], 2, 14, [7, 1, -2]);
  strip([2.2, 2.2, 2.4], 14, 1.6, [0, -6, 4]); strip([5, 5, 5], 5, 4, [2, 2, 8]); strip([1.8, 1.6, 2.4], 8, 8, [-3, -2, -7]); strip([3.5, 3.5, 3.8], 3, 10, [-1, 0, 7]);
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(sc, 0.03).texture; pm.dispose(); return t;
}
/* 글자마다 다른 재질 */
function letterObj(geo, kind, renderer) {
  const P = o => new THREE.MeshPhysicalMaterial(o);
  const g = new THREE.Group();
  if (kind === "fur") return furGroup(geo);
  const T = texes(), V2 = (a, b) => new THREE.Vector2(a, b);
  const M = {
    /* 연두 젤리 유리: 속이 비치고 뒤 글자가 굴절, 두꺼운 곳일수록 진한 연두 */
    lime: () => P({ color: 0xe8ff6e, emissive: 0x6aa800, emissiveIntensity: 0.55, transmission: 0.62, thickness: 1.4, roughness: 0.03, ior: 1.5, dispersion: 4,
      attenuationColor: new THREE.Color(0xc8ff3a), attenuationDistance: 3.2, clearcoat: 1, clearcoatRoughness: 0.02, specularIntensity: 1, envMapIntensity: 2.6 }),
    /* 은박 풍선: 거울 같은 은색 + 구김 */
    foil: () => P({ color: 0xdfe3ea, metalness: 1, roughness: 0.16, normalMap: T.foilN, normalScale: V2(0.4, 0.4), clearcoat: 0.5, clearcoatRoughness: 0.06, envMap: foilEnv, envMapIntensity: 1.25 }),
    /* 오렌지 스펀지: 완전 무광 + 구멍 */
    sponge: () => P({ color: 0xffffff, map: T.spC, roughness: 1, metalness: 0, normalMap: T.spN, normalScale: V2(1.2, 1.2), sheen: 0.4, sheenRoughness: 0.9, sheenColor: new THREE.Color(0xffb27a), envMapIntensity: 0.55 }),
    /* 퀼팅 패딩: 볼록한 마름모 칸 + 박음선, 원단 결 광택 */
    quilt: () => P({ color: 0xffffff, map: T.quC, roughness: 0.82, metalness: 0, normalMap: T.quN, normalScale: V2(1, 1), sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color(0xa9d0ff), envMapIntensity: 0.75 }),
    /* 체커 풍선: 보라·하늘 바둑판, 반무광 비닐 */
    checker: () => P({ color: 0xffffff, map: T.ckC, roughness: 0.42, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.25, envMapIntensity: 0.9 }),
    /* 흰 골지 플라스틱: 진주빛 도는 흰색 + 둥근 리브 */
    rib: () => P({ color: 0xf4f1ec, roughness: 0.28, metalness: 0, normalMap: T.ribN, normalScale: V2(1, 1), clearcoat: 0.8, clearcoatRoughness: 0.12, iridescence: 0.35, iridescenceIOR: 1.3, iridescenceThicknessRange: [250, 500], envMapIntensity: 1.1 })
  };
  if (kind === "foil" && !foilEnv && renderer) foilEnv = makeFoilEnv(renderer);
  const m = M[kind]();
  g.add(new THREE.Mesh(geo, m));
  if (kind === "lime") g.add(new THREE.Mesh(geo, rimMat(0xd9ff5c, 0.75, 1.7, false)));   // 검은 배경에서도 윤곽이 읽히게 가는 연두 테
  if (kind === "foil") g.add(new THREE.Mesh(geo, rimMat(0xffffff, 0.25, 2.2, false)));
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
      /* 화면 글자(DOM) 자리와 크기에 가로·세로 모두 맞춘다. 캔버스 글꼴 크기가 화면과 어긋나도(예리 PC에서 납작하게 늘어남) 비율이 깨지지 않게,
         가로 배율이 세로와 크게 다르면 세로 배율로 통일하고 가운데 맞춤 */
      const sy = L.h / (a + d), sx0 = (L.r - L.l) / m.width, sx = Math.abs(sx0 / sy - 1) < 0.12 ? sx0 : sy;
      const ox = (L.r - L.l - m.width * sx) / 2, by = L.top - R.top + a * sy;
      x.save(); x.translate(L.l - R.left + ox, by); x.scale(sx, sy); x.fillText(L.text, 0, 0); x.restore();
    }
  }
}
/* 자리: x, y는 표지 가로·세로 비율, h는 글자 높이(표지 높이 비율), z 깊이, r 기본 기울기, k 스크롤 때 흩어지는 빠르기.
   큰 글자 자리를 비워 두고 하늘 곳곳(위 띠, 양옆, 아래)에 크기를 달리해 흩어 놓는다. 혹시 겹치면 fit()이 글자 밖으로 밀어낸다 */
const LETTERS = [["K", "lime"], ["I", "foil"], ["M", "sponge"], ["Y", "fur"], ["E", "quilt"], ["R", "checker"], ["I", "rib"]];
const LAYOUT_D = [   // 12/03: 제목이 왼쪽 아래로 커져서, 글자는 위 하늘에 흩어지고 둘(E·I)은 DESIGN 오른쪽 빈 턱에 앉는다
  { x: 0.115, y: 0.25, h: 0.135, z: 0.8, r: [0.1, 0.42, -0.14], k: 1.2 },
  { x: 0.3, y: 0.17, h: 0.1, z: -0.4, r: [0.06, -0.5, 0.22], k: 1.8 },
  { x: 0.875, y: 0.26, h: 0.13, z: 0.6, r: [0.12, -0.38, 0.1], k: 1.0 },
  { x: 0.455, y: 0.285, h: 0.105, z: 1.0, r: [-0.1, 0.3, 0.12], k: 1.5 },
  { x: 0.8, y: 0.6, h: 0.105, z: -0.2, r: [0.16, -0.34, -0.16], k: 2.1 },
  { x: 0.635, y: 0.175, h: 0.1, z: 0.4, r: [-0.12, -0.32, -0.08], k: 1.3 },
  { x: 0.68, y: 0.615, h: 0.085, z: -0.7, r: [0.1, 0.55, -0.26], k: 1.9 }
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
    const geo = letterGeo(font, ch), g = letterObj(geo, kind, renderer); scene.add(g);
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
    const LAY = mobile ? LAYOUT_M : LAYOUT_D;   // 글자 크기는 자리표의 1.7배(모바일 1.45배): 예리 12/01 "너무 작다"
    /* 낮은 화면(노트북)에서는 메뉴와 글자 줄 사이 하늘이 얕다: 위쪽 글자들이 클라이언트 줄을 덮지 않게 그 높이에 맞춰 전체를 줄이고 하늘 안에 넣는다(12/03) */
    const sky = mobile ? 0 : Math.min(...boxes.map(b => b[1]), H) - top;
    const kf = mobile ? 1 : Math.min(1, sky * 0.78 / (Math.max(...LAY.map(s => s.h)) * H * 1.7));
    L.forEach((o, i) => {
      o.s = LAY[i]; o.hp = o.s.h * H * (mobile ? 1.45 : 1.7) * kf; o.hw = 0.5 * o.hp * o.ga; o.rp = 0.5 * o.hp * Math.max(1, o.ga);
      let hx = o.s.x * W, hy = o.s.y * H;
      for (let it = 0; it < 6; it++) { const p = outOf(hx, hy, o.hw * 0.8, o.hp * (o.s.y > 0.7 ? 0.62 : 0.5)); if (!p) break; hx = p[0]; hy = p[1]; }
      hx = Math.max(o.hw * 1.15 + 6, Math.min(W - o.hw * 1.15 - 6, hx)); hy = Math.max(top + o.hp * 0.6, Math.min(H - o.hp * 0.62, hy));   // 화면 안에 온전히
      if (!mobile && o.s.y < 0.45) hy = Math.max(top + o.hp * 0.52, Math.min(top + sky - o.hp * 0.68, hy));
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
        const out = outOf(o.pos[0], o.pos[1], o.hw * 0.6, o.hp * 0.3);   // 큰 글자 위로 올라가면 살살 밀어낸다
        if (out) { o.vel[0] += (out[0] - o.pos[0]) * 6 * dt; o.vel[1] += (out[1] - o.pos[1]) * 6 * dt; }
        o.pos[0] += o.vel[0] * dt; o.pos[1] += o.vel[1] * dt;
      }
      const bx0 = o.hw * 1.15 + 6, bx1 = W - o.hw * 1.15 - 6, by0 = top + o.hp * 0.6, by1 = H - o.hp * 0.62;   // 떠다녀도 화면 밖으로 안 잘리게(예리 12/01)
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
  try { document.fonts.addEventListener("loadingdone", () => { clearTimeout(rz); rz = setTimeout(() => { fit(); dirty = true; }, 60); }); } catch (e) {}   // 글꼴이 늦게 오면 다시 그린다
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
  /* 큰 제목을 캔버스에 그리기 전에 그 글꼴이 실제로 받아졌는지 기다린다.
     fonts.ready만 기다리면 글꼴을 아직 요청도 안 한 순간에 끝나 버려, 다른 글꼴로 그린 글자를 가로로 늘려 붙이는 일이 생겼다(예리 12/01 "감도가 바뀌었다") */
  /* 속도 점검(12/01): 페이지 전체 글꼴(fonts.ready)까지 기다리지 않고, 표지 제목 글꼴과 3D 글자 글꼴만 동시에 받는다 */
  const fp = loadFont();
  try {
    await Promise.all(TXT.map(sel => { const el = cover && cover.querySelector(sel); if (!el) return 0; const cs = getComputedStyle(el); return document.fonts.load(`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, el.textContent); }));
  } catch (e) {}
  let font; try { font = await fp; } catch (e) { console.warn("cover3d: font", e); return; }
  initCover(font);
}
init();
export { loadFont, letterGeo, letterObj, makeEnv, lights, newRenderer, LETTERS };   // 글자 클로즈업 확인용(letters.html)
