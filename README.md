# zunar.in

Website for **Zunar**, 3D printed sculptures, hand‑finished in India.

## Folder layout

```
site/                 the website (served as-is by nginx)
  index.html          homepage
  shop.html           all products, ?c=divine|modern|busts, ?q=search
  product.html        one product, ?id=<product id>
  checkout.html       order form → WhatsApp (or Instagram DM)
  about.html help.html contact.html legal.html
  favicon.svg         Facet logo
  assets/
    data.js           ← STORE SETTINGS + ALL PRODUCTS (edit this)
    art.js            faceted illustrations shown until real photos exist
    app.js            header, footer, cart, search (shared by all pages)
    style.css         shared styles
  img/                product photos
  video/              making-of reels shown on product pages
  ayyappa.html        short link zunar.in/ayyappa → the Ayyappa product
server/
  api.js              order + Razorpay payment API
deploy/
  setup-server.sh     one-time setup of the Oracle server
  nginx-zunar.conf    nginx site config
  zunar-deploy.sh     pulls new commits (runs every minute)
```

## How to update the live site

Edit files in `site/`, then:

```bash
git add .
git commit -m "Describe the change"
git push
```

The server checks GitHub every minute. Within about a minute of the push, https://zunar.in shows the change. No manual deploy step.

## Products, prices and settings

Everything lives in `site/assets/data.js`:

- `ZUNAR_CONFIG`: WhatsApp number for orders (`"919876543210"` format; while empty, checkout asks the buyer to send the order by Instagram DM), Instagram handle, email, free-shipping amount, shipping fee, making and delivery days.
- `ZUNAR_PRODUCTS`: one entry per sculpture: `price` (₹, smallest size), `sizes` (label, extra ₹), `finishes`, texts, `badge`.
  To add a product, copy an entry and give it a new `id`. Products without a drawing in `art.js` should have photos.

### Adding real photos

1. Put photos in `site/img/`, e.g. `site/img/ganesha-1.jpg` (square or 4:5, about 1600 px, under 400 KB).
2. In `data.js`, add to that product: `images: ["/img/ganesha-1.jpg", "/img/ganesha-2.jpg"]`.
   The first photo is shown in the shop; all appear on the product page. Without `images`, the illustration is shown.

### After changing data.js, app.js, art.js or style.css

Change `?v=6` to the next number (`?v=7`) in every `site/*.html`, so browsers fetch the new file instead of a cached copy:

```bash
sed -i '' 's/?v=6/?v=7/g' site/*.html
```

## Payments (Razorpay)

Checkout sends the cart to `server/api.js` (Node, no dependencies), which prices it from `data.js`, creates a Razorpay order and verifies the payment signature. The buyer pays in the Razorpay popup (UPI, cards, netbanking, wallets).

- **See orders:** `https://zunar.in/api/orders?token=<ADMIN_TOKEN>` (paid orders, with customer address). Payments also show in the Razorpay dashboard, with the order number, items and address in the payment notes.
- **Keys:** `/etc/zunar/api.env` on the server (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `ADMIN_TOKEN`). Never commit them. After changing: `sudo systemctl restart zunar-api`.
- Orders are also saved on the server in `/var/lib/zunar/orders.jsonl`.
- **Order emails:** sent from the owner's Gmail through `smtp.gmail.com` with a Google *App Password* (`SMTP_PASS` in `/etc/zunar/api.env`). The owner gets every paid order at `NOTIFY_EMAIL`; the buyer gets an "order placed" confirmation. If the App Password is revoked, emails stop until a new one is set.
- API log: `journalctl -u zunar-api -n 50`. Pushes that change `server/` restart it automatically.

## Server

- Oracle Cloud server `earn-peerpays-prod` (130.210.25.204, shared with earn.peerpays.in), nginx, free SSL from Let's Encrypt (certbot renews it automatically).
- DNS (Hostinger): `A @ → 130.210.25.204` and `A www → 130.210.25.204`.
- Code lives at `/var/www/zunar` on the server.
- Deploy log: `journalctl -u zunar-deploy -n 20`
- Force a deploy now: `sudo systemctl start zunar-deploy`

## First-time server setup

```bash
scp deploy/setup-server.sh ubuntu@<SERVER_IP>:~
ssh ubuntu@<SERVER_IP> 'sudo bash setup-server.sh'
# after zunar.in and www point to <SERVER_IP>:
ssh ubuntu@<SERVER_IP> 'sudo certbot --nginx -d zunar.in -d www.zunar.in --redirect'
```

In Oracle Console also allow ingress TCP 80 and 443 in the instance subnet's security list.
