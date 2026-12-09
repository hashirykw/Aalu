/* Menu page: a 3D smash burger on a yellow potato bun. Drag to spin, tap to stack it again. */
const stage = document.querySelector(".burger3d");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lowPower = (navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory < 2);
if (stage && !lowPower) {
  const go = () => (window.requestIdleCallback || (f => setTimeout(f, 300)))(() => import("./three.module.min.js").then(init).catch(() => {}));
  if (document.querySelector(".preloader:not([hidden])")) document.addEventListener("aalu:ready", go, { once: true }); else go();
}

function init(THREE) {
  const W = () => stage.clientWidth, H = () => stage.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  stage.prepend(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 1.6, 6.4); camera.lookAt(0, 0.1, 0);
  scene.add(new THREE.HemisphereLight(0xdff3fb, 0x917859, 1.2));
  const key = new THREE.DirectionalLight(0xfff3d6, 2.2); key.position.set(3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0x28abe3, 2); rim.position.set(-4, 2, -3); scene.add(rim);

  const ink = new THREE.MeshBasicMaterial({ color: 0x1e1a16, side: THREE.BackSide });
  const withLine = (geo, mat, s = 1.04) => { const g = new THREE.Group(); const m = new THREE.Mesh(geo, mat); const o = new THREE.Mesh(geo, ink); o.scale.setScalar(s); g.add(m, o); return g; };
  const bun = new THREE.MeshStandardMaterial({ color: 0xf6d04d, roughness: 0.55 });
  const burger = new THREE.Group();
  const layers = [];
  const add = (obj, y) => { obj.userData.y = y; obj.position.y = y; burger.add(obj); layers.push(obj); };

  /* bottom bun */
  const bb = withLine(new THREE.CylinderGeometry(1.25, 1.18, 0.38, 64), bun); add(bb, -0.55);
  /* patty: lumpy cylinder */
  const pg = new THREE.CylinderGeometry(1.32, 1.3, 0.34, 64, 3);
  { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const a = Math.atan2(z, x); const k = 1 + 0.04 * Math.sin(a * 7) + 0.03 * Math.sin(a * 13); p.setX(i, x * k); p.setZ(i, z * k); } pg.computeVertexNormals(); }
  add(withLine(pg, new THREE.MeshStandardMaterial({ color: 0x5e3b26, roughness: 0.9 })), -0.19);
  /* melted cheese: thin box with drooping corners */
  const cg = new THREE.BoxGeometry(2.2, 0.06, 2.2, 12, 1, 12);
  { const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const r = Math.max(Math.abs(x), Math.abs(z)); if (r > 1.0) p.setY(i, p.getY(i) - (r - 1.0) * 0.9); } cg.computeVertexNormals(); }
  const cheese = withLine(cg, new THREE.MeshStandardMaterial({ color: 0xf5a623, roughness: 0.4 }), 1.03); cheese.rotation.y = 0.5; add(cheese, 0.02);
  /* lettuce: wavy disc */
  const lg = new THREE.CylinderGeometry(1.42, 1.42, 0.05, 96, 1);
  { const p = lg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const a = Math.atan2(z, x); const r = Math.hypot(x, z); p.setY(i, p.getY(i) + Math.sin(a * 14) * 0.06 * (r / 1.42)); } lg.computeVertexNormals(); }
  add(withLine(lg, new THREE.MeshStandardMaterial({ color: 0x7cc152, roughness: 0.6 }), 1.02), 0.1);
  /* top bun: squashed half sphere + sesame */
  const tg = new THREE.SphereGeometry(1.3, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2);
  const top = withLine(tg, bun, 1.035); top.scale.y = 0.72;
  const seedMat = new THREE.MeshStandardMaterial({ color: 0xfff8d6, roughness: 0.5 });
  for (let i = 0; i < 26; i++) {
    const th = Math.acos(1 - Math.random() * 0.75), ph = Math.random() * Math.PI * 2;
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), seedMat);
    s.position.setFromSphericalCoords(1.31, th, ph); s.scale.set(1, 0.5, 1.8); s.lookAt(0, 0, 0); top.add(s);
  }
  add(top, 0.18);
  burger.rotation.x = 0.12; scene.add(burger);
  /* shadow */
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(30,26,22,.5)"); gr.addColorStop(1, "rgba(30,26,22,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -0.95; scene.add(sh);

  let drop = 1, spin = 0, drag = false, lx = 0, moved = 0, vis = true, run = true, raf = 0;
  const clock = new THREE.Clock();
  stage.addEventListener("pointerdown", e => { drag = true; moved = 0; lx = e.clientX; stage.setPointerCapture?.(e.pointerId); });
  stage.addEventListener("pointermove", e => { if (!drag) return; spin += (e.clientX - lx) * 0.005; moved += Math.abs(e.clientX - lx); lx = e.clientX; });
  stage.addEventListener("pointerup", () => { if (moved < 6) drop = 1; drag = false; });
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    if (drop > 0) drop = Math.max(0, drop - dt * 0.9);
    layers.forEach((l, i) => { const d = Math.max(0, drop * 1.6 - (layers.length - 1 - i) * 0.12); const e = d > 0 ? d * d * 3 : 0; l.position.y = l.userData.y + e; });
    burger.rotation.y += 0.006 + spin; spin *= 0.92;
    burger.position.y = Math.sin(t * 1.4) * 0.06;
    renderer.render(scene, camera);
    if (vis && run && !reduce) raf = requestAnimationFrame(frame);
  }
  const play = () => { cancelAnimationFrame(raf); clock.getDelta(); if (!reduce) raf = requestAnimationFrame(frame); };
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && run) play(); }).observe(stage);
  document.addEventListener("visibilitychange", () => { run = !document.hidden; if (run && vis) play(); });
  const resize = () => { renderer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); if (reduce) { drop = 0; frame(); } };
  new ResizeObserver(resize).observe(stage); resize();
  if (reduce) drop = 0;
  frame(); stage.classList.add("ready");
}
