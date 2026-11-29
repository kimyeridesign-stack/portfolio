// 표지 유리 반짝이(v14): 연두 판과 큰 글자를 WebGL 안에 다시 그리고, 그 앞에 유리 반짝이(큰 별 + 오른쪽 위 작은 별)를 띄워
// 글자가 유리 너머로 굴절돼 보이게 한다. WebGL이 안 되면 아무것도 바꾸지 않아 원래 DOM 표지가 그대로 남는다.
import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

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

function paint(cv, dpr) {
  const R = cover.getBoundingClientRect(), W = Math.round(R.width), H = Math.round(R.height);
  cv.width = W * dpr; cv.height = H * dpr;
  const x = cv.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.fillStyle = getComputedStyle(cover).backgroundColor; x.fillRect(0, 0, W, H);
  for (const sel of TXT) {
    const el = cover.querySelector(sel); if (!el) continue;
    for (const L of lines(el)) {
      x.font = `${L.cs.fontWeight} ${L.cs.fontSize} ${L.cs.fontFamily}`;
      try { x.fontStretch = "semi-expanded"; x.letterSpacing = L.cs.letterSpacing; } catch (e) {}
      x.fillStyle = getComputedStyle(cover).color; x.textBaseline = "alphabetic";
      const m = x.measureText(L.text), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent;
      const sx = (L.r - L.l) / m.width, by = L.top - R.top + L.h * a / (a + d);
      x.save(); x.translate(L.l - R.left, by); x.scale(sx, 1); x.fillText(L.text, 0, 0); x.restore();
    }
  }
  return [W, H, R];
}

/* 매끈하고 통통한 4각 별. 윤곽은 오목한 변 + 둥글린 끝(초타원), 단면은 타원이라 테두리에 접힌 선이 없다.
   a: 둘레 각도, v: 위(앞면)~아래(뒷면). 극점(가운데)에서는 모든 각도가 한 점으로 모인다. */
