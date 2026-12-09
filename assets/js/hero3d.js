/* Aalu hero: the logo potato in 3D, sitting on a yellow potato bun, fries floating round it.
   Flat cartoon (toon) shading + ink outlines so it matches the hand-drawn logo.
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
stage?.addEventListener("click", () => { if (!stage.classList.contains("ready")) speak(); });

function init(THREE) {
  const W = () => stage.clientWidth, H = () => stage.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(W(), H());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  stage.prepend(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W() / H(), 0.1, 60);
  const look = new THREE.Vector3(0, -0.15, 0);

  /* lights: toon materials read these as flat steps */
  scene.add(new THREE.AmbientLight(0xffffff, 1.25));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-3, 4, 5); scene.add(key);

  /* 3-step toon ramp, like a hand-shaded drawing */
  const ramp = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
  const toon = color => new THREE.MeshToonMaterial({ color, gradientMap: ramp });
  const INK = 0x1e1a16;
  const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  const outlined = (geo, mat, t = 0.045) => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(geo, mat);
    geo.computeBoundingSphere();
    const o = new THREE.Mesh(geo, inkMat); o.scale.setScalar(1 + t / Math.max(0.2, geo.boundingSphere.radius));
    g.add(m, o); g.userData.mesh = m; return g;
  };

  /* soft noise for a hand-made lumpy shape (no speckles: the logo is flat) */
  const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  const lerp = (a, b, t) => a + (b - a) * t, fade = t => t * t * (3 - 2 * t);
  const noise = (x, y, z) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = fade(x - xi), yf = fade(y - yi), zf = fade(z - zi), n = (i, j, k) => hash(xi + i, yi + j, zi + k);
    return lerp(lerp(lerp(n(0,0,0), n(1,0,0), xf), lerp(n(0,1,0), n(1,1,0), xf), yf), lerp(lerp(n(0,0,1), n(1,0,1), xf), lerp(n(0,1,1), n(1,1,1), xf), yf), zf) * 2 - 1;
  };

  const world = new THREE.Group(); scene.add(world);

  /* ---- the bun he sits on ---- */
  const prof = [[0, 0.3], [0.5, 0.29], [0.9, 0.24], [1.15, 0.14], [1.27, 0], [1.25, -0.12], [1.15, -0.2], [0.6, -0.24], [0, -0.24]].reverse().map(([x, y]) => new THREE.Vector2(x, y));
  const bunGeo = new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(40), 80);
  const bun = outlined(bunGeo, toon(0xf6d04d), 0.05);
  bun.position.y = -1.25; world.add(bun);
  const seed = toon(0xfff8d6);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + hash(i, 1, 1) * 0.3, r = 0.55 + hash(i, 2, 2) * 0.55;
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), seed);
    s.position.set(Math.cos(a) * r, -1.25 + 0.3 - 0.08 * (r / 1.15) ** 2 - (r > 0.9 ? 0.06 : 0), Math.sin(a) * r); s.scale.set(1.8, 0.5, 1); s.rotation.y = -a;
    world.add(s);
  }

  /* ---- the potato ---- */
  const geo = new THREE.SphereGeometry(1, 96, 72);
  const pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = v.clone().normalize();
    const r = 1 + 0.045 * noise(n.x * 1.3 + 3, n.y * 1.3, n.z * 1.3);
    v.copy(n).multiplyScalar(r);
    v.x *= 0.78; v.z *= 0.7; v.y *= 1.12;
    if (v.y < 0) v.x *= 1 + v.y * -0.06;
    v.x += 0.07 * v.y * v.y;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const potato = new THREE.Group();
  const body = outlined(geo, toon(0x917859), 0.06);
  potato.add(body);
  const bodyMesh = body.userData.mesh;

  /* face, placed on the real surface */
  const ray = new THREE.Raycaster();
  const hit = (x, y) => { ray.set(new THREE.Vector3(x, y, 5), new THREE.Vector3(0, 0, -1)); return ray.intersectObject(bodyMesh)[0]; };
  const place = (m, h, lift = 0.008) => { m.position.copy(h.point).addScaledVector(h.face.normal, lift); m.lookAt(h.point.clone().add(h.face.normal)); };
  const inkFlat = new THREE.MeshBasicMaterial({ color: INK });
  const eyes = [];
  [[-0.19, 0.42], [0.17, 0.46]].forEach(([x, y]) => { const h = hit(x, y); if (!h) return; const e = new THREE.Mesh(new THREE.CircleGeometry(0.075, 32), inkFlat); place(e, h); potato.add(e); eyes.push(e); });
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xd99a8f, transparent: true, opacity: 0.85 });
  [[-0.36, 0.24], [0.32, 0.28]].forEach(([x, y]) => {
    const h = hit(x, y); if (!h) return;
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.11, 32), blushMat); place(b, h, 0.006); b.scale.y = 0.62; potato.add(b);
    [[-0.04, 0.01], [0.02, 0.025], [0.045, -0.015]].forEach(([dx, dy]) => { const hh = hit(x + dx, y + dy); if (!hh) return; const d = new THREE.Mesh(new THREE.CircleGeometry(0.012, 10), inkFlat); place(d, hh, 0.012); potato.add(d); });
  });
  const mh = hit(-0.01, 0.2);
  if (mh) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.03), inkFlat); place(m, mh, 0.01); m.rotateZ(0.06); potato.add(m); }

  /* stick legs dangling over the bun edge, like the logo */
  const legMat = new THREE.MeshBasicMaterial({ color: INK });
  [[-0.2, 0], [0.22, 0.06]].forEach(([x, k]) => {
    const pts = [new THREE.Vector3(x, -1.0, 0.35), new THREE.Vector3(x + 0.12, -1.02, 0.95 + k), new THREE.Vector3(x + 0.16, -1.45, 1.18 + k), new THREE.Vector3(x + 0.36, -1.5, 1.24 + k)];
    potato.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.15), 40, 0.045, 10), legMat));
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), legMat); foot.position.copy(pts[3]); potato.add(foot);
  });
  world.add(potato);

  /* ---- fries floating in a wide ring ---- */
  const fryGeo = new THREE.BoxGeometry(0.15, 0.15, 1.05, 1, 1, 1);
  const fryMat = toon(0xf5cf55);
  const ring = new THREE.Group(); ring.rotation.set(0.42, 0, -0.18); world.add(ring);
  const fries = [];
  const N = 9;
  for (let i = 0; i < N; i++) {
    const f = outlined(fryGeo, fryMat, 0.035);
    const u = { a: (i / N) * Math.PI * 2, rad: 2.75 + (hash(i, 9, 1) - 0.5) * 0.4, y: (hash(i, 2, 7) - 0.5) * 0.9, s: 0.55 + hash(i, 5, 5) * 0.3, sx: 0.6 + hash(i, 1, 3), sy: 0.6 + hash(i, 4, 2) };
    f.userData = u; f.scale.setScalar(u.s);
    f.rotation.set(hash(i, 4, 4) * 6, hash(i, 6, 6) * 6, 0);
    ring.add(f); fries.push(f);
  }
  /* butter sparkles in the back */
  const spark = new THREE.Group(); world.add(spark);
  const sg = new THREE.OctahedronGeometry(0.07, 0), sm = new THREE.MeshBasicMaterial({ color: 0xfeef90 });
  for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(sg, sm); s.position.set((hash(i, 7, 1) - 0.5) * 6.5, (hash(i, 3, 8) - 0.5) * 4.4 + 0.4, -1.6 - hash(i, 5, 2) * 1.5); s.userData.p = hash(i, 9, 9) * 6; spark.add(s); }

  /* contact shadow under the bun */
  const sc = document.createElement("canvas"); sc.width = sc.height = 128;
  const g = sc.getContext("2d"); const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(30,26,22,.45)"); grd.addColorStop(1, "rgba(30,26,22,0)"); g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.5; shadow.scale.set(1, 0.6, 1); world.add(shadow);

  /* ---- interaction ---- */
  const target = { x: 0, y: 0 }; let spinV = 0, dragging = false, lastX = 0, moved = 0, bounce = 0;
  stage.addEventListener("pointermove", e => {
    const r = stage.getBoundingClientRect();
    target.y = ((e.clientX - r.left) / r.width - 0.5) * 0.8;
    target.x = ((e.clientY - r.top) / r.height - 0.5) * 0.3;
    if (dragging) { spinV += (e.clientX - lastX) * 0.004; moved += Math.abs(e.clientX - lastX); lastX = e.clientX; }
  });
  stage.addEventListener("pointerdown", e => { dragging = true; moved = 0; lastX = e.clientX; stage.style.cursor = "grabbing"; });
  const up = () => { if (dragging && moved < 6) { bounce = 1; speak(); } dragging = false; stage.style.cursor = ""; };
  stage.addEventListener("pointerup", up);
  stage.addEventListener("pointercancel", () => { dragging = false; });
  stage.addEventListener("pointerleave", () => { target.x = target.y = 0; dragging = false; });

  let running = true, visible = true, raf = 0, blinkAt = 2, spinAngle = 0;
  const clock = new THREE.Clock();
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    spinAngle += spinV; spinV *= 0.93;
    world.rotation.y += (target.y + Math.sin(t * 0.5) * 0.18 + spinAngle - world.rotation.y) * 0.07;
    world.rotation.x += (target.x * 0.5 - world.rotation.x) * 0.06;
    let sy = 1, sx = 1, jump = 0;
    if (bounce > 0) { bounce = Math.max(0, bounce - dt * 1.5); const ph = 1 - bounce; jump = Math.max(0, Math.sin(ph * Math.PI * 2)) * bounce * 0.45; const sq = Math.sin(ph * Math.PI * 4) * bounce; sy = 1 + sq * 0.12; sx = 1 - sq * 0.08; }
    potato.scale.set(sx, sy, sx);
    potato.position.y = jump + Math.sin(t * 1.6) * 0.02;
    potato.rotation.z = Math.sin(t * 0.9) * 0.035;
    if (t > blinkAt) { const k = t - blinkAt; const s = k < 0.13 ? Math.max(0.08, 1 - Math.sin(k / 0.13 * Math.PI)) : 1; eyes.forEach(e => (e.scale.y = s)); if (k > 0.13) blinkAt = t + 2.4 + Math.random() * 3; }
    ring.rotation.y += dt * 0.3;
    fries.forEach((f, i) => { const u = f.userData; f.position.set(Math.cos(u.a) * u.rad, u.y + Math.sin(t * 1.1 + i) * 0.14, Math.sin(u.a) * u.rad); f.rotation.x += dt * u.sx; f.rotation.y += dt * u.sy; });
    spark.children.forEach(s => { const k = 0.6 + 0.4 * Math.sin(t * 2 + s.userData.p); s.scale.setScalar(k); s.rotation.y = t + s.userData.p; });
    renderer.render(scene, camera);
    if (running && visible && !reduce) raf = requestAnimationFrame(frame);
  }
  const play = () => { cancelAnimationFrame(raf); clock.getDelta(); if (!reduce) raf = requestAnimationFrame(frame); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && running) play(); }, { threshold: 0.05 }).observe(stage);
  document.addEventListener("visibilitychange", () => { running = !document.hidden; if (running && visible) play(); });
  const resize = () => {
    renderer.setSize(W(), H()); camera.aspect = W() / H();
    const narrow = camera.aspect < 0.9;
    camera.position.set(0, 0.55, narrow ? 10.2 : 8.4); camera.lookAt(look);
    camera.updateProjectionMatrix(); if (reduce) renderer.render(scene, camera);
  };
  new ResizeObserver(resize).observe(stage);
  resize();
  frame();
  stage.classList.add("ready");
  setTimeout(() => speak("Aalu lelo!"), 400);
}
