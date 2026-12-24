/* Aalu hero: a 3D lazy susan carrying the real dishes.
   Drag or swipe to spin, tap a dish to bring it round, tap the front one to open it.
   Loads after the preloader, pauses off-screen, falls back to a still for reduced motion / low power. */
const stage = document.querySelector(".susan");
const D = window.AALU;
const ORDER = ["special-one", "signature", "kumpir", "oklahoma", "onion-rings", "garlic-parsley", "mushroom-melt", "thick-cut"];
const items = ORDER.map(id => D.items.find(i => i.id === id));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lowPower = (navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory < 2);
const el = { name: document.querySelector(".sl-name"), price: document.querySelector(".sl-price"), tag: document.querySelector(".sl-tag"), add: document.querySelector(".sl-add"), box: document.querySelector(".susan-label") };
let cur = 0, api = null;

function label(i) {
  cur = (i + items.length) % items.length;
  const it = items[cur];
  el.name.textContent = it.name; el.tag.textContent = it.tag;
  el.price.textContent = it.price ? "Rs. " + it.price.toLocaleString("en-PK") : "Price at counter";
  el.add.dataset.add = it.id; el.add.setAttribute("aria-label", "Add " + it.name + " to bag");
  el.box.classList.remove("swap"); void el.box.offsetWidth; el.box.classList.add("swap");
}
const poster = stage?.querySelector(".poster");
function go(step) { if (api) api.step(step); else { label(cur + step); if (poster) poster.src = `assets/img/${items[cur].cut}.webp`; } }
document.querySelector("[data-susan=prev]")?.addEventListener("click", () => go(-1));
document.querySelector("[data-susan=next]")?.addEventListener("click", () => go(1));
stage?.addEventListener("keydown", e => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); if (e.key === "Enter") window.aaluOpen?.(items[cur].id); });

function boot() {
  if (!stage || lowPower || reduce) return;
  (window.requestIdleCallback || (f => setTimeout(f, 200)))(() => import("./three.module.min.js").then(init).catch(() => {}));
}
if (document.querySelector(".preloader:not([hidden])")) document.addEventListener("aalu:ready", boot, { once: true }); else boot();

