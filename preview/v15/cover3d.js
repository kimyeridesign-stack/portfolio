// 표지 유리 덩어리(v15): 검은 표지의 흰 큰 글자를 WebGL 안에 다시 그리고, 그 앞에 모양이 천천히 바뀌는 액체 유리 덩어리 몇 개를 띄워
// 글자가 유리 너머로 굴절돼 보이게 한다. 맺음(연락처) 위에도 같은 덩어리를 작게 하나 띄운다.
// WebGL이 안 되면 아무것도 바꾸지 않아 원래 DOM 표지와 SVG 낙서가 그대로 남는다.
// 스크롤 연동: window.__cover3d.setScroll(p) (p: 0 = 표지 그대로, 1 = 검은 내용이 표지를 다 덮음)
import * as THREE from "three";

const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]still/.test(location.search);

/* ───── 덩어리 모양: 구를 3D 노이즈로 부풀린다. 법선은 이웃 점으로 다시 계산해 매끈하게 ───── */
const NOISE = `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=mod289(i);
vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}
uniform float uT; uniform vec3 uSeed; uniform float uAmp;
float dsp(vec3 p){ return uAmp*(0.9*snoise(p*0.5+uSeed+vec3(0.,uT*0.09,uT*0.06)) + 0.14*snoise(p*1.1+uSeed.zxy-vec3(uT*0.07,0.,uT*0.04))); }
vec3 dpos(vec3 p){ vec3 n=normalize(p); return n*(1.0+dsp(n)); }
vec3 dnorm(vec3 p){ vec3 n=normalize(p); vec3 t=normalize(cross(n, abs(n.y)<0.99?vec3(0.,1.,0.):vec3(1.,0.,0.))); vec3 b=cross(n,t);
  float e=0.015; vec3 P=dpos(n); vec3 A=dpos(normalize(n+t*e)); vec3 B=dpos(normalize(n+b*e)); return normalize(cross(A-P,B-P)); }
`;

