// =========================================
// Al-Fanar Perfumes - Interactive Logic
// =========================================

const CART_KEY = "alfanar_cart_v1";

let STORE_CONFIG = {
  brandName: "Al-Fanar Perfumes",
  whatsappNumber: "",
  email: "",
  address: "",
  currency: "INR"
};
let CATEGORIES = [];
let PRODUCTS = [];
let BEST_SELLER_IDS = [];
let NEW_ARRIVAL_IDS = [];

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  if (raw.startsWith("/assets/") || raw.startsWith("./") || raw.startsWith("../")) {
    return raw;
  }
  try {
    const parsed = new URL(raw, window.location.origin);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
  } catch {
    return "";
  }
  return "";
}

function getUnitPrice(product, size) {
  if (!product) return 0;
  const sizePrice =
    product.sizePrices && typeof product.sizePrices === "object"
      ? Number(product.sizePrices[size])
      : NaN;
  if (Number.isFinite(sizePrice) && sizePrice > 0) {
    return sizePrice;
  }
  const basePrice = Number(product.numericPrice);
  return Number.isFinite(basePrice) && basePrice > 0 ? basePrice : 0;
}

function formatPriceLabel(product, size) {
  const unitPrice = getUnitPrice(product, size);
  if (unitPrice > 0) {
    const currency = product.currency || STORE_CONFIG.currency || "INR";
    return currency === "INR"
      ? `₹${unitPrice.toFixed(2).replace(/\.00$/, "")}`
      : `${currency} ${unitPrice.toFixed(2)}`;
  }
  return product.price || "[PLACEHOLDER]";
}

function formatAmount(amount) {
  const currency = STORE_CONFIG.currency || "INR";
  return currency === "INR"
    ? `₹${amount.toFixed(2)}`
    : `${currency} ${amount.toFixed(2)}`;
}

async function loadCatalog() {
  const res = await fetch("/products.json", { cache: "no-store" });
  if (!res.ok) {
    throw new Error("Failed to load products.json");
  }
  const data = await res.json();
  STORE_CONFIG = { ...STORE_CONFIG, ...(data.store || {}) };
  CATEGORIES = Array.isArray(data.categories) ? data.categories : [];
  PRODUCTS = Array.isArray(data.products) ? data.products : [];
  BEST_SELLER_IDS = Array.isArray(data.bestSellerIds) ? data.bestSellerIds : [];
  NEW_ARRIVAL_IDS = Array.isArray(data.newArrivalIds) ? data.newArrivalIds : [];
}

function getCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
  renderCartDrawer();
  renderCheckoutSummary();
}

function clearCart() {
  saveCart([]);
}

function addToCart(productId, size, qty = 1) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  if (product.stockStatus && product.stockStatus !== "in_stock") {
    showToast(`${product.name} is currently out of stock.`);
    return;
  }

  const chosenSize = size || product.sizes?.[0] || "";
  const safeQty = Math.max(1, Math.min(99, parseInt(qty, 10) || 1));
  const unitPrice = getUnitPrice(product, chosenSize);
  const priceLabel = formatPriceLabel(product, chosenSize);

  const cart = getCart();
  const existing = cart.find(item => item.id === productId && item.size === chosenSize);
  if (existing) {
    existing.qty = Math.min(99, existing.qty + safeQty);
    existing.price = priceLabel;
    existing.numericPrice = unitPrice;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      size: chosenSize,
      qty: safeQty,
      price: priceLabel,
      numericPrice: unitPrice,
      image: product.images?.[0] || ""
    });
  }
  saveCart(cart);
  showToast(`${product.name}${chosenSize ? ` (${chosenSize})` : ""} added to cart`);
}

function updateCartItemQty(index, delta) {
  const cart = getCart();
  if (!cart[index]) return;
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  } else if (cart[index].qty > 99) {
    cart[index].qty = 99;
  }
  saveCart(cart);
}

function removeCartItem(index) {
  const cart = getCart();
  if (!cart[index]) return;
  const removed = cart[index];
  cart.splice(index, 1);
  saveCart(cart);
  showToast(`${removed.name} removed from cart`);
}

