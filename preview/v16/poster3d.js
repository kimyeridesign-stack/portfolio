/* 홈 이벤트 포스터: 원본 이미지를 바람에 흩날리는 종이 판(three.js)에 얹는다.
   - 윗변은 벽에 붙어 있고 아래로 갈수록 크게 펄럭인다. 물결이 옆으로 흘러가고 모서리 한 곳이 들썩인다. 포스터마다 박자가 다르다(예리 12/01 "바람에 조금씩 흩날리는 포스터"). 빛은 왼쪽 위에서 비스듬히 와서 휜 결을 따라 명암이 생긴다
   - 글씨·그림은 원본 텍스처 그대로(다시 그리지 않음). 종이 결은 아주 얕은 요철(bump)로만
   - 캔버스 하나로 세 장을 그리고, 화면에 보일 때·마우스가 움직일 때만 다시 그린다. 3D가 안 되면 CSS 판이 그대로 남는다 */
import * as THREE from "three";

const box = document.querySelector("[data-pst]");
if (box) init();

function init() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); }
  catch (e) { return; }
  const cv = renderer.domElement;
  cv.className = "pst__gl3d"; cv.setAttribute("aria-hidden", "true");
  box.appendChild(cv);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(28, 1, 10, 20000);

  /* 빛: 앞쪽 고른 빛 + 왼쪽 위 비스듬한 빛(휜 결의 명암) + 오른쪽 아래 약한 반사 */
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd0d0d0, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.5); key.position.set(-1.3, 0.6, 0.9); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.3); rim.position.set(1, -0.4, 0.6); scene.add(rim);

  const ps = [].slice.call(box.querySelectorAll(".pst__p"));
  const loader = new THREE.TextureLoader();
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const grain = loader.load(new URL("img/posters/paper-grain.webp", import.meta.url).href, () => draw());
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.repeat.set(3, 4);

  /* 포스터별 휘는 모양: a 물결 깊이(px 비율), f 물결 수, ph 시작 위치, c 들리는 모서리(-1 왼쪽 아래, 1 오른쪽 아래, 2 오른쪽 위), cs 들림 정도 */
  /* sp 펄럭이는 빠르기, gt 바람 세기가 커졌다 작아지는 박자 */
  const SHAPES = [
    { a: 0.065, f: 1.1, ph: 0.25, c: -1, cs: 0.08, sp: 1.25, gt: 0.31 },
    { a: 0.06, f: 0.9, ph: 1.7, c: 1, cs: 0.07, sp: 1.05, gt: 0.23 },
    { a: 0.068, f: 1.2, ph: 3.1, c: 1, cs: 0.075, sp: 1.4, gt: 0.27 }
  ];
  const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const items = ps.map((p, i) => {
    const img = p.querySelector("img");
    /* 텍스처는 화면의 img를 그대로 쓴다(같은 그림을 한 번 더 받지 않게, 속도 점검 12/01) */
    const tex = new THREE.Texture();
    const use = () => { tex.image = img; tex.needsUpdate = true; it.ready = true; draw(); };
    if (img.complete && img.naturalWidth) queueMicrotask(use); else img.addEventListener("load", use, { once: true });
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = aniso;
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0, bumpMap: grain, bumpScale: 0.35, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 1), mat);
    const grp = new THREE.Group(); grp.add(mesh); scene.add(grp);
    const it = { p, mesh, grp, shape: SHAPES[i % SHAPES.length], w: 0, h: 0, ready: false };
    return it;
  });

  /* 판을 휘게: 윗변 고정, 아래로 갈수록 커지는 물결이 옆으로 흐르고, 아래 모서리가 들썩인다. t 초 */
  function bend(it, w, h, t) {
    if (w !== it.w || h !== it.h) {
      it.mesh.geometry.dispose(); it.mesh.geometry = new THREE.PlaneGeometry(w, h, 40, 56); it.w = w; it.h = h;
    }
    const g = it.mesh.geometry, pos = g.attributes.position, s = it.shape;
    const gust = 0.72 + 0.28 * Math.sin(t * s.gt * Math.PI * 2 + s.ph) + 0.12 * Math.sin(t * s.gt * 5.3 + s.ph * 2);
    const ph = t * s.sp;
    for (let k = 0; k < pos.count; k++) {
      const x = pos.getX(k), y = pos.getY(k), u = x / w + 0.5, v = y / h + 0.5, free = Math.pow(1 - v, 1.35);   // 위(v=1)는 고정
      let z = Math.sin(u * Math.PI * 2 * s.f + s.ph - ph) * s.a * w * (0.25 + 0.75 * free) * gust;   // 옆으로 흐르는 물결
      z += Math.sin(v * Math.PI * 1.6 - ph * 0.8 + s.ph) * 0.018 * h * free * gust;                    // 아래로 내려가는 결
      z += Math.sin(v * Math.PI) * 0.006 * h;
      const du = s.c === -1 ? u : 1 - u, d = Math.max(0, 1 - Math.hypot(du, v) / 0.45);               // 아래 모서리 들썩임
      z += d * d * s.cs * w * (0.55 + 0.45 * Math.sin(ph * 1.3 + s.ph)) * gust;
      pos.setZ(k, z);
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
  }

  /* 위치·크기는 CSS 판(.pst__p)이 차지한 자리를 그대로 따른다. 기울기는 CSS 변수(--by, --bz)와 같은 값 */
  let W = 0, H = 0, PX = 0, PY = 90;   // 판이 기울어 삐져나올 위아래 여유(양옆은 .pst 안쪽 여백이 있다)
  function layout() {
    const r = box.getBoundingClientRect();
    W = Math.round(r.width + PX * 2); H = Math.round(r.height + PY * 2);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(W, H, false);
    cv.style.width = W + "px"; cv.style.height = H + "px";
    cam.aspect = W / H;
    const D = (H / 2) / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    cam.position.set(0, 0, D); cam.near = D * 0.2; cam.far = D * 3; cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
    items.forEach((it) => {
      const cs = getComputedStyle(it.p), q = it.p.offsetWidth, hh = it.p.offsetHeight;
      const x = it.p.offsetLeft + q / 2 + PX - W / 2, y = -(it.p.offsetTop + hh / 2 + PY - H / 2);
      if (q !== it.w || hh !== it.h) bend(it, q, hh, clock);
      it.grp.position.set(x, y, 0);
      it.by = THREE.MathUtils.degToRad(parseFloat(cs.getPropertyValue("--by")) || 0);
      it.bz = THREE.MathUtils.degToRad(parseFloat(cs.getPropertyValue("--bz")) || 0);
    });
    draw();
  }

  let tx = 0, ty = 0, cx = 0, cy = 0, vis = false, raf = 0, clock = 0, last = 0;
  function frame(now) {
    raf = 0;
    if (!STILL && now) { if (last) clock += Math.min(0.05, (now - last) / 1000); last = now; items.forEach((it) => bend(it, it.w, it.h, clock)); }
    cx += (tx - cx) * 0.07; cy += (ty - cy) * 0.07;
    items.forEach((it) => {
      it.grp.rotation.set(THREE.MathUtils.degToRad(-cy * 4.5), it.by + THREE.MathUtils.degToRad(cx * 7), -it.bz, "YXZ");
    });
    renderer.render(scene, cam);
    if (items.every((it) => it.ready) && !box.classList.contains("is-3d")) box.classList.add("is-3d");
    if (vis && (!STILL || Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001)) raf = requestAnimationFrame(frame);
    else last = 0;
  }
  function draw() { if (!raf) raf = requestAnimationFrame(frame); }

  new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis) draw(); else last = 0; }, { rootMargin: "200px 0px" }).observe(box);
  if (matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    addEventListener("pointermove", (e) => {
      if (!vis) return;
      const r = box.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 2)));
      ty = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (innerHeight / 2)));
      draw();
    }, { passive: true });
  }
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(layout, 120); });
  /* 등장 연출(.rv)로 자리가 잡힌 뒤에 한 번 더 */
  box.addEventListener("transitionend", layout);
  layout();
}