function star(R, T) {
  const N = 384, M = 120, P = 0.62, E = 0.0035, pos = [], idx = [];
  const sa = x => Math.sqrt(x * x + E);
  const s = a => Math.pow(Math.pow(sa(Math.cos(a)), P) + Math.pow(sa(Math.sin(a)), P), -1 / P);
  const s0 = s(0);
  for (let j = 0; j <= M; j++) {
    const v = -Math.PI / 2 + Math.PI * j / M, cv = Math.cos(v), sv = Math.sin(v);
    for (let i = 0; i < N; i++) {
      const a = 2 * Math.PI * i / N, k = s(a) / s0;
      const rho = Math.pow(cv, 0.86);                       // 가장자리를 조금 더 통통하게
      const g = 0.62 + 0.38 * k, f = 1 - (1 - g) * cv * cv; // 팔 끝은 얇게, 가운데는 도톰하게(극점에선 1)
      pos.push(Math.cos(a) * k * rho * R, Math.sin(a) * k * rho * R * 1.1, sv * T * R * f);
    }
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
    const a = j * N + i, b = j * N + (i + 1) % N, c = a + N, d = b + N;
    idx.push(a, b, d, a, d, c);
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  g = mergeVertices(g, 1e-6); g.computeVertexNormals();
  return g;
}

async function init() {
  if (!cover) return;
  try { await document.fonts.ready; } catch (e) {}
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" }); } catch (e) { return; }
  if (!renderer.getContext()) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const el = renderer.domElement; el.className = "cover__gl"; el.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  const ec = document.createElement("canvas"); ec.width = 1024; ec.height = 512;
  { const c = ec.getContext("2d"); c.fillStyle = "#1a1030"; c.fillRect(0, 0, 1024, 512);
    const blob = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, 1024, 512); };
    blob(180, 120, 260, "#ff5fd2"); blob(520, 60, 240, "#ffffff"); blob(820, 160, 280, "#5ad7ff"); blob(380, 400, 260, "#8f6bff"); blob(700, 430, 220, "#fff36b"); blob(980, 380, 200, "#ff8a5c"); blob(60, 380, 180, "#ffffff"); }
  const et = new THREE.CanvasTexture(ec); et.mapping = THREE.EquirectangularReflectionMapping; et.colorSpace = THREE.SRGBColorSpace;
  scene.environment = pm.fromEquirectangular(et).texture;
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 100); cam.position.z = 10;

  const tc = document.createElement("canvas"), tex = new THREE.CanvasTexture(tc);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  bg.position.z = -2; scene.add(bg);

  const glass = new THREE.MeshPhysicalMaterial({
    transmission: 1, thickness: 0.9, roughness: 0.02, ior: 1.5, dispersion: 6,
    iridescence: 1, iridescenceIOR: 1.8, iridescenceThicknessRange: [160, 720],
    clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 2.2, specularIntensity: 1,
    attenuationColor: new THREE.Color("#ffffff"), attenuationDistance: 50, color: 0xffffff
  });
  /* 테두리 홀로그램: 가장자리로 갈수록 무지개빛이 부드럽게 올라온다(선 없이) */
  const holo = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 0 } },
    vertexShader: "varying vec3 n; varying vec3 v; void main(){ vec4 m = modelViewMatrix * vec4(position + normal * 0.003, 1.0); n = normalize(normalMatrix * normal); v = normalize(-m.xyz); gl_Position = projectionMatrix * m; }",
    fragmentShader: "uniform float t; varying vec3 n; varying vec3 v; vec3 pal(float x){ return 0.5 + 0.5 * cos(6.2831 * (x + vec3(0.0, 0.33, 0.67))); } void main(){ vec3 N = normalize(n); float f = 1.0 - clamp(dot(N, normalize(v)), 0.0, 1.0); vec3 c = pal(f * 1.1 + N.y * 0.3 + N.x * 0.2 + t * 0.05); c = mix(c, vec3(1.0), 0.32); float a = smoothstep(0.25, 1.0, f) * 0.78 + 0.04; gl_FragColor = vec4(c, a); }"
  });
  const grp = new THREE.Group();
  const geoB = star(1.5, 0.5), geoS = star(0.46, 0.55);
  const big = new THREE.Mesh(geoB, glass), sm = new THREE.Mesh(geoS, glass);
  const SM = [1.62, 1.3];                     // 작은 별: 큰 별의 오른쪽 위 (낙서 반짝이와 같은 배치)
  sm.position.set(SM[0], SM[1], 0.2);
  big.add(new THREE.Mesh(geoB, holo)); sm.add(new THREE.Mesh(geoS, holo));
  grp.add(big, sm); scene.add(grp);
  const key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(3, 5, 6); scene.add(key);
  /* 별 묶음의 바깥 끝(큰 별 반지름 1.5 기준): 오른쪽 2.08, 위 1.81, 왼쪽 1.5, 아래 1.65 */
  const EXT = { r: 2.08, t: 1.81, l: 1.5, b: 1.65 };

  let W = 0, H = 0, mx = 0, my = 0, tx = 0, ty = 0;
  function fit() {
    let CR; [W, H, CR] = paint(tc, dpr); tex.needsUpdate = true;
    renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    const d = cam.position.z - bg.position.z, vh = 2 * Math.tan(cam.fov * Math.PI / 360) * d;
    bg.scale.set(vh * cam.aspect, vh, 1);
    /* 자리는 화면 픽셀로 잡는다: 큰 글자의 오른쪽 1/3에 걸치고, 메뉴 두 줄과 화면 가장자리(--gut) 안쪽에 머문다 */
    const vH = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z, wpp = vH / H;
    const rg = document.createRange(); rg.selectNodeContents(cover.querySelector(".cover__ttl"));
    const T = rg.getBoundingClientRect(), S = cover.querySelector(".cover__strip").getBoundingClientRect();
    const gut = parseFloat(getComputedStyle(cover).paddingLeft) || 20, m = W < 760;
    const tl = T.left - CR.left, tt = T.top - CR.top;
    const cx = m ? tl + T.width * 0.74 : tl + T.width * 0.8, cy = m ? tt - T.height * 0.08 : tt + T.height * 0.4;
    const top = S.bottom - CR.top + (m ? 28 : 40), safe = 0.9;
    let u = Math.min(m ? 56 : 112, (W - gut - cx) / EXT.r * safe, (cy - top) / EXT.t * safe);  // px per 별 단위
    u = Math.max(u, 20);
    grp.scale.setScalar(u * wpp);
    grp.position.set((cx - W / 2) * wpp, (H / 2 - cy) * wpp, 0);
  }

  try { fit(); renderer.render(scene, cam); } catch (e) { renderer.dispose(); return; }
  cover.prepend(el); cover.classList.add("has-gl");   // 첫 장면이 그려진 뒤에만 DOM 글자를 감춘다

  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { fit(); renderer.render(scene, cam); }, 120); });
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]still/.test(location.search);
  if (!still) addEventListener("pointermove", e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  /* 표지는 sticky라 늘 화면 안에 있다고 잡히므로, 바로 다음 구역이 표지를 다 덮으면 그리기를 멈춘다 */
  const nx = cover.nextElementSibling;
  let vis = true; new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(cover);
  const t0 = performance.now();
  (function loop(now) {
    requestAnimationFrame(loop);
    if (!vis || (nx && nx.getBoundingClientRect().top <= 0)) return;
    const t = still ? 1.2 : (now - t0) / 1000;
    tx += (mx - tx) * 0.04; ty += (my - ty) * 0.04;
    grp.rotation.y = Math.sin(t * 0.35) * 0.26 + tx * 0.35;    // 천천히 흔들리기만(옆면이 보일 만큼 돌지 않는다)
    grp.rotation.x = Math.sin(t * 0.27) * 0.12 + ty * 0.25;
    grp.rotation.z = -0.12 + Math.sin(t * 0.21) * 0.05;
    big.position.y = Math.sin(t * 0.7) * 0.05;
    sm.rotation.y = Math.sin(t * 0.5 + 1) * 0.3; sm.position.y = SM[1] + Math.sin(t * 0.9 + 1) * 0.06;
    holo.uniforms.t.value = t; renderer.render(scene, cam);
    if (still) vis = false;   // 고정 자세는 한 번만 그린다
  })(t0);
}
init();