function updateCartBadge() {
  const total = getCart().reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  document.querySelectorAll(".cart-badge").forEach(el => {
    el.textContent = String(total);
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

function syncCartItemPrices(item) {
  const liveProduct = PRODUCTS.find(p => p.id === item.id);
  if (!liveProduct) return item;
  const numericPrice = getUnitPrice(liveProduct, item.size);
  return {
    ...item,
    name: liveProduct.name,
    numericPrice,
    price: formatPriceLabel(liveProduct, item.size),
    image: liveProduct.images?.[0] || item.image
  };
}

function buildCartItemHTML(item, idx, prefix) {
  const imgSrc = safeUrl(item.image);
  return `
    <div class="cart-item">
      <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.name)}">
      <div class="cart-item-info">
        <div class="cart-item-title">${escapeHtml(item.name)}</div>
        <div class="cart-item-meta">Size: ${escapeHtml(item.size)} &bull; ${escapeHtml(item.price)}</div>
        <div class="cart-item-actions">
          <div class="qty-control">
            <button type="button" class="qty-btn ${prefix}-qty-minus" data-index="${idx}" aria-label="Decrease quantity">-</button>
            <input type="text" class="qty-input" value="${Number(item.qty) || 1}" readonly aria-label="Quantity">
            <button type="button" class="qty-btn ${prefix}-qty-plus" data-index="${idx}" aria-label="Increase quantity">+</button>
          </div>
          <button type="button" class="cart-remove-btn ${prefix}-remove-btn" data-index="${idx}" aria-label="Remove ${escapeHtml(item.name)}">Remove</button>
        </div>
      </div>
    </div>
  `;
}

function bindCartControls(container, prefix) {
  container.querySelectorAll(`.${prefix}-qty-minus`).forEach(btn => {
    btn.addEventListener("click", () => updateCartItemQty(Number(btn.dataset.index), -1));
  });
  container.querySelectorAll(`.${prefix}-qty-plus`).forEach(btn => {
    btn.addEventListener("click", () => updateCartItemQty(Number(btn.dataset.index), 1));
  });
  container.querySelectorAll(`.${prefix}-remove-btn`).forEach(btn => {
    btn.addEventListener("click", () => removeCartItem(Number(btn.dataset.index)));
  });
}

function renderCartDrawer() {
  const container = document.getElementById("cartItems");
  const subtotalEl = document.getElementById("cartSubtotal");
  if (!container) return;

  const cart = getCart().map(syncCartItemPrices);
  if (cart.length === 0) {
    container.innerHTML = `<p style="text-align:center;color:#666;margin-top:2rem;">Your cart is currently empty.</p>`;
    if (subtotalEl) subtotalEl.textContent = "[PLACEHOLDER]";
    return;
  }

  let numericTotal = 0;
  let allNumeric = true;
  container.innerHTML = cart.map((item, idx) => {
    if (item.numericPrice > 0) {
      numericTotal += item.numericPrice * item.qty;
    } else {
      allNumeric = false;
    }
    return buildCartItemHTML(item, idx, "cart");
  }).join("");

  bindCartControls(container, "cart");

  if (subtotalEl) {
    subtotalEl.textContent = allNumeric && numericTotal > 0 ? formatAmount(numericTotal) : "[PLACEHOLDER]";
  }
}

function renderCheckoutSummary() {
  const container = document.getElementById("checkoutItems");
  const subtotalEl = document.getElementById("checkoutSubtotal");
  if (!container) return;

  const cart = getCart().map(syncCartItemPrices);
  if (cart.length === 0) {
    container.innerHTML = `<p style="color:#666;">Your cart is empty. Add fragrances before placing an order.</p>`;
    if (subtotalEl) subtotalEl.textContent = "—";
    return;
  }

  let numericTotal = 0;
  let allNumeric = true;
  container.innerHTML = cart.map((item, idx) => {
    if (item.numericPrice > 0) {
      numericTotal += item.numericPrice * item.qty;
    } else {
      allNumeric = false;
    }
    return buildCartItemHTML(item, idx, "checkout");
  }).join("");

  bindCartControls(container, "checkout");

  if (subtotalEl) {
    subtotalEl.textContent = allNumeric && numericTotal > 0 ? formatAmount(numericTotal) : "[PLACEHOLDER]";
  }
}

function checkoutWhatsApp() {
  const cart = getCart().map(syncCartItemPrices);
  if (cart.length === 0) {
    showToast("Add items to your cart first.");
    return;
  }
  const lines = cart.map(
    item => `- ${item.name} (${item.size}) x ${item.qty} [${item.price}]`
  );
  const allNumeric = cart.every(i => i.numericPrice > 0);
  const total = cart.reduce((sum, i) => sum + i.numericPrice * i.qty, 0);
  const totalLabel = allNumeric && total > 0 ? formatAmount(total) : "[PLACEHOLDER]";
  const msg = `Hello ${STORE_CONFIG.brandName}, I would like to place an order:\n\n${lines.join("\n")}\n\nTotal: ${totalLabel}`;
  const phone = String(STORE_CONFIG.whatsappNumber || "").replace(/\D/g, "");
  const url = phone
    ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`
    : `https://wa.me/?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank", "noopener");
}

function showCheckoutAlert(type, message) {
  const alertEl = document.getElementById("checkoutAlert");
  if (!alertEl) return;
  alertEl.className = `checkout-alert ${type}`;
  alertEl.textContent = message;
  alertEl.hidden = false;
  alertEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function clearCheckoutAlert() {
  const alertEl = document.getElementById("checkoutAlert");
  if (!alertEl) return;
  alertEl.hidden = true;
  alertEl.textContent = "";
}

function setupCheckoutPage() {
  const form = document.getElementById("checkoutForm");
  if (!form) return;

  renderCheckoutSummary();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearCheckoutAlert();

    const cart = getCart();
    if (cart.length === 0) {
      showCheckoutAlert("error", "Your cart is empty. Please add at least one product before paying.");
      return;
    }

    const customer = {
      name: document.getElementById("custName")?.value.trim() || "",
      mobile: document.getElementById("custMobile")?.value.trim() || "",
      email: document.getElementById("custEmail")?.value.trim() || "",
      address: document.getElementById("custAddress")?.value.trim() || "",
      pincode: document.getElementById("custPincode")?.value.trim() || ""
    };

    if (customer.name.length < 2) {
      showCheckoutAlert("error", "Please enter your full name.");
      return;
    }
    const mobileDigits = customer.mobile.replace(/\D/g, "");
    if (mobileDigits.length < 10 || mobileDigits.length > 15) {
      showCheckoutAlert("error", "Please enter a valid mobile number (10 to 15 digits).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
      showCheckoutAlert("error", "Please enter a valid email address.");
      return;
    }
    if (customer.address.length < 5) {
      showCheckoutAlert("error", "Please enter your full delivery address.");
      return;
    }
    if (!/^\d{6}$/.test(customer.pincode)) {
      showCheckoutAlert("error", "Please enter a valid 6-digit PIN code.");
      return;
    }

    const payBtn = document.getElementById("payNowBtn");
    if (payBtn) {
      payBtn.disabled = true;
      payBtn.textContent = "Creating Order...";
    }

    const resetBtn = () => {
      if (payBtn) {
        payBtn.disabled = false;
        payBtn.textContent = "Pay with Razorpay";
      }
    };

    try {
      const createRes = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          items: cart.map(item => ({
            id: item.id,
            size: item.size,
            qty: Number(item.qty) || 1
          }))
        })
      });

      const orderData = await createRes.json().catch(() => ({}));
      if (!createRes.ok || !orderData.orderId) {
        showCheckoutAlert("error", orderData.error || "Could not create order. Please try again.");
        resetBtn();
        return;
      }

      if (typeof window.Razorpay !== "function") {
        showCheckoutAlert("error", "Razorpay Checkout script failed to load. Please refresh and try again.");
        resetBtn();
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: orderData.brandName || STORE_CONFIG.brandName,
        description: `Order ${orderData.receipt}`,
        image: "/assets/aistudio/logo_header_for_dark_background_33a9dc4d.png",
        order_id: orderData.orderId,
        prefill: {
          name: customer.name,
          email: customer.email,
          contact: customer.mobile
        },
        theme: {
          color: "#244B0C"
        },
        modal: {
          ondismiss: () => {
            showCheckoutAlert("error", "Payment was cancelled before completion.");
            resetBtn();
          }
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              })
            });
            const verifyData = await verifyRes.json().catch(() => ({}));
            if (verifyRes.ok && verifyData.verified) {
              clearCart();
              form.reset();
              showCheckoutAlert(
                "success",
                `Payment successful! Order ID: ${verifyData.orderId} | Payment ID: ${verifyData.paymentId}. Thank you for shopping with Al-Fanar Perfumes.`
              );
            } else {
              showCheckoutAlert(
                "error",
                verifyData.error || "Payment verification failed. Please contact support with your payment reference."
              );
            }
          } catch {
            showCheckoutAlert(
              "error",
              "Unable to verify payment right now. Please contact support with your payment reference."
            );
          } finally {
            resetBtn();
          }
        }
      });

      rzp.on("payment.failed", (resp) => {
        const desc = resp?.error?.description || "Payment failed. Please try again.";
        showCheckoutAlert("error", `Payment failed: ${desc}`);
        resetBtn();
      });

      rzp.open();
    } catch {
      showCheckoutAlert("error", "Network error while initiating checkout. Please try again.");
      resetBtn();
    }
  });
}

