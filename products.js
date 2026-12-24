// =========================================
// Al-Fanar Perfumes - Product & Store Data
// Edit this file to update products, prices, and store details.
// =========================================

const STORE_CONFIG = {
  brandName: "Al-Fanar Perfumes",
  whatsappNumber: "[PLACEHOLDER_PHONE]", // Format with country code, e.g., 919876543210
  email: "[PLACEHOLDER_EMAIL]",
  address: "[PLACEHOLDER_ADDRESS]",
  announcement: "[PLACEHOLDER_OFFER] — Enjoy complimentary shipping on qualifying orders."
};

const CATEGORIES = [
  { id: "solid", name: "Solid Perfumes", image: "https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=400&q=80" },
  { id: "premium", name: "Premium Perfumes", image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=400&q=80" },
  { id: "luxury", name: "Luxury Perfumes", image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=400&q=80" },
  { id: "best-sellers", name: "Best Sellers", image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=400&q=80" },
  { id: "exclusive", name: "Exclusive", image: "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=400&q=80" },
  { id: "mini-combos", name: "Mini Combos", image: "https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?auto=format&fit=crop&w=400&q=80" },
  { id: "bakhoor", name: "Bakhoor", image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=400&q=80" },
  { id: "roll-on", name: "Roll-on Attar", image: "https://images.unsplash.com/photo-1616949755610-8c9bbc08f138?auto=format&fit=crop&w=400&q=80" },
  { id: "car-perfume", name: "Car Perfume", image: "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=400&q=80" },
  { id: "incense", name: "Incense Sticks", image: "https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&w=400&q=80" },
  { id: "gift-sets", name: "Gift Sets", image: "https://images.unsplash.com/photo-1512777576244-b846ac3d816f?auto=format&fit=crop&w=400&q=80" }
];

const PRODUCTS = [
  {
    id: "oud-al-fanar",
    name: "Oud Al-Fanar Elixir",
    category: "luxury",
    tags: ["best-sellers", "exclusive"],
    price: "[PLACEHOLDER]",
    numericPrice: 0,
    rating: "[PLACEHOLDER]",
    description: "A luminous composition inspired by lantern-lit courtyards at dusk. Deep resinous woods unfold slowly into warm spice and velvety amber.",
    notes: {
      top: "Bergamot, Saffron, Cardamom",
      heart: "Damask Rose, Smoked Incense, Labdanum",
      base: "Aged Oud, Ambergris, Sandalwood"
    },
    sizes: ["10g", "30ml", "50ml", "100ml"],
    images: [
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=800&q=80"
    ],
    badge: "Signature"
  },
  {
    id: "amber-solid-gold",
    name: "Amber Gold Solid Perfume",
    category: "solid",
    tags: ["best-sellers"],
    price: "[PLACEHOLDER]",
    numericPrice: 0,
    rating: "[PLACEHOLDER]",
    description: "Hand-poured into a brushed gold keepsake tin, this balm perfume melts effortlessly into the skin for an intimate, lasting trail of warm amber.",
    notes: {
      top: "Sweet Orange, Nutmeg",
      heart: "Golden Amber, Jasmine Sambac",
      base: "Vanilla Bean, Benzoin, Cedarwood"
    },
    sizes: ["10g", "20g"],
    images: [
      "https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1616949755610-8c9bbc08f138?auto=format&fit=crop&w=800&q=80"
    ],
    badge: "Bestseller"
  },
  {
    id: "emerald-vetiver",
    name: "Emerald Vetiver Eau de Parfum",
    category: "premium",
    tags: ["best-sellers"],
    price: "[PLACEHOLDER]",
    numericPrice: 0,
    rating: "[PLACEHOLDER]",
    description: "Crisp botanical greens meet earthy root notes in a refined everyday signature designed for clarity, poise, and understated elegance.",
    notes: {
      top: "Green Mandarin, Neroli, Crushed Mint",
      heart: "Vetiver Root, Cypress, Clary Sage",
      base: "Oakmoss, White Musk, Guaiac Wood"
    },
    sizes: ["30ml", "50ml", "100ml"],
    images: [
      "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=800&q=80"
    ],
    badge: ""
  },
  {
    id: "desert-mirage-attar",
    name: "Desert Mirage Roll-on Attar",
    category: "roll-on",
    tags: ["best-sellers", "new-arrivals"],
    price: "[PLACEHOLDER]",
    numericPrice: 0,
    rating: "[PLACEHOLDER]",
    description: "A concentrated, alcohol-free oil fragrance inspired by wind-sculpted dunes under a golden horizon. Travel-friendly and richly layered.",
    notes: {
      top: "Pink Pepper, Elemi",
      heart: "Myrrh, Olibanum, Turkish Rose",
      base: "Suede, Dry Woods, Patchouli"
    },
    sizes: ["6ml", "12ml"],
    images: [
      "https://images.unsplash.com/photo-1616949755610-8c9bbc08f138?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80"
    ],
    badge: "Alcohol-Free"
  },
  {
    id: "saffron-silk-solid",
    name: "Saffron Silk Solid Perfume",
    category: "solid",
    tags: ["new-arrivals"],
    price: "[PLACEHOLDER]",
    numericPrice: 0,
    rating: "[PLACEHOLDER]",
    description: "Delicate threads of saffron woven with creamy sandalwood in a portable solid balm crafted for effortless touch-ups.",
    notes: {
      top: "Saffron, Pear Blossom",
      heart: "Orris Butter, White Tea",
      base: "Creamy Sandalwood, Soft Musk"
    },
    sizes: ["10g", "20g"],
    images: [
      "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=800&q=80"
    ],
    badge: "New"
  },
  {
    id: "midnight-bakhoor",
    name: "Royal Majlis Bakhoor",
    category: "bakhoor",
    tags: ["new-arrivals", "exclusive"],
    price: "[PLACEHOLDER]",
    numericPrice: 0,
    rating: "[PLACEHOLDER]",
    description: "Aromatic wood chips steeped in rare floral oils and warm resins to welcome guests with a serene, lingering atmosphere.",
    notes: {
      top: "Cinnamon Bark, Clove",
      heart: "Rosewater, Agarwood Chips",
      base: "Musk, Amber Resin"
    },
    sizes: ["40g", "80g"],
    images: [
      "https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80"
    ],
    badge: "New"
  },
  {
    id: "cedar-dusk-gift-set",
    name: "The Lantern Discovery Set",
    category: "gift-sets",
    tags: ["new-arrivals", "mini-combos"],
    price: "[PLACEHOLDER]",
    numericPrice: 0,
    rating: "[PLACEHOLDER]",
    description: "An heirloom presentation box uniting four miniature fragrances from the Al-Fanar house—ideal for gifting or exploring your next signature.",
    notes: {
      top: "Assorted Citrus & Spice",
      heart: "Oud, Rose & Vetiver Accords",
      base: "Amber, Sandalwood & Musk"
    },
    sizes: ["4 x 10ml"],
    images: [
      "https://images.unsplash.com/photo-1512777576244-b846ac3d816f?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?auto=format&fit=crop&w=800&q=80"
    ],
    badge: "Gift Ready"
  },
  {
    id: "white-musk-car",
    name: "Velvet Musk Car Diffuser",
    category: "car-perfume",
    tags: ["exclusive"],
    price: "[PLACEHOLDER]",
    numericPrice: 0,
    rating: "[PLACEHOLDER]",
    description: "Transform every journey with a minimalist wooden-cap hanging diffuser filled with crisp, calming white musk and cedar.",
    notes: {
      top: "Aldehydes, White Bergamot",
      heart: "Cotton Blossom, Lily",
      base: "Clean Musk, Light Cedar"
    },
    sizes: ["10ml"],
    images: [
      "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80"
    ],
    badge: ""
  }
];
