/* Aalu: shared site behaviour */
(() => {
  const D = window.AALU;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const money = n => "Rs. " + Math.round(n).toLocaleString("en-PK");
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
  let cart = store.get("aalu-cart", []);
  const lineKey = l => l.id + "|" + (l.opts || []).sort().join(",") + "|" + (l.dip || "");
  const lineUnit = l => { const it = byId(l.id); if (!it) return 0; const ops = D.options[it.type] || []; return it.price + (l.opts || []).reduce((s, o) => s + (ops.find(x => x.id === o)?.price || 0), 0); };
  const subtotal = () => cart.reduce((s, l) => s + lineUnit(l) * l.qty, 0);
  const count = () => cart.reduce((s, l) => s + l.qty, 0);
  function saveCart() { store.set("aalu-cart", cart); renderCart(); document.dispatchEvent(new Event("aalu:cart")); }
  function addToCart(id, qty = 1, opts = [], dip = "") {
    const l = { id, qty, opts: [...opts], dip };
    const k = lineKey(l), ex = cart.find(c => lineKey(c) === k);
    if (ex) ex.qty += qty; else cart.push(l);
    saveCart();
    $$(".cart-count").forEach(c => { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); });
    const it = byId(id);
    say("Added! " + (qty > 1 ? qty + "× " : "") + it.name, ["Aalu lelo, aur lelo.", "Bun bhi aalu ka hai.", "Good choice. Mashal approves."][Math.floor(Math.random() * 3)]);
  }
  window.aaluCart = { add: addToCart, get: () => cart, subtotal, count, clear() { cart = []; saveCart(); }, lineUnit, set(i, q) { if (q <= 0) cart.splice(i, 1); else cart[i].qty = q; saveCart(); } };
  const optLabel = l => { const it = byId(l.id); const ops = D.options[it?.type] || []; return [...(l.opts || []).map(o => ops.find(x => x.id === o)?.label).filter(Boolean), l.dip ? "Dip: " + l.dip : ""].filter(Boolean).join(" · "); };
  window.aaluOptLabel = optLabel;
  function cartLines(compact) {
    return cart.map((l, i) => {
      const it = byId(l.id); if (!it) return "";
      return `<div class="ci">${picture(it, true)}<div><b>${it.name}</b><small>${optLabel(l) || it.tag}</small>
        ${compact ? `<small>Qty ${l.qty}</small>` : `<div class="qty sm" style="margin-top:6px"><button type="button" data-q="${i}" data-d="-1" aria-label="One less">−</button><output>${l.qty}</output><button type="button" data-q="${i}" data-d="1" aria-label="One more">+</button></div>`}</div>
        <div class="right"><b>${money(lineUnit(l) * l.qty)}</b>${compact ? "" : `<button class="rm" type="button" data-rm="${i}">Remove</button>`}</div></div>`;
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
    const hasFries = cart.some(l => byId(l.id)?.cat === "fries" || (l.opts || []).includes("meal"));
    body.innerHTML = cartLines(false) + (hasFries ? "" : `<div class="upsell"><img src="${img("fries-classic", true)}" alt="Classic fries" width="56" height="56"><p>Burger without fries? Hum judge karenge.</p><button class="btn btn-sm btn-ink" type="button" data-add="classic-fries">Add ${money(450)}</button></div>`);
    $(".d-sub", foot).textContent = money(subtotal());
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
    const needsDip = ["fries", "bites"].includes(it.type);
    let qty = 1;
    pm.innerHTML = `<button class="icon-btn modal-close" data-close aria-label="Close">${ICON.x}</button>
      <div class="pm"><div class="pm-img">${picture(it)}</div>
      <div class="pm-body"><div><span class="tag">${it.tag}</span> ${chili(it.spice)}</div>
        <h2 id="pmTitle">${it.name}</h2><p>${it.desc}</p>
        ${ops.length ? `<div class="lbl" style="font:600 15px var(--f-display);margin:6px 0 8px">Make it yours</div>` + ops.map(o => `<label class="opt"><input type="checkbox" value="${o.id}"><span>${o.label}</span><em>+${money(o.price)}</em></label>`).join("") : ""}
        ${needsDip ? `<div class="field" style="margin-top:10px"><span class="lbl" id="dipL">Pick a dip</span><select data-select aria-labelledby="dipL" class="pm-dip">${D.dips.map(d => `<option>${d}</option>`).join("")}</select></div>` : ""}
        <div class="pm-foot"><div class="qty"><button type="button" class="qm" aria-label="One less">−</button><output class="qo">1</output><button type="button" class="qp" aria-label="One more">+</button></div>
        <button class="btn btn-sky btn-lg pm-add" type="button">Add · <span class="pm-total">${money(it.price)}</span></button></div>
      </div></div>`;
    pm.setAttribute("aria-labelledby", "pmTitle");
    enhanceSelects(pm);
    const total = () => { const extra = $$(".opt input:checked", pm).reduce((s, c) => s + (ops.find(o => o.id === c.value)?.price || 0), 0); $(".pm-total", pm).textContent = money((it.price + extra) * qty); };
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
      <div style="display:grid;gap:10px">${list.map(it => `<div class="ci card" style="padding:10px 12px;box-shadow:3px 3px 0 var(--shadow);cursor:pointer;grid-template-columns:64px 1fr auto" data-item="${it.id}" tabindex="0" role="button">${picture(it, true)}<div><b>${it.name}${chili(it.spice)}</b><small>${it.desc}</small></div><div class="right"><b>${money(it.price)}</b><button class="btn btn-sm btn-butter" type="button" data-add="${it.id}" aria-label="Add ${it.name}">${ICON.plus}</button></div></div>`).join("")}</div>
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
  const card = it => `<article class="card item tilt" data-item="${it.id}" tabindex="0" role="button" aria-label="${it.name}, ${money(it.price)}. Open details">
      <div class="item-img">${picture(it, false)}<span class="tag">${it.tag}</span></div>
      <div class="item-body"><h3>${it.name}${chili(it.spice)}</h3><p>${it.desc}</p>
      <div class="item-foot"><span class="price"><small>Rs.</small>${it.price.toLocaleString("en-PK")}</span>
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
        if (mode === "low") list = list.sort((a, b) => a.price - b.price);
        if (mode === "high") list = list.sort((a, b) => b.price - a.price);
        if (mode === "spicy") list = list.sort((a, b) => b.spice - a.spice);
        return `<section class="menu-sec" id="${c.id}" aria-labelledby="h-${c.id}"><div class="shead"><div><h2 class="h2" id="h-${c.id}">${c.name}</h2><p>${c.line}</p></div><span class="tag tag-ghost">${list.length} items</span></div>
          <div class="grid-items">${list.map(card).join("")}</div></section>`;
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
  $("[data-chat-close]")?.addEventListener("click", () => chatOpen(false));
  $("[data-chat-full]")?.addEventListener("click", () => { chat.classList.toggle("full"); syncFull(); });
  $$("[data-chat-open]").forEach(b => b.addEventListener("click", () => chatOpen(true)));
  const bubble = (html, who = "bot") => { const m = document.createElement("div"); m.className = "msg " + who; m.innerHTML = html; cBody.append(m); cBody.scrollTop = cBody.scrollHeight; return m; };
  const cards = ids => { const w = document.createElement("div"); w.className = "msg-cards"; w.innerHTML = ids.map(byId).map(it => `<div class="mcard">${picture(it, true)}<div><b>${it.name}</b><span>${money(it.price)}</span><button class="btn btn-sm btn-butter" type="button" data-add="${it.id}">${ICON.plus} Add</button></div></div>`).join(""); cBody.append(w); cBody.scrollTop = cBody.scrollHeight; };
  function botSay(html, then) {
    const t = document.createElement("div"); t.className = "msg bot typing"; t.innerHTML = "<i></i><i></i><i></i>"; cBody.append(t); cBody.scrollTop = cBody.scrollHeight;
    setTimeout(() => { t.remove(); bubble(html); then?.(); }, reduce ? 50 : 650 + Math.min(900, html.length * 6));
  }
  function greet() { botSay("Hello Aalu! 👋 I'm <b>Aalu Bot</b>. Ask me about the menu, burgers, fries, Mashal, or how to order."); }
  const brain = [
    [/(hi|hello|salam|hey|aoa|assalam)/i, () => botSay("Walaikum salam, Aalu! Kya khaoge aaj? Burgers, fries, or a whole loaded aalu?")],
    [/(best|recommend|suggest|kya khaun|popular|bestseller)/i, () => botSay("Easy. Start with <b>The OG Smash</b>, add <b>Loaded Chicken Fries</b>, and if you're brave, <b>The Spicy Mashal</b>.", () => cards(["og-smash", "loaded-chicken-fries", "spicy-mashal"]))],
    [/(burger|smash|patty|bun)/i, () => botSay("Every burger sits on a <b>yellow potato bun</b>. Bun bhi aalu ka hai. Six on the menu:", () => cards(D.items.filter(i => i.cat === "burgers").map(i => i.id)))],
    [/(fries|fry|chips)/i, () => botSay("Six fries moods. One potato. Pick your fighter:", () => cards(D.items.filter(i => i.cat === "fries").map(i => i.id)))],
    [/(loaded|baked|jacket|cheese pull)/i, () => botSay("A whole baked aalu, loaded till it gives up:", () => cards(D.items.filter(i => i.cat === "loaded").map(i => i.id)))],
    [/(drink|lemonade|thirsty|pani|margarita)/i, () => botSay("Thanda thanda:", () => cards(D.items.filter(i => i.type === "drink").map(i => i.id)))],
    [/(spicy|hot|mirch|teekha)/i, () => botSay("Teekha chahiye? <b>The Spicy Mashal</b> is named after the boss. Just as fiery.", () => cards(["spicy-mashal", "desi-tikka", "masala-fries"]))],
    [/(mashal|owner|founder|who.*(run|own)|boss|actress)/i, () => botSay("Aalu is <b>Mashal Khan's</b> baby. Karachi-born, Karachi Grammar School → McGill. You know her as Kinza in <i>Suno Chanda</i> and Lubna in <i>Parizaad</i>. Then she became a finance coach… and put her savings into potatoes. <a href='story.html'>Read her story</a>.")],
    [/(order|how.*buy|checkout|cart|deliver)/i, () => botSay("Tap any item, pick extras, hit <b>Add</b>. Then open the cart and press <b>Checkout</b>. Delivery or pickup, cash or card. <a href='order.html'>Go to checkout</a>.")],
    [/(price|cost|kitne|rate|sasta|cheap)/i, () => botSay("Ek achi price pe. <i>Literally.</i> Fries start at <b>Rs. 450</b>, burgers from <b>Rs. 1,150</b>. Full list on the <a href='menu.html'>menu</a>.")],
    [/(where|location|address|kahan|branch|map)/i, () => botSay("The location drop is coming soon 👀 Follow <a href='https://instagram.com/aalu_co' target='_blank' rel='noopener'>@aalu_co</a> or leave your number on the <a href='visit.html'>Visit page</a> and we'll tell you first.")],
    [/(time|open|hour|timing|kab)/i, () => botSay("Opening hours drop with the launch. Hum batayenge, promise. <a href='visit.html'>Get notified</a>.")],
    [/(veg|vegetarian)/i, () => botSay("Veg friends: <b>Butter & Herb Aalu</b>, <b>Cheese Pull Aalu</b> and all six fries are for you.", () => cards(["butter-herb", "cheese-pull", "garlic-parm"]))],
    [/(thank|shukriya|thanks)/i, () => botSay("Koi baat nahi, Aalu. 🥔")]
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