function glassMat(u, env) {
  const m = new THREE.MeshPhysicalMaterial({
    transmission: 1, thickness: 0.6, roughness: 0.03, ior: 1.36, dispersion: 6,
    iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 820],
    clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: env, specularIntensity: 1,
    attenuationColor: new THREE.Color("#ffffff"), attenuationDistance: 40, color: 0xffffff
  });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = NOISE + sh.vertexShader
      .replace("#include <beginnormal_vertex>", "vec3 objectNormal = dnorm(position);\n#ifdef USE_TANGENT\nvec3 objectTangent = vec3( tangent.xyz );\n#endif")
      .replace("#include <begin_vertex>", "vec3 transformed = dpos(position);");
  };
  m.customProgramCacheKey = () => "blob-glass";
  return m;
}
/* 무지개 테두리 + 색 하이라이트: 더해 그리기(검은 배경에서 빛나 보이게) */
function holoMat(u, gain) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: Object.assign({ uG: { value: gain } }, u),
    vertexShader: NOISE + "varying vec3 vN; varying vec3 vV; void main(){ vec3 p = dpos(position); vec3 n = dnorm(position); vec4 m = modelViewMatrix * vec4(p, 1.0); vN = normalize(normalMatrix * n); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }",
    fragmentShader: `uniform float uT; uniform float uG; varying vec3 vN; varying vec3 vV;
      vec3 pal(float x){ return 0.5 + 0.5 * cos(6.2831 * (x + vec3(0.0, 0.33, 0.67))); }
      void main(){ vec3 N = normalize(vN); vec3 V = normalize(vV); float f = 1.0 - clamp(dot(N, V), 0.0, 1.0);
        vec3 rim = pal(f * 0.9 + N.y * 0.35 + N.x * 0.25 + uT * 0.04); rim = mix(rim, vec3(1.0), 0.18);
        float r = smoothstep(0.2, 1.0, f);
        vec3 c = rim * r * 0.85;
        c += vec3(1.0, 0.45, 0.8) * pow(max(dot(N, normalize(vec3(-0.6, 0.7, 0.5))), 0.0), 18.0) * 0.55;
        c += vec3(0.35, 0.85, 1.0) * pow(max(dot(N, normalize(vec3(0.7, -0.3, 0.6))), 0.0), 14.0) * 0.45;
        c += vec3(1.0, 0.85, 0.55) * pow(max(dot(N, normalize(vec3(0.2, 0.9, 0.4))), 0.0), 40.0) * 0.8;
        c += vec3(0.55, 0.45, 1.0) * r * r * 0.25;
        c += pal(N.y * 0.45 - N.x * 0.25 + 0.55 + uT * 0.02) * (0.07 + 0.1 * (1.0 - f));   // 몸통 안쪽의 은은한 빛(검은 배경에서 탁하지 않게)
        gl_FragColor = vec4(c * uG, 1.0); }`
  });
}
function envTex(renderer) {
  const ec = document.createElement("canvas"); ec.width = 1024; ec.height = 512;
  const c = ec.getContext("2d"); c.fillStyle = "#07060c"; c.fillRect(0, 0, 1024, 512);
  const blob = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, 1024, 512); };
  blob(160, 110, 230, "#ff4fb8"); blob(500, 70, 200, "#ffffff"); blob(830, 150, 260, "#3fd0ff"); blob(360, 420, 240, "#7b5cff"); blob(720, 440, 200, "#ffcf7a"); blob(990, 360, 180, "#ff7a5c"); blob(40, 360, 160, "#bff6ff");
  const et = new THREE.CanvasTexture(ec); et.mapping = THREE.EquirectangularReflectionMapping; et.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromEquirectangular(et).texture; pm.dispose(); return t;
}
const GEO = () => new THREE.IcosahedronGeometry(1, 40);
function makeBlob(spec, env, gain) {
  const u = { uT: { value: 0 }, uSeed: { value: new THREE.Vector3(...spec.seed) }, uAmp: { value: spec.amp } };
  const g = GEO(), m = new THREE.Mesh(g, glassMat(u, env));
  m.add(new THREE.Mesh(g, holoMat(u, gain)));
  m.userData = { u, spec };
  return m;
}
function newRenderer() {
  let r; try { r = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" }); } catch (e) { return null; }
  if (!r.getContext()) return null;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
  return r;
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
/* 글자만 투명 캔버스에 그린다(배경색은 장면 배경으로). 색은 표지의 계산된 색을 그대로 쓴다 */
function paintText(cv, dpr, R) {
  const W = Math.round(R.width), H = Math.round(R.height);
  cv.width = W * dpr; cv.height = H * dpr;
  const x = cv.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
  for (const sel of TXT) {
    const el = cover.querySelector(sel); if (!el) continue;
    for (const L of lines(el)) {
      x.font = `${L.cs.fontWeight} ${L.cs.fontSize} ${L.cs.fontFamily}`;
      try { x.fontStretch = "semi-expanded"; x.letterSpacing = L.cs.letterSpacing; } catch (e) {}
      x.fillStyle = L.cs.color; x.textBaseline = "alphabetic";
      const m = x.measureText(L.text), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent;
      const sx = (L.r - L.l) / m.width, by = L.top - R.top + L.h * a / (a + d);
      x.save(); x.translate(L.l - R.left, by); x.scale(sx, 1); x.fillText(L.text, 0, 0); x.restore();
    }
  }
}
/* 구성: 큰 글자 상자 기준 좌표(u: 가로 0~1, v: 세로 0~1), r: 글자 높이 대비 반지름, e: 늘림, z: 깊이(모두 글자 판보다 앞), k: 스크롤 때 올라가는 속도 */
const LAYOUT_D = [
  { u: 0.95, v: 0.10, r: 0.36, e: [1.18, 0.95, 0.9], z: 0.4, k: 1.0, seed: [1.3, 7.1, 2.2], amp: 0.42 },
  { u: -0.06, v: 0.98, r: 0.20, e: [1.0, 1.12, 0.95], z: 0.0, k: 1.5, seed: [5.2, 1.7, 9.4], amp: 0.42 },
  { u: 0.33, v: -0.30, r: 0.10, e: [1.15, 0.9, 1.0], z: 0.6, k: 2.1, seed: [8.8, 3.3, 4.1], amp: 0.42 },
  { u: 1.10, v: 1.02, r: 0.16, e: [0.95, 1.1, 1.0], z: -0.3, k: 1.3, seed: [2.6, 9.9, 6.6], amp: 0.42 },
  { u: 0.76, v: -0.24, r: 0.065, e: [1.0, 1.0, 1.0], z: 0.9, k: 2.6, seed: [4.4, 6.2, 0.7], amp: 0.4 }
];
const LAYOUT_M = [
  { u: 0.92, v: -0.85, r: 0.50, e: [1.12, 0.96, 0.9], z: 0.3, k: 1.0, seed: [1.3, 7.1, 2.2], amp: 0.42 },
  { u: 0.12, v: 3.35, r: 0.40, e: [1.0, 1.12, 0.95], z: 0.0, k: 1.6, seed: [5.2, 1.7, 9.4], amp: 0.42 },
  { u: 0.24, v: -0.95, r: 0.20, e: [1.15, 0.9, 1.0], z: 0.5, k: 2.2, seed: [8.8, 3.3, 4.1], amp: 0.42 },
  { u: 0.93, v: 2.95, r: 0.28, e: [0.95, 1.1, 1.0], z: -0.2, k: 1.4, seed: [2.6, 9.9, 6.6], amp: 0.42 }
];

function initCover() {
  if (!cover) return;
  const renderer = newRenderer(); if (!renderer) return;
  const dpr = renderer.getPixelRatio();
  const el = renderer.domElement; el.className = "cover__gl"; el.setAttribute("aria-hidden", "true");
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(getComputedStyle(cover).backgroundColor);
  scene.environment = envTex(renderer);
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 100); cam.position.z = 10;
  const tc = document.createElement("canvas"), tex = new THREE.CanvasTexture(tc);
  tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  const txt = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  txt.position.z = -2; scene.add(txt);
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 5, 6); scene.add(key);

  let blobs = [], mobile = null, W = 0, H = 0, wpp = 1, txtScale = [1, 1], scroll = 0, sc = 0, mx = 0, my = 0, tx = 0, ty = 0;
  function build(m) {
    blobs.forEach(b => { scene.remove(b); b.geometry.dispose(); });
    blobs = (m ? LAYOUT_M : LAYOUT_D).map(s => { const b = makeBlob(s, 2.4, 1.0); scene.add(b); return b; });
    mobile = m;
  }
  function fit() {
    const R = cover.getBoundingClientRect(); W = Math.round(R.width); H = Math.round(R.height);
    paintText(tc, dpr, R); tex.needsUpdate = true;
    renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    const vh = 2 * Math.tan(cam.fov * Math.PI / 360) * (cam.position.z - txt.position.z);
    txtScale = [vh * cam.aspect, vh]; txt.scale.set(txtScale[0], txtScale[1], 1);
    const m = W < 760; if (m !== mobile) build(m);
    wpp = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z / H;
    const rg = document.createRange(); rg.selectNodeContents(cover.querySelector(".cover__ttl"));
    const T = rg.getBoundingClientRect(), gut = parseFloat(getComputedStyle(cover).paddingLeft) || 20;
    blobs.forEach(b => {
      const s = b.userData.spec, rad = s.r * T.height, f = (cam.position.z - s.z) / cam.position.z;   // 깊이만큼 화면 위치를 보정
      let cx = T.left - R.left + s.u * T.width, cy = T.top - R.top + s.v * T.height;
      const ext = rad * 1.45;                                   // 출렁임까지 넣은 바깥 반지름(대략)
      cx = Math.min(Math.max(cx, gut + ext), W - gut - ext);   // 화면 가장자리(--gut) 안쪽
      b.userData.home = [(cx - W / 2) * wpp * f, (H / 2 - cy) * wpp * f, s.z];
      b.scale.set(rad * wpp * f * s.e[0], rad * wpp * f * s.e[1], rad * wpp * f * s.e[2]);
    });
  }
  function frame(t) {
    tx += (mx - tx) * 0.05; ty += (my - ty) * 0.05; sc += (scroll - sc) * (STILL ? 1 : 0.12);
    const lift = sc * H * wpp * 0.32;
    txt.scale.set(txtScale[0] * (1 - 0.06 * sc), txtScale[1] * (1 - 0.06 * sc), 1); txt.position.y = sc * H * wpp * 0.08;
    blobs.forEach((b, i) => {
      const h = b.userData.home, s = b.userData.spec, ph = i * 1.7;
      b.position.set(h[0] + Math.sin(t * 0.21 + ph) * 0.05 + tx * 0.25 * (1 + s.z),
                     h[1] + Math.sin(t * 0.27 + ph * 1.3) * 0.06 - ty * 0.2 * (1 + s.z) + lift * s.k, h[2]);
      b.rotation.set(Math.sin(t * 0.13 + ph) * 0.4 + ty * 0.3, t * 0.08 + ph + tx * 0.4 + sc * 0.7, Math.sin(t * 0.1 + ph) * 0.3);
      b.userData.u.uT.value = t + i * 10;
      b.children[0].material.uniforms.uT.value = t + i * 10;
    });
    renderer.render(scene, cam);
  }
  try { fit(); frame(1.2); } catch (e) { console.warn(e); renderer.dispose(); return; }
  cover.prepend(el); cover.classList.add("has-gl");   // 첫 장면이 그려진 뒤에만 DOM 글자를 감춘다

  let dirty = true;
  window.__cover3d = { setScroll(p) { scroll = Math.max(0, Math.min(1, p)); dirty = true; } };
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { fit(); dirty = true; }, 120); });
  if (!STILL) addEventListener("pointermove", e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  /* 표지는 sticky라 늘 화면 안에 있다고 잡히므로, 바로 다음 구역이 표지를 다 덮으면 그리기를 멈춘다 */
  const nx = cover.nextElementSibling, t0 = performance.now();
  (function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden || (nx && nx.getBoundingClientRect().top <= 0)) return;
    if (STILL) { if (dirty) { frame(1.2); dirty = false; } return; }
    frame((now - t0) / 1000);
  })(t0);
}

