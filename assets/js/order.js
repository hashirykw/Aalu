/* Aalu checkout */
(() => {
  const D = window.AALU, C = window.aaluCart;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const money = n => "Rs. " + Math.round(n).toLocaleString("en-PK");
  const form = $("#orderForm"), empty = $("#orderEmpty");
  $("#orderNote").textContent = D.WHATSAPP ? "Your order goes straight to the Aalu kitchen on WhatsApp." : "Preview mode: online ordering isn't live yet, so nothing is sent. Order at the counter for now.";

  function render() {
    const has = C.count() > 0;
    form.hidden = !has; empty.hidden = has;
    if (!has) return;
    $("#sumLines").innerHTML = window.aaluCartLines(false);
    const hasFries = C.get().some(l => ["fries", "bowls"].includes(D.items.find(i => i.id === l.id)?.cat));
    $("#sumUpsell").hidden = hasFries;
    const tot = money(C.subtotal()) + (C.unpriced() ? " + counter items" : "");
    $("#sSub").textContent = tot; $("#sTot").textContent = tot;
  }
  document.addEventListener("aalu:cart", render);
  render();

  form.addEventListener("submit", e => {
    e.preventDefault();
    let ok = true;
    $$("#orderForm [required]").forEach(inp => {
      if (inp.closest("[hidden]")) return;
      const bad = !inp.value.trim() || (inp.type === "tel" && inp.value.replace(/\D/g, "").length < 10);
      inp.closest(".field").classList.toggle("err", bad); if (bad) ok = false;
    });
    if (!ok) { document.querySelector(".err .input")?.focus(); window.aaluSay?.("Almost there.", "Fill in the highlighted fields."); return; }
    const btn = $("#placeBtn"); btn.disabled = true; btn.textContent = "Placing order…";
    $("#st3").classList.add("on");
    const id = "AALU-" + Math.floor(1000 + Math.random() * 9000);
    const lines = C.get().map(l => { const it = D.items.find(i => i.id === l.id); const o = window.aaluOptLabel(l); return `${l.qty}× ${it.name}${o ? " (" + o + ")" : ""}: ${it.price ? money(C.lineUnit(l) * l.qty) : "price at counter"}`; });
    const tot = money(C.subtotal()) + (C.unpriced() ? " + items priced at the counter" : "");
    const msg = [`Aalu pickup ${id}`, ...lines, `Total: ${tot}`, "", `Name: ${$("#oName").value}`, `Phone: ${$("#oPhone").value}`, `When: ${$("#oWhen").value}`, `Payment: ${$("#oPay").value}`, $("#oNote").value ? `Note: ${$("#oNote").value}` : ""].filter(Boolean).join("\n");
    setTimeout(() => {
      const im = $("#infoModal");
      im.innerHTML = `<div class="success"><img src="assets/img/mascot.png" alt="" width="140" height="178"><h2>${D.WHATSAPP ? "Order ready!" : "Looks good!"}</h2><div class="oid">${id}</div>
        <p style="max-width:40ch;margin:0 auto 22px;color:var(--muted)">${D.WHATSAPP ? "Send it on WhatsApp and we will get the fryer going." : "This is a preview, so the kitchen has not received it. Show this at the counter instead."} Total: <b>${tot}</b>.</p>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">${D.WHATSAPP ? `<a class="btn btn-sky btn-lg" target="_blank" rel="noopener" href="https://wa.me/${D.WHATSAPP}?text=${encodeURIComponent(msg)}">Send on WhatsApp</a>` : ""}<a class="btn btn-lg" href="index.html" autofocus>Back home</a></div>
        </div>`;
      im.setAttribute("aria-label", "Order placed");
      window.aaluShow(im);
      if (D.WHATSAPP) C.clear(); btn.disabled = false; btn.textContent = "Send pickup order";
    }, 900);
  });
})();
