/* Aalu hero: a 3D version of the logo potato with orbiting fries.
   Lazy-loaded after the preloader; pauses off-screen; static poster for reduced motion / low power. */
const stage = document.querySelector(".stage3d");
const sayEl = document.querySelector(".stage-say");
const LINES = ["Aalu lelo!", "Burger bhi hamare side hai.", "Bun bhi aalu ka hai.", "Dabao mat… acha theek hai, dabao.", "Ek achi price pe. Literally.", "Hello Aalus!", "Fries mere cousins hain.", "Diet kal se."];
let li = 0;
function speak(txt) {
  if (!sayEl) return;
  sayEl.textContent = txt || LINES[(li = (li + 1) % LINES.length)];
  sayEl.classList.remove("pop"); void sayEl.offsetWidth; sayEl.classList.add("pop");
}
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lowPower = (navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory < 2);

function boot() {
  if (!stage || lowPower) return;
  const idle = window.requestIdleCallback || (f => setTimeout(f, 200));
  idle(() => import("./three.module.min.js").then(init).catch(() => {}));
}
if (document.querySelector(".preloader:not([hidden])")) document.addEventListener("aalu:ready", boot, { once: true });
else boot();
stage?.addEventListener("click", e => { if (!stage.classList.contains("ready")) speak(); });

