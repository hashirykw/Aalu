#!/usr/bin/env python3
"""Builds the Aalu site: wraps each src/pages/*.html body with the shared head, nav, footer and overlays.
Run:  python3 tools/build.py   (writes *.html into the repo root)"""
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src" / "pages"
SITE = "https://aalu.nexlyr.solutions"
V = "7"  # bump to bust OG / asset caches

CHEV = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>'
BAG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>'
PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
BURGER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>'

def dd_item(href, img, title, sub):
    return f'<a class="dd-item" href="{href}"><img src="assets/img/{img}-sm.webp" alt="" width="48" height="48" loading="lazy"><span><b>{title}</b><small>{sub}</small></span></a>'

MENU_DD = [("menu.html#burgers", "burger-smash", "Burgers", "Six of them, all on a potato bun"),
           ("menu.html#fries", "fries-classic", "Fries", "Six moods, one potato"),
           ("menu.html#loaded", "cheese-pull", "Loaded Aalu", "A whole potato, loaded up"),
           ("menu.html#bites", "bites", "Bites & drinks", "Sides for your sides")]
MASHAL_DD = [("story.html#mashal", "mashal-cap", "Meet Mashal", "The face (and boss) of Aalu"),
             ("story.html#story", "mashal-site", "The story so far", "From empty walls to hot fries"),
             ("story.html#team", "mashal-hello", "The Aalus", "The crew in sky blue"),
             ("index.html#reels", "mashal-taste", "Reels", "Watch it all happen")]

def theme_switch():
    return ('<div class="theme-switch" role="group" aria-label="Colour theme"><span class="ts-ind" aria-hidden="true"></span>'
            '<button type="button" data-t="light" aria-pressed="true">Day</button><button type="button" data-t="dark" aria-pressed="false">Night</button></div>')

def header(active):
    def cur(p): return ' aria-current="page"' if p == active else ""
    return f'''<a class="sr-only" href="#main">Skip to content</a>
<header class="site-head">
  <nav class="nav glass" aria-label="Main">
    <a class="brand" href="index.html" aria-label="Aalu home"><img src="assets/img/logo.png" alt="Aalu" width="113" height="36"></a>
    <ul class="nav-links">
      <li data-dd><button class="nav-link" type="button" aria-expanded="false" aria-haspopup="true"{' aria-current="page"' if active=='menu' else ''}>Menu {CHEV}</button>
        <div class="dropdown glass">{"".join(dd_item(*d) for d in MENU_DD)}</div></li>
      <li data-dd><button class="nav-link" type="button" aria-expanded="false" aria-haspopup="true"{' aria-current="page"' if active=='story' else ''}>Mashal {CHEV}</button>
        <div class="dropdown glass">{"".join(dd_item(*d) for d in MASHAL_DD)}</div></li>
      <li><a class="nav-link" href="visit.html"{cur("visit")}>Visit</a></li>
      <li><a class="nav-link" href="order.html"{cur("order")}>Checkout</a></li>
    </ul>
    <div class="nav-tools">
      {theme_switch()}
      <button class="icon-btn cart-btn" type="button" data-cart-open aria-label="Open your cart">{BAG}<span class="cart-count" aria-live="polite">0</span></button>
      <a class="btn btn-sky order-cta" href="menu.html">Aalu lelo</a>
      <button class="icon-btn menu-toggle" type="button" aria-label="Menu" aria-expanded="false" aria-controls="mnav"><span class="ic-bars">{BURGER}</span><span class="ic-x">{X}</span></button>
    </div>
  </nav>
</header>
<div class="mnav glass" id="mnav" aria-label="Menu">
  <details><summary>Menu {PLUS}</summary><div>{"".join(f'<a href="{h}">{t}</a>' for h,_,t,_ in MENU_DD)}<a href="menu.html">Full menu</a></div></details>
  <details><summary>Mashal {PLUS}</summary><div>{"".join(f'<a href="{h}">{t}</a>' for h,_,t,_ in MASHAL_DD)}</div></details>
  <a href="visit.html">Visit</a>
  <a href="order.html">Checkout</a>
  <div class="mnav-foot">{theme_switch()}<a class="btn btn-ink" href="menu.html">Aalu lelo</a></div>
</div>'''

