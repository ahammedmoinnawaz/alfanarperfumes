// =========================================
// Al-Fanar Perfumes - Interactive Logic
// =========================================

const CART_KEY = "alfanar_cart_v1";

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
  renderCartDrawer();
}

function addToCart(productId, size, qty = 1) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const cart = getCart();
  const existing = cart.find(item => item.id === productId && item.size === size);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      size: size || product.sizes[0],
      qty: qty,
      price: product.price,
      numericPrice: product.numericPrice || 0,
      image: product.images[0]
    });
  }
  saveCart(cart);
  showToast(`${product.name} (${size || product.sizes[0]}) added to cart`);
}

function updateCartItemQty(index, delta) {
  const cart = getCart();
  if (!cart[index]) return;
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart(cart);
}

function updateCartBadge() {
  const total = getCart().reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll(".cart-badge").forEach(el => {
    el.textContent = total;
  });
}

function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

function openCart() {
  document.getElementById("cartDrawer")?.classList.add("open");
  document.getElementById("cartBackdrop")?.classList.add("open");
  renderCartDrawer();
}

function closeCart() {
  document.getElementById("cartDrawer")?.classList.remove("open");
  document.getElementById("cartBackdrop")?.classList.remove("open");
}

function renderCartDrawer() {
  const container = document.getElementById("cartItems");
  const subtotalEl = document.getElementById("cartSubtotal");
  if (!container) return;

  const cart = getCart();
  if (cart.length === 0) {
    container.innerHTML = `<p style="text-align:center;color:#666;margin-top:2rem;">Your cart is currently empty.</p>`;
    if (subtotalEl) subtotalEl.textContent = "[PLACEHOLDER]";
    return;
  }

  let numericTotal = 0;
  let hasNumeric = false;

  container.innerHTML = cart.map((item, idx) => {
    if (item.numericPrice > 0) {
      numericTotal += item.numericPrice * item.qty;
      hasNumeric = true;
    }
    return `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div class="cart-item-info">
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-meta">Size: ${item.size} &bull; ${item.price}</div>
          <div class="qty-control" style="margin-top:0.4rem;">
            <button class="qty-btn" onclick="updateCartItemQty(${idx}, -1)" aria-label="Decrease quantity">-</button>
            <input type="text" class="qty-input" value="${item.qty}" readonly aria-label="Quantity">
            <button class="qty-btn" onclick="updateCartItemQty(${idx}, 1)" aria-label="Increase quantity">+</button>
          </div>
        </div>
      </div>
    `;
  }).join("");

  if (subtotalEl) {
    subtotalEl.textContent = hasNumeric ? numericTotal.toFixed(2) : "[PLACEHOLDER]";
  }
}

function checkoutWhatsApp() {
  const cart = getCart();
  if (cart.length === 0) {
    showToast("Add items to your cart first.");
    return;
  }
  const lines = cart.map(
    item => `- ${item.name} (${item.size}) x ${item.qty} [${item.price}]`
  );
  const msg = `Hello Al-Fanar Perfumes, I would like to place an order:\n\n${lines.join("\n")}\n\nTotal: [PLACEHOLDER]`;
  const phone = STORE_CONFIG.whatsappNumber.replace(/\D/g, "");
  const url = phone
    ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`
    : `https://wa.me/?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank", "noopener");
}

function createProductCardHTML(product) {
  const sizeOptions = product.sizes
    .map(s => `<option value="${s}">${s}</option>`)
    .join("");
  const badgeHTML = product.badge
    ? `<span class="product-badge">${product.badge}</span>`
    : "";

  return `
    <article class="product-card" data-product-id="${product.id}">
      <a href="product.html?id=${product.id}" class="product-img-wrap">
        ${badgeHTML}
        <img src="${product.images[0]}" alt="${product.name}" loading="lazy">
      </a>
      <div class="product-body">
        <div class="product-rating">&#9733; ${product.rating}</div>
        <a href="product.html?id=${product.id}" class="product-title">${product.name}</a>
        <div class="product-price">${product.price}</div>
        <div class="product-controls">
          <select class="size-select" aria-label="Select size for ${product.name}">
            ${sizeOptions}
          </select>
          <div class="qty-control">
            <button type="button" class="qty-btn card-qty-minus" aria-label="Decrease">-</button>
            <input type="text" class="qty-input card-qty-val" value="1" readonly aria-label="Quantity">
            <button type="button" class="qty-btn card-qty-plus" aria-label="Increase">+</button>
          </div>
        </div>
        <button type="button" class="btn btn-primary card-add-btn">Add to Cart</button>
      </div>
    </article>
  `;
}