/* ───── 맺음 위 작은 유리 덩어리 (SVG 낙서 자리) ───── */
const BYE = [
  { u: 0.42, v: 0.55, r: 0.33, e: [1.12, 0.95, 0.9], z: 0, seed: [3.1, 4.4, 8.2], amp: 0.42 },
  { u: 0.86, v: 0.2, r: 0.12, e: [1, 1.05, 1], z: 0.3, seed: [6.6, 2.1, 1.9], amp: 0.42 }
];
function initBye() {
  const svg = document.querySelector(".bye .doodle--big"); if (!svg) return;
  const renderer = newRenderer(); if (!renderer) return;
  const el = renderer.domElement; el.className = "bye__gl"; el.setAttribute("aria-hidden", "true");
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#000"); scene.environment = envTex(renderer);
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 100); cam.position.z = 10;
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 5, 6); scene.add(key);
  const blobs = BYE.map(s => { const b = makeBlob(s, 3.0, 1.25); scene.add(b); return b; });
  const W = 220, H = 170; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
  const wpp = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z / H;
  blobs.forEach(b => { const s = b.userData.spec, rad = s.r * H; b.userData.home = [(s.u * W - W / 2) * wpp, (H / 2 - s.v * H) * wpp, s.z]; b.scale.set(rad * wpp * s.e[0], rad * wpp * s.e[1], rad * wpp * s.e[2]); });
  const frame = t => {
    blobs.forEach((b, i) => {
      const h = b.userData.home, ph = i * 2.3;
      b.position.set(h[0] + Math.sin(t * 0.3 + ph) * 0.04, h[1] + Math.sin(t * 0.4 + ph) * 0.06, h[2]);
      b.rotation.set(Math.sin(t * 0.15 + ph) * 0.4, t * 0.1 + ph, 0);
      b.userData.u.uT.value = t + i * 10; b.children[0].material.uniforms.uT.value = t + i * 10;
    });
    renderer.render(scene, cam);
  };
  try { frame(1.2); } catch (e) { renderer.dispose(); return; }
  svg.replaceWith(el);
  let vis = false; new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis && STILL) frame(1.2); }).observe(el);
  const t0 = performance.now();
  (function loop(now) { requestAnimationFrame(loop); if (STILL || !vis || document.hidden) return; frame((now - t0) / 1000); })(t0);
}

async function init() {
  try { await document.fonts.ready; } catch (e) {}
  initCover(); initBye();
}
init();