FOOTER = '''<footer class="site-foot">
  <div class="wrap">
    <div class="foot-top">
      <figure class="foot-sign"><img src="assets/img/mashal-selfie-sm.webp" alt="Mashal Khan smiling" width="400" height="533" loading="lazy"><figcaption><p>&ldquo;Milte hain counter pe. Fries meri taraf se.&rdquo;</p><span>Mashal Khan, founder</span></figcaption></figure>
      <div class="foot-news-box"><h4>Get the launch drop.</h4><p>One message when the doors open. Address, date and a first-week treat. No spam, sirf aalu.</p>
        <form class="foot-news" data-simple="You&#39;re on the list!" novalidate><div class="field"><label class="sr-only" for="fnEmail">Email</label><input class="input" id="fnEmail" type="email" placeholder="you@email.com" required><span class="msg">Add a real email so we can reach you.</span></div><button class="btn btn-sky" type="submit">Notify me</button></form></div>
    </div>
    <nav class="foot-grid" aria-label="Footer">
      <div><h4>Eat</h4><a href="menu.html#burgers">Burgers</a><a href="menu.html#fries">Fries</a><a href="menu.html#loaded">Loaded Aalu</a><a href="menu.html#bites">Drinks</a></div>
      <div><h4>Aalu</h4><a href="story.html">Mashal</a><a href="story.html#story">Our story</a><a href="visit.html">Visit</a><a href="visit.html#faq">FAQ</a></div>
      <div><h4>Say hi</h4><a class="foot-pill" href="https://instagram.com/aalu_co" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/></svg>@aalu_co</a><a class="foot-pill" href="#" data-chat-open><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>Aalu Bot</a><a href="order.html">Checkout</a></div>
    </nav>
    <div class="foot-legal"><span>© <span id="yr">2026</span> Aalu. Burger bhi hamare side hai.</span><span>Site by <a href="https://nexlyr.solutions" target="_blank" rel="noopener">Nexlyr Solutions</a></span></div>
  </div>
  <div class="foot-mark" aria-hidden="true"><span class="fm-word">Aalu</span><span class="fm-dot"></span><img src="assets/img/mascot.png" alt="" width="199" height="253" loading="lazy"></div>
</footer>'''

QUICK = ["Best burger?", "Fries flavours", "Who is Mashal?", "How do I order?", "Kitne ka hai?", "Where are you?"]
OVERLAYS = f'''<div class="overlay" aria-hidden="true"></div>
<div class="modal" id="productModal" role="dialog" aria-modal="true"></div>
<div class="modal info-modal" id="infoModal" role="dialog" aria-modal="true" aria-label="Details"></div>
<div class="modal vid-modal" id="reelModal" role="dialog" aria-modal="true" aria-label="Reel"></div>
<aside class="drawer glass" role="dialog" aria-modal="true" aria-label="Your cart">
  <div class="drawer-head"><h2>Your bag</h2><button class="icon-btn" type="button" data-close aria-label="Close cart">{X}</button></div>
  <div class="drawer-body"></div>
  <div class="drawer-foot" hidden><div class="sum"><span>Subtotal</span><b class="d-sub">Rs. 0</b></div><p style="font-size:13px;color:var(--muted);margin:4px 0 14px">Delivery is added at checkout. Pickup is free.</p><a class="btn btn-sky btn-lg" style="width:100%" href="order.html">Checkout</a></div>
</aside>
<div class="toast glass" role="status" aria-live="polite"><img src="assets/img/mascot.png" alt="" width="40" height="51"><div><b></b><small></small></div></div>
<div class="cookie glass" role="region" aria-label="Cookie choices">
  <h3><img src="assets/img/mascot.png" alt="" width="30" height="38">Cookies? Haan, thode se.</h3>
  <p>We use a few cookies to remember your bag and see what people order. No crumbs, promise.</p>
  <div class="cookie-prefs">
    <div class="toggle"><span><b>Essential</b>Your bag, theme and this choice</span><span class="sw"><input type="checkbox" checked disabled aria-label="Essential cookies, always on"><span></span></span></div>
    <div class="toggle"><span><b>Analytics</b>Helps us cook a better site</span><span class="sw"><input type="checkbox" id="ckA" aria-label="Analytics cookies"><span></span></span></div>
    <div class="toggle"><span><b>Marketing</b>Instagram and ad pixels</span><span class="sw"><input type="checkbox" id="ckM" aria-label="Marketing cookies"><span></span></span></div>
  </div>
  <div class="cookie-actions"><button class="btn btn-sm btn-sky" type="button" data-ck="accept">Accept all</button><button class="btn btn-sm" type="button" data-ck="reject">Reject</button><button class="btn btn-sm" type="button" data-ck="prefs">Settings</button></div>
</div>
<button class="chat-launch" type="button" aria-label="Chat with Aalu Bot"><img src="assets/img/mascot.png" alt="" width="40" height="40"><span class="lbl">Aalu Bot</span><span class="dot" aria-hidden="true"></span></button>
<section class="chat glass" role="dialog" aria-label="Aalu Bot chat">
  <div class="chat-head"><img src="assets/img/mascot.png" alt="" width="44" height="44"><div><b>Aalu Bot</b><small>Replies in 1 aalu-second</small></div>
    <div class="tools"><button class="icon-btn" type="button" data-chat-full aria-label="Open chat full screen"></button><button class="icon-btn" type="button" data-chat-close aria-label="Close chat">{X}</button></div></div>
  <div class="chat-body" aria-live="polite"></div>
  <div class="chat-quick">{"".join(f'<button type="button">{q}</button>' for q in QUICK)}</div>
  <form class="chat-form"><label class="sr-only" for="chatIn">Message</label><input class="input" id="chatIn" autocomplete="off" placeholder="Ask anything… e.g. best burger?"><button class="btn btn-sky" type="submit">Send</button></form>
</section>'''

