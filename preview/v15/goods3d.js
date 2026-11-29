// 굿즈 무중력 무대(v15): KT×진로 굿즈, 웰컴키트 구성품 누끼를 한 무대 안에 띄운다.
// 들어오면 바깥에서 날아와 자리를 잡고, 천천히 떠다닌다. 마우스가 가까이 오면 살짝 밀려나고, 잡아서 던질 수 있다(손가락도).
// WebGL이 안 되거나 움직임 줄이기 설정이면 원래 타일 격자를 그대로 둔다.
import * as THREE from "three";

const STILL = /[?&]still/.test(location.search);
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const grid = document.querySelector(".goods");

/* 결정적인 난수(새로고침해도 같은 구성) */
const rnd = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

function loadItem(src) {
  return new Promise(res => {
    const im = new Image(); im.decoding = "async";
    im.onload = () => {
      const S = 64, c = document.createElement("canvas"); c.width = S; c.height = S;
      const x = c.getContext("2d"); x.drawImage(im, 0, 0, S, S);
      const a = x.getImageData(0, 0, S, S).data, mask = new Uint8Array(S * S); let n = 0;
      for (let i = 0; i < S * S; i++) { mask[i] = a[i * 4 + 3]; if (a[i * 4 + 3] > 40) n++; }
      /* 그림자: 실루엣을 아주 작게 줄였다가 키워서 부드럽게 */
      const t = document.createElement("canvas"); t.width = 20; t.height = 20; const tx = t.getContext("2d");
      tx.drawImage(im, 2, 2, 16, 16); tx.globalCompositeOperation = "source-in"; tx.fillStyle = "#000"; tx.fillRect(0, 0, 20, 20);
      const sh = document.createElement("canvas"); sh.width = 128; sh.height = 128; const sx = sh.getContext("2d");
      sx.imageSmoothingQuality = "high"; sx.drawImage(t, 0, 0, 128, 128);
      res({ im, mask, fill: Math.max(0.15, n / (S * S)), aspect: im.naturalWidth / im.naturalHeight, shadow: sh });
    };
    im.onerror = () => res(null);
    im.src = src;
  });
}