function init(THREE) {
  const W = () => stage.clientWidth, H = () => stage.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(W(), H());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  stage.prepend(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, W() / H(), 0.1, 50);
  camera.position.set(0, 0.25, 7.2);

  /* lights: warm key, sky rim, soft fill */
  scene.add(new THREE.HemisphereLight(0xdff3fb, 0x917859, 1.15));
  const key = new THREE.DirectionalLight(0xfff3d6, 2.1); key.position.set(3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x28abe3, 2.2); rim.position.set(-4, 2, -3); scene.add(rim);
  const fill = new THREE.PointLight(0xfeef90, 6, 12); fill.position.set(-2.5, -1.5, 3); scene.add(fill);

  /* noise */
  const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  const lerp = (a, b, t) => a + (b - a) * t, fade = t => t * t * (3 - 2 * t);
  function noise(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = fade(x - xi), yf = fade(y - yi), zf = fade(z - zi);
    const n = (i, j, k) => hash(xi + i, yi + j, zi + k);
    return lerp(lerp(lerp(n(0,0,0), n(1,0,0), xf), lerp(n(0,1,0), n(1,1,0), xf), yf), lerp(lerp(n(0,0,1), n(1,0,1), xf), lerp(n(0,1,1), n(1,1,1), xf), yf), zf) * 2 - 1;
  }

  /* potato body */
  const geo = new THREE.SphereGeometry(1, 128, 96);
  const pos = geo.attributes.position, v = new THREE.Vector3();
  const dents = Array.from({ length: 9 }, (_, i) => new THREE.Vector3().setFromSphericalCoords(1, 0.5 + hash(i, 1, 2) * 2.2, hash(i, 3, 4) * Math.PI * 2));
  const colors = new Float32Array(pos.count * 3);
  const base = new THREE.Color(0x917859), dark = new THREE.Color(0x5e4b36), light = new THREE.Color(0xb39a78);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = v.clone().normalize();
    let r = 1 + 0.07 * noise(n.x * 1.4, n.y * 1.4, n.z * 1.4) + 0.018 * noise(n.x * 5, n.y * 5, n.z * 5);
    let d = 0;
    dents.forEach(p => { const a = n.angleTo(p); d += Math.exp(-(a * a) / 0.006); });
    r -= d * 0.035;
    v.copy(n).multiplyScalar(r);
    v.x *= 0.8; v.z *= 0.74; v.y *= 1.08;
    v.x += 0.06 * v.y * v.y;
    pos.setXYZ(i, v.x, v.y, v.z);
    const c = base.clone();
    c.lerp(light, Math.max(0, n.y) * 0.25);
    c.lerp(dark, Math.min(0.8, d * 0.9 + Math.max(0, noise(n.x * 9, n.y * 9, n.z * 9)) * 0.22));
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const potato = new THREE.Group();
  const body = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 }));
  potato.add(body);
  const outline = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x1e1a16, side: THREE.BackSide }));
  outline.scale.setScalar(1.045); potato.add(outline);

  /* face, placed on the real surface with a raycast */
  const ray = new THREE.Raycaster();
  const ink = new THREE.MeshBasicMaterial({ color: 0x1e1a16 });
  const onSurface = (x, y) => { ray.set(new THREE.Vector3(x, y, 5), new THREE.Vector3(0, 0, -1)); return ray.intersectObject(body)[0]; };
  const eyes = [];
  [[-0.2, 0.36], [0.14, 0.4]].forEach(([x, y]) => {
    const h = onSurface(x, y); if (!h) return;
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.062, 24, 16), ink);
    e.position.copy(h.point).addScaledVector(h.face.normal, 0.01); e.scale.z = 0.5; e.lookAt(h.point.clone().add(h.face.normal));
    potato.add(e); eyes.push(e);
  });
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xe8a6a0, transparent: true, opacity: 0.7, depthWrite: false });
  [[-0.36, 0.18], [0.3, 0.22]].forEach(([x, y]) => {
    const h = onSurface(x, y); if (!h) return;
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.1, 32), blushMat);
    b.position.copy(h.point).addScaledVector(h.face.normal, 0.012); b.lookAt(h.point.clone().add(h.face.normal)); b.scale.y = 0.7;
    potato.add(b);
  });
  const mh = onSurface(-0.03, 0.12);
  if (mh) {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.09, 6, 12), ink);
    m.position.copy(mh.point).addScaledVector(mh.face.normal, 0.012); m.rotation.z = Math.PI / 2 + 0.08; potato.add(m);
  }
  /* stick legs, like the logo */
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1e1a16, roughness: 0.6 });
  [[-0.22, 0.08], [0.2, -0.02]].forEach(([x, off], i) => {
    const pts = [new THREE.Vector3(x, -0.9, 0.22), new THREE.Vector3(x + 0.42 + off, -1.12, 0.36 + i * 0.05), new THREE.Vector3(x + 0.56 + off, -1.42, 0.36 + i * 0.05), new THREE.Vector3(x + 0.78 + off, -1.44, 0.42 + i * 0.05)];
    const leg = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.2), 40, 0.042, 10), legMat);
    potato.add(leg);
  });
  potato.position.y = 0.32;
  scene.add(potato);

  /* contact shadow */
  const sc = document.createElement("canvas"); sc.width = sc.height = 128;
  const g = sc.getContext("2d"); const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(30,26,22,.55)"); grd.addColorStop(1, "rgba(30,26,22,0)"); g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.42; shadow.scale.set(1, 0.55, 1); scene.add(shadow);

  /* orbiting fries */
  const fryGeo = new THREE.BoxGeometry(0.12, 0.12, 0.95, 1, 1, 6);
  { const p = fryGeo.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setX(i, p.getX(i) + 0.03 * Math.sin(z * 3)); } fryGeo.computeVertexNormals(); }
  const fryMat = new THREE.MeshStandardMaterial({ color: 0xf5cf55, roughness: 0.55 });
  const fryLine = new THREE.MeshBasicMaterial({ color: 0x1e1a16, side: THREE.BackSide });
  const ring = new THREE.Group(); ring.rotation.set(0.35, 0, -0.28); scene.add(ring);
  const fries = [];
  const N = 16;
  for (let i = 0; i < N; i++) {
    const f = new THREE.Group();
    const m = new THREE.Mesh(fryGeo, fryMat); const o = new THREE.Mesh(fryGeo, fryLine); o.scale.set(1.28, 1.28, 1.05);
    f.add(m, o);
    const a = (i / N) * Math.PI * 2, rad = 2.25 + (hash(i, 9, 1) - 0.5) * 0.6;
    f.userData = { a, rad, y: (hash(i, 2, 7) - 0.5) * 1.3, s: 0.42 + hash(i, 5, 5) * 0.34, spin: new THREE.Vector3(hash(i, 1, 1), hash(i, 2, 2), hash(i, 3, 3)).multiplyScalar(1.4) };
    f.scale.setScalar(f.userData.s);
    f.rotation.set(hash(i, 4, 4) * 6, hash(i, 6, 6) * 6, 0);
    ring.add(f); fries.push(f);
  }
  /* butter specks with depth */
  const pc = 70, pp = new Float32Array(pc * 3);
  for (let i = 0; i < pc; i++) pp.set([(hash(i, 1, 9) - 0.5) * 7, (hash(i, 8, 2) - 0.5) * 4.6, (hash(i, 3, 6) - 0.5) * 4 - 1], i * 3);
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pp, 3));
  const specks = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xfeef90, size: 0.06, sizeAttenuation: true, transparent: true, opacity: 0.9 }));
  scene.add(specks);

  /* interaction */
  const target = { x: 0, y: 0 }; let spinV = 0, dragging = false, lastX = 0, moved = 0, bounce = 0;
  stage.addEventListener("pointermove", e => {
    const r = stage.getBoundingClientRect();
    target.y = ((e.clientX - r.left) / r.width - 0.5) * 0.9;
    target.x = ((e.clientY - r.top) / r.height - 0.5) * 0.5;
    if (dragging) { spinV += (e.clientX - lastX) * 0.004; moved += Math.abs(e.clientX - lastX); lastX = e.clientX; }
  });
  stage.addEventListener("pointerdown", e => { dragging = true; moved = 0; lastX = e.clientX; stage.setPointerCapture?.(e.pointerId); stage.style.cursor = "grabbing"; });
  const up = () => { if (dragging && moved < 6) { bounce = 1; speak(); } dragging = false; stage.style.cursor = ""; };
  stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", () => { dragging = false; });
  stage.addEventListener("pointerleave", () => { target.x = target.y = 0; });

  let running = true, visible = true, raf = 0, t0 = performance.now(), blinkAt = 2;
  const clock = new THREE.Clock();
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    potato.rotation.y += (target.y + Math.sin(t * 0.6) * 0.12 - potato.rotation.y) * 0.06 + spinV;
    spinV *= 0.94;
    potato.rotation.x += (target.x * 0.6 - potato.rotation.x) * 0.06;
    potato.rotation.z = Math.sin(t * 0.9) * 0.05;
    let sy = 1, sx = 1;
    if (bounce > 0) { bounce = Math.max(0, bounce - dt * 1.6); const b = Math.sin((1 - bounce) * Math.PI * 3) * bounce; sy = 1 + b * 0.22; sx = 1 - b * 0.14; }
    potato.scale.set(sx, sy, sx);
    potato.position.y = 0.32 + Math.sin(t * 1.3) * 0.08 + (bounce > 0 ? Math.abs(Math.sin((1 - bounce) * Math.PI * 2)) * bounce * 0.5 : 0);
    shadow.scale.set(1 - (potato.position.y - 0.32) * 0.5, 0.55 - (potato.position.y - 0.32) * 0.25, 1);
    shadow.material.opacity = 0.9 - (potato.position.y - 0.32) * 0.8;
    /* blink */
    if (t > blinkAt) { const k = t - blinkAt; const s = k < 0.14 ? 1 - Math.sin(k / 0.14 * Math.PI) * 0.92 : 1; eyes.forEach(e => (e.scale.y = s)); if (k > 0.14) blinkAt = t + 2.5 + Math.random() * 3; }
    ring.rotation.y += dt * 0.35;
    fries.forEach((f, i) => { const u = f.userData; const a = u.a; f.position.set(Math.cos(a) * u.rad, u.y + Math.sin(t * 1.2 + i) * 0.12, Math.sin(a) * u.rad); f.rotation.x += dt * u.spin.x; f.rotation.y += dt * u.spin.y; });
    specks.rotation.y = t * 0.03; specks.position.y = Math.sin(t * 0.4) * 0.1;
    renderer.render(scene, camera);
    if (running && visible && !reduce) raf = requestAnimationFrame(frame);
  }
  const play = () => { cancelAnimationFrame(raf); clock.getDelta(); if (!reduce) raf = requestAnimationFrame(frame); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && running) play(); }, { threshold: 0.05 }).observe(stage);
  document.addEventListener("visibilitychange", () => { running = !document.hidden; if (running && visible) play(); });
  const resize = () => { renderer.setSize(W(), H()); camera.aspect = W() / H(); camera.position.z = W() < 480 ? 8.4 : 7.2; camera.updateProjectionMatrix(); if (reduce) renderer.render(scene, camera); };
  new ResizeObserver(resize).observe(stage);
  resize();
  frame();
  stage.classList.add("ready");
  setTimeout(() => speak("Aalu lelo!"), 400);
}