async function init(THREE) {
  const N = items.length, STEP = Math.PI * 2 / N, R = 3.25;
  const loader = new THREE.TextureLoader();
  const small = innerWidth < 700;
  const tex = await Promise.all(items.map(it => loader.loadAsync(`assets/img/${it.cut}${small ? "-sm" : ""}.webp`)));
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = false;
  renderer.domElement.setAttribute("aria-hidden", "true");
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 80);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9fd8f2, 1.9));
  const key = new THREE.DirectionalLight(0xfff3d6, 2.4); key.position.set(-5, 9, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 1.1); rim.position.set(6, 3, -6); scene.add(rim);

  /* ---- the table: printed with Aalu's tray paper ---- */
  await document.fonts.load("700 80px Fredoka").catch(() => {});
  const S = 2048, cv = document.createElement("canvas"); cv.width = cv.height = S;
  const g = cv.getContext("2d");
  g.fillStyle = "#FFFDF4"; g.fillRect(0, 0, S, S);
  const h = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const blob = (x, y, r, a, c, line) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -r * 1.25); g.bezierCurveTo(r, -r * 1.2, r * 1.05, r * .1, r * .85, r * .7); g.bezierCurveTo(r * .5, r * 1.35, -r * .7, r * 1.25, -r * .9, r * .5); g.bezierCurveTo(-r * 1.1, -r * .3, -r * .8, -r * 1.2, 0, -r * 1.25); if (line) { g.strokeStyle = c; g.lineWidth = 4; g.stroke(); } else { g.fillStyle = c; g.fill(); } g.restore(); };
  let k = 0;
  for (let y = 60; y < S; y += 128) for (let x = 60 + (k % 2) * 64; x < S; x += 128) {
    const q = Math.floor(h(x, y) * 5), jx = x + (h(x, 3) - .5) * 40, jy = y + (h(y, 9) - .5) * 40, a = h(x, y + 1) * 1.2 - .6;
    if (q === 0) blob(jx, jy, 17, a, "#28ABE3"); else if (q === 1) blob(jx, jy, 17, a, "#C2543D"); else if (q === 2) blob(jx, jy, 17, a, "#28ABE3", true);
    else if (q === 3) { g.save(); g.translate(jx, jy); g.rotate(a * .3 - .1); g.fillStyle = "#28ABE3"; g.font = "600 30px Fredoka, sans-serif"; g.textAlign = "center"; g.fillText("you", 0, 0); g.font = "600 23px Fredoka, sans-serif"; g.fillText("matter", 0, 24); g.restore(); }
    if (x + 128 >= S) k++;
  }
  g.lineWidth = 26; g.strokeStyle = "#28ABE3"; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 40, 0, 7); g.stroke();
  g.lineWidth = 6; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 84, 0, 7); g.stroke();
  const top = new THREE.CanvasTexture(cv); top.colorSpace = THREE.SRGBColorSpace; top.anisotropy = renderer.capabilities.getMaxAnisotropy(); top.center.set(.5, .5);
  const world = new THREE.Group(); scene.add(world);
  const table = new THREE.Group(); world.add(table);
  const TR = 4.55;
  const pts = [[0, 0], [TR - .1, 0], [TR, -.05], [TR + .02, -.16], [TR - .08, -.27], [TR - .5, -.3], [0, -.3]].map(p => new THREE.Vector2(p[0], p[1]));
  const rimM = new THREE.MeshPhysicalMaterial({ color: 0xfee878, side: THREE.DoubleSide, roughness: .38, clearcoat: .7, clearcoatRoughness: .25 });
  table.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 128), rimM));
  /* ink outline, so the table belongs to the logo */
  const ink = new THREE.MeshBasicMaterial({ color: 0x1e1a16 });
  const hull = new THREE.Mesh(new THREE.LatheGeometry([[0, .035], [TR - .04, .035], [TR + .07, -.04], [TR + .09, -.17], [TR - .02, -.33], [TR - .5, -.37], [0, -.37]].map(q => new THREE.Vector2(q[0], q[1])), 128), ink); table.add(hull);
  const ringM = new THREE.Mesh(new THREE.TorusGeometry(TR - .1, .022, 8, 160), new THREE.MeshBasicMaterial({ color: 0x1e1a16 })); ringM.rotation.x = Math.PI / 2; ringM.position.y = .012; table.add(ringM);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(TR - .12, 128), new THREE.MeshStandardMaterial({ map: top, roughness: .75 }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = .006; table.add(disc);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.1, .5, 96), new THREE.MeshPhysicalMaterial({ color: 0x28abe3, roughness: .35, clearcoat: .6 }));
  foot.position.y = -.55; world.add(foot);

  const soft = (inner, w, hh) => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), r = x.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, inner); r.addColorStop(.45, inner.replace(/[\d.]+\)$/, m => parseFloat(m) * .55 + ")")); r.addColorStop(1, inner.replace(/[\d.]+\)$/, "0)")); x.fillStyle = r; x.fillRect(0, 0, 256, 256); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; };
  const ground = soft("rgba(6,45,75,.5)", 13, 8.5); ground.position.y = -.8; world.add(ground);

  /* ---- dishes: real photos, always square to the camera ---- */
  const dishes = items.map((it, i) => {
    const t = tex[i]; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    const ar = t.image.width / t.image.height, burger = it.type === "burger", w = burger ? 1.95 : 2.35;
    const geo = new THREE.PlaneGeometry(w, w / ar); geo.translate(0, w / ar / 2, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
    m.userData.i = i;
    const sh = soft("rgba(20,40,60,.62)", w * 1.12, w * .62); sh.position.y = .014;
    world.add(sh, m);
    return { m, sh, drop: 1, pop: 0 };
  });

  /* ---- motion ---- */
  let ang = -STEP * 5, target = 0, vel = 0, drag = false, lx = 0, moved = 0, idle = 0, t0 = performance.now(), px = 0, py = 0, cx = 0, cy = 0, front = 0;
  const mod = a => Math.atan2(Math.sin(a), Math.cos(a));
  const step = n => { target = Math.round(target / STEP) * STEP - n * STEP; idle = 0; };
  api = { step };
  const ray = new THREE.Raycaster(), mp = new THREE.Vector2();
  stage.addEventListener("pointerdown", e => { drag = true; moved = 0; lx = e.clientX; vel = 0; idle = -4; stage.classList.add("grab"); });
  addEventListener("pointermove", e => {
    px = (e.clientX / innerWidth - .5); py = (e.clientY / innerHeight - .5);
    if (!drag) return;
    const dx = e.clientX - lx; lx = e.clientX; moved += Math.abs(dx);
    const f = 2.6 / Math.max(420, stage.clientWidth * .6); target += dx * f; ang += dx * f; vel = dx * f;
  }, { passive: true });
  const up = e => {
    if (!drag) return; drag = false; stage.classList.remove("grab");
    if (moved < 7 && e.type === "pointerup") {
      const r = stage.getBoundingClientRect(); mp.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(mp, cam);
      const hit = ray.intersectObjects(dishes.map(d => d.m)).filter(x => x.object.renderOrder > 0).sort((a, b) => b.object.renderOrder - a.object.renderOrder)[0];
      if (hit) { const i = hit.object.userData.i; if (i === front) { dishes[i].pop = 1; setTimeout(() => window.aaluOpen?.(items[i].id), 170); } else target = ang - mod(ang + i * STEP); }
    } else target = Math.round((target + vel * 9) / STEP) * STEP;
    idle = -4;
  };
  addEventListener("pointerup", up); addEventListener("pointercancel", up);

  const outBack = x => { const c = 1.55; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  let raf = 0, vis = true, last = performance.now();
  const dim = new THREE.Color();
  function draw(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; const T = (now - t0) / 1000;
    idle += dt; if (idle > 3.4 && !drag) step(1);
    ang += (target - ang) * (1 - Math.exp(-dt * (drag ? 30 : 5.2)));
    cx += (px - cx) * .05; cy += (py - cy) * .05;
    cam.position.x = cx * 1.5; cam.position.y = cam.userData.y - cy * .7; cam.lookAt(0, cam.userData.ly, 0);
    table.rotation.y = ang;
    const inn = Math.min(1, T / 1.1); world.scale.setScalar(.8 + .2 * (1 - Math.pow(1 - inn, 4)));
    let best = -2, bi = 0;
    dishes.forEach((d, i) => {
      const a = ang + i * STEP, z = Math.cos(a), x = Math.sin(a), f = Math.max(0, z);
      if (z > best) { best = z; bi = i; }
      const p = Math.min(1, Math.max(0, (T - .25 - ((i * 3) % N) * .09) / .75)), e = p <= 0 ? 0 : outBack(p);
      d.pop = Math.max(0, d.pop - dt * 3);
      const near = Math.pow(f, 7), s = (.84 + near * .5 + Math.sin(d.pop * Math.PI) * .08);
      d.m.position.set(x * R, .02 + (1 - e) * 5 + near * .04 * Math.sin(T * 1.8), z * R);
      d.m.quaternion.copy(cam.quaternion); d.m.scale.setScalar(Math.max(.001, s * Math.min(1, p * 3)));
      d.m.renderOrder = Math.round((z + 2) * 100);
      d.sh.position.x = x * R; d.sh.position.z = z * R - .12; d.sh.scale.set(s, s, s); d.sh.material.opacity = e > .6 ? Math.min(1, (e - .6) * 2.5) : 0;
      const v = .80 + .20 * Math.min(1, (z + 1) / 1.5); d.m.material.color.copy(dim.setRGB(v, v + (1 - v) * .35, v + (1 - v) * .7));
    });
    if (bi !== front || !draw.once) { front = bi; draw.once = true; label(bi); }
    renderer.render(scene, cam);
    if (vis) raf = requestAnimationFrame(draw);
  }
  const play = () => { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(draw); };
  let seen = true;
  const sync = () => { const v = seen && !document.hidden; if (v && !vis) { vis = true; play(); } else if (!v) { vis = false; cancelAnimationFrame(raf); } };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }, { threshold: .05 }).observe(stage);
  document.addEventListener("visibilitychange", sync);
  const fit = () => {
    const w = stage.clientWidth, hh = stage.clientHeight, ar = w / hh; renderer.setSize(w, hh); cam.aspect = ar;
    const dist = ar > 1.5 ? 15.2 : ar > 1 ? 15.5 : 16.5;
    cam.userData.y = dist * .36; cam.userData.ly = ar > 1 ? .5 : .62; cam.position.set(0, cam.userData.y, dist); cam.updateProjectionMatrix();
  };
  new ResizeObserver(fit).observe(stage); fit();
  label(0); t0 = performance.now(); play();
  requestAnimationFrame(() => stage.classList.add("ready"));
}
if (el.name) label(0);
