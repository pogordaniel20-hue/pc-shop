// ===== PRODUCTS DATA =====
const products = [
  {
    id: 1,
    name: "NVIDIA RTX 4070 Ti",
    category: "gpu",
    price: 25000,
    image: "assets/img/gpu.jpg",
    specs: "8GB GDDR6X, 2535 MHz Boost",
    badge: "Popular"
  },
  {
    id: 2,
    name: "AMD Ryzen 5 7600X",
    category: "cpu",
    price: 12000,
    image: "assets/img/cpu.jpg",
    specs: "6 Cores, 12 Threads, 5.3 GHz",
    badge: null
  },
  {
    id: 3,
    name: "Samsung 990 Pro 1TB",
    category: "storage",
    price: 5500,
    image: "assets/img/ssd.jpg",
    specs: "NVMe, 7450 MB/s Read",
    badge: "Nou"
  },
  {
    id: 4,
    name: "G.Skill Trident Z5 RGB",
    category: "ram",
    price: 4200,
    image: "assets/img/ram.jpg",
    specs: "32GB (2x16GB), DDR5-6000",
    badge: null
  },
  {
    id: 5,
    name: "Intel Core i5-14600K",
    category: "cpu",
    price: 14500,
    image: "assets/img/cpu.jpg",
    specs: "14 Cores, 20 Threads, 5.3 GHz",
    badge: "Recomandat"
  },
  {
    id: 6,
    name: "NVIDIA RTX 4070 Super",
    category: "gpu",
    price: 32000,
    image: "assets/img/gpu.jpg",
    specs: "12GB GDDR6X, 2475 MHz Boost",
    badge: null
  },
  {
    id: 7,
    name: "WD Black SN850X 2TB",
    category: "storage",
    price: 7800,
    image: "assets/img/ssd.jpg",
    specs: "NVMe, 7300 MB/s Read",
    badge: null
  },
  {
    id: 8,
    name: "Corsair Vengeance DDR5",
    category: "ram",
    price: 3600,
    image: "assets/img/ram.jpg",
    specs: "32GB (2x16GB), DDR5-5600",
    badge: "Reducere"
  }
];

// ===== CART MANAGEMENT =====
function getCart() {
  return JSON.parse(localStorage.getItem('cart')) || [];
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const cart = getCart();
  const existingItem = cart.find(item => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart(cart);
  showToast(`${product.name} adăugat în coș!`, 'success');
  
  // Animate button
  const btn = document.querySelector(`[data-product-id="${productId}"]`);
  if (btn) {
    btn.classList.add('added');
    btn.innerHTML = '✓';
    setTimeout(() => {
      btn.classList.remove('added');
      btn.innerHTML = '+';
    }, 1500);
  }
}

function updateQuantity(productId, delta) {
  const cart = getCart();
  const item = cart.find(item => item.id === productId);
  
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    saveCart(cart);
    renderCart();
  }
}

function removeFromCart(productId) {
  let cart = getCart();
  const item = cart.find(item => item.id === productId);
  cart = cart.filter(item => item.id !== productId);
  saveCart(cart);
  renderCart();
  if (item) {
    showToast(`${item.name} eliminat din coș`, 'success');
  }
}

function clearCart() {
  localStorage.removeItem('cart');
  updateCartBadge();
  renderCart();
  showToast('Coșul a fost golit', 'success');
}

function updateCartBadge() {
  const cart = getCart();
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const badges = document.querySelectorAll('#cart-count');
  badges.forEach(badge => {
    badge.textContent = totalItems;
    badge.style.display = totalItems > 0 ? 'inline-flex' : 'none';
  });
}

// ===== RENDER FUNCTIONS =====
function renderProductCard(product) {
  return `
    <div class="product-card" data-category="${product.category}">
      <div class="product-image">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
        <img src="${product.image}" alt="${product.name}" loading="lazy">
      </div>
      <div class="product-info">
        <div class="product-category">${getCategoryName(product.category)}</div>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-specs">${product.specs}</p>
        <div class="product-footer">
          <div class="product-price">
            ${formatPrice(product.price)} <span class="currency">MDL</span>
          </div>
          <button 
            class="add-to-cart-btn" 
            data-product-id="${product.id}"
            onclick="addToCart(${product.id})"
            title="Adaugă în coș"
          >+</button>
        </div>
      </div>
    </div>
  `;
}

