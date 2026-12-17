// Zunar order API — Razorpay checkout for the static site.
// No npm dependencies. Runs on the server as systemd unit `zunar-api` (see deploy/).
//
//   POST /api/create-order   { items:[{id,size,finish,qty}], customer:{...} } → Razorpay order
//   POST /api/verify-payment { razorpay_order_id, razorpay_payment_id, razorpay_signature }
//   GET  /api/orders?token=ADMIN_TOKEN   → list of orders (for the owner)
//   GET  /api/health
//
// Prices always come from site/assets/data.js on the server, never from the browser.
// Env (in /etc/zunar/api.env): RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, ADMIN_TOKEN,
//                              PORT (default 5080), ORDERS_FILE (default /var/lib/zunar/orders.jsonl)

const http = require("http");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");
const { sendMail, mailConfigured } = require("./mail");

const PORT = +process.env.PORT || 5080;
const ORDERS_FILE = process.env.ORDERS_FILE || "/var/lib/zunar/orders.jsonl";
const DATA_JS = path.join(__dirname, "..", "site", "assets", "data.js");
const KEY_ID = process.env.RAZORPAY_KEY_ID || "";
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";
const NOTIFY_EMAIL = process.env.NOTIFY_EMAIL || "";   // owner gets an email for every paid order
const SITE = "https://zunar.in";

// ---------- catalog (re-read when data.js changes, so a push updates prices) ----------
let cache = { mtime: 0, data: null };
function catalog() {
  const st = fs.statSync(DATA_JS);
  if (st.mtimeMs !== cache.mtime) {
    const sandbox = { window: {} };
    vm.runInNewContext(fs.readFileSync(DATA_JS, "utf8"), sandbox, { timeout: 1000 });
    const w = sandbox.window;
    cache = { mtime: st.mtimeMs, data: { config: w.ZUNAR_CONFIG, products: w.ZUNAR_PRODUCTS, finishes: w.ZUNAR_FINISHES } };
  }
  return cache.data;
}

// ---------- helpers ----------
class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const json = (res, status, body) => {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
};
function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on("data", (c) => { size += c.length; if (size > 32 * 1024) { reject(new HttpError(413, "Request too large")); req.destroy(); } else chunks.push(c); });
    req.on("end", () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}")); } catch (e) { reject(new HttpError(400, "Bad JSON")); } });
    req.on("error", reject);
  });
}
const clean = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
const rupees = (paise) => "₹" + (paise / 100).toLocaleString("en-IN");

