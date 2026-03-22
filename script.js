// ── PRODUCT DATA ──
const products = [
  {
    id: 1,
    name: "Wireless Headphones",
    category: "electronics",
    oldPrice: 3000,
    price: 2499,
    discount: 20,
    rating: 4,
    reviews: 128,
    img: "https://m.media-amazon.com/images/I/51rpbVmi9XL._SL1200_.jpg"
  },
  {
    id: 2,
    name: "Smart Watch",
    category: "electronics",
    oldPrice: 4500,
    price: 3999,
    discount: 15,
    rating: 5,
    reviews: 214,
    img: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400"
  },
  {
    id: 3,
    name: "Running Shoes",
    category: "fashion",
    oldPrice: 2700,
    price: 1999,
    discount: 25,
    rating: 4,
    reviews: 89,
    img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400"
  },
  {
    id: 4,
    name: "Bluetooth Speaker",
    category: "electronics",
    oldPrice: 2000,
    price: 1499,
    discount: 25,
    rating: 4,
    reviews: 76,
    img: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400"
  },
  {
    id: 5,
    name: "Sunglasses",
    category: "accessories",
    oldPrice: 1200,
    price: 899,
    discount: 25,
    rating: 4,
    reviews: 53,
    img: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400"
  },
  {
    id: 6,
    name: "Backpack",
    category: "accessories",
    oldPrice: 1800,
    price: 1299,
    discount: 28,
    rating: 5,
    reviews: 102,
    img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400"
  }
];

// ── STATE ──
let cart = {};
let wishlist = new Set();
let activeFilter = "all";
let toastTimer;

// ── HELPERS ──
function stars(n) {
  return "⭐".repeat(n) + "☆".repeat(5 - n);
}

// ── FILTER & SORT ──
function setFilter(btn) {
  document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  activeFilter = btn.dataset.cat;
  renderProducts();
}

function getFiltered() {
  const query = document.getElementById("search").value.toLowerCase();
  const sort = document.getElementById("sort").value;

  let list = products.filter(p =>
    (activeFilter === "all" || p.category === activeFilter) &&
    p.name.toLowerCase().includes(query)
  );

  if (sort === "price-asc")  list.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  if (sort === "rating")     list.sort((a, b) => b.rating - a.rating);

  return list;
}

// ── RENDER PRODUCTS ──
function renderProducts() {
  const container = document.getElementById("product-container");
  const list = getFiltered();

  if (!list.length) {
    container.innerHTML = `<div class="no-results">No products found. Try a different search!</div>`;
    return;
  }

  container.innerHTML = list.map(p => {
    const qty = cart[p.id] || 0;
    const wished = wishlist.has(p.id);

    return `
      <div class="product-card" id="card-${p.id}">
        <div class="badge">${p.discount}% OFF</div>
        <img src="${p.img}" alt="${p.name}" loading="lazy">
        <div class="card-body">
          <h3>${p.name}</h3>
          <div class="rating">${stars(p.rating)} <span>(${p.reviews})</span></div>
          <p class="old-price">₹${p.oldPrice.toLocaleString()}</p>
          <p class="price">₹${p.price.toLocaleString()}</p>
          <div class="card-actions">
            ${qty === 0
              ? `<button class="add-btn" onclick="addToCart(${p.id})">Add to Cart</button>`
              : `<div class="qty-controls">
                   <button class="qty-btn" onclick="changeQty(${p.id}, -1)">−</button>
                   <span class="qty-display">${qty}</span>
                   <button class="qty-btn" onclick="changeQty(${p.id}, 1)">+</button>
                 </div>`
            }
            <button class="wish-btn ${wished ? 'wished' : ''}" onclick="toggleWish(${p.id})" title="Wishlist">
              ${wished ? '❤️' : '🤍'}
            </button>
          </div>
        </div>
      </div>`;
  }).join("");
}