function renderProducts(container, productList) {
  if (!container) return;
  container.innerHTML = productList.map(renderProductCard).join('');
}

function renderCart() {
  const cartItemsContainer = document.getElementById('cart-items');
  const cartSummaryContainer = document.getElementById('cart-summary');
  const emptyCartContainer = document.getElementById('empty-cart');
  
  if (!cartItemsContainer) return;

  const cart = getCart();

  if (cart.length === 0) {
    cartItemsContainer.style.display = 'none';
    if (cartSummaryContainer) cartSummaryContainer.style.display = 'none';
    if (emptyCartContainer) emptyCartContainer.style.display = 'block';
    return;
  }

  cartItemsContainer.style.display = 'flex';
  if (cartSummaryContainer) cartSummaryContainer.style.display = 'block';
  if (emptyCartContainer) emptyCartContainer.style.display = 'none';

  cartItemsContainer.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-image">
        <img src="${item.image}" alt="${item.name}">
      </div>
      <div class="cart-item-details">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${formatPrice(item.price)} MDL / buc</div>
      </div>
      <div class="cart-item-actions">
        <div class="quantity-control">
          <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">−</button>
          <span class="quantity-value">${item.quantity}</span>
          <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
        </div>
        <div class="cart-item-total">${formatPrice(item.price * item.quantity)} MDL</div>
        <button class="remove-btn" onclick="removeFromCart(${item.id})" title="Elimină">✕</button>
      </div>
    </div>
  `).join('');

  // Update summary
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = subtotal > 10000 ? 0 : 150;
  const total = subtotal + shipping;

  const subtotalEl = document.getElementById('subtotal');
  const shippingEl = document.getElementById('shipping');
  const totalEl = document.getElementById('total');

  if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal) + ' MDL';
  if (shippingEl) shippingEl.textContent = shipping === 0 ? 'Gratuit' : formatPrice(shipping) + ' MDL';
  if (totalEl) totalEl.textContent = formatPrice(total) + ' MDL';
}

// ===== FILTERING & SEARCH =====
let currentFilter = 'all';
let searchQuery = '';

function filterProducts() {
  let filtered = [...products];
  
  if (currentFilter !== 'all') {
    filtered = filtered.filter(p => p.category === currentFilter);
  }
  
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(query) ||
      p.specs.toLowerCase().includes(query)
    );
  }
  
  const container = document.getElementById('products-grid');
  renderProducts(container, filtered);
}

function setupFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.category;
      filterProducts();
    });
  });

  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      filterProducts();
    });
  }
}

// ===== UTILITIES =====
function formatPrice(price) {
  return price.toLocaleString('ro-RO');
}

function getCategoryName(category) {
  const names = {
    gpu: 'Placă Video',
    cpu: 'Procesor',
    storage: 'Stocare',
    ram: 'Memorie RAM'
  };
  return names[category] || category;
}

// ===== TOAST NOTIFICATIONS =====
function showToast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${type === 'success' ? '✓' : '✕'}</span>
    <span class="toast-message">${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ===== CHECKOUT =====
function setupCheckout() {
  const checkoutBtn = document.getElementById('checkout-btn');
  const clearCartBtn = document.getElementById('clear-cart-btn');

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      const cart = getCart();
      if (cart.length === 0) {
        showToast('Coșul este gol!', 'error');
        return;
      }
      showToast('Funcționalitate în dezvoltare!', 'success');
    });
  }

  if (clearCartBtn) {
    clearCartBtn.addEventListener('click', () => {
      if (confirm('Ești sigur că vrei să golești coșul?')) {
        clearCart();
      }
    });
  }
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
  // Update cart badge
  updateCartBadge();

  // Featured products (home page)
  const featuredContainer = document.getElementById('featured-products');
  if (featuredContainer) {
    const featured = products.filter(p => p.badge).slice(0, 4);
    renderProducts(featuredContainer, featured);
  }

  // All products (products page)
  const productsContainer = document.getElementById('products-grid');
  if (productsContainer) {
    renderProducts(productsContainer, products);
    setupFilters();
  }

  // Cart page
  const cartItemsContainer = document.getElementById('cart-items');
  if (cartItemsContainer) {
    renderCart();
    setupCheckout();
  }
});