function createProductCardHTML(product) {
  const sizes = Array.isArray(product.sizes) ? product.sizes : [];
  const sizeOptions = sizes
    .map(s => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`)
    .join("");
  const badgeHTML = product.badge
    ? `<span class="product-badge">${escapeHtml(product.badge)}</span>`
    : "";
  const isOut = product.stockStatus && product.stockStatus !== "in_stock";
  const initialSize = sizes[0] || "";
  const priceLabel = formatPriceLabel(product, initialSize);
  const imgSrc = safeUrl(product.images?.[0]);
  const detailUrl = `product.html?id=${encodeURIComponent(product.id)}`;

  return `
    <article class="product-card" data-product-id="${escapeHtml(product.id)}">
      <a href="${escapeHtml(detailUrl)}" class="product-img-wrap">
        ${badgeHTML}
        <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(product.name)}" loading="lazy">
      </a>
      <div class="product-body">
        ${product.rating ? `<div class="product-rating">&#9733; ${escapeHtml(product.rating)}</div>` : ""}
        <a href="${escapeHtml(detailUrl)}" class="product-title">${escapeHtml(product.name)}</a>
        <div class="product-price" data-price-el>${escapeHtml(priceLabel)}</div>
        <div class="product-controls">
          <select class="size-select" aria-label="Select size for ${escapeHtml(product.name)}">
            ${sizeOptions}
          </select>
          <div class="qty-control">
            <button type="button" class="qty-btn card-qty-minus" aria-label="Decrease">-</button>
            <input type="text" class="qty-input card-qty-val" value="1" readonly aria-label="Quantity">
            <button type="button" class="qty-btn card-qty-plus" aria-label="Increase">+</button>
          </div>
        </div>
        <button type="button" class="btn btn-primary card-add-btn" ${isOut ? "disabled" : ""}>${isOut ? "Out of Stock" : "Add to Cart"}</button>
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
    const priceEl = card.querySelector("[data-price-el]");
    const id = card.dataset.productId;
    const product = PRODUCTS.find(p => p.id === id);

    select?.addEventListener("change", () => {
      if (product && priceEl) {
        priceEl.textContent = formatPriceLabel(product, select.value);
      }
    });
    minus?.addEventListener("click", () => {
      input.value = String(Math.max(1, (parseInt(input.value, 10) || 1) - 1));
    });
    plus?.addEventListener("click", () => {
      input.value = String(Math.min(99, (parseInt(input.value, 10) || 1) + 1));
    });
    addBtn?.addEventListener("click", () => {
      addToCart(id, select?.value || "", parseInt(input.value, 10) || 1);
    });
  });
}