function bindProductCardEvents(root = document) {
  root.querySelectorAll(".product-card").forEach(card => {
    const minus = card.querySelector(".card-qty-minus");
    const plus = card.querySelector(".card-qty-plus");
    const input = card.querySelector(".card-qty-val");
    const addBtn = card.querySelector(".card-add-btn");
    const select = card.querySelector(".size-select");
    const id = card.dataset.productId;

    minus?.addEventListener("click", () => {
      input.value = Math.max(1, parseInt(input.value, 10) - 1);
    });
    plus?.addEventListener("click", () => {
      input.value = parseInt(input.value, 10) + 1;
    });
    addBtn?.addEventListener("click", () => {
      addToCart(id, select.value, parseInt(input.value, 10));
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();

  document.getElementById("mobileMenuBtn")?.addEventListener("click", () => {
    document.getElementById("mobileNav")?.classList.toggle("open");
  });

  document.getElementById("searchToggleBtn")?.addEventListener("click", () => {
    document.getElementById("searchBar")?.classList.toggle("open");
  });

  document.getElementById("cartToggleBtn")?.addEventListener("click", openCart);
  document.getElementById("cartCloseBtn")?.addEventListener("click", closeCart);
  document.getElementById("cartBackdrop")?.addEventListener("click", closeCart);
  document.getElementById("whatsappOrderBtn")?.addEventListener("click", checkoutWhatsApp);

  const slides = document.querySelectorAll(".hero-slide");
  const dots = document.querySelectorAll(".slider-dot");
  if (slides.length > 0) {
    let current = 0;
    const goToSlide = (index) => {
      slides.forEach(s => s.classList.remove("active"));
      dots.forEach(d => d.classList.remove("active"));
      current = (index + slides.length) % slides.length;
      slides[current].classList.add("active");
      dots[current]?.classList.add("active");
    };
    dots.forEach((dot, i) => dot.addEventListener("click", () => goToSlide(i)));
    setInterval(() => goToSlide(current + 1), 5500);
  }

  const circleGrid = document.getElementById("topCollectionGrid");
  if (circleGrid && typeof CATEGORIES !== "undefined") {
    circleGrid.innerHTML = CATEGORIES.map(cat => `
      <div class="circle-card">
        <a href="collection.html?cat=${cat.id}" class="circle-img-wrap">
          <img src="${cat.image}" alt="${cat.name}" loading="lazy">
        </a>
        <div class="circle-name">${cat.name}</div>
        <a href="collection.html?cat=${cat.id}" class="circle-link">Shop Now</a>
      </div>
    `).join("");
  }

  const bestGrid = document.getElementById("bestSellersGrid");
  if (bestGrid) {
    const renderBest = (filter) => {
      const filtered = filter === "all"
        ? PRODUCTS.slice(0, 4)
        : PRODUCTS.filter(p => p.category === filter || p.tags.includes(filter)).slice(0, 4);
      bestGrid.innerHTML = filtered.map(createProductCardHTML).join("");
      bindProductCardEvents(bestGrid);
    };
    renderBest("all");

    document.querySelectorAll("#bestSellerTabs .tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#bestSellerTabs .tab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderBest(btn.dataset.filter);
      });
    });
  }

  const newGrid = document.getElementById("newArrivalsGrid");
  if (newGrid) {
    const arrivals = PRODUCTS.filter(p => p.tags.includes("new-arrivals")).slice(0, 4);
    newGrid.innerHTML = arrivals.map(createProductCardHTML).join("");
    bindProductCardEvents(newGrid);
  }

  const colGrid = document.getElementById("collectionProductsGrid");
  if (colGrid) {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("cat") || "all";
    const query = (params.get("q") || "").toLowerCase();
    const titleEl = document.getElementById("collectionTitle");

    let list = PRODUCTS;
    if (query) {
      list = PRODUCTS.filter(p => p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query));
      if (titleEl) titleEl.textContent = `Search Results: "${params.get("q")}"`;
    } else if (cat !== "all") {
      list = PRODUCTS.filter(p => p.category === cat || p.tags.includes(cat));
      const foundCat = CATEGORIES.find(c => c.id === cat);
      if (titleEl && foundCat) titleEl.textContent = foundCat.name;
    }

    colGrid.innerHTML = list.length
      ? list.map(createProductCardHTML).join("")
      : `<p style="grid-column:1/-1;text-align:center;">No fragrances found in this selection.</p>`;
    bindProductCardEvents(colGrid);
  }

  const pdContainer = document.getElementById("productDetailContainer");
  if (pdContainer) {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id") || PRODUCTS[0].id;
    const product = PRODUCTS.find(p => p.id === id) || PRODUCTS[0];
    let selectedSize = product.sizes[0];

    pdContainer.innerHTML = `
      <div>
        <div class="pd-main-img">
          <img id="pdMainImg" src="${product.images[0]}" alt="${product.name}">
        </div>
        <div class="pd-thumbs">
          ${product.images.map((img, i) => `
            <div class="pd-thumb ${i === 0 ? "active" : ""}" data-src="${img}">
              <img src="${img}" alt="${product.name} view ${i + 1}">
            </div>
          `).join("")}
        </div>
      </div>
      <div class="pd-info">
        <div class="product-rating">&#9733; ${product.rating}</div>
        <h1>${product.name}</h1>
        <div class="pd-price">${product.price}</div>
        <p>${product.description}</p>
        <div class="pd-notes">
          <h3>Fragrance Notes</h3>
          <p><strong>Top:</strong> ${product.notes.top}</p>
          <p><strong>Heart:</strong> ${product.notes.heart}</p>
          <p><strong>Base:</strong> ${product.notes.base}</p>
        </div>
        <div>
          <strong style="font-size:0.85rem;">Select Size:</strong>
          <div class="size-pills" id="pdSizes">
            ${product.sizes.map((s, i) => `<button type="button" class="size-pill ${i === 0 ? "active" : ""}" data-size="${s}">${s}</button>`).join("")}
          </div>
        </div>
        <div style="display:flex;gap:0.75rem;flex-wrap:wrap;align-items:center;">
          <div class="qty-control" style="height:42px;">
            <button type="button" class="qty-btn" id="pdQtyMinus" style="height:100%;">-</button>
            <input type="text" class="qty-input" id="pdQtyVal" value="1" readonly>
            <button type="button" class="qty-btn" id="pdQtyPlus" style="height:100%;">+</button>
          </div>
          <button type="button" class="btn btn-primary" id="pdAddBtn" style="flex:1;min-width:180px;">Add to Cart</button>
        </div>
      </div>
    `;

    pdContainer.querySelectorAll(".pd-thumb").forEach(thumb => {
      thumb.addEventListener("click", () => {
        pdContainer.querySelectorAll(".pd-thumb").forEach(t => t.classList.remove("active"));
        thumb.classList.add("active");
        document.getElementById("pdMainImg").src = thumb.dataset.src;
      });
    });

    pdContainer.querySelectorAll(".size-pill").forEach(pill => {
      pill.addEventListener("click", () => {
        pdContainer.querySelectorAll(".size-pill").forEach(p => p.classList.remove("active"));
        pill.classList.add("active");
        selectedSize = pill.dataset.size;
      });
    });

    const qtyInput = document.getElementById("pdQtyVal");
    document.getElementById("pdQtyMinus").addEventListener("click", () => {
      qtyInput.value = Math.max(1, parseInt(qtyInput.value, 10) - 1);
    });
    document.getElementById("pdQtyPlus").addEventListener("click", () => {
      qtyInput.value = parseInt(qtyInput.value, 10) + 1;
    });
    document.getElementById("pdAddBtn").addEventListener("click", () => {
      addToCart(product.id, selectedSize, parseInt(qtyInput.value, 10));
    });

    const relatedGrid = document.getElementById("relatedProductsGrid");
    if (relatedGrid) {
      const related = PRODUCTS.filter(p => p.id !== product.id).slice(0, 4);
      relatedGrid.innerHTML = related.map(createProductCardHTML).join("");
      bindProductCardEvents(relatedGrid);
    }
  }
});