// ── CART ACTIONS ──
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  const p = products.find(x => x.id === id);
  showToast(`✓ ${p.name} added to cart!`);
  renderProducts();
  updateCartUI();
}

function changeQty(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  renderProducts();
  updateCartUI();
}

function clearCart() {
  cart = {};
  renderProducts();
  updateCartUI();
  showToast("Cart cleared", "#888");
}

function checkout() {
  if (!Object.keys(cart).length) {
    showToast("Your cart is empty!", "#e74c3c");
    return;
  }
  showToast("🎉 Order placed! Thank you!", "#27ae60");
  cart = {};
  renderProducts();
  updateCartUI();
  setTimeout(() => toggleCart(), 1200);
}

// ── WISHLIST ──
function toggleWish(id) {
  if (wishlist.has(id)) {
    wishlist.delete(id);
  } else {
    wishlist.add(id);
    const p = products.find(x => x.id === id);
    showToast(`❤️ ${p.name} wishlisted!`, "#e74c3c");
  }
  renderProducts();
}

// ── CART SIDEBAR UI ──
function toggleCart() {
  document.getElementById("cart-sidebar").classList.toggle("open");
  document.getElementById("cart-overlay").classList.toggle("open");
  updateCartUI();
}

function updateCartUI() {
  const totalQty = Object.values(cart).reduce((a, b) => a + b, 0);

  const total = Object.entries(cart).reduce((sum, [id, qty]) => {
    return sum + products.find(p => p.id == id).price * qty;
  }, 0);

  const savings = Object.entries(cart).reduce((sum, [id, qty]) => {
    const p = products.find(x => x.id == id);
    return sum + (p.oldPrice - p.price) * qty;
  }, 0);

  // Update navbar badge
  document.getElementById("cart-count").textContent = totalQty;

  // Update cart footer
  document.getElementById("cart-total").textContent = `₹${total.toLocaleString()}`;
  document.getElementById("cart-item-count-label").textContent =
    `${totalQty} item${totalQty !== 1 ? "s" : ""}`;
  document.getElementById("cart-savings-label").textContent =
    savings > 0 ? `You save ₹${savings.toLocaleString()}` : "";

  // Render cart items
  const container = document.getElementById("cart-items");

  if (!totalQty) {
    container.innerHTML = `<div class="cart-empty">🛒<br><br>Your cart is empty.<br>Start shopping!</div>`;
    return;
  }

  container.innerHTML = Object.entries(cart).map(([id, qty]) => {
    const p = products.find(x => x.id == id);
    return `
      <div class="cart-item" id="ci-${id}">
        <img src="${p.img}" alt="${p.name}">
        <div class="cart-item-info">
          <h4>${p.name}</h4>
          <div class="cart-item-price">₹${p.price.toLocaleString()}</div>
          <div class="cart-item-qty">
            <button class="ci-qty-btn" onclick="changeQty(${id}, -1)">−</button>
            <span class="ci-qty">${qty}</span>
            <button class="ci-qty-btn" onclick="changeQty(${id}, 1)">+</button>
            <span style="color:#888; font-size:13px">= ₹${(p.price * qty).toLocaleString()}</span>
          </div>
        </div>
        <button class="remove-btn" onclick="changeQty(${id}, -${qty})" title="Remove">✕</button>
      </div>`;
  }).join("");
}

// ── TOAST ──
function showToast(msg, color = "#27ae60") {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.style.background = color;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
}

// ── THEME TOGGLE ──
function toggleTheme() {
  const isDark = document.body.classList.toggle("dark");
  document.getElementById("theme-btn").textContent = isDark ? "☀️" : "🌙";
  localStorage.setItem("cartify-theme", isDark ? "dark" : "light");
}

// Apply saved theme on load
if (localStorage.getItem("cartify-theme") === "dark") {
  document.body.classList.add("dark");
  document.getElementById("theme-btn").textContent = "☀️";
}

// ── INIT ──
renderProducts();
updateCartUI();