PRELOADER = '''<div class="preloader" aria-hidden="true">
  <div class="pl-stage"><div class="pl-say"><div class="pl-word"></div><div class="pl-line">burger bhi hamare side hai 🍔</div></div>
  <div class="pl-floor"></div><div class="pl-shadow"></div><div class="pl-aalu"><img src="assets/img/mascot.png" alt="" width="199" height="253"></div></div>
  <span class="pl-skip">tap to skip</span>
</div>'''

JSONLD = {
  "@context": "https://schema.org", "@type": "Restaurant", "name": "Aalu", "url": SITE + "/",
  "logo": SITE + "/assets/img/logo.png", "image": SITE + f"/assets/og/og-home.jpg",
  "servesCuisine": ["Burgers", "Fries", "Fast food"], "priceRange": "Rs. 450 – Rs. 1,690",
  "slogan": "We make burgers too", "founder": {"@type": "Person", "name": "Mashal Khan"},
  "address": {"@type": "PostalAddress", "addressLocality": "Karachi", "addressCountry": "PK"},
  "sameAs": ["https://instagram.com/aalu_co"], "hasMenu": SITE + "/menu.html"
}

def page(meta, body):
    path = meta["path"]; url = SITE + "/" + ("" if path == "index.html" else path)
    og = f'{SITE}/assets/og/{meta["og"]}.jpg?v={V}'
    pre = PRELOADER if meta.get("preloader", True) else ""
    scripts = "".join(f'<script src="{s}" defer></script>' if not s.endswith(".mjs") else f'<script type="module" src="{s[:-4]}.js"></script>' for s in meta.get("scripts", []))
    return f'''<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{meta["title"]}</title>
<meta name="description" content="{meta["desc"]}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#28ABE3">
<script>(function(){{try{{var t=localStorage.getItem("aalu-theme");t=t?JSON.parse(t):(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.dataset.theme=t;}}catch(e){{}}}})();</script>
<link rel="preload" href="assets/fonts/fredoka.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/space-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/style.css?v={V}">
<link rel="icon" href="assets/img/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Aalu">
<meta property="og:title" content="{meta["ogtitle"]}">
<meta property="og:description" content="{meta["ogdesc"]}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{og}">
<meta property="og:image:secure_url" content="{og}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{meta["ogalt"]}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{meta["ogtitle"]}">
<meta name="twitter:description" content="{meta["ogdesc"]}">
<meta name="twitter:image" content="{og}">
<meta name="twitter:image:alt" content="{meta["ogalt"]}">
<script type="application/ld+json">{json.dumps(JSONLD)}</script>
{meta.get("head","")}
</head>
<body class="{meta.get("body","")}">
{pre}
{header(meta.get("active",""))}
<main id="main">
{body}
</main>
{FOOTER}
{OVERLAYS}
<script src="assets/js/data.js?v={V}" defer></script>
<script src="assets/js/main.js?v={V}" defer></script>
{scripts}
</body>
</html>
'''

def main():
    pages = []
    for f in sorted(SRC.glob("*.html")):
        raw = f.read_text()
        m = re.match(r"<!--\s*(\{.*?\})\s*-->\s*", raw, re.S)
        meta = json.loads(m.group(1)); body = raw[m.end():]
        meta["path"] = f.name
        (ROOT / f.name).write_text(page(meta, body))
        pages.append(f.name)
    sm = "".join(f"<url><loc>{SITE}/{'' if p=='index.html' else p}</loc><changefreq>weekly</changefreq></url>" for p in pages if p != "404.html")
    (ROOT / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{sm}</urlset>\n')
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nDisallow: /src/\nDisallow: /tools/\n\nSitemap: {SITE}/sitemap.xml\n")
    print("built", pages)

if __name__ == "__main__":
    main()