function selectFeatured(ids, fallbackFilter) {
  if (Array.isArray(ids) && ids.length > 0) {
    const picked = ids
      .map(id => PRODUCTS.find(p => p.id === id))
      .filter(Boolean);
    if (picked.length > 0) return picked.slice(0, 4);
  }
  return fallbackFilter().slice(0, 4);
}

document.addEventListener("DOMContentLoaded", async () => {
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

  try {
    await loadCatalog();
  } catch {
    showToast("Unable to load product catalog.");
    return;
  }

  renderCartDrawer();
  setupCheckoutPage();

  const circleGrid = document.getElementById("topCollectionGrid");
  if (circleGrid && CATEGORIES.length > 0) {
    circleGrid.innerHTML = CATEGORIES.map(cat => `
      <div class="circle-card">
        <a href="collection.html?cat=${encodeURIComponent(cat.id)}" class="circle-img-wrap">
          <img src="${escapeHtml(safeUrl(cat.image))}" alt="${escapeHtml(cat.name)}" loading="lazy">
        </a>
        <div class="circle-name">${escapeHtml(cat.name)}</div>
        <a href="collection.html?cat=${encodeURIComponent(cat.id)}" class="circle-link">Shop Now</a>
      </div>
    `).join("");
  }

  const bestGrid = document.getElementById("bestSellersGrid");
  if (bestGrid) {
    const renderBest = (filter) => {
      const filtered = filter === "all"
        ? selectFeatured(BEST_SELLER_IDS, () => PRODUCTS)
        : PRODUCTS.filter(p => p.category === filter || (Array.isArray(p.tags) && p.tags.includes(filter))).slice(0, 4);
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
    const arrivals = selectFeatured(
      NEW_ARRIVAL_IDS,
      () => PRODUCTS.filter(p => Array.isArray(p.tags) && p.tags.includes("new-arrivals"))
    );
    newGrid.innerHTML = arrivals.map(createProductCardHTML).join("");
    bindProductCardEvents(newGrid);
  }

  const colGrid = document.getElementById("collectionProductsGrid");
  if (colGrid) {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("cat") || "all";
    const queryRaw = params.get("q") || "";
    const query = queryRaw.toLowerCase();
    const titleEl = document.getElementById("collectionTitle");

    let list = PRODUCTS;
    if (query) {
      list = PRODUCTS.filter(p => {
        const inName = p.name.toLowerCase().includes(query);
        const inDesc = String(p.description || "").toLowerCase().includes(query);
        const inIncluded = Array.isArray(p.includedItems)
          && p.includedItems.some(item => String(item).toLowerCase().includes(query));
        return inName || inDesc || inIncluded;
      });
      if (titleEl) titleEl.textContent = `Search Results: "${queryRaw}"`;
    } else if (cat === "best-sellers") {
      list = BEST_SELLER_IDS
        .map(id => PRODUCTS.find(p => p.id === id))
        .filter(Boolean);
      const foundCat = CATEGORIES.find(c => c.id === cat);
      if (titleEl && foundCat) titleEl.textContent = foundCat.name;
    } else if (cat !== "all") {
      list = PRODUCTS.filter(p => p.category === cat || (Array.isArray(p.tags) && p.tags.includes(cat)));
      const foundCat = CATEGORIES.find(c => c.id === cat);
      if (titleEl && foundCat) titleEl.textContent = foundCat.name;
    }

    colGrid.innerHTML = list.length
      ? list.map(createProductCardHTML).join("")
      : `<p style="grid-column:1/-1;text-align:center;">No fragrances found in this selection.</p>`;
    bindProductCardEvents(colGrid);
  }

  const pdContainer = document.getElementById("productDetailContainer");
  if (pdContainer && PRODUCTS.length > 0) {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id") || PRODUCTS[0].id;
    const product = PRODUCTS.find(p => p.id === id) || PRODUCTS[0];
    const sizes = Array.isArray(product.sizes) ? product.sizes : [];
    const images = Array.isArray(product.images) ? product.images : [];
    let selectedSize = sizes[0] || "";
    const isOut = product.stockStatus && product.stockStatus !== "in_stock";

    pdContainer.innerHTML = `
      <div>
        <div class="pd-main-img">
          <img id="pdMainImg" src="${escapeHtml(safeUrl(images[0]))}" alt="${escapeHtml(product.name)}">
        </div>
        <div class="pd-thumbs">
          ${images.map((img, i) => `
            <div class="pd-thumb ${i === 0 ? "active" : ""}" data-src="${escapeHtml(safeUrl(img))}">
              <img src="${escapeHtml(safeUrl(img))}" alt="${escapeHtml(product.name)} view ${i + 1}">
            </div>
          `).join("")}
        </div>
      </div>
      <div class="pd-info">
        ${product.rating ? `<div class="product-rating">&#9733; ${escapeHtml(product.rating)}</div>` : ""}
        <h1>${escapeHtml(product.name)}</h1>
        <div style="margin:0.4rem 0;">
          <span class="stock-status ${isOut ? "stock-out" : "stock-in"}">${isOut ? "Out of Stock" : "In Stock"}</span>
        </div>
        <div class="pd-price" id="pdPrice">${escapeHtml(formatPriceLabel(product, selectedSize))}</div>
        <p>${escapeHtml(product.description)}</p>
        ${Array.isArray(product.includedItems) && product.includedItems.length > 0 ? `
        <div class="pd-notes">
          <h3>Included Fragrances</h3>
          <p>${product.includedItems.map(item => escapeHtml(item)).join(" &bull; ")}</p>
        </div>` : ""}
        ${(product.notes?.top || product.notes?.heart || product.notes?.base) ? `
        <div class="pd-notes">
          <h3>Fragrance Notes</h3>
          ${product.notes?.top ? `<p><strong>Top:</strong> ${escapeHtml(product.notes.top)}</p>` : ""}
          ${product.notes?.heart ? `<p><strong>Heart:</strong> ${escapeHtml(product.notes.heart)}</p>` : ""}
          ${product.notes?.base ? `<p><strong>Base:</strong> ${escapeHtml(product.notes.base)}</p>` : ""}
        </div>` : ""}
        <div>
          <strong style="font-size:0.85rem;">Select Size:</strong>
          <div class="size-pills" id="pdSizes">
            ${sizes.map((s, i) => `<button type="button" class="size-pill ${i === 0 ? "active" : ""}" data-size="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join("")}
          </div>
        </div>
        <div style="display:flex;gap:0.75rem;flex-wrap:wrap;align-items:center;">
          <div class="qty-control" style="height:42px;">
            <button type="button" class="qty-btn" id="pdQtyMinus" style="height:100%;">-</button>
            <input type="text" class="qty-input" id="pdQtyVal" value="1" readonly>
            <button type="button" class="qty-btn" id="pdQtyPlus" style="height:100%;">+</button>
          </div>
          <button type="button" class="btn btn-primary" id="pdAddBtn" style="flex:1;min-width:180px;" ${isOut ? "disabled" : ""}>${isOut ? "Out of Stock" : "Add to Cart"}</button>
        </div>
      </div>
    `;

    pdContainer.querySelectorAll(".pd-thumb").forEach(thumb => {
      thumb.addEventListener("click", () => {
        pdContainer.querySelectorAll(".pd-thumb").forEach(t => t.classList.remove("active"));
        thumb.classList.add("active");
        const mainImg = document.getElementById("pdMainImg");
        if (mainImg && thumb.dataset.src) mainImg.src = thumb.dataset.src;
      });
    });

    pdContainer.querySelectorAll(".size-pill").forEach(pill => {
      pill.addEventListener("click", () => {
        pdContainer.querySelectorAll(".size-pill").forEach(p => p.classList.remove("active"));
        pill.classList.add("active");
        selectedSize = pill.dataset.size || "";
        const priceEl = document.getElementById("pdPrice");
        if (priceEl) priceEl.textContent = formatPriceLabel(product, selectedSize);
      });
    });

    const qtyInput = document.getElementById("pdQtyVal");
    document.getElementById("pdQtyMinus")?.addEventListener("click", () => {
      qtyInput.value = String(Math.max(1, (parseInt(qtyInput.value, 10) || 1) - 1));
    });
    document.getElementById("pdQtyPlus")?.addEventListener("click", () => {
      qtyInput.value = String(Math.min(99, (parseInt(qtyInput.value, 10) || 1) + 1));
    });
    document.getElementById("pdAddBtn")?.addEventListener("click", () => {
      addToCart(product.id, selectedSize, parseInt(qtyInput.value, 10) || 1);
    });

    const relatedGrid = document.getElementById("relatedProductsGrid");
    if (relatedGrid) {
      const sameCategory = PRODUCTS.filter(p => p.id !== product.id && p.category === product.category);
      const others = PRODUCTS.filter(p => p.id !== product.id && p.category !== product.category);
      const related = [...sameCategory, ...others].slice(0, 4);
      relatedGrid.innerHTML = related.map(createProductCardHTML).join("");
      bindProductCardEvents(relatedGrid);
    }
  }
});
