/* Aalu checkout */
(() => {
  const D = window.AALU, C = window.aaluCart;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const money = n => "Rs. " + Math.round(n).toLocaleString("en-PK");
  const form = $("#orderForm"), empty = $("#orderEmpty");
  const mode = () => form.querySelector("input[name=mode]:checked").value;
  $("#orderNote").textContent = D.WHATSAPP ? "Your order goes straight to the Aalu kitchen on WhatsApp." : "Preview mode: online orders open at launch. Your details aren't sent anywhere yet.";

  function render() {
    const has = C.count() > 0;
    form.hidden = !has; empty.hidden = has;
    if (!has) return;
    $("#sumLines").innerHTML = window.aaluCartLines(false);
    const hasFries = C.get().some(l => D.items.find(i => i.id === l.id)?.cat === "fries" || (l.opts || []).includes("meal"));
    $("#sumUpsell").hidden = hasFries;
    const sub = C.subtotal(), del = mode() === "delivery" ? D.DELIVERY_FEE : 0;
    $("#sSub").textContent = money(sub); $("#sDel").textContent = del ? money(del) : "Free";
    $("#sTot").textContent = money(sub + del);
  }
  document.addEventListener("aalu:cart", render);
  $$("input[name=mode]").forEach(r => r.addEventListener("change", () => {
    const d = mode() === "delivery";
    $(".addr").hidden = !d; $("#oAddr").required = d;
    $("#placeBtn").textContent = d ? "Place delivery order" : "Place pickup order";
    render();
  }));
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
    const lines = C.get().map(l => { const it = D.items.find(i => i.id === l.id); const o = window.aaluOptLabel(l); return `${l.qty}× ${it.name}${o ? " (" + o + ")" : ""}: ${money(C.lineUnit(l) * l.qty)}`; });
    const sub = C.subtotal(), del = mode() === "delivery" ? D.DELIVERY_FEE : 0;
    const msg = [`Aalu order ${id}`, ...lines, `Subtotal: ${money(sub)}`, `Delivery: ${del ? money(del) : "Pickup"}`, `Total: ${money(sub + del)}`, "",
      `Name: ${$("#oName").value}`, `Phone: ${$("#oPhone").value}`, mode() === "delivery" ? `Address: ${$("#oAddr").value}` : "Pickup", `When: ${$("#oWhen").value}`, `Payment: ${$("#oPay").value}`, $("#oNote").value ? `Note: ${$("#oNote").value}` : ""].filter(Boolean).join("\n");
    setTimeout(() => {
      const im = $("#infoModal");
      im.innerHTML = `<div class="success"><img src="assets/img/mascot.png" alt="" width="140" height="178"><h2>Order mil gaya!</h2><div class="oid">${id}</div>
        <p style="max-width:40ch;margin:0 auto 22px;color:var(--muted)">Aalu garam ho rahe hain. We'll call <b>${$("#oPhone").value.replace(/[<>&]/g, "")}</b> to confirm. Total: <b>${money(sub + del)}</b>.</p>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">${D.WHATSAPP ? `<a class="btn btn-sky btn-lg" target="_blank" rel="noopener" href="https://wa.me/${D.WHATSAPP}?text=${encodeURIComponent(msg)}">Send on WhatsApp</a>` : ""}<a class="btn btn-lg" href="index.html" autofocus>Back home</a></div>
        ${D.WHATSAPP ? "" : `<p style="font-size:13px;color:var(--muted);margin-top:18px">Preview mode: this order wasn't sent. Orders go live at launch.</p>`}</div>`;
      im.setAttribute("aria-label", "Order placed");
      window.aaluShow(im);
      C.clear(); btn.disabled = false;
    }, 900);
  });
})();