async function razorpay(p, body) {
  const r = await fetch("https://api.razorpay.com/v1/" + p, {
    method: body ? "POST" : "GET",
    headers: { Authorization: "Basic " + Buffer.from(KEY_ID + ":" + KEY_SECRET).toString("base64"), "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) { console.error(`[zunar-api] Razorpay ${p} → ${r.status} ${JSON.stringify(data)}`); throw new HttpError(502, "Payment service error. Please try again."); }
  return data;
}

function saveOrder(rec) {
  fs.mkdirSync(path.dirname(ORDERS_FILE), { recursive: true });
  fs.appendFileSync(ORDERS_FILE, JSON.stringify({ ...rec, at: new Date().toISOString() }) + "\n");
}
function loadOrders() {
  if (!fs.existsSync(ORDERS_FILE)) return [];
  const byId = new Map();
  for (const line of fs.readFileSync(ORDERS_FILE, "utf8").split("\n")) {
    if (!line.trim()) continue;
    try { const r = JSON.parse(line); byId.set(r.order_id, { ...(byId.get(r.order_id) || {}), ...r }); } catch (e) {}
  }
  return [...byId.values()].reverse();
}

// simple per-IP limit for order creation
const hits = new Map();
function limit(ip) {
  const now = Date.now(), h = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  h.push(now); hits.set(ip, h);
  if (h.length > 20) throw new HttpError(429, "Too many attempts. Please wait a few minutes.");
}


// ---------- paid orders: record once, then email the owner and the buyer ----------
function markPaid(rec, paymentId, via) {
  const cur = loadOrders().find((o) => o.order_id === rec.order_id);
  if (cur && cur.status === "paid") return;
  saveOrder({ order_id: rec.order_id, status: "paid", payment_id: paymentId });
  console.log(`[zunar-api] PAID ${rec.ref} ${rupees(rec.amount)} ${rec.customer && rec.customer.name} (via ${via})`);
  notify({ ...rec, payment_id: paymentId }).catch((e) => console.error("[zunar-api] mail failed", e.message));
}

const h = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function itemsTable(o) {
  const rows = (o.lines || []).map((l) => `<tr><td style="padding:10px 0;border-bottom:1px solid #E4DCCE">${l.qty} × <b>${h(l.name)}</b><br><span style="color:#5E574D;font-size:13px">${h(l.size)} · ${h(l.finish)}</span></td><td style="padding:10px 0;border-bottom:1px solid #E4DCCE;text-align:right">${rupees(l.total)}</td></tr>`).join("");
  return `<table style="width:100%;border-collapse:collapse;font-size:15px">${rows}
    <tr><td style="padding:8px 0;color:#5E574D">Shipping</td><td style="padding:8px 0;text-align:right;color:#5E574D">${o.shipping ? rupees(o.shipping) : "Free"}</td></tr>
    <tr><td style="padding:8px 0;font-weight:600">Total paid</td><td style="padding:8px 0;text-align:right;font-weight:600">${rupees(o.amount)}</td></tr></table>`;
}
const shell = (inner) => `<div style="background:#F5F1EA;padding:28px 12px;font-family:Inter,Arial,sans-serif;color:#17171B"><div style="max-width:560px;margin:0 auto;background:#FBF9F5;border:1px solid #E4DCCE;border-radius:16px;padding:28px">
  <div style="font:800 18px Arial,sans-serif;letter-spacing:.2em;margin-bottom:20px">ZUNAR</div>${inner}</div></div>`;

async function notify(o) {
  if (!mailConfigured()) return;
  const { config } = catalog();
  const c = o.customer || {};
  const addr = `${c.addr}, ${c.city}, ${c.state} – ${c.pin}`;
  const itemsText = (o.lines || []).map((l) => `${l.qty} x ${l.name} (${l.size}, ${l.finish}) — ${rupees(l.total)}`).join("\n");
  const jobs = [];

  if (NOTIFY_EMAIL) {
    jobs.push(sendMail({
      to: NOTIFY_EMAIL, replyTo: c.email || undefined,
      subject: `🛒 New order ${o.ref} — ${rupees(o.amount)} — ${c.name}`,
      text: `New paid order ${o.ref}\n\n${itemsText}\nTotal: ${rupees(o.amount)}\n\nCustomer: ${c.name}\nPhone: ${c.phone}\nEmail: ${c.email}\nAddress: ${addr}\n${c.note ? "Note: " + c.note + "\n" : ""}\nRazorpay payment: ${o.payment_id}\nAll orders: ${SITE}/api/orders?token=${ADMIN_TOKEN}`,
      html: shell(`<h2 style="margin:0 0 6px;font:400 28px Georgia,serif">New order 🎉</h2><p style="margin:0 0 18px;color:#5E574D">${h(o.ref)} · paid ${rupees(o.amount)}</p>${itemsTable(o)}
        <h3 style="margin:22px 0 8px;font-size:15px">Ship to</h3><p style="margin:0;line-height:1.6">${h(c.name)}<br>${h(addr)}<br><a href="tel:+91${h(c.phone)}" style="color:#C2410C">${h(c.phone)}</a> · <a href="https://wa.me/91${h(c.phone)}" style="color:#C2410C">WhatsApp</a><br>${h(c.email)}</p>
        ${c.note ? `<p style="margin:14px 0 0;padding:12px;background:#F5F1EA;border-radius:10px"><b>Note:</b> ${h(c.note)}</p>` : ""}
        <p style="margin:22px 0 0;font-size:13px;color:#5E574D">Razorpay payment ${h(o.payment_id)} · <a href="${SITE}/api/orders?token=${h(ADMIN_TOKEN)}" style="color:#C2410C">All orders</a></p>`),
    }));
  }
  if (c.email) {
    const wa = config.whatsapp ? `https://wa.me/${config.whatsapp}` : `https://instagram.com/${config.instagram}`;
    const contact = config.whatsapp ? `WhatsApp us at ${config.phone}` : `DM us on Instagram @${config.instagram}`;
    jobs.push(sendMail({
      to: c.email,
      subject: `Your Zunar order ${o.ref} is placed 🙏`,
      text: `Hi ${c.name},\n\nThank you! Your order ${o.ref} is placed and paid (${rupees(o.amount)}).\n\n${itemsText}\n\nShipping to: ${addr}\n\nEvery piece is made to order: we make it in about ${config.makeDays} days, and it reaches you ${config.deliveryDays} days after dispatch. We'll message you the tracking link when it ships.\n\nQuestions? ${contact}. Please don't reply to this email.\n\n— Zunar · ${SITE}`,
      html: shell(`<h2 style="margin:0 0 6px;font:400 28px Georgia,serif">Thank you, ${h((c.name || "").split(" ")[0])}. Your order is placed.</h2>
        <p style="margin:0 0 18px;color:#5E574D">Order <b>${h(o.ref)}</b> · paid ${rupees(o.amount)}</p>${itemsTable(o)}
        <h3 style="margin:22px 0 8px;font-size:15px">Shipping to</h3><p style="margin:0;line-height:1.6">${h(c.name)}<br>${h(addr)}</p>
        <h3 style="margin:22px 0 8px;font-size:15px">What happens next</h3>
        <p style="margin:0;line-height:1.6">Your sculpture is made to order — printed, refined and hand‑painted in about ${h(config.makeDays)} days. It reaches you ${h(config.deliveryDays)} days after dispatch, and we'll message you the tracking link when it ships.</p>
        <p style="margin:22px 0 0"><a href="${wa}" style="display:inline-block;background:#17171B;color:#F5F1EA;text-decoration:none;padding:12px 22px;border-radius:999px">${h(contact)}</a></p>
        <p style="margin:18px 0 0;font-size:12px;color:#8A8276">Please don't reply to this email — reach us on WhatsApp or Instagram. · <a href="${SITE}" style="color:#8A8276">zunar.in</a></p>`),
    }));
  }
  const r = await Promise.allSettled(jobs);
  r.forEach((x) => { if (x.status === "rejected") console.error("[zunar-api] mail failed:", x.reason && x.reason.message); });
  console.log(`[zunar-api] mails for ${o.ref}: ${r.filter((x) => x.status === "fulfilled").length}/${r.length} sent`);
}

// Safety net: if a buyer pays and closes the page before our checkout confirms it,
// ask Razorpay every 3 minutes about recent unpaid orders and record the paid ones.
async function reconcile() {
  if (!KEY_ID || !KEY_SECRET) return;
  const since = Date.now() - 48 * 3600 * 1000;
  for (const o of loadOrders().filter((x) => x.status === "created" && Date.parse(x.at) > since)) {
    try {
      const ro = await razorpay("orders/" + o.order_id);
      if (ro.status !== "paid") continue;
      const pays = await razorpay(`orders/${o.order_id}/payments`);
      const p = (pays.items || []).find((x) => x.status === "captured") || (pays.items || [])[0];
      markPaid(o, p ? p.id : "", "reconcile");
    } catch (e) { /* try again next round */ }
  }
}
setInterval(() => reconcile().catch(() => {}), 3 * 60 * 1000);
setTimeout(() => reconcile().catch(() => {}), 20 * 1000);

// ---------- handlers ----------
async function createOrder(req, res) {
  if (!KEY_ID || !KEY_SECRET) throw new HttpError(503, "Online payment is not set up yet.");
  limit(req.headers["x-real-ip"] || req.socket.remoteAddress);
  const body = await readJson(req);
  const { config, products, finishes } = catalog();

  const items = Array.isArray(body.items) ? body.items.slice(0, 20) : [];
  if (!items.length) throw new HttpError(400, "Your cart is empty.");
  const lines = items.map((it) => {
    const p = products.find((x) => x.id === it.id);
    if (!p || p.soldOut) throw new HttpError(400, "A sculpture in your cart is no longer available. Please refresh.");
    const si = Number.isInteger(it.size) && p.sizes[it.size] ? it.size : 0;
    const finish = p.finishes.includes(it.finish) ? it.finish : p.finishes[0];
    const qty = Math.max(1, Math.min(10, parseInt(it.qty, 10) || 1));
    const unit = (p.price + p.sizes[si][1]) * 100;
    return { id: p.id, name: p.name, size: p.sizes[si][0], finish: (finishes[finish] || {}).name || finish, qty, unit, total: unit * qty };
  });
  const sub = lines.reduce((a, l) => a + l.total, 0);
  const ship = sub >= config.freeShippingAbove * 100 ? 0 : config.shippingFee * 100;
  const amount = sub + ship;

  const c = body.customer || {};
  const cust = {
    name: clean(c.name, 80), phone: clean(c.phone, 15).replace(/\D/g, "").slice(-10), email: clean(c.email, 120).toLowerCase(),
    addr: clean(c.addr, 300), city: clean(c.city, 60), state: clean(c.state, 60), pin: clean(c.pin, 6), note: clean(c.note, 300),
  };
  if (!cust.name) throw new HttpError(400, "Please enter your name.");
  if (!/^[6-9]\d{9}$/.test(cust.phone)) throw new HttpError(400, "Please enter a valid 10-digit mobile number.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cust.email)) throw new HttpError(400, "Please enter a valid email — we send your order confirmation there.");
  if (cust.addr.length < 8 || !cust.city || !cust.state) throw new HttpError(400, "Please enter your full address.");
  if (!/^[1-9]\d{5}$/.test(cust.pin)) throw new HttpError(400, "Please enter a valid 6-digit PIN code.");

  const ref = "ZN-" + new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(2, 10).replace(/-/g, "") + "-" + crypto.randomBytes(3).toString("hex").toUpperCase();
  const summary = lines.map((l) => `${l.qty}x ${l.name} (${l.size}, ${l.finish})`).join("; ");
  const order = await razorpay("orders", {
    amount, currency: "INR", receipt: ref,
    notes: {
      zunar_order: ref, items: summary.slice(0, 250), name: cust.name, phone: cust.phone,
      address: `${cust.addr}, ${cust.city}, ${cust.state} - ${cust.pin}`.slice(0, 250), note: cust.note.slice(0, 250),
    },
  });
  saveOrder({ order_id: order.id, ref, status: "created", amount, shipping: ship, lines, customer: cust });
  json(res, 200, { order_id: order.id, ref, amount, currency: "INR", key_id: KEY_ID });
}

async function verifyPayment(req, res) {
  const b = await readJson(req);
  const oid = clean(b.razorpay_order_id, 64), pid = clean(b.razorpay_payment_id, 64), sig = clean(b.razorpay_signature, 128);
  if (!oid || !pid || !sig) throw new HttpError(400, "Payment details missing.");
  const expected = crypto.createHmac("sha256", KEY_SECRET).update(oid + "|" + pid).digest("hex");
  const ok = sig.length === expected.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  if (!ok) throw new HttpError(400, "Payment could not be verified.");
  const rec = loadOrders().find((o) => o.order_id === oid);
  if (!rec) throw new HttpError(404, "Order not found.");
  markPaid(rec, pid, "checkout");
  json(res, 200, { ok: true, ref: rec.ref, amount: rec.amount });
}

function ordersPage(req, res, url) {
  const t = url.searchParams.get("token") || "";
  if (!ADMIN_TOKEN || t.length !== ADMIN_TOKEN.length || !crypto.timingSafeEqual(Buffer.from(t), Buffer.from(ADMIN_TOKEN))) throw new HttpError(404, "Not found");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  const show = url.searchParams.get("all") ? loadOrders() : loadOrders().filter((o) => o.status === "paid");
  const rows = show.map((o) => {
    const c = o.customer || {};
    return `<tr class="${o.status}"><td>${esc((o.at || "").slice(0, 16).replace("T", " "))}</td><td><b>${esc(o.ref)}</b><br><small>${esc(o.payment_id || o.order_id)}</small></td><td>${esc(o.status)}</td><td>${rupees(o.amount || 0)}</td>
      <td>${(o.lines || []).map((l) => `${l.qty}× ${esc(l.name)}<br><small>${esc(l.size)} · ${esc(l.finish)}</small>`).join("<br>")}</td>
      <td>${esc(c.name)}<br><a href="tel:${esc(c.phone)}">${esc(c.phone)}</a> ${c.phone ? `<a href="https://wa.me/91${esc(c.phone)}">WA</a>` : ""}<br>${esc(c.email)}</td>
      <td>${esc(c.addr)}, ${esc(c.city)}, ${esc(c.state)} – ${esc(c.pin)}${c.note ? `<br><i>Note: ${esc(c.note)}</i>` : ""}</td></tr>`;
  }).join("");
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" });
  res.end(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Zunar orders</title>
  <style>body{font:14px system-ui;margin:24px;background:#F5F1EA;color:#17171B}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #D2C7B5;padding:10px;text-align:left;vertical-align:top}tr.created{opacity:.55}small{color:#5E574D}a{color:#C2410C}</style>
  <h1>Zunar orders</h1><p>${url.searchParams.get("all") ? `All orders, including unpaid attempts. <a href="?token=${esc(t)}">Show paid only</a>` : `Paid orders. <a href="?token=${esc(t)}&all=1">Show unpaid attempts too</a>`}</p>
  <table><tr><th>Time (UTC)</th><th>Order</th><th>Status</th><th>Total</th><th>Items</th><th>Customer</th><th>Address</th></tr>${rows || `<tr><td colspan="7">No orders yet.</td></tr>`}</table>`);
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (req.method === "POST" && url.pathname === "/api/create-order") return await createOrder(req, res);
    if (req.method === "POST" && url.pathname === "/api/verify-payment") return await verifyPayment(req, res);
    if (req.method === "GET" && url.pathname === "/api/orders") return ordersPage(req, res, url);
    if (req.method === "GET" && url.pathname === "/api/health") return json(res, 200, { ok: true, payments: !!(KEY_ID && KEY_SECRET) });
    throw new HttpError(404, "Not found");
  } catch (e) {
    if (!(e instanceof HttpError)) console.error("[zunar-api]", e);
    json(res, e.status || 500, { error: e instanceof HttpError ? e.message : "Something went wrong. Please try again." });
  }
}).listen(PORT, "127.0.0.1", () => console.log(`[zunar-api] listening on 127.0.0.1:${PORT}`));
