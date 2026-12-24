/* Aalu: shared site behaviour */
(() => {
  const D = window.AALU;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const money = n => "Rs. " + Math.round(n).toLocaleString("en-PK");
  const priceTxt = it => it.price ? money(it.price) : "Price at counter";
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  const ss = {
    get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch {} }
  };
  const img = (name, sm) => name ? `assets/img/${name}${sm ? "-sm" : ""}.webp` : "";
  const ICON = {
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    cup: '<svg viewBox="0 0 64 80" fill="none" stroke="#1E1A16" stroke-width="3.5" stroke-linejoin="round"><path d="M10 18h44l-6 56H16z" fill="#fff"/><path d="M8 12h48v8H8z" fill="#FEEF90"/><path d="M36 12l6-10h8"/><path d="M14 40h36" stroke-dasharray="4 5"/></svg>'
  };
  const byId = id => D.items.find(i => i.id === id);
  const picture = (it, sm) => it.img
    ? `<img src="${img(it.img, sm)}" alt="${it.name}" loading="lazy" decoding="async" width="${sm ? 400 : 720}" height="${sm ? 400 : 720}">`
    : `<div class="swatch ${it.swatch}" role="img" aria-label="${it.name}">${ICON.cup}</div>`;
  const chili = n => n ? `<span class="chili" title="Spice ${n}/3">${"<i></i>".repeat(n)}</span>` : "";

  /* ---------------- theme ---------------- */
  function setTheme(t, origin) {
    const apply = () => { document.documentElement.dataset.theme = t; store.set("aalu-theme", t); syncTheme(); };
    if (document.startViewTransition && !reduce && origin) {
      const r = origin.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      document.startViewTransition(apply).ready.then(() => {
        document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
          { duration: 650, easing: "cubic-bezier(.76,0,.24,1)", pseudoElement: "::view-transition-new(root)" });
      });
    } else apply();
  }
  function syncTheme() {
    const t = document.documentElement.dataset.theme || "light";
    $$(".theme-switch button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.t === t)));
  }
  $$(".theme-switch button").forEach(b => b.addEventListener("click", () => setTheme(b.dataset.t, b)));
  syncTheme();

  /* ---------------- preloader ---------------- */
  const pl = $(".preloader");
  if (pl) {
    const seen = ss.get("aalu-seen");
    document.body.classList.add("loading");
    const word = "AAALUUUUU!";
    const w = $(".pl-word", pl);
    if (w) w.innerHTML = [...word].map((c, i) => `<span style="animation-delay:${(seen ? .5 : 1.45) + i * .06}s">${c}</span>`).join("");
    const line = $(".pl-line", pl);
    if (line) line.style.animationDelay = (seen ? 1.05 : 2.2) + "s";
    if (seen) pl.classList.add("quick");
    const total = reduce ? 300 : seen ? 1700 : 3500;
    let done = false;
    const leave = () => {
      if (done) return; done = true;
      ss.set("aalu-seen", "1");
      pl.classList.add("is-leaving");
      document.body.classList.remove("loading");
      setTimeout(() => { pl.hidden = true; document.dispatchEvent(new Event("aalu:ready")); }, reduce ? 0 : 700);
    };
    const start = () => setTimeout(leave, total);
    if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
    setTimeout(leave, total + 2500);
    pl.addEventListener("click", leave);
  } else document.dispatchEvent(new Event("aalu:ready"));

  /* ---------------- nav dropdowns ---------------- */
  $$("[data-dd]").forEach(li => {
    const btn = $(".nav-link", li), menu = $(".dropdown", li);
    let t;
    const open = v => { btn.setAttribute("aria-expanded", String(v)); menu.classList.toggle("open", v); };
    const hoverable = matchMedia("(hover:hover)").matches;
    if (hoverable) {
      li.addEventListener("mouseenter", () => { clearTimeout(t); $$("[data-dd]").forEach(o => o !== li && $(".dropdown", o).classList.remove("open")); open(true); });
      li.addEventListener("mouseleave", () => { t = setTimeout(() => open(false), 160); });
    }
    btn.addEventListener("click", e => { e.preventDefault(); open(btn.getAttribute("aria-expanded") !== "true"); if (menu.classList.contains("open")) $("a", menu)?.focus({ preventScroll: true }); });
    li.addEventListener("keydown", e => {
      const links = $$("a", menu), i = links.indexOf(document.activeElement);
      if (e.key === "Escape") { open(false); btn.focus(); }
      if (e.key === "ArrowDown") { e.preventDefault(); if (!menu.classList.contains("open")) open(true); links[(i + 1) % links.length]?.focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); links[(i - 1 + links.length) % links.length]?.focus(); }
    });
    li.addEventListener("focusout", e => { if (!li.contains(e.relatedTarget)) open(false); });
  });
  document.addEventListener("click", e => { if (!e.target.closest("[data-dd]")) $$("[data-dd]").forEach(li => { $(".dropdown", li).classList.remove("open"); $(".nav-link", li).setAttribute("aria-expanded", "false"); }); });

  /* mobile menu: small dropdown card */
  const mnav = $(".mnav"), mtog = $(".menu-toggle");
  const mOpen = v => { mnav?.classList.toggle("open", v); mtog?.setAttribute("aria-expanded", String(v)); if (v) $("summary,a", mnav)?.focus({ preventScroll: true }); };
  mtog?.addEventListener("click", e => { e.stopPropagation(); mOpen(!mnav.classList.contains("open")); });
  $$(".mnav a").forEach(a => a.addEventListener("click", () => mOpen(false)));
  document.addEventListener("click", e => { if (mnav?.classList.contains("open") && !mnav.contains(e.target)) mOpen(false); });
  addEventListener("resize", () => { if (innerWidth > 1080) mOpen(false); });

  /* ---------------- overlays ---------------- */
  const overlay = $(".overlay");
  let openLayer = null, lastFocus = null;
  function showLayer(el) {
    closeLayer(true);
    lastFocus = document.activeElement;
    openLayer = el; el.classList.add("show"); overlay.classList.add("show");
    document.documentElement.style.overflow = "hidden";
    setTimeout(() => (el.querySelector("[autofocus]") || el.querySelector("button,a,input"))?.focus({ preventScroll: true }), 60);
  }
  function closeLayer(silent) {
    if (!openLayer) return;
    const el = openLayer; openLayer = null;
    el.classList.remove("show"); overlay.classList.remove("show");
    $$("video", el).forEach(v => v.pause());
    document.documentElement.style.overflow = "";
    if (!silent) lastFocus?.focus?.({ preventScroll: true });
  }
  window.aaluShow = showLayer;
  overlay?.addEventListener("click", () => closeLayer());
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { if (openLayer) closeLayer(); else if (mnav?.classList.contains("open")) { mOpen(false); mtog?.focus(); } else if (chat?.classList.contains("open")) chatOpen(false); }
    if (e.key === "Tab" && openLayer) {
      const f = $$('button,a[href],input,textarea,[tabindex]:not([tabindex="-1"])', openLayer).filter(x => x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
  });
  document.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeLayer(); });

  /* ---------------- toast ---------------- */
  const toast = $(".toast"); let tt;
  function say(title, sub) {
    if (!toast) return;
    $("b", toast).textContent = title; $("small", toast).textContent = sub || "";
    toast.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("show"), 2600);
  }
  window.aaluSay = say;

  /* ---------------- cart ---------------- */
  let cart = store.get("aalu-cart", []).filter(l => byId(l.id));
  const lineKey = l => l.id + "|" + (l.opts || []).sort().join(",") + "|" + (l.dip || "");
  const lineUnit = l => { const it = byId(l.id); if (!it) return 0; const ops = D.options[it.type] || []; return (it.price || 0) + (l.opts || []).reduce((s, o) => s + (ops.find(x => x.id === o)?.price || 0), 0); };
  const subtotal = () => cart.reduce((s, l) => s + lineUnit(l) * l.qty, 0);
  const unpriced = () => cart.some(l => byId(l.id) && !byId(l.id).price);
  const count = () => cart.reduce((s, l) => s + l.qty, 0);
  function saveCart() { store.set("aalu-cart", cart); renderCart(); document.dispatchEvent(new Event("aalu:cart")); }
  function addToCart(id, qty = 1, opts = [], dip = "") {
    const l = { id, qty, opts: [...opts], dip };
    const k = lineKey(l), ex = cart.find(c => lineKey(c) === k);
    if (ex) ex.qty += qty; else cart.push(l);
    saveCart();
    $$(".cart-count").forEach(c => { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); });
    const it = byId(id);
    say("Added! " + (qty > 1 ? qty + "× " : "") + it.name, ["Aalu lelo, aur lelo.", "Good choice.", "Diet kal se."][Math.floor(Math.random() * 3)]);
  }
  window.aaluCart = { add: addToCart, get: () => cart, subtotal, count, unpriced, clear() { cart = []; saveCart(); }, lineUnit, set(i, q) { if (q <= 0) cart.splice(i, 1); else cart[i].qty = q; saveCart(); } };
  const optLabel = l => { const it = byId(l.id); const ops = D.options[it?.type] || []; return [...(l.opts || []).map(o => ops.find(x => x.id === o)?.label).filter(Boolean), l.dip ? "Dip: " + l.dip : ""].filter(Boolean).join(" · "); };
  window.aaluOptLabel = optLabel;
  function cartLines(compact) {
    return cart.map((l, i) => {
      const it = byId(l.id); if (!it) return "";
      return `<div class="ci">${picture(it, true)}<div><b>${it.name}</b><small>${optLabel(l) || it.tag}</small>
        ${compact ? `<small>Qty ${l.qty}</small>` : `<div class="qty sm" style="margin-top:6px"><button type="button" data-q="${i}" data-d="-1" aria-label="One less">−</button><output>${l.qty}</output><button type="button" data-q="${i}" data-d="1" aria-label="One more">+</button></div>`}</div>
        <div class="right"><b>${it.price ? money(lineUnit(l) * l.qty) : "At counter"}</b>${compact ? "" : `<button class="rm" type="button" data-rm="${i}">Remove</button>`}</div></div>`;
    }).join("");
  }
  window.aaluCartLines = cartLines;
  function renderCart() {
    $$(".cart-count").forEach(c => { const n = count(); c.textContent = n; c.classList.toggle("has", n > 0); });
    const body = $(".drawer-body"), foot = $(".drawer-foot");
    if (!body) return;
    if (!cart.length) {
      body.innerHTML = `<div class="empty"><img src="assets/img/mascot.png" alt="" width="120" height="153"><h3>Cart khaali hai.</h3><p>Aalu lelo. Seriously, they're right there.</p><a class="btn btn-sky" href="menu.html">See the menu</a></div>`;
      foot.hidden = true; return;
    }
    foot.hidden = false;
    const hasFries = cart.some(l => ["fries", "bowls"].includes(byId(l.id)?.cat));
    body.innerHTML = cartLines(false) + (hasFries ? "" : `<div class="upsell"><img src="${img("p-thick-cut", true)}" alt="Thick cut fries" width="56" height="56"><p>Aalu place pe, bina aalu ke? Hum judge karenge.</p><button class="btn btn-sm btn-ink" type="button" data-add="thick-cut">Add ${money(180)}</button></div>`);
    $(".d-sub", foot).textContent = money(subtotal()) + (unpriced() ? " + counter items" : "");
  }
  document.addEventListener("click", e => {
    const q = e.target.closest("[data-q]"); if (q) { const i = +q.dataset.q; window.aaluCart.set(i, cart[i].qty + +q.dataset.d); }
    const rm = e.target.closest("[data-rm]"); if (rm) window.aaluCart.set(+rm.dataset.rm, 0);
    const ad = e.target.closest("[data-add]"); if (ad) { e.stopPropagation(); addToCart(ad.dataset.add); }
  });
  $$("[data-cart-open]").forEach(b => b.addEventListener("click", () => { renderCart(); showLayer($(".drawer")); }));
  renderCart();

  /* ---------------- product popup ---------------- */
  const pm = $("#productModal");
  function openProduct(id) {
    const it = byId(id); if (!it || !pm) return;
    const ops = D.options[it.type] || [];
    const needsDip = false;
    let qty = 1;
    pm.innerHTML = `<button class="icon-btn modal-close" data-close aria-label="Close">${ICON.x}</button>
      <div class="pm"><div class="pm-img">${picture(it)}</div>
      <div class="pm-body"><div><span class="tag">${it.tag}</span> ${chili(it.spice)}</div>
        <h2 id="pmTitle">${it.name}</h2><p>${it.desc}</p>
        ${ops.length ? `<div class="lbl" style="font:600 15px var(--f-display);margin:6px 0 8px">Make it yours</div>` + ops.map(o => `<label class="opt"><input type="checkbox" value="${o.id}"><span>${o.label}</span><em>+${money(o.price)}</em></label>`).join("") : ""}
        ${needsDip ? `<div class="field" style="margin-top:10px"><span class="lbl" id="dipL">Pick a dip</span><select data-select aria-labelledby="dipL" class="pm-dip">${D.dips.map(d => `<option>${d}</option>`).join("")}</select></div>` : ""}
        <div class="pm-foot"><div class="qty"><button type="button" class="qm" aria-label="One less">−</button><output class="qo">1</output><button type="button" class="qp" aria-label="One more">+</button></div>
        <button class="btn btn-sky btn-lg pm-add" type="button">Add · <span class="pm-total">${priceTxt(it)}</span></button></div>
      </div></div>`;
    pm.setAttribute("aria-labelledby", "pmTitle");
    enhanceSelects(pm);
    const total = () => { const extra = $$(".opt input:checked", pm).reduce((s, c) => s + (ops.find(o => o.id === c.value)?.price || 0), 0); $(".pm-total", pm).textContent = it.price ? money((it.price + extra) * qty) : "Price at counter"; };
    $$(".opt input", pm).forEach(c => c.addEventListener("change", total));
    $(".qm", pm).onclick = () => { qty = Math.max(1, qty - 1); $(".qo", pm).textContent = qty; total(); };
    $(".qp", pm).onclick = () => { qty = Math.min(20, qty + 1); $(".qo", pm).textContent = qty; total(); };
    $(".pm-add", pm).onclick = () => { addToCart(it.id, qty, $$(".opt input:checked", pm).map(c => c.value), $(".pm-dip", pm)?.value || ""); closeLayer(); };
    showLayer(pm);
  }
  window.aaluOpen = openProduct;
  document.addEventListener("click", e => {
    if (e.target.closest("[data-add]")) return;
    const c = e.target.closest("[data-item]"); if (c) { e.preventDefault(); openProduct(c.dataset.item); }
  });
  document.addEventListener("keydown", e => { const c = e.target.closest?.("[data-item]"); if (c && (e.key === "Enter" || e.key === " ") && c.tagName !== "BUTTON") { e.preventDefault(); openProduct(c.dataset.item); } });

  /* info + reel popups */
  const im = $("#infoModal");
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-info]"); if (!b || !im) return;
    const tpl = document.getElementById(b.dataset.info); if (!tpl) return;
    im.innerHTML = `<button class="icon-btn modal-close" data-close aria-label="Close">${ICON.x}</button>` + tpl.innerHTML;
    showLayer(im);
  });
  /* category popup: small card → popup with that category's items */
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-cat]"); if (!b || !im) return;
    e.preventDefault();
    const c = D.categories.find(x => x.id === b.dataset.cat); if (!c) return;
    const list = D.items.filter(i => i.cat === c.id);
    im.innerHTML = `<button class="icon-btn modal-close" data-close aria-label="Close">${ICON.x}</button>
      <div class="pm-body" style="padding:30px"><h2 style="margin-top:0">${c.name}</h2><p>${c.line} Tap one to customise it.</p>
      <div style="display:grid;gap:10px">${list.map(it => `<div class="ci card" style="padding:10px 12px;box-shadow:3px 3px 0 var(--shadow);cursor:pointer;grid-template-columns:64px 1fr auto" data-item="${it.id}" tabindex="0" role="button">${picture(it, true)}<div><b>${it.name}${chili(it.spice)}</b><small>${it.desc}</small></div><div class="right"><b>${it.price ? money(it.price) : ""}</b><button class="btn btn-sm btn-butter" type="button" data-add="${it.id}" aria-label="Add ${it.name}">${ICON.plus}</button></div></div>`).join("")}</div>
      <a class="btn btn-sky" style="margin-top:18px" href="menu.html#${c.id}">See the full ${c.name.toLowerCase()} menu</a></div>`;
    im.setAttribute("aria-label", c.name);
    showLayer(im);
  });
  const vm = $("#reelModal");
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-reel]"); if (!b || !vm) return;
    vm.innerHTML = `<button class="icon-btn modal-close" data-close aria-label="Close" style="z-index:6">${ICON.x}</button><video src="assets/video/${b.dataset.reel}.mp4" poster="${b.dataset.poster || ""}" controls playsinline autoplay></video>`;
    showLayer(vm);
  });

  /* ---------------- menu renderers ---------------- */
  const card = it => `<article class="card item tilt" data-item="${it.id}" tabindex="0" role="button" aria-label="${it.name}, ${priceTxt(it)}. Open details">
      <div class="item-img">${picture(it, false)}<span class="tag">${it.tag}</span></div>
      <div class="item-body"><h3>${it.name}${chili(it.spice)}</h3><p>${it.desc}</p>
      <div class="item-foot">${it.price ? `<span class="price"><small>Rs.</small>${it.price.toLocaleString("en-PK")}</span>` : `<span class="price" style="font-size:15px;font-weight:600">Price at counter</span>`}
      <button class="btn btn-sm btn-butter" type="button" data-add="${it.id}" aria-label="Add ${it.name} to cart">${ICON.plus} Add</button></div></div></article>`;
  window.aaluCard = card;
  $$("[data-items]").forEach(el => { el.innerHTML = el.dataset.items.split(",").map(id => byId(id.trim())).filter(Boolean).map(card).join(""); });
  const menuRoot = $("#menuRoot");
  if (menuRoot) {
    const sortSel = $("#sortSel");
    const render = () => {
      const mode = sortSel?.value || "popular";
      menuRoot.innerHTML = D.categories.map(c => {
        let list = D.items.filter(i => i.cat === c.id);
        if (mode === "low") list = list.sort((a, b) => (a.price || 1e6) - (b.price || 1e6));
        if (mode === "high") list = list.sort((a, b) => (b.price || 0) - (a.price || 0));
        if (mode === "spicy") list = list.sort((a, b) => b.spice - a.spice);
        return `<section class="menu-sec" id="${c.id}" aria-labelledby="h-${c.id}"><div class="shead"><div><h2 class="h2" id="h-${c.id}">${c.name}</h2><p>${c.line}</p></div><span class="tag tag-ghost">${list.length} ${list.length > 1 ? "items" : "item"}</span></div>
          <div class="grid-items n${list.length}">${list.map(card).join("")}</div></section>`;
      }).join("");
      spy();
    };
    sortSel?.addEventListener("change", render);
    let io;
    function spy() {
      io?.disconnect();
      const links = $$(".cats a");
      io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id)); }), { rootMargin: "-40% 0px -55% 0px" });
      $$(".menu-sec").forEach(s => io.observe(s));
    }
    render();
    if (location.hash) setTimeout(() => document.querySelector(location.hash)?.scrollIntoView(), 50);
  }

  /* ---------------- custom selects ---------------- */
  function enhanceSelects(root = document) {
    $$("select[data-select]", root).forEach(sel => {
      if (sel.dataset.done) return; sel.dataset.done = 1;
      const wrap = document.createElement("div"); wrap.className = "select";
      const id = "sl" + Math.random().toString(36).slice(2, 8);
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "select-btn";
      btn.setAttribute("aria-haspopup", "listbox"); btn.setAttribute("aria-expanded", "false");
      const lb = sel.getAttribute("aria-labelledby"); if (lb) btn.setAttribute("aria-labelledby", lb + " " + id + "v");
      btn.innerHTML = `<span id="${id}v"></span>${ICON.chev}`;
      const list = document.createElement("ul"); list.className = "select-list glass"; list.id = id; list.setAttribute("role", "listbox"); list.tabIndex = -1;
      const opts = [...sel.options];
      list.innerHTML = opts.map((o, i) => `<li role="option" id="${id}-${i}" data-v="${o.value}" aria-selected="${o.selected}">${o.text}</li>`).join("");
      btn.setAttribute("aria-controls", id);
      sel.after(wrap); wrap.append(sel, btn, list); sel.hidden = true; sel.tabIndex = -1;
      let act = sel.selectedIndex;
      const items = $$("li", list);
      const paint = () => { $("span", btn).textContent = sel.options[sel.selectedIndex]?.text || ""; items.forEach((li, i) => { li.setAttribute("aria-selected", String(i === sel.selectedIndex)); li.classList.toggle("active", i === act); }); list.setAttribute("aria-activedescendant", id + "-" + act); };
      const open = v => { wrap.classList.toggle("open", v); btn.setAttribute("aria-expanded", String(v)); if (v) { act = sel.selectedIndex; paint(); list.focus({ preventScroll: true }); items[act]?.scrollIntoView({ block: "nearest" }); } };
      const pick = i => { sel.selectedIndex = i; sel.dispatchEvent(new Event("change", { bubbles: true })); paint(); open(false); btn.focus(); wrap.closest(".field")?.classList.remove("err"); };
      btn.addEventListener("click", () => open(!wrap.classList.contains("open")));
      btn.addEventListener("keydown", e => { if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); open(true); } });
      list.addEventListener("click", e => { const li = e.target.closest("li"); if (li) pick(items.indexOf(li)); });
      list.addEventListener("keydown", e => {
        if (e.key === "ArrowDown") { e.preventDefault(); act = Math.min(items.length - 1, act + 1); paint(); items[act].scrollIntoView({ block: "nearest" }); }
        else if (e.key === "ArrowUp") { e.preventDefault(); act = Math.max(0, act - 1); paint(); items[act].scrollIntoView({ block: "nearest" }); }
        else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(act); }
        else if (e.key === "Escape" || e.key === "Tab") { e.stopPropagation(); open(false); if (e.key === "Escape") btn.focus(); }
      });
      document.addEventListener("click", e => { if (!wrap.contains(e.target)) open(false); });
      paint();
    });
  }
  window.aaluSelects = enhanceSelects;
  enhanceSelects();

  /* ---------------- cookie bar ---------------- */
  const ck = $(".cookie");
  const consent = store.get("aalu-consent", null);
  const launch = $(".chat-launch");
  if (ck && !consent) setTimeout(() => { ck.classList.add("show"); launch?.classList.add("hide"); }, 1600);
  function decide(c) { store.set("aalu-consent", c); ck.classList.remove("show"); launch?.classList.remove("hide"); if (c.analytics) loadAnalytics(); say("Saved.", c.analytics ? "Thanks! Hum aur behtar aalu banayenge." : "No tracking. Sirf aalu."); }
  function loadAnalytics() { /* plug analytics / pixel here: it only runs after consent */ }
  if (consent?.analytics) loadAnalytics();
  $("[data-ck=accept]")?.addEventListener("click", () => decide({ analytics: true, marketing: true }));
  $("[data-ck=reject]")?.addEventListener("click", () => decide({ analytics: false, marketing: false }));
  $("[data-ck=prefs]")?.addEventListener("click", e => {
    if (!ck.classList.contains("prefs")) { ck.classList.add("prefs"); e.currentTarget.textContent = "Save choices"; return; }
    decide({ analytics: $("#ckA").checked, marketing: $("#ckM").checked });
  });

  /* ---------------- chat: Aalu Bot ---------------- */
  const chat = $(".chat");
  const cBody = $(".chat-body");
  function chatOpen(v) {
    chat.classList.toggle("open", v); launch?.classList.toggle("hide", v);
    if (!v) { chat.classList.remove("full"); syncFull(); }
    if (v) { if (!cBody.children.length) greet(); setTimeout(() => $(".chat-form input")?.focus({ preventScroll: true }), 300); }
    else launch?.focus({ preventScroll: true });
  }
  function syncFull() { const f = chat.classList.contains("full"); const b = $("[data-chat-full]"); if (b) { b.setAttribute("aria-label", f ? "Shrink chat" : "Open chat full screen"); b.innerHTML = f ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'; } document.documentElement.style.overflow = f ? "hidden" : ""; }
  syncFull();
  launch?.addEventListener("click", () => chatOpen(true));
  /* keep the chat button out of the way of the hero card and the footer */
  if (launch) { const sees = new Set(); const o = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? sees.add(e.target) : sees.delete(e.target)); launch.classList.toggle("away", sees.size > 0); }, { threshold: .12 }); [$(".hx"), $(".mk"), $(".site-foot")].forEach(x => x && o.observe(x)); }
  $("[data-chat-close]")?.addEventListener("click", () => chatOpen(false));
  $("[data-chat-full]")?.addEventListener("click", () => { chat.classList.toggle("full"); syncFull(); });
  $$("[data-chat-open]").forEach(b => b.addEventListener("click", () => chatOpen(true)));
  const bubble = (html, who = "bot") => { const m = document.createElement("div"); m.className = "msg " + who; m.innerHTML = html; cBody.append(m); cBody.scrollTop = cBody.scrollHeight; return m; };
  const cards = ids => { const w = document.createElement("div"); w.className = "msg-cards"; w.innerHTML = ids.map(byId).map(it => `<div class="mcard">${picture(it, true)}<div><b>${it.name}</b><span>${priceTxt(it)}</span><button class="btn btn-sm btn-butter" type="button" data-add="${it.id}">${ICON.plus} Add</button></div></div>`).join(""); cBody.append(w); cBody.scrollTop = cBody.scrollHeight; };
  function botSay(html, then) {
    const t = document.createElement("div"); t.className = "msg bot typing"; t.innerHTML = "<i></i><i></i><i></i>"; cBody.append(t); cBody.scrollTop = cBody.scrollHeight;
    setTimeout(() => { t.remove(); bubble(html); then?.(); }, reduce ? 50 : 650 + Math.min(900, html.length * 6));
  }
  function greet() { botSay("Hello Aalu! 👋 I'm <b>Aalu Bot</b>. Ask me about fries, bowls, kumpir, burgers, Mashal, or when we open."); }
  const of = c => () => cards(D.items.filter(i => i.cat === c).map(i => i.id));
  const brain = [
    [/^\s*(hi|hello|salam|hey|aoa|assalam)/i, () => botSay("Walaikum salam, Aalu! Kya khaoge aaj? Fries, a loaded bowl, a kumpir or a burger?")],
    [/(best|recommend|suggest|kya khaun|popular|first time)/i, () => botSay("First time? <b>Signature Fries</b>, a <b>Kumpir</b> to share for the cheese pull, and <b>The Special One</b> if you came hungry.", () => cards(["signature", "kumpir", "special-one"]))],
    [/(kumpir|baked|jacket|cheese pull)/i, () => botSay("Kumpir is a whole baked aalu, mashed with cheese and loaded. Bring a fork and a friend.", of("kumpir"))],
    [/(bowl|loaded|preset)/i, () => botSay("Four preset bowls, or build your own at the counter:", of("bowls"))],
    [/(burger|smash|patty|bun)/i, () => botSay("We make burgers too. Three of them:", of("burgers"))],
    [/(fries|fry|chips)/i, () => botSay("Three cuts. Signature is the house special.", of("fries"))],
    [/(side|onion|ring|mozz|stick)/i, () => botSay("For the side of your side:", of("sides"))],
    [/(spicy|mirch|teekha)/i, () => botSay("Teekha chahiye? The Nashville mozzarella sticks are the hot ones.", () => cards(["mozz-sticks"]))],
    [/(mashal|owner|founder|who.*(run|own)|boss|actress)/i, () => botSay("Aalu is <b>Mashal Khan's</b>. Karachi-born, KGS then McGill. You know her as Kinza in <i>Suno Chanda</i> and Lubna in <i>Parizaad</i>. Then finance coach, then potatoes. <a href='story.html'>Read her story</a>.")],
    [/(deliver|foodpanda|panda|ghar)/i, () => botSay("Aalu ghar tak abhi nahi aa sakta. It's <b>dine-in and takeaway only</b> during the soft launch. Delivery is coming soon, InshAllah.")],
    [/(order|how.*buy|checkout|cart|bag)/i, () => botSay("Tap any item, hit <b>Add</b>, then open your bag. Pick up and pay at the counter. <a href='order.html'>Go to your bag</a>.")],
    [/(price|cost|kitne|rate|sasta|cheap)/i, () => botSay("Ek achi price pe. <i>Literally.</i> Thick cut fries are <b>Rs. 180</b>, the Oklahoma is <b>Rs. 650</b>, The Special One is <b>Rs. 1,199</b>. <a href='menu.html'>Full menu</a>.")],
    [/(where|location|address|kahan|branch|map)/i, () => botSay("Shop No. 1, Lane 1, <b>Al Murtaza Commercial, DHA Phase 8</b>, Karachi. <a href='visit.html'>Map and hours</a>.")],
    [/(time|open|hour|timing|kab)/i, () => botSay("<b>Wed and Thu</b> 6 pm to 12 am. <b>Fri to Sun</b> 6 pm to 2 am. Soft-launch hours can change, so check <a href='https://instagram.com/aalu_co' target='_blank' rel='noopener'>@aalu_co</a> first.")],
    [/(veg|vegetarian)/i, () => botSay("No meat in the name of these ones, but ask the counter how they're cooked:", () => cards(["signature", "garlic-parsley", "garlic-mushroom"]))],
    [/(thank|shukriya|thanks)/i, () => botSay("Koi baat nahi, Aalu. I hope life is kind to you.")]
  ];
  function reply(text) {
    const hit = brain.find(([re]) => re.test(text));
    if (hit) hit[1](); else botSay("Hmm, that one went over my potato head. Try <b>best burger</b>, <b>fries</b>, <b>who is Mashal</b>, or <b>how to order</b>.");
  }
  $(".chat-form")?.addEventListener("submit", e => {
    e.preventDefault(); const inp = $("input", e.target); const v = inp.value.trim(); if (!v) return;
    bubble(v.replace(/[<>&]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c])), "me"); inp.value = ""; reply(v);
  });
  $$(".chat-quick button").forEach(b => b.addEventListener("click", () => { bubble(b.textContent, "me"); reply(b.dataset.q || b.textContent); }));


  /* ---------------- open now (Karachi time) ---------------- */
  (() => {
    const els = $$("[data-open-now]"); const k = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Karachi" }));
    const d = k.getDay(), h = k.getHours() + k.getMinutes() / 60, y = (d + 6) % 7, H = D.hours;
    const f = v => { v = v % 24; return (v % 12 || 12) + (v >= 12 ? " pm" : " am"); };
    let t;
    if (H[y] && h + 24 < H[y][1]) t = "Open till " + f(H[y][1]);
    else if (H[d] && h >= H[d][0] && h < H[d][1]) t = "Open till " + f(H[d][1]);
    else if (H[d] && h < H[d][0]) t = "Opens at " + f(H[d][0]);
    else { let n = 1; while (!H[(d + n) % 7]) n++; t = "Opens " + (n === 1 ? "tomorrow" : ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][(d + n) % 7]) + ", " + f(H[(d + n) % 7][0]); }
    els.forEach(e => (e.textContent = t));
    $$(".hours [data-d]").forEach(li => li.classList.toggle("today", li.dataset.d.split(",").includes(String(d))));
  })();

  /* ---------------- theatre: real clips of every dish ---------------- */
  $$("[data-theatre]").forEach(root => {
    const vids = $$("video", root), tabs = $(".th-tabs", root), list = $(".th-list", root), pause = $(".th-pause", root);
    let cat = D.categories[0].id, items = [], i = 0, v = 0, inView = false, stopped = reduce, raf;
    tabs.innerHTML = D.categories.map(c => `<button type="button" role="tab" data-c="${c.id}">${c.name}</button>`).join("");
    const icon = () => { pause.innerHTML = stopped ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>' : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>'; pause.setAttribute("aria-label", stopped ? "Play the video" : "Pause the video"); };
    const show = n => {
      i = n; const it = items[i], old = vids[v]; v ^= 1; const nw = vids[v];
      nw.poster = img(it.img); nw.src = `assets/clips/${it.clip}.mp4`; nw.setAttribute("aria-label", it.name + " being served"); nw.removeAttribute("aria-hidden"); old.setAttribute("aria-hidden", "true");
      nw.classList.add("on"); nw.classList.remove("off"); old.classList.remove("on"); old.classList.add("off"); old.pause();
      if (inView && !stopped) nw.play().catch(() => {});
      $$(".th-i", list).forEach((b, x) => { b.classList.toggle("on", x === i); b.style.setProperty("--p", 0); });
    };
    const setCat = (c, n = 0) => {
      cat = c; items = D.items.filter(x => x.cat === c);
      $$("button", tabs).forEach(b => b.setAttribute("aria-selected", String(b.dataset.c === c)));
      list.innerHTML = items.map((it, x) => `<button class="th-i" type="button" data-n="${x}"><b>${it.name}</b><em>${priceTxt(it)}</em><p>${it.desc}</p></button>`).join("") + `<button class="btn btn-sky th-open" type="button">Add to bag</button>`;
      show(n);
    };
    let hold = 0;
    const tick = () => {
      const x = vids[v]; if (x.duration) $(".th-i.on", list)?.style.setProperty("--p", Math.min(1, x.currentTime / x.duration).toFixed(3));
      if (x.ended && !hold && !stopped) hold = setTimeout(() => { hold = 0; if (!inView || stopped) return; if (i + 1 < items.length) show(i + 1); else { const k = D.categories.findIndex(c => c.id === cat); setCat(D.categories[(k + 1) % D.categories.length].id); } }, 1100);
      raf = inView ? requestAnimationFrame(tick) : 0;
    };
    const stopHold = () => { clearTimeout(hold); hold = 0; };
    tabs.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { stopHold(); setCat(b.dataset.c); } });
    list.addEventListener("click", e => { if (e.target.closest(".th-open")) return addToCart(items[i].id); const b = e.target.closest(".th-i"); if (b) { stopHold(); show(+b.dataset.n); } });
    pause.addEventListener("click", () => { stopped = !stopped; icon(); stopHold(); stopped ? vids[v].pause() : vids[v].play().catch(() => {}); });
    icon(); setCat(cat);
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) { if (!stopped) vids[v].play().catch(() => {}); if (!raf) tick(); } else { vids[v].pause(); stopHold(); } }, { threshold: .3 }).observe(root);
  });

  /* lazy background clips */
  $$("video[data-src]").forEach(x => { x.addEventListener("playing", () => x.classList.add("live"), { once: true }); new IntersectionObserver(([e]) => { if (e.isIntersecting && !reduce) { if (!x.src) x.src = x.dataset.src; x.play().catch(() => {}); } else x.pause(); }, { rootMargin: "120px" }).observe(x); });

  /* ---------------- gallery wall + lightbox ---------------- */
  const galRoots = $$("[data-gallery]");
  if (galRoots.length) {
    const lb = document.createElement("dialog"); lb.className = "lbx"; lb.setAttribute("aria-label", "Gallery viewer");
    const arrow = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
    lb.innerHTML = `<div class="lb-stage"></div><div><div class="lb-bar"><b></b><span class="lb-c"></span></div><div class="lb-strip"></div></div><button class="lb-btn lb-x" type="button" aria-label="Close">${ICON.x}</button><button class="lb-btn lb-p" type="button" aria-label="Previous">${arrow("M15 5l-7 7 7 7")}</button><button class="lb-btn lb-n" type="button" aria-label="Next">${arrow("M9 5l7 7-7 7")}</button>`;
    document.body.append(lb);
    const st = $(".lb-stage", lb), strip = $(".lb-strip", lb); let set = [], n = 0, from = null;
    const media = g => g.v ? `<video src="assets/clips/${g.v}.mp4" poster="${img(g.s)}" ${reduce ? "controls" : "autoplay"} loop muted playsinline style="width:min(1280px,100%);aspect-ratio:16/9;object-fit:cover"></video>` : `<img src="${img(g.s)}" alt="${g.t}">`;
    const paint = () => { const g = set[n]; st.innerHTML = media(g); $("b", lb).textContent = g.t; $(".lb-c", lb).textContent = `${n + 1} / ${set.length}`; $$("button", strip).forEach((b, i) => b.classList.toggle("on", i === n)); const on = strip.children[n]; if (on) strip.scrollTo({ left: on.offsetLeft - strip.clientWidth / 2 + 29, behavior: "smooth" }); };
    const move = d => { n = (n + d + set.length) % set.length; paint(); if (!reduce) st.firstElementChild.animate([{ opacity: 0, transform: `translateX(${d * 60}px)` }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.22,1,.36,1)" }); };
    const swap = (fn, a, b) => { if (!document.startViewTransition || reduce || !a) return fn(); a.style.viewTransitionName = "shot"; const t = document.startViewTransition(() => { a.style.viewTransitionName = ""; fn(); const e = b(); if (e) e.style.viewTransitionName = "shot"; }); t.finished.finally(() => { const e = b(); if (e) e.style.viewTransitionName = ""; }); };
    const open = (tile, list, i) => { set = list; n = i; from = tile; strip.innerHTML = set.map((g, x) => `<button type="button" data-x="${x}" aria-label="${g.t}"><img src="${img(g.s, true)}" alt="" loading="lazy"></button>`).join(""); swap(() => { lb.showModal(); document.documentElement.style.overflow = "hidden"; paint(); }, tile, () => st.firstElementChild); };
    const shut = () => { swap(() => { lb.close(); st.innerHTML = ""; }, st.firstElementChild, () => from); };
    lb.addEventListener("close", () => { document.documentElement.style.overflow = ""; from?.focus({ preventScroll: true }); });
    lb.addEventListener("cancel", e => { e.preventDefault(); shut(); });
    $(".lb-x", lb).onclick = shut; $(".lb-p", lb).onclick = () => move(-1); $(".lb-n", lb).onclick = () => move(1);
    strip.onclick = e => { const b = e.target.closest("button"); if (b) { n = +b.dataset.x; paint(); } };
    st.onclick = e => { if (e.target === st) shut(); };
    lb.addEventListener("keydown", e => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); });
    let sx = null; st.addEventListener("pointerdown", e => (sx = e.clientX)); st.addEventListener("pointerup", e => { if (sx !== null && Math.abs(e.clientX - sx) > 45) move(e.clientX < sx ? 1 : -1); sx = null; });
    galRoots.forEach(root => {
      const lim = +root.dataset.limit || 99; let f = "all", list = [];
      const io = new IntersectionObserver(es => es.forEach(e => { const x = $("video", e.target); if (!x) return; if (e.isIntersecting && !reduce) { if (!x.src) { x.src = x.dataset.v; x.addEventListener("playing", () => e.target.classList.add("play"), { once: true }); } x.play().catch(() => {}); } else x.pause(); }), { threshold: .35 });
      const draw = () => {
        list = D.gallery.filter(g => f === "all" || g.c === f).slice(0, lim);
        root.innerHTML = list.map((g, i) => `<button class="gt ${f === "all" ? g.z || "" : f === "food" ? "" : "t"}" type="button" data-g="${i}" aria-label="Open: ${g.t}"><img src="${img(g.s, !g.z || g.z === "t")}" alt="${g.t}" loading="lazy" decoding="async" width="480" height="${/^p-/.test(g.s) ? 300 : 720}">${g.v && g.z ? `<video data-v="assets/clips/${g.v}.mp4" muted loop playsinline preload="none" tabindex="-1"></video>` : ""}<span>${g.t}</span></button>`).join("");
        $$(".gt", root).forEach(t => io.observe(t));
      };
      draw();
      root.addEventListener("click", e => { const b = e.target.closest(".gt"); if (b) open(b, list, +b.dataset.g); });
      if (root.classList.contains("full")) $$(".gal-filter button").forEach(b => b.addEventListener("click", () => { f = b.dataset.f; $$(".gal-filter button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); if (document.startViewTransition && !reduce) document.startViewTransition(draw); else draw(); }));
    });
  }

  /* map: only loads Google when asked */
  $("[data-map]")?.addEventListener("click", e => { const m = e.currentTarget.closest(".vs-map"); const fr = document.createElement("iframe"); fr.title = "Map to Aalu, DHA Phase 8"; fr.loading = "lazy"; fr.src = "https://www.google.com/maps?q=" + encodeURIComponent("Aalu, Lane 1, Al Murtaza Commercial, DHA Phase 8, Karachi") + "&output=embed"; m.append(fr); e.currentTarget.remove(); });

  /* ---------------- ticker: clone the group for a seamless loop ---------------- */
  $$(".ticker-track").forEach(t => { const g = $(".tk-group", t); if (!g) return; const c = g.cloneNode(true); c.setAttribute("aria-hidden", "true"); t.append(c); });

  /* ---------------- forms (visit / notify / newsletter) ---------------- */
  $$("form[data-simple]").forEach(f => f.addEventListener("submit", e => {
    e.preventDefault();
    let ok = true;
    $$("[required]", f).forEach(inp => { const fd = inp.closest(".field"); const bad = !inp.value.trim() || (inp.type === "email" && !/^\S+@\S+\.\S+$/.test(inp.value)) || (inp.type === "tel" && inp.value.replace(/\D/g, "").length < 10); fd?.classList.toggle("err", bad); if (bad) ok = false; });
    if (!ok) { $(".err .input", f)?.focus(); return; }
    const btn = $("button[type=submit]", f); const t = btn.textContent; btn.disabled = true; btn.textContent = "Sending…";
    setTimeout(() => { btn.disabled = false; btn.textContent = t; f.reset(); say(f.dataset.simple || "Sent!", "Hum jaldi reply karenge."); }, 700);
  }));
  $$(".input").forEach(i => i.addEventListener("input", () => i.closest(".field")?.classList.remove("err")));

  document.getElementById("yr") && (document.getElementById("yr").textContent = new Date().getFullYear());
})();
