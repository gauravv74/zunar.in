/* ============================================================
   ZUNAR — store settings and product catalog
   Edit this file to change prices, products, phone number etc.
   ============================================================ */

window.ZUNAR_CONFIG = {
  // WhatsApp number that receives orders: country code + number, digits only.
  // Example: "919876543210". Leave "" until you have the number ready —
  // checkout then shows the order text to copy and send by Instagram DM.
  whatsapp: "",
  instagram: "zunar.in",          // Instagram handle, without @
  email: "hello@zunar.in",        // shown on Contact page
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
  // ---------------- FEATURED (the first Instagram reel) ----------------
  {
    id: "swamy-ayyappa-light-sculpture", name: "Swamy Ayyappa Light Sculpture", collection: "divine",
    price: 4499, badge: "New",                      // ← confirm the price before posting
    sizes: [["One size", 0]],
    finishes: ["blackgold"],
    images: ["/img/ayyappa-1.jpg", "/img/ayyappa-2.jpg", "/img/ayyappa-3.jpg", "/img/ayyappa-4.jpg", "/img/ayyappa-5.jpg"],
    video: "/video/ayyappa-reel.mp4", poster: "/video/ayyappa-reel.jpg",
    short: "Swamy Ayyappa in black and gold, seated beneath a carved temple arch with a soft light above.",
    description: "Swamy Ayyappa sits in his familiar yogic pose, the yoga‑patta band across his knees, beneath a carved temple arch. Every detail — the gold kireedam, the jewellery and the red‑and‑white garland — is painted by hand over a deep black body, and a soft light above the arch lifts the whole piece in the evening. Printed in fine layers, cleaned and refined by hand, then painted detail by detail. Made to order, for the pooja room or a Sabarimala devotee's home.",
    material: "3D print, hand‑painted, with built‑in light",
  },

  // ---------------- DIVINE ----------------
  {
    id: "vighnaharta-ganesha", name: "Vighnaharta Ganesha", collection: "divine",
    price: 2499, badge: "Bestseller",
    sizes: [["Small · 15 cm", 0], ["Large · 25 cm", 1800]],
    finishes: ["bone", "gold", "terracotta", "graphite"],
    short: "Ganesha in broad, calm planes — made for new beginnings.",
    description: "Our first sculpture and still our favourite. Ganesha's head, ears and trunk are reduced to a handful of clean facets, so light falls on him differently through the day. A natural choice for a pooja corner, an entrance console or a housewarming gift.",
    printHours: 14, weight: "320 g (small)",
  },
  {
    id: "dhyana-buddha", name: "Dhyana Buddha", collection: "divine",
    price: 2299,
    sizes: [["Small · 15 cm", 0], ["Large · 25 cm", 1700]],
    finishes: ["stone", "bone", "graphite", "gold"],
    short: "Seated in meditation. A still point for any room.",
    description: "Buddha seated in dhyana mudra, hands resting in the lap and eyes lowered. The form is kept deliberately simple — a triangle of calm — so it sits as easily in a living room as on a work desk.",
    printHours: 12, weight: "290 g (small)",
  },
  {
    id: "mahadev-bust", name: "Mahadev Bust", collection: "divine",
    price: 2799, badge: "New",
    sizes: [["Small · 18 cm", 0], ["Large · 28 cm", 2000]],
    finishes: ["graphite", "stone", "bone"],
    short: "Shiva in meditation — matted locks, crescent moon, closed eyes.",
    description: "A bust of Shiva lost in meditation, with matted jata, the crescent moon and a calm closed-eye face cut into sharp planes. Looks especially strong in matte graphite against a light wall.",
    printHours: 16, weight: "380 g (small)",
  },
  {
    id: "mor-pankh-krishna", name: "Mor Pankh — Krishna's Feather", collection: "divine",
    price: 1899,
    sizes: [["Small · 18 cm", 0], ["Large · 28 cm", 1400]],
    finishes: ["gold", "terracotta", "bone"],
    short: "Krishna's peacock feather and flute, as one standing form.",
    description: "Instead of a figure, Krishna is told through the two things everyone knows him by — the peacock feather and the bansuri — joined into a single standing sculpture. Light, graceful, and lovely in antique gold.",
    printHours: 9, weight: "210 g (small)",
  },
  {
    id: "nandi", name: "Nandi", collection: "divine",
    price: 2199,
    sizes: [["Small · 12 cm long", 0], ["Large · 20 cm long", 1500]],
    finishes: ["stone", "graphite", "bone"],
    short: "Shiva's faithful bull, seated and watching.",
    description: "Nandi sits patient and alert, as he does facing every Shiva temple. A low, wide sculpture that works on a bookshelf, a step or beside the Mahadev Bust.",
    printHours: 11, weight: "300 g (small)",
  },
  {
    id: "omkara", name: "Omkara", collection: "divine",
    price: 1499,
    sizes: [["Small · 15 cm", 0], ["Large · 25 cm", 1100]],
    finishes: ["gold", "graphite", "terracotta", "bone"],
    short: "The sound of Om, given weight and depth.",
    description: "Om, printed as a thick standing form on a slim base. Simple enough for a minimal desk, meaningful enough for a gift.",
    printHours: 7, weight: "180 g (small)",
  },

  // ---------------- MODERN ----------------
  {
    id: "lahar-wave", name: "Lahar — Wave Form", collection: "modern",
    price: 1999, badge: "Bestseller",
    sizes: [["Small · 16 cm", 0], ["Large · 26 cm", 1500]],
    finishes: ["bone", "terracotta", "stone", "graphite"],
    short: "A breaking wave, caught in layers.",
    description: "Lahar (wave) is built from stacked, curving fins that rise and fold over like water just before it breaks. The layer lines are left gently visible so the piece keeps the feel of how it was made.",
    printHours: 13, weight: "260 g (small)",
  },
  {
    id: "gaanth-knot", name: "Gaanth — Endless Knot", collection: "modern",
    price: 1799,
    sizes: [["Small · 14 cm", 0], ["Large · 22 cm", 1300]],
    finishes: ["terracotta", "graphite", "bone", "gold"],
    short: "Two loops that never let go.",
    description: "Gaanth (knot) is a single continuous loop folded through itself — something only a printer can make in one piece. A quiet symbol of a bond, which makes it a favourite wedding and anniversary gift.",
    printHours: 10, weight: "220 g (small)",
  },
  {
    id: "abhaya-hand", name: "Abhaya Hand", collection: "modern",
    price: 1699,
    sizes: [["Small · 18 cm", 0], ["Large · 28 cm", 1300]],
    finishes: ["bone", "stone", "gold", "terracotta"],
    short: "The raised open palm that says: do not fear.",
    description: "The abhaya mudra — a raised open hand meaning 'fear not' — standing on a low plinth. Works as a sculpture on its own and as a ring or bracelet stand.",
    printHours: 9, weight: "200 g (small)",
  },
  {
    id: "seedhi-spiral", name: "Seedhi — Spiral Steps", collection: "modern",
    price: 2399, badge: "New",
    sizes: [["Small · 20 cm", 0], ["Large · 32 cm", 1800]],
    finishes: ["graphite", "bone", "stone"],
    short: "A tower of steps, turning as it climbs.",
    description: "Seedhi (steps) is a stepwell-inspired tower: flat terraces that turn a little with every level. Tall and narrow, it fills the empty corner of a shelf beautifully.",
    printHours: 18, weight: "340 g (small)",
  },
  {
    id: "bindu-sphere", name: "Bindu — Faceted Sphere", collection: "modern",
    price: 1299,
    sizes: [["Small · 10 cm", 0], ["Large · 16 cm", 900]],
    finishes: ["terracotta", "gold", "graphite", "bone", "stone"],
    short: "The point where everything begins.",
    description: "A low-poly sphere on a small stand — the simplest object we make, and the one people pick up most. Buy one, or set three finishes together on a console.",
    printHours: 6, weight: "150 g (small)",
  },

  // ---------------- BUSTS & FACES ----------------
  {
    id: "two-faces", name: "Two Faces, One Thought", collection: "busts",
    price: 2599,
    sizes: [["Small · 16 cm", 0], ["Large · 26 cm", 1800]],
    finishes: ["bone", "graphite", "terracotta"],
    short: "Two profiles, nose to nose, sharing one silence.",
    description: "Two faceted profiles face each other so closely that the gap between them becomes its own shape. A conversation piece — literally — for a couple's home.",
    printHours: 14, weight: "310 g (small)",
  },
  {
    id: "muse-head", name: "Muse", collection: "busts",
    price: 2899,
    sizes: [["Small · 18 cm", 0], ["Large · 28 cm", 2100]],
    finishes: ["bone", "stone", "gold"],
    short: "A classical head, rebuilt in planes.",
    description: "Inspired by old museum busts, Muse keeps the long neck, high bun and calm profile of a classical head — and swaps the smooth marble for sharp, low-poly planes.",
    printHours: 17, weight: "390 g (small)",
  },
  {
    id: "mauna-face", name: "Mauna — Silent Face", collection: "busts",
    price: 1999,
    sizes: [["Small · 16 cm", 0], ["Large · 26 cm", 1500]],
    finishes: ["graphite", "bone", "terracotta", "stone"],
    short: "Eyes closed, lips sealed. A mask for quiet.",
    description: "Mauna (silence) is a standing face mask with closed eyes and a still mouth. Lean it on a shelf or hang it on a wall — it is printed with a hidden hanging slot.",
    printHours: 10, weight: "230 g (small)",
  },
  {
    id: "nidra-head", name: "Nidra — Sleeping Head", collection: "busts",
    price: 2199,
    sizes: [["Small · 18 cm long", 0], ["Large · 28 cm long", 1600]],
    finishes: ["stone", "bone", "graphite"],
    short: "A head laid on its side, deep in sleep.",
    description: "Nidra (sleep) lies on its side on a slim base, like a fragment found in an old garden. Low and long, it suits coffee tables and bedside tables.",
    printHours: 13, weight: "280 g (small)",
  },
  {
    id: "kitaab-bookends", name: "Kitaab — Face Bookends (pair)", collection: "busts",
    price: 3299,
    sizes: [["Pair · 16 cm tall", 0], ["Pair · 22 cm tall", 1600]],
    finishes: ["graphite", "bone", "terracotta"],
    short: "A face split in two, holding your books together.",
    description: "One faceted face, split down the middle into two weighted bookends. Put your books between them and the face completes itself across the shelf. Sold as a pair.",
    printHours: 20, weight: "2 × 420 g (weighted)",
  },
];
