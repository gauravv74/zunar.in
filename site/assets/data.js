/* ============================================================
   ZUNAR — store settings and product catalog
   Edit this file to change prices, products, phone number etc.
   ============================================================ */

window.ZUNAR_CONFIG = {
  // WhatsApp number that receives orders: country code + number, digits only.
  // Example: "919876543210". Leave "" until you have the number ready —
  // checkout then shows the order text to copy and send by Instagram DM.
  whatsapp: "918007974088",       // WhatsApp / call number (shown as +91 80079 74088)
  phone: "+91 80079 74088",
  instagram: "zunar.in",          // Instagram handle, without @
  email: "",                      // leave "" to hide email everywhere
  freeShippingAbove: 2999,        // ₹ — orders at or above this ship free
  shippingFee: 149,               // ₹ — below the free-shipping amount
  makeDays: "5–7",                // days to print and finish
  deliveryDays: "3–6",            // days in transit after dispatch
};

/* Finishes. `base` is the paint colour; the illustrations shade from it. */
window.ZUNAR_FINISHES = {
  bone:       { name: "Bone white",   base: "#EFE9DF", bg: "#DCD3C4" },
  graphite:   { name: "Matte graphite", base: "#4A4A54", bg: "#E8E0D3" },
  terracotta: { name: "Terracotta",   base: "#C0562F", bg: "#EADFD0" },
  stone:      { name: "Stone grey",   base: "#A9A49C", bg: "#E8E0D3" },
  gold:       { name: "Antique gold", base: "#C9A24A", bg: "#2A2A31" },
  blackgold:  { name: "Black & gold, hand‑painted", base: "#1F1F24", bg: "#2A2A31" },
  redgold:    { name: "Red & gold, hand‑painted", base: "#B3261E", bg: "#2A2A31" },
};

window.ZUNAR_COLLECTIONS = {
  divine: { name: "Divine",        blurb: "Ganesha, Buddha, Shiva and more — old stories in clean, faceted lines." },
  modern: { name: "Modern",        blurb: "Abstract forms, waves and knots for shelves, desks and consoles." },
  busts:  { name: "Busts & Faces", blurb: "Classical heads, quiet faces and hands, reduced to their planes." },
};

/* Products.
   price  = price of the first size, in ₹
   sizes  = [label, extra ₹ over base price]
   images = optional real photos, e.g. ["/img/ganesha-1.jpg", "/img/ganesha-2.jpg"].
            While empty, the site draws a faceted illustration instead.
   badge  = optional small label on the card ("New", "Bestseller"…)
   video  = optional making-of video shown on the product page
   material / weight / printHours = optional details (left out if not set)   */
window.ZUNAR_PRODUCTS = [
  // ---------------- DIVINE ----------------
  {
    id: "swamy-ayyappa-light-sculpture", name: "Swamy Ayyappa Light Sculpture", collection: "divine",
    price: 4499, badge: "New",
    sizes: [["One size", 0]],
    finishes: ["blackgold"],
    images: ["/img/ayyappa-1.jpg", "/img/ayyappa-2.jpg", "/img/ayyappa-3.jpg", "/img/ayyappa-4.jpg", "/img/ayyappa-5.jpg"],
    video: "/video/ayyappa-reel.mp4", poster: "/video/ayyappa-reel.jpg",
    short: "Swamy Ayyappa in black and gold, seated beneath a carved temple arch with a soft light above.",
    description: "Swamy Ayyappa sits in his familiar yogic pose, the yoga‑patta band across his knees, beneath a carved temple arch. Every detail — the gold kireedam, the jewellery and the red‑and‑white garland — is painted by hand over a deep black body, and a soft light above the arch lifts the whole piece in the evening. Printed in fine layers, cleaned and refined by hand, then painted detail by detail. Made to order, for the pooja room or a Sabarimala devotee's home.",
    material: "3D print, hand‑painted, with built‑in light",
  },

  {
    id: "floating-hanuman-ji", name: "Floating Hanuman Ji", collection: "divine",
    price: 1999, badge: "New",
    sizes: [["One size", 0]],
    finishes: ["redgold"],
    images: ["/img/hanuman-1.jpg", "/img/hanuman-2.jpg", "/img/hanuman-3.jpg", "/img/hanuman-4.jpg", "/img/hanuman-5.jpg"],
    video: "/video/hanuman-reel.mp4", poster: "/video/hanuman-reel.jpg",
    videoLink: "▶ Watch it float",
    videoEyebrow: "See it float",
    videoHead: "Hanuman ji,<br><i>floating before your eyes.</i>",
    videoSteps: ["Set Hanuman ji above the base.", "Switch it on — he floats in mid‑air.", "A soft ring of light glows beneath him."],
    short: "Hanuman ji in flight, gada raised high — floating in mid‑air above a glowing light base.",
    description: "Hanuman ji leaps through the air, his gada raised high and red dhoti flowing, hand‑painted in red and gold with a white‑and‑red garland. A magnetic base holds him floating in mid‑air above a soft ring of light — switch it on and he hovers right in front of your eyes. For the pooja room, a desk or a gift for someone who loves Bajrangbali.",
    material: "Hand‑painted figure, magnetic floating base with light ring",
  },

  // Add new sculptures here — copy the entry above and change id, name, price, images…
];
