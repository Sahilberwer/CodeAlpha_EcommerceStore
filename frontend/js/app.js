const API = '/api';
let token = localStorage.getItem('token');
let currentPage = 1;
let currentCategory = 'all';
let currentSearch = '';
let currentSort = 'newest';
let cart = [];
let selectedQty = 1;

// ---- Auth ----
function getAuthHeaders() {
  return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };
}

async function login() {
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  try {
    const res = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
    const data = await res.json();
    if (!res.ok) { document.getElementById('loginError').textContent = data.message; return; }
    token = data.token;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(data.user));
    updateAuthUI(data.user);
    showPage('home');
    showToast('Logged in successfully!', 'success');
    loadCart();
  } catch (e) { document.getElementById('loginError').textContent = 'Login failed'; }
}

async function register() {
  const name = document.getElementById('regName').value;
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;
  try {
    const res = await fetch(`${API}/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, password }) });
    const data = await res.json();
    if (!res.ok) { document.getElementById('regError').textContent = data.message; return; }
    token = data.token;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(data.user));
    updateAuthUI(data.user);
    showPage('home');
    showToast('Account created!', 'success');
  } catch (e) { document.getElementById('regError').textContent = 'Registration failed'; }
}

function logout() {
  token = null;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  cart = [];
  updateAuthUI(null);
  updateCartCount();
  showPage('home');
  showToast('Logged out');
}

function updateAuthUI(user) {
  const authBtns = document.getElementById('authButtons');
  const userMenu = document.getElementById('userMenu');
  if (user) {
    authBtns.style.display = 'none';
    userMenu.style.display = 'flex';
    userMenu.style.alignItems = 'center';
    userMenu.style.gap = '0.75rem';
    document.getElementById('userName').textContent = `Hi, ${user.name.split(' ')[0]}`;
  } else {
    authBtns.style.display = 'flex';
    userMenu.style.display = 'none';
  }
}

// ---- Products ----
async function loadProducts() {
  const params = new URLSearchParams({ category: currentCategory, search: currentSearch, sort: currentSort, page: currentPage, limit: 12 });
  const res = await fetch(`${API}/products?${params}`);
  const data = await res.json();
  renderProducts(data.products);
  renderPagination(data.pages, data.currentPage);
}

function renderProducts(products) {
  const grid = document.getElementById('productsGrid');
  if (!products.length) { grid.innerHTML = '<p style="color:var(--text-muted);grid-column:1/-1;text-align:center;padding:3rem">No products found</p>'; return; }
  const categoryEmojis = { electronics: '📱', clothing: '👕', books: '📚', home: '🏠', sports: '⚽', other: '📦' };
  grid.innerHTML = products.map(p => `
    <div class="product-card" onclick="showProduct('${p._id}')">
      <div class="product-img">${p.image ? `<img src="${p.image}" style="width:100%;height:100%;object-fit:cover" />` : categoryEmojis[p.category] || '📦'}</div>
      <div class="product-info">
        <div class="product-category">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-rating">${'★'.repeat(Math.round(p.rating))}${'☆'.repeat(5 - Math.round(p.rating))} (${p.numReviews})</div>
        <div>
          <span class="product-price">₹${p.price.toLocaleString()}</span>
          ${p.originalPrice ? `<span class="product-original">₹${p.originalPrice.toLocaleString()}</span>` : ''}
        </div>
        <div class="add-to-cart">
          <button class="btn-primary" style="width:100%" onclick="event.stopPropagation();addToCart('${p._id}', '${p.name}', ${p.price})">Add to Cart</button>
        </div>
      </div>
    </div>`).join('');
}

async function showProduct(id) {
  const res = await fetch(`${API}/products/${id}`);
  const p = await res.json();
  selectedQty = 1;
  const categoryEmojis = { electronics: '📱', clothing: '👕', books: '📚', home: '🏠', sports: '⚽', other: '📦' };
  document.getElementById('productDetail').innerHTML = `
    <div class="product-detail-grid">
      <div class="product-detail-img">${p.image ? `<img src="${p.image}" style="width:100%;height:100%;object-fit:cover;border-radius:12px" />` : categoryEmojis[p.category] || '📦'}</div>
      <div class="product-detail-info">
        <div class="product-category">${p.category}</div>
        <h1>${p.name}</h1>
        <div class="product-rating" style="font-size:1.1rem">${'★'.repeat(Math.round(p.rating))}${'☆'.repeat(5 - Math.round(p.rating))} <span style="color:var(--text-muted)">(${p.numReviews} reviews)</span></div>
        <div class="product-detail-price">₹${p.price.toLocaleString()} ${p.originalPrice ? `<span style="font-size:1.2rem;color:var(--text-muted);text-decoration:line-through">₹${p.originalPrice.toLocaleString()}</span>` : ''}</div>
        <span class="stock-badge ${p.stock > 0 ? 'in-stock' : 'out-stock'}">${p.stock > 0 ? `✓ In Stock (${p.stock})` : '✗ Out of Stock'}</span>
        <p class="product-detail-desc">${p.description}</p>
        <div class="quantity-control">
          <button class="qty-btn" onclick="changeQty(-1)">−</button>
          <span class="qty-display" id="qtyDisplay">1</span>
          <button class="qty-btn" onclick="changeQty(1)">+</button>
        </div>
        <button class="btn-primary large" ${p.stock === 0 ? 'disabled' : ''} onclick="addToCart('${p._id}', '${p.name}', ${p.price}, selectedQty)">Add to Cart</button>
      </div>
    </div>`;
  showPage('product');
}

function changeQty(delta) {
  selectedQty = Math.max(1, selectedQty + delta);
  document.getElementById('qtyDisplay').textContent = selectedQty;
}

function searchProducts() { currentSearch = document.getElementById('searchInput').value; currentPage = 1; loadProducts(); showPage('home'); }
function filterByCategory() { currentCategory = document.getElementById('categoryFilter').value; currentPage = 1; loadProducts(); }
function sortProducts() { currentSort = document.getElementById('sortFilter').value; currentPage = 1; loadProducts(); }

function renderPagination(pages, current) {
  const el = document.getElementById('pagination');
  if (pages <= 1) { el.innerHTML = ''; return; }
  el.innerHTML = Array.from({ length: pages }, (_, i) => i + 1).map(p =>
    `<button class="page-btn ${p === current ? 'active' : ''}" onclick="goToPage(${p})">${p}</button>`
  ).join('');
}

function goToPage(p) { currentPage = p; loadProducts(); window.scrollTo(0, 0); }

// ---- Cart ----
async function addToCart(productId, name, price, qty = 1) {
  if (!token) { showPage('login'); showToast('Please login first'); return; }
  try {
    const res = await fetch(`${API}/cart/add`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ productId, quantity: qty }) });
    if (res.ok) { showToast(`${name} added to cart!`, 'success'); loadCart(); }
  } catch (e) { showToast('Failed to add to cart', 'error'); }
}

async function loadCart() {
  if (!token) return;
  const res = await fetch(`${API}/cart`, { headers: getAuthHeaders() });
  if (res.ok) { cart = await res.json(); updateCartCount(); }
}

function updateCartCount() {
  const total = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById('cartCount').textContent = total;
}

async function renderCart() {
  await loadCart();
  const el = document.getElementById('cartItems');
  const sumEl = document.getElementById('cartSummary');
  if (!cart.length) {
    el.innerHTML = `<div class="empty-cart"><span class="icon">🛒</span><p>Your cart is empty</p><button class="btn-primary" onclick="showPage('home')" style="margin-top:1rem">Shop Now</button></div>`;
    sumEl.innerHTML = ''; return;
  }
  el.innerHTML = '<div style="padding:0 2rem">' + cart.map(item => {
    const p = item.product;
    const categoryEmojis = { electronics: '📱', clothing: '👕', books: '📚', home: '🏠', sports: '⚽', other: '📦' };
    return `<div class="cart-item">
      <div class="cart-item-img">${p?.image ? `<img src="${p.image}" style="width:100%;height:100%;object-fit:cover;border-radius:8px">` : (categoryEmojis[p?.category] || '📦')}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${p?.name || 'Product'}</div>
        <div class="cart-item-price">₹${(p?.price || 0).toLocaleString()} × ${item.quantity} = ₹${((p?.price || 0) * item.quantity).toLocaleString()}</div>
      </div>
      <div style="display:flex;gap:0.5rem;align-items:center">
        <button class="qty-btn" onclick="updateCartQty('${p?._id}', ${item.quantity - 1})">−</button>
        <span style="font-family:var(--font-head);font-weight:700">${item.quantity}</span>
        <button class="qty-btn" onclick="updateCartQty('${p?._id}', ${item.quantity + 1})">+</button>
        <button class="btn-danger" style="padding:0.4rem 0.7rem;border-radius:6px" onclick="removeFromCart('${p?._id}')">✕</button>
      </div>
    </div>`;
  }).join('') + '</div>';
  const total = cart.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0);
  const delivery = total > 999 ? 0 : 99;
  sumEl.innerHTML = `<div style="padding:0 2rem"><div class="cart-summary-card">
    <div class="cart-summary-row"><span>Subtotal</span><span>₹${total.toLocaleString()}</span></div>
    <div class="cart-summary-row"><span>Delivery</span><span>${delivery === 0 ? 'FREE' : '₹' + delivery}</span></div>
    <div class="cart-summary-row" style="border:none;font-family:var(--font-head)"><span>Total</span><span class="cart-total">₹${(total + delivery).toLocaleString()}</span></div>
    <button class="btn-primary large" style="width:100%;margin-top:1rem" onclick="goToCheckout()">Proceed to Checkout</button>
  </div></div>`;
}

async function updateCartQty(productId, quantity) {
  const res = await fetch(`${API}/cart/update`, { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify({ productId, quantity }) });
  if (res.ok) renderCart();
}

async function removeFromCart(productId) {
  const res = await fetch(`${API}/cart/remove/${productId}`, { method: 'DELETE', headers: getAuthHeaders() });
  if (res.ok) renderCart();
}

function goToCheckout() {
  if (!cart.length) return;
  const total = cart.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0);
  const delivery = total > 999 ? 0 : 99;
  document.getElementById('checkoutSummary').innerHTML = `<h3 style="font-family:var(--font-head);margin-bottom:1rem">Order Summary</h3>` +
    cart.map(i => `<div style="display:flex;justify-content:space-between;padding:0.5rem 0;border-bottom:1px solid var(--border)"><span>${i.product?.name}</span><span>₹${((i.product?.price||0)*i.quantity).toLocaleString()}</span></div>`).join('') +
    `<div style="display:flex;justify-content:space-between;padding:1rem 0;font-family:var(--font-head);font-weight:700;font-size:1.2rem;color:var(--primary)"><span>Total</span><span>₹${(total + delivery).toLocaleString()}</span></div>`;
  showPage('checkout');
}

async function placeOrder() {
  const shippingAddress = {
    name: document.getElementById('shipName').value,
    street: document.getElementById('shipStreet').value,
    city: document.getElementById('shipCity').value,
    state: document.getElementById('shipState').value,
    pincode: document.getElementById('shipPincode').value,
    phone: document.getElementById('shipPhone').value
  };
  if (!shippingAddress.street || !shippingAddress.city || !shippingAddress.state || !shippingAddress.pincode) { showToast('Fill all address fields', 'error'); return; }
  const total = cart.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0);
  const delivery = total > 999 ? 0 : 99;
  const items = cart.map(i => ({ product: i.product?._id, name: i.product?.name, price: i.product?.price, quantity: i.quantity, image: i.product?.image }));
  try {
    const res = await fetch(`${API}/orders`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ items, shippingAddress, paymentMethod: document.getElementById('paymentMethod').value, totalAmount: total + delivery, deliveryCharge: delivery }) });
    const order = await res.json();
    if (res.ok) { cart = []; updateCartCount(); showPage('orders'); loadOrders(); showToast('Order placed successfully! 🎉', 'success'); }
    else showToast(order.message || 'Failed to place order', 'error');
  } catch (e) { showToast('Order failed', 'error'); }
}

// ---- Orders ----
async function loadOrders() {
  const res = await fetch(`${API}/orders/my`, { headers: getAuthHeaders() });
  const orders = await res.json();
  const el = document.getElementById('ordersList');
  if (!orders.length) { el.innerHTML = '<p style="padding:2rem;color:var(--text-muted)">No orders yet</p>'; return; }
  el.innerHTML = '<div style="padding:0 2rem">' + orders.map(o => `
    <div class="order-card">
      <div class="order-header">
        <span class="order-id">Order #${o._id.slice(-8).toUpperCase()}</span>
        <span class="order-status status-${o.orderStatus}">${o.orderStatus.charAt(0).toUpperCase() + o.orderStatus.slice(1)}</span>
      </div>
      <div style="color:var(--text-muted);font-size:0.85rem;margin-bottom:0.75rem">${new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
      ${o.items.map(i => `<div style="display:flex;justify-content:space-between;padding:0.25rem 0"><span>${i.name} × ${i.quantity}</span><span>₹${(i.price * i.quantity).toLocaleString()}</span></div>`).join('')}
      <div style="display:flex;justify-content:space-between;padding:0.75rem 0 0;font-family:var(--font-head);font-weight:700;color:var(--primary)"><span>Total</span><span>₹${o.totalAmount.toLocaleString()}</span></div>
    </div>`).join('') + '</div>';
}

// ---- Navigation ----
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const el = document.getElementById(`${name}Page`);
  if (el) el.classList.add('active');
  if (name === 'home') loadProducts();
  if (name === 'cart') renderCart();
  if (name === 'orders') { if (!token) { showPage('login'); return; } loadOrders(); }
  window.scrollTo(0, 0);
}

// ---- Toast ----
function showToast(msg, type = '') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast ${type} show`;
  setTimeout(() => t.className = 'toast', 3000);
}

// ---- Init ----
window.addEventListener('DOMContentLoaded', () => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (user) { updateAuthUI(user); loadCart(); }
  loadProducts();
});
