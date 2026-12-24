/* Aalu motion. One idea everywhere: hollow things get filled.
   Everything here is decoration: with JS off or reduced motion, the page is simply already filled. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { root.classList.remove("anim"); return; }
  root.classList.add("anim");
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---- 1. headings: outline first, then each letter fills as you scroll ---- */
  const split = h => {
    const label = h.innerText.replace(/\s+/g, " ").trim();
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return; if (/^\s+$/.test(w)) { f.append(" "); return; }
          const s = document.createElement("span"); s.className = "fw"; s.setAttribute("aria-hidden", "true");
          [...w].forEach(l => { const e = document.createElement("span"); e.className = "fl"; e.textContent = l; s.append(e); }); f.append(s);
        }); c.replaceWith(f);
      } else if (c.nodeName !== "BR" && c.nodeName !== "SVG") walk(c);
    });
    walk(h); h.classList.add("fillt");
    const sr = document.createElement("span"); sr.className = "sr-only"; sr.textContent = label; h.prepend(sr);
    return { h, L: $$(".fl", h), n: -1 };
  };
  const heads = $$(".h2.big, .pull h2, .kind h2, .mk .h2, .mh h1, .page-hero .display, #story-h, #team-h, #bio-h, #faq-h").map(split);

  /* ---- 2. the word "Mashal" fills like liquid ---- */
  const word = $(".mk-word"), mk = $(".mk"), cut = $(".mk-cut");
  if (word) { const f = document.createElement("span"); f.className = "mk-fill"; f.textContent = word.textContent; word.append(f); }

  /* ---- 3. reveals ---- */
  const groups = [[".theatre", 0], [".tb", 1], [".mk-f", 1], [".gt", 1], [".nt", 1], [".reel", 1], [".kind figure", 0], [".kind-in > div > p, .kind-in .hero-ctas", 1], [".pull p, .pull .btn", 1], [".shead p, .shead .btn", 1], [".strip-in > *", 1], [".mk blockquote, .mk-by, .mk-l .btn", 1], [".bio .fact", 1], [".tl", 0], [".team .print", 1], [".vs > *", 1], [".faq details", 1], [".combo", 0], [".item", 1]];
  const io = new IntersectionObserver(es => {
    let k = 0;
    es.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left).forEach(e => {
      const t = e.target; io.unobserve(t); t.style.setProperty("--d", Math.min(k++, 8) * 70 + "ms"); t.classList.add("in");
      setTimeout(() => { t.classList.remove("rv", "in"); t.style.removeProperty("--d"); }, 1500 + k * 70);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
  const arm = scope => groups.forEach(([sel]) => $$(sel, scope).forEach(t => { if (t.dataset.rv) return; t.dataset.rv = 1; if (t.getBoundingClientRect().top < innerHeight * .9) return; t.classList.add("rv"); io.observe(t); }));
  arm(document);

  /* ---- 4. one scroll loop drives fill, liquid, parallax and the progress line ---- */
  const bar = document.createElement("div"); bar.className = "prog"; bar.setAttribute("aria-hidden", "true"); document.body.append(bar);
  const numbers = $$(".tl-n"), logo = $(".lg"), paper = $(".hx-paper"), stk = $(".hx-stk"), pullV = $(".pull-v");
  let px = 0, py = 0, sx = 0, sy = 0, tick = 0, fill = 0;
  const head = $(".site-head"); let ly = scrollY;
  const frame = () => {
    tick = 0; const vh = innerHeight, y = scrollY, max = root.scrollHeight - vh;
    if (head && Math.abs(y - ly) > 6) { head.classList.toggle("up", y > ly && y > 240 && !$(".dropdown.open,.mnav.open")); ly = y; }
    bar.style.transform = `scaleX(${max > 0 ? clamp(y / max) : 0})`;
    heads.forEach(o => {
      const r = o.h.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
      const atTop = r.top + y < vh * .7, p = atTop ? 1 : mk && mk.contains(o.h) && innerWidth > 1080 ? clamp((vh * .5 - mk.getBoundingClientRect().top) / (vh * .42)) : clamp((vh * .9 - r.top) / (vh * .42)), n = Math.round(p * o.L.length);
      if (n !== o.n) { if (atTop && o.n < 0) o.L.forEach((l, i) => setTimeout(() => l.classList.add("f"), 250 + i * 45)); else o.L.forEach((l, i) => l.classList.toggle("f", i < n)); o.n = n; }
    });
    numbers.forEach(e => { const r = e.getBoundingClientRect(); e.classList.toggle("f", r.top < vh * .62); });
    if (mk) { const r = mk.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) { fill = clamp((vh * .75 - r.top) / (vh * .72)); word.style.setProperty("--f", fill.toFixed(4)); cut.style.setProperty("--py", (clamp(r.top / vh, -1, 1) * 46).toFixed(1) + "px"); } }
    if (pullV) { const r = pullV.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) pullV.style.transform = `scale(1.12) translateY(${(r.top / vh * -4).toFixed(2)}%)`; }
    if (logo && y < vh) { logo.style.setProperty("--sy", (y * .22).toFixed(1) + "px"); paper.style.setProperty("--sy", (y * .35).toFixed(1) + "px"); }
  };
  const ask = () => { if (!tick) tick = requestAnimationFrame(frame); };
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); frame();

  /* ---- 5. pointer life: hero layers drift, buttons lean, cards tilt ---- */
  if (fine) {
    const hx = $(".hx");
    if (hx) {
      let on = false; const drift = () => { sx += (px - sx) * .07; sy += (py - sy) * .07; logo.style.setProperty("--mx", (sx * -16).toFixed(2) + "px"); logo.style.setProperty("--my", (sy * -9).toFixed(2) + "px"); stk?.style.setProperty("--mx", (sx * 26).toFixed(2) + "px"); stk?.style.setProperty("--my", (sy * 20).toFixed(2) + "px"); paper.style.setProperty("--mx", (sx * 12).toFixed(2) + "px"); if (Math.abs(px - sx) + Math.abs(py - sy) > .002) requestAnimationFrame(drift); else on = false; };
      hx.addEventListener("pointermove", e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; if (!on) { on = true; requestAnimationFrame(drift); } });
    }
    document.addEventListener("pointerover", e => {
      const b = e.target.closest(".btn"); if (b && !b.contains(e.relatedTarget)) { const r = b.getBoundingClientRect(); b.style.setProperty("--x", e.clientX - r.left + "px"); b.style.setProperty("--y", e.clientY - r.top + "px"); }
    });
    document.addEventListener("pointerout", e => { const b = e.target.closest(".btn"); if (b && !b.contains(e.relatedTarget)) { const r = b.getBoundingClientRect(); b.style.setProperty("--x", e.clientX - r.left + "px"); b.style.setProperty("--y", e.clientY - r.top + "px"); } });
    $$(".tb, .reel, .nt").forEach(c => {
      c.addEventListener("pointermove", e => { if (c.classList.contains("rv")) return; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transition = "transform .12s linear, box-shadow .25s"; c.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateY(-6px)`; });
      c.addEventListener("pointerleave", () => { c.style.transition = "transform .7s cubic-bezier(.22,1,.36,1), box-shadow .3s"; c.style.transform = ""; });
    });
  }

  /* ---- 6. adding to the bag: a fry flies into it ---- */
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-add], .pm-add, .th-open"), bag = $(".cart-btn"); if (!b || !bag || !b.animate) return;
    const a = b.getBoundingClientRect(), z = bag.getBoundingClientRect();
    for (let i = 0; i < 5; i++) {
      const f = document.createElement("i"); f.className = "fly"; document.body.append(f);
      const x0 = a.left + a.width / 2 + (i - 2) * 12, y0 = a.top + a.height / 2, x1 = z.left + z.width / 2, y1 = z.top + z.height / 2, mx = (x0 + x1) / 2 + (i - 2) * 40, my = Math.min(y0, y1) - 90 - i * 12;
      f.animate([{ transform: `translate(${x0}px,${y0}px) rotate(${i * 40}deg) scale(.4)` }, { transform: `translate(${mx}px,${my}px) rotate(${180 + i * 70}deg) scale(1.15)`, offset: .45 }, { transform: `translate(${x1}px,${y1}px) rotate(${420 + i * 60}deg) scale(.35)` }], { duration: 760 + i * 55, easing: "cubic-bezier(.45,.05,.35,1)" }).onfinish = () => f.remove();
    }
  });
})();