async function init() {
  if (!grid || REDUCED) return;
  const srcs = [...grid.querySelectorAll("img")].map(i => i.getAttribute("src"));
  if (!srcs.length) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); } catch (e) { return; }
  if (!renderer.getContext()) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const items = (await Promise.all(srcs.map(loadItem))).filter(Boolean);
  if (!items.length) { renderer.dispose(); return; }

  const tile = getComputedStyle(grid).getPropertyValue("--tile").trim() || "#151515";
  const stage = document.createElement("div"); stage.className = "gstage";
  stage.style.setProperty("--tile", tile);
  stage.appendChild(renderer.domElement); renderer.domElement.setAttribute("aria-hidden", "true");
  grid.before(stage); grid.classList.add("is-3d");
  if (grid.closest(".sec")) grid.closest(".sec").classList.add("sec--stage");

  const scene = new THREE.Scene(); scene.background = new THREE.Color(tile);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100); cam.position.z = 20;
  const CZ = cam.position.z, ZS = -4, dark = new THREE.Color(tile).getHSL({}).l < 0.15;
  const R = rnd(items.length * 97 + 13), N = items.length;

  /* 물체 만들기 */
  const objs = items.map((it, i) => {
    const tex = new THREE.Texture(it.im); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
    const st = new THREE.CanvasTexture(it.shadow);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, opacity: dark ? 0.55 : 0.3, toneMapped: false }));
    s.renderOrder = -1; scene.add(s); scene.add(m);
    return { m, s, it, i, pos: new THREE.Vector3(), vel: new THREE.Vector3(), rot: new THREE.Vector3(), av: 0, ph: R() * 6.28, home: new THREE.Vector3(), hr: 0, size: [1, 1], born: 0 };
  });

  /* 배치: 고른 격자 칸에 섞어 넣고 조금씩 흔든다. 깊이는 번갈아. 화면에서 본 위치가 칸에 맞도록 깊이만큼 보정 */
  let Ww = 1, Hw = 1, W = 1, H = 1;
  const order = objs.map((o, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const DEPTH = [1.6, -1.8, 0.4, -0.6, 2.4, -2.6, 1.0, -1.2, 0.0, 2.0, -2.2, 0.8];
  const jit = objs.map(() => [R() - 0.5, R() - 0.5, (R() - 0.5) * 0.7]);
  function layout() {
    W = stage.clientWidth; H = stage.clientHeight;
    renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    Hw = 2 * CZ * Math.tan(cam.fov * Math.PI / 360); Ww = Hw * cam.aspect;
    const m = W < 700, cols = m ? (N > 8 ? 3 : 2) : (N > 8 ? 4 : 4), rows = Math.ceil(N / cols);
    const S = Math.sqrt((Ww * Hw) / N) * (N > 8 ? 0.52 : 0.44);          // 물체 한 개의 보이는 크기(면적 기준)
    order.forEach((oi, k) => {
      const o = objs[oi], r = Math.floor(k / cols), inRow = Math.min(cols, N - r * cols), c = k % cols;
      const cw = 0.8 / cols, ch = 0.74 / rows;
      let u = (c - (inRow - 1) / 2) * cw + jit[oi][0] * cw * 0.35 + (r % 2 ? cw * 0.18 : -cw * 0.18) * (inRow === cols ? 1 : 0);
      let v = ((rows - 1) / 2 - r) * ch + jit[oi][1] * ch * 0.3;
      const z = DEPTH[k % DEPTH.length], f = (CZ - z) / CZ;
      o.home.set(u * Ww * f, v * Hw * f, z);
      const a = o.it.aspect, h0 = S / Math.sqrt(a * Math.sqrt(o.it.fill));
      let w = a * h0, h = h0; const mx = Math.max(w, h); if (mx > S * 1.7) { w *= S * 1.7 / mx; h *= S * 1.7 / mx; }
      o.size = [w, h]; o.m.scale.set(w, h, 1);
      o.hr = jit[oi][2];
      if (!o.born) o.pos.copy(o.home);
    });
  }
  layout();

  /* 포인터 */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), P = { x: 0, y: 0, on: false, drag: null, off: new THREE.Vector3(), last: [], id: null };
  const toNDC = e => { const r = renderer.domElement.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); };
  const atZ = z => { ray.setFromCamera(ndc, cam); const t = (z - ray.ray.origin.z) / ray.ray.direction.z; return ray.ray.origin.clone().addScaledVector(ray.ray.direction, t); };
  function pick() {
    ray.setFromCamera(ndc, cam);
    const hits = ray.intersectObjects(objs.map(o => o.m), false);
    for (const h of hits) {
      const o = objs.find(q => q.m === h.object), uv = h.uv, S = 64;
      const a = o.it.mask[Math.min(S - 1, Math.floor((1 - uv.y) * S)) * S + Math.min(S - 1, Math.floor(uv.x * S))];
      if (a > 60) return o;
    }
    return null;
  }
  const cv = renderer.domElement;
  cv.style.touchAction = "pan-y";
  cv.addEventListener("pointermove", e => {
    toNDC(e); P.on = true;
    if (P.drag && e.pointerId === P.id) { P.last.push([performance.now(), atZ(P.drag.pos.z)]); if (P.last.length > 6) P.last.shift(); }
    else if (e.pointerType === "mouse") cv.style.cursor = pick() ? "grab" : "";
  });
  cv.addEventListener("pointerleave", () => { P.on = false; });
  const grab = e => {
    toNDC(e); const o = pick(); if (!o || !o.born) return false;
    P.drag = o; P.id = e.pointerId; P.off.copy(o.pos).sub(atZ(o.pos.z)); P.last = [[performance.now(), atZ(o.pos.z)]];
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    cv.style.cursor = "grabbing"; return true;
  };
  cv.addEventListener("pointerdown", e => { if (e.pointerType === "mouse" && e.button !== 0) return; if (e.pointerType !== "touch") grab(e); });
  /* 손가락: 물체를 짚었을 때만 화면 스크롤을 막는다 */
  cv.addEventListener("touchstart", e => {
    const t = e.changedTouches[0]; if (grab({ clientX: t.clientX, clientY: t.clientY, pointerId: "touch" })) e.preventDefault();
  }, { passive: false });
  cv.addEventListener("touchmove", e => { if (!P.drag) return; e.preventDefault(); const t = e.changedTouches[0]; toNDC(t); P.last.push([performance.now(), atZ(P.drag.pos.z)]); if (P.last.length > 6) P.last.shift(); }, { passive: false });
  const release = () => {
    const o = P.drag; if (!o) return; P.drag = null; cv.style.cursor = "";
    const L = P.last; if (L.length > 1) { const a = L[0], b = L[L.length - 1], dt = Math.max(0.016, (b[0] - a[0]) / 1000); o.vel.copy(b[1]).sub(a[1]).divideScalar(dt).clampLength(0, 16); o.vel.z = 0; o.av += o.vel.x * -0.06; }
  };
  cv.addEventListener("pointerup", release); cv.addEventListener("pointercancel", release);
  cv.addEventListener("touchend", release); cv.addEventListener("touchcancel", release);

  /* 움직임 */
  let flyT = -1, last = performance.now(), vis = false;
  const ease = x => 1 - Math.pow(1 - x, 4);
  function step(t, dt) {
    for (const o of objs) {
      const f = (CZ - o.pos.z) / CZ, bx = Ww / 2 * f - o.size[0] * 0.35, by = Hw / 2 * f - o.size[1] * 0.35;
      const dx = Math.sin(t * 0.23 + o.ph) * 0.22, dy = Math.cos(t * 0.19 + o.ph * 1.3) * 0.18;
      if (!o.born) {                                              // 날아 들어오는 중
        const k = flyT < 0 ? 0 : Math.max(0, Math.min(1, (t - flyT - o.i * 0.085) / 1.5)), e = ease(k);
        const dir = new THREE.Vector2(o.home.x || 0.01, o.home.y || 0.01).normalize();
        const sx = o.home.x + dir.x * Ww * 0.9, sy = o.home.y + dir.y * Hw * 0.9 - Hw * 0.15;
        o.pos.set(sx + (o.home.x + dx - sx) * e, sy + (o.home.y + dy - sy) * e, o.home.z + 6 * (1 - e));
        o.rot.set((1 - e) * 0.4, (1 - e) * -0.4, o.hr + (1 - e) * (o.i % 2 ? 1.6 : -1.6));
        if (k >= 1) o.born = 1;
      } else if (P.drag === o) {
        const p = atZ(o.pos.z).add(P.off); o.vel.copy(p).sub(o.pos).divideScalar(Math.max(dt, 0.008)); o.pos.copy(p);
        o.pos.x = Math.max(-bx, Math.min(bx, o.pos.x)); o.pos.y = Math.max(-by, Math.min(by, o.pos.y));
      } else {
        const ax = (o.home.x + dx - o.pos.x) * 0.9 - o.vel.x * 1.15, ay = (o.home.y + dy - o.pos.y) * 0.9 - o.vel.y * 1.15;
        o.vel.x += ax * dt; o.vel.y += ay * dt;
        if (P.on && !P.drag) {                                    // 가까운 포인터에서 살짝 밀려난다
          const pw = atZ(o.pos.z), d = new THREE.Vector2(o.pos.x - pw.x, o.pos.y - pw.y), rr = Math.max(o.size[0], o.size[1]) * 0.55 + 0.9, l = d.length();
          if (l < rr && l > 1e-4) { d.multiplyScalar((rr - l) / l * 7 * dt); o.vel.x += d.x; o.vel.y += d.y; }
        }
        o.pos.x += o.vel.x * dt; o.pos.y += o.vel.y * dt;
        if (o.pos.x > bx) { o.pos.x = bx; o.vel.x *= -0.55; } if (o.pos.x < -bx) { o.pos.x = -bx; o.vel.x *= -0.55; }
        if (o.pos.y > by) { o.pos.y = by; o.vel.y *= -0.55; } if (o.pos.y < -by) { o.pos.y = -by; o.vel.y *= -0.55; }
      }
      if (o.born) {                                               // 기울기: 움직임 방향으로 조금, 최대 25도
        const lim = 0.44, tx = Math.max(-lim, Math.min(lim, -o.vel.y * 0.05 + Math.sin(t * 0.31 + o.ph) * 0.14));
        const ty = Math.max(-lim, Math.min(lim, o.vel.x * 0.05 + Math.cos(t * 0.27 + o.ph) * 0.16));
        o.av += ((o.hr + Math.sin(t * 0.17 + o.ph) * 0.08) - o.rot.z) * 0.8 * dt; o.av *= Math.pow(0.2, dt);
        o.rot.x += (tx - o.rot.x) * Math.min(1, dt * 4); o.rot.y += (ty - o.rot.y) * Math.min(1, dt * 4); o.rot.z += o.av * dt * 6;
      }
    }
    /* 서로 너무 겹치지 않게 살짝 밀어낸다(깊이가 비슷할 때만) */
    for (let a = 0; a < objs.length; a++) for (let b = a + 1; b < objs.length; b++) {
      const A = objs[a], B = objs[b]; if (!A.born || !B.born || Math.abs(A.pos.z - B.pos.z) > 1.6) continue;
      const dx = B.pos.x - A.pos.x, dy = B.pos.y - A.pos.y, l = Math.hypot(dx, dy) || 1e-3, rr = (Math.min(...A.size) + Math.min(...B.size)) * 0.42;
      if (l < rr) { const k = (rr - l) / l * 2.2 * dt; if (A !== P.drag) { A.vel.x -= dx * k; A.vel.y -= dy * k; } if (B !== P.drag) { B.vel.x += dx * k; B.vel.y += dy * k; } }
    }
  }
  function draw() {
    for (const o of objs) {
      o.m.position.copy(o.pos); o.m.rotation.set(o.rot.x, o.rot.y, o.rot.z);
      const k = (CZ - ZS) / (CZ - o.pos.z), lift = 0.25 + (o.pos.z - ZS) * 0.06;   // 바닥판(ZS)에 떨어지는 그림자
      o.s.position.set(o.pos.x * k + lift * 0.6, o.pos.y * k - lift, ZS);
      o.s.scale.set(o.size[0] * k * 1.08, o.size[1] * k * 1.08, 1); o.s.rotation.z = o.rot.z;
      o.s.material.opacity = (o.born || STILL ? 1 : 0.2) * (dark ? 0.55 : 0.3);
    }
    renderer.render(scene, cam);
  }

  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { layout(); draw(); }, 120); });
  if (STILL) { objs.forEach(o => { o.born = 1; o.pos.copy(o.home); o.pos.x += Math.sin(o.ph) * 0.22; o.pos.y += Math.cos(o.ph * 1.3) * 0.18; o.rot.set(Math.sin(o.ph) * 0.14, Math.cos(o.ph) * 0.16, o.hr); }); draw(); }
  new IntersectionObserver(es => {
    vis = es[0].isIntersecting;
    if (vis && flyT < 0 && !STILL) { flyT = (performance.now() - T0) / 1000; }
    if (STILL && vis) draw();
  }, { threshold: 0.25 }).observe(stage);
  const T0 = performance.now();
  (function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    if (STILL || !vis || document.hidden) return;
    step((now - T0) / 1000, dt); draw();
  })(T0);
  window.__goods3d = { objs, stage };
}
init();
