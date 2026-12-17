/* ZUNAR — shared header, footer, cart, search */
(function () {
  const C = window.ZUNAR_CONFIG, PRODUCTS = window.ZUNAR_PRODUCTS,
        FIN = window.ZUNAR_FINISHES, COL = window.ZUNAR_COLLECTIONS;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => "₹" + Number(n).toLocaleString("en-IN");
  const byId = (id) => PRODUCTS.find((p) => p.id === id);

  const FACET = (light) => `<svg viewBox="0 0 120 120" aria-hidden="true">
    <polygon points="14,16 106,16 14,36" fill="${light ? "#FBF9F5" : "#3A3A42"}"/><polygon points="106,16 106,36 14,36" fill="${light ? "#D9D2C5" : "#17171B"}"/>
    <polygon points="74,36 106,36 14,84" fill="#FF5B2E"/><polygon points="106,36 46,84 14,84" fill="#C2410C"/>
    <polygon points="14,84 106,84 106,104" fill="${light ? "#D9D2C5" : "#17171B"}"/><polygon points="14,84 106,104 14,104" fill="${light ? "#FBF9F5" : "#3A3A42"}"/></svg>`;

  // ---------- media (real photo if given, else illustration) ----------
  function media(p, finish, i = 0) {
    finish = finish || p.finishes[0];
    if (p.images && p.images.length) {
      return `<img src="${esc(p.images[Math.min(i, p.images.length - 1)])}" alt="${esc(p.name)}" loading="lazy">`;
    }
    return window.ZunarArt.svg(p.id, finish);
  }

  function card(p) {
    const dots = p.finishes.map((f) => `<span class="dot" title="${esc(FIN[f].name)}" style="background:${FIN[f].base}"></span>`).join("");
    return `<a class="pcard" href="/product?id=${p.id}">
      <div class="pmedia">${media(p)}${p.badge ? `<span class="ptag">${esc(p.badge)}</span>` : ""}</div>
      <div style="display:flex;flex-direction:column;gap:4px">
        <div class="pcat">${esc(COL[p.collection].name)}</div>
        <div class="pname">${esc(p.name)}</div>
        <div class="pprice">${p.sizes.length > 1 ? "From " : ""}${money(p.price)}</div>
        <div class="dots">${dots}</div>
      </div></a>`;
  }

  // ---------- cart (saved in this browser) ----------
  const KEY = "zunar_cart_v1";
  const cart = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } },
    set(items) { localStorage.setItem(KEY, JSON.stringify(items)); renderCart(); },
    add(id, size, finish, qty = 1) {
      const items = cart.get();
      const f = items.find((x) => x.id === id && x.size === size && x.finish === finish);
      if (f) f.qty = Math.min(10, f.qty + qty); else items.push({ id, size, finish, qty });
      cart.set(items);
    },
    lines() {
      return cart.get().map((x) => {
        const p = byId(x.id); if (!p) return null;
        const s = p.sizes[x.size] || p.sizes[0];
        const unit = p.price + s[1];
        return { ...x, p, sizeLabel: s[0], finishName: (FIN[x.finish] || {}).name || "", unit, total: unit * x.qty };
      }).filter(Boolean);
    },
    totals() {
      const sub = cart.lines().reduce((a, l) => a + l.total, 0);
      const ship = sub === 0 || sub >= C.freeShippingAbove ? 0 : C.shippingFee;
      return { sub, ship, total: sub + ship, count: cart.lines().reduce((a, l) => a + l.qty, 0) };
    },
  };

  // ---------- header / footer ----------
  const NAV = [["/shop", "Shop"], ["/ayyappa", "Swamy Ayyappa"], ["/hanuman", "Hanuman Ji"], ["/about", "Our story"], ["/help", "Help"], ["/contact", "Contact"]];

  function header() {
    const here = location.pathname.replace(/\.html$/, "") + location.search;
    const links = NAV.map(([h, t]) => `<a href="${h}"${here === h ? ' class="on"' : ""}>${esc(t)}</a>`).join("");
    return `<div class="announce">Made to order in India · Free shipping above ${money(C.freeShippingAbove)}</div>
    <header class="hdr"><div class="zw">
      <div style="display:flex;align-items:center;gap:6px">
        <button class="ibtn menu-btn" id="z-menu" aria-label="Menu" aria-expanded="false"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#17171B" stroke-width="1.7"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
        <a href="/" class="brand" aria-label="Zunar home"><span style="width:34px;height:34px;display:block">${FACET()}</span><b>ZUNAR</b></a>
      </div>
      <nav class="nav">${links}</nav>
      <div class="icons">
        <button class="ibtn" id="z-search-btn" aria-label="Search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#17171B" stroke-width="1.7"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button>
        <button class="ibtn" id="z-cart-btn" aria-label="Cart"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#17171B" stroke-width="1.7"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg><span class="badge" id="z-count" hidden>0</span></button>
      </div></div>
      <nav class="mnav" id="z-mnav">${links}</nav>
    </header>
    <div class="search" id="z-search" role="dialog" aria-label="Search"><div class="zw">
      <div style="display:flex;gap:12px;align-items:center"><input id="z-q" placeholder="Search sculptures…" autocomplete="off" aria-label="Search sculptures"><button class="ibtn" id="z-search-x" aria-label="Close search">✕</button></div>
      <div class="sres" id="z-sres"></div></div></div>
    <div class="scrim" id="z-scrim"></div>
    <aside class="drawer" id="z-drawer" aria-label="Cart">
      <div class="drawer-h"><span style="font-family:var(--serif);font-size:28px">Your cart</span><button class="ibtn" id="z-cart-x" aria-label="Close cart">✕</button></div>
      <div class="drawer-b" id="z-lines"></div>
      <div class="drawer-f" id="z-foot"></div>
    </aside>
    <div class="toast" id="z-toast" role="status"></div>`;
  }

  function footer() {
    const ig = `https://instagram.com/${encodeURIComponent(C.instagram)}`;
    return `<footer class="ftr"><div class="zw" style="padding-top:72px;padding-bottom:40px;display:flex;flex-direction:column;gap:56px">
      <div class="cols">
        <div class="col" style="flex:1 1 280px">
          <div style="display:flex;align-items:center;gap:12px"><span style="width:36px;height:36px;display:block">${FACET(true)}</span><span style="font-family:Syne,sans-serif;font-weight:800;font-size:20px;letter-spacing:.2em;color:#F5F1EA">ZUNAR</span></div>
          <p style="margin:0;max-width:300px;line-height:1.6">3D printed sculptures, hand‑finished in India.</p>
        </div>
        <div class="col"><div class="ch">SHOP</div><a href="/shop">All sculptures</a><a href="/ayyappa">Swamy Ayyappa</a><a href="/hanuman">Floating Hanuman Ji</a><a href="/contact">Custom orders</a></div>
        <div class="col"><div class="ch">HELP</div><a href="/shipping-policy">Shipping Policy</a><a href="/refund-policy">Cancellation &amp; Refunds</a><a href="/help#care">Care guide</a><a href="/contact">Contact us</a></div>
        <div class="col"><div class="ch">FOLLOW</div><a href="${ig}" target="_blank" rel="noopener">Instagram @${esc(C.instagram)}</a>${C.whatsapp ? `<a href="https://wa.me/${C.whatsapp}" target="_blank" rel="noopener">WhatsApp ${esc(C.phone || "")}</a><a href="tel:+${C.whatsapp}">Call ${esc(C.phone || "")}</a>` : ""}${C.email ? `<a href="mailto:${esc(C.email)}">${esc(C.email)}</a>` : ""}</div>
      </div>
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;border-top:1px solid #3A3A42;padding-top:24px;font-size:13px;color:#A39B8E"><span>© ${new Date().getFullYear()} Zunar · zunar.in</span><span><a href="/privacy-policy">Privacy Policy</a> · <a href="/terms-and-conditions">Terms &amp; Conditions</a> · <a href="/refund-policy">Cancellation &amp; Refunds</a> · <a href="/shipping-policy">Shipping Policy</a></span></div>
    </div></footer>`;
  }

  // ---------- cart drawer ----------
  function renderCart() {
    const lines = cart.lines(), t = cart.totals();
    const cnt = $("#z-count");
    if (cnt) { cnt.hidden = t.count === 0; cnt.textContent = t.count; }
    const box = $("#z-lines"), foot = $("#z-foot");
    if (!box) return;
    if (!lines.length) {
      box.innerHTML = `<div style="padding:48px 0;text-align:center;display:flex;flex-direction:column;gap:16px;align-items:center"><p class="muted" style="margin:0">Your cart is empty.</p><a class="zbtn dark" href="/shop">Shop sculptures</a></div>`;
      foot.innerHTML = "";
      return;
    }
    box.innerHTML = lines.map((l, i) => `<div class="ci">
      <a href="/product?id=${l.id}" class="pmedia">${media(l.p, l.finish)}</a>
      <div><div style="font-weight:500">${esc(l.p.name)}</div><div class="muted" style="font-size:13px;margin-top:2px">${esc(l.sizeLabel)} · ${esc(l.finishName)}</div>
        <div class="qty"><button data-q="${i}" data-d="-1" aria-label="Decrease">−</button><span>${l.qty}</span><button data-q="${i}" data-d="1" aria-label="Increase">+</button></div></div>
      <div style="text-align:right;display:flex;flex-direction:column;gap:10px;align-items:flex-end"><span>${money(l.total)}</span><button class="rm" data-rm="${i}">Remove</button></div></div>`).join("");
    const left = C.freeShippingAbove - t.sub;
    foot.innerHTML = `${left > 0 ? `<div style="font-size:13px">Add ${money(left)} more for free shipping</div>` : `<div style="font-size:13px">You get free shipping 🎉</div>`}
      <div class="ship-bar"><i style="width:${Math.min(100, (t.sub / C.freeShippingAbove) * 100)}%"></i></div>
      <div style="display:flex;justify-content:space-between;font-size:17px;font-weight:500"><span>Subtotal</span><span>${money(t.sub)}</span></div>
      <a class="zbtn dark block" href="/checkout">Checkout</a>`;
  }

  function openCart(o) {
    $("#z-drawer").classList.toggle("open", o); $("#z-scrim").classList.toggle("open", o);
  }
  function toast(msg) {
    const t = $("#z-toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2200);
  }

  // ---------- boot ----------
  document.addEventListener("DOMContentLoaded", () => {
    const h = $("#z-header"), f = $("#z-footer");
    if (h) h.outerHTML = header();
    if (f) f.outerHTML = footer();
    renderCart();

    $("#z-cart-btn").onclick = () => openCart(true);
    $("#z-cart-x").onclick = () => openCart(false);
    $("#z-scrim").onclick = () => { openCart(false); $("#z-search").classList.remove("open"); };
    $("#z-lines").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      const items = cart.get();
      if (b.dataset.rm != null) items.splice(+b.dataset.rm, 1);
      if (b.dataset.q != null) { const it = items[+b.dataset.q]; it.qty = Math.max(1, Math.min(10, it.qty + +b.dataset.d)); }
      cart.set(items);
    });
    $("#z-menu").onclick = (e) => {
      const m = $("#z-mnav"); m.classList.toggle("open");
      e.currentTarget.setAttribute("aria-expanded", m.classList.contains("open"));
    };

    // search
    const sb = $("#z-search"), q = $("#z-q"), res = $("#z-sres");
    $("#z-search-btn").onclick = () => { sb.classList.add("open"); $("#z-scrim").classList.add("open"); setTimeout(() => q.focus(), 50); };
    $("#z-search-x").onclick = () => { sb.classList.remove("open"); $("#z-scrim").classList.remove("open"); };
    q.oninput = () => {
      const s = q.value.trim().toLowerCase();
      const hits = s ? PRODUCTS.filter((p) => (p.name + " " + p.short + " " + COL[p.collection].name).toLowerCase().includes(s)).slice(0, 8) : [];
      res.innerHTML = hits.map((p) => `<a href="/product?id=${p.id}"><span>${esc(p.name)}</span><span class="muted">${money(p.price)}</span></a>`).join("")
        || (s ? `<p class="muted">No sculptures match “${esc(s)}”.</p>` : "");
    };
    q.onkeydown = (e) => { if (e.key === "Enter" && q.value.trim()) location.href = "/shop?q=" + encodeURIComponent(q.value.trim()); };
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") { openCart(false); sb.classList.remove("open"); $("#z-scrim").classList.remove("open"); } });
  });

  window.Zunar = { $, esc, money, byId, media, card, cart, openCart, toast, renderCart };
})();
