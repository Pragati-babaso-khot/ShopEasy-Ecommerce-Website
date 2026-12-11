
const API_URL = 'http://localhost:3000/api';

let products = [];
let cartCount = 0;

// Load Products from Backend
async function loadProducts() {
    const productList = document.getElementById('product-list');

    try {
        const response = await fetch(`${API_URL}/products`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error('Unable to load products');
        }

        products = data.products;
        displayProducts(products);

    } catch (error) {
        productList.innerHTML =
            '<p>Unable to load products. Please try again.</p>';

        console.error('Product Error:', error);
    }
}

function displayProducts(items) {
    const productList = document.getElementById('product-list');

    const productImages = {
        'Wireless Headphones': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=85',
        'Smart Watch': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85',
        'Casual T-Shirt': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=85',
        'Water Bottle': 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=85',
        'Programming Book': 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=85'
    };

    productList.innerHTML = '';

    items.forEach(product => {
        const image = productImages[product.name] ||
            'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=85';

        const card = document.createElement('div');
        card.className = 'product-card';

        card.innerHTML = `
            <div class="product-image-wrap">
                <img src="${image}" alt="${product.name}" class="product-image">
                <span class="product-tag">CURATED PICK</span>
            </div>

            <div class="product-info">
                <p class="product-category">${product.category || 'COLLECTION'}</p>
                <h3>${product.name}</h3>
                <p class="product-description">${product.description}</p>

                <div class="product-bottom">
                    <div>
                        <span class="price">₹${product.price}</span>
                        <p class="stock-info">${product.stock} available</p>
                    </div>
                    <button onclick="addToCart(${product.id})">
                        ADD TO BAG ↗
                    </button>
                </div>
            </div>
        `;

        productList.appendChild(card);
    });
}


// ===== DATABASE CONNECTED ADD TO BAG =====

async function addToCart(productId) {
    const product = products.find(item => item.id === productId);
    const token = sessionStorage.getItem('shopEasyToken');

    if (!product || product.stock <= 0) {
        alert('This product is currently unavailable.');
        return;
    }

    if (!token) {
        alert('Please login before adding products to your bag.');
        openAuth('login');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/cart`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                productId: productId,
                quantity: 1
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to add product');
        }

        alert(`${product.name} added to your bag!`);

        await loadCart();

    } catch (error) {
        alert(error.message);
        console.error('Cart Error:', error);
    }
}

// Login and Register buttons
document.getElementById('login-btn').addEventListener('click', () => {
    alert('Login feature coming soon!');
});

document.getElementById('register-btn').addEventListener('click', () => {
    alert('Register feature coming soon!');
});
// ===== PREMIUM LOGIN & REGISTER SYSTEM =====

let authMode = 'login';

const authModal = document.getElementById('auth-modal');
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authSubtitle = document.getElementById('auth-subtitle');
const authName = document.getElementById('auth-name');
const nameField = document.getElementById('name-field');
const authMessage = document.getElementById('auth-message');
const authSubmit = document.getElementById('auth-submit');

function openAuth(mode) {
    authMode = mode;
    authModal.style.display = 'flex';
    authForm.reset();
    authMessage.textContent = '';

    if (mode === 'login') {
        authTitle.textContent = 'Welcome back.';
        authSubtitle.textContent = 'Sign in to continue your shopping journey.';
        nameField.hidden = true;
        authName.required = false;
        authSubmit.innerHTML = 'Sign In ↗';
        document.getElementById('auth-switch').innerHTML =
            'New to ShopEasy? <button type="button" id="auth-toggle">Create an account</button>';
    } else {
        authTitle.textContent = 'Join ShopEasy.';
        authSubtitle.textContent = 'Create your account and discover something special.';
        nameField.hidden = false;
        authName.required = true;
        authSubmit.innerHTML = 'Create Account ↗';
        document.getElementById('auth-switch').innerHTML =
            'Already a member? <button type="button" id="auth-toggle">Sign In</button>';
    }

    document.getElementById('auth-toggle').onclick = () => {
        openAuth(authMode === 'login' ? 'register' : 'login');
    };
}

document.getElementById('login-btn').addEventListener('click', () => {
    openAuth('login');
});

document.getElementById('register-btn').addEventListener('click', () => {
    openAuth('register');
});

document.getElementById('auth-close').addEventListener('click', () => {
    authModal.style.display = 'none';
});

authModal.addEventListener('click', (event) => {
    if (event.target === authModal) {
        authModal.style.display = 'none';
    }
});

// Login and Register API
authForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    authMessage.textContent = '';
    authSubmit.disabled = true;
    authSubmit.textContent = 'Please wait...';

    const endpoint = authMode === 'login' ? '/login' : '/register';

    const body = {
        email: document.getElementById('auth-email').value.trim(),
        password: document.getElementById('auth-password').value
    };

    if (authMode === 'register') {
        body.name = authName.value.trim();
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Something went wrong');
        }

        if (authMode === 'login') {
            sessionStorage.setItem('shopEasyToken', data.token);
            sessionStorage.setItem('shopEasyUser', JSON.stringify(data.user));
            updateNavbar();
            loadCart();

            authMessage.style.color = '#27834a';
            authMessage.textContent = `Welcome back, ${data.user.name}!`;

            setTimeout(() => {
                authModal.style.display = 'none';
            }, 1200);
        } else {
            authMessage.style.color = '#27834a';
            authMessage.textContent = 'Account created successfully! Please sign in.';

            setTimeout(() => {
                openAuth('login');
            }, 1500);
        }

    } catch (error) {
        authMessage.style.color = '#b33b54';
        authMessage.textContent = error.message;
    } finally {
        authSubmit.disabled = false;
        authSubmit.textContent =
            authMode === 'login' ? 'Sign In ↗' : 'Create Account ↗';
    }
});


// Load products when page opens
document.addEventListener('DOMContentLoaded', loadProducts);

// ===== USER NAVBAR & LOGOUT =====

function updateNavbar() {
    const savedUser = sessionStorage.getItem('shopEasyUser');

    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const welcomeBox = document.getElementById('user-welcome');
    const userName = document.getElementById('user-name');
    const adminDashboardBtn = document.getElementById('admin-dashboard-btn');

    if (savedUser) {
        const user = JSON.parse(savedUser);

        loginBtn.style.display = 'none';
        registerBtn.style.display = 'none';
        welcomeBox.style.display = 'flex';
        adminDashboardBtn.style.display = user.role === 'admin' ? 'inline-block' : 'none';

        userName.textContent = `Welcome, ${user.name}`;
    } else {
        adminDashboardBtn.style.display = 'none';
        loginBtn.style.display = '';
        registerBtn.style.display = '';
        welcomeBox.style.display = 'none';
    }
}

// Logout Button
document.getElementById('logout-btn').addEventListener('click', () => {
    sessionStorage.removeItem('shopEasyToken');
    sessionStorage.removeItem('shopEasyUser');

    updateNavbar();

    alert('You have logged out successfully!');
});
// Admin Dashboard Button
document.getElementById('admin-dashboard-btn').addEventListener('click', () => {
    const savedUser = sessionStorage.getItem('shopEasyUser');

    if (!savedUser || JSON.parse(savedUser).role !== 'admin') {
        alert('Access denied. Admin only.');
        return;
    }

    const dashboard = document.getElementById('admin-dashboard');
    dashboard.style.display = 'block';
    dashboard.scrollIntoView({ behavior: 'smooth' });

    loadAdminProducts();
});
// Show saved user when website opens
updateNavbar();


// ===== PREMIUM SHOPPING BAG =====

async function loadCart() {
    const cartItems = document.getElementById('cart-items');
    const token = sessionStorage.getItem('shopEasyToken');

    if (!token) {
        cartItems.innerHTML =
            '<p>Your shopping bag is waiting for you.</p>';
        document.getElementById('cart-count').textContent = '0';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/cart`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to load cart');
        }

        const items = data.items || [];

        document.getElementById('cart-count').textContent =
            data.count || 0;

        if (items.length === 0) {
            cartItems.innerHTML =
                '<p>Your shopping bag is waiting for you.</p>';
            return;
        }

        cartItems.innerHTML = `
            ${items.map(item => `
                <div class="cart-item">
                    <div class="cart-item-details">
                        <h3>${item.name}</h3>
                        <p>Price: ₹${item.price}</p>

                        <div class="cart-quantity">
                            <button onclick="updateCartItem(${item.id}, ${item.quantity - 1})"
                                ${item.quantity <= 1 ? 'disabled' : ''}>−</button>

                            <strong>${item.quantity}</strong>

                            <button onclick="updateCartItem(${item.id}, ${item.quantity + 1})">+</button>
                        </div>

                        <strong>Subtotal: ₹${item.subtotal}</strong>

                        <button class="cart-remove"
                            onclick="removeCartItem(${item.id})">
                            Remove
                        </button>
                    </div>
                </div>
            `).join('')}

            <div class="cart-total">
                <h3>Total Amount: ₹${data.total}</h3>
            </div>
        `;

    } catch (error) {
        console.error('Load Cart Error:', error);
        cartItems.innerHTML =
            '<p>Unable to load your shopping bag.</p>';
    }
}

// ===== UPDATE QUANTITY =====

async function updateCartItem(cartId, quantity) {
    if (quantity < 1) return;

    const token = sessionStorage.getItem('shopEasyToken');

    try {
        const response = await fetch(`${API_URL}/cart/${cartId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ quantity })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to update quantity');
        }

        await loadCart();

    } catch (error) {
        alert(error.message);
    }
}

// ===== REMOVE CART ITEM =====

async function removeCartItem(cartId) {
    const token = sessionStorage.getItem('shopEasyToken');

    if (!confirm('Are you sure you want to remove this product?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/cart/${cartId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to remove product');
        }

        await loadCart();

    } catch (error) {
        alert(error.message);
    }
}
// Checkout Button Functionality
document.getElementById('checkout-btn').addEventListener('click', async () => {
    const token = sessionStorage.getItem('shopEasyToken');

    if (!token) {
        alert('Please login before checkout.');
        openAuth('login');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/cart`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to check your cart.');
        }

        if (!data.items || data.items.length === 0) {
            alert('Your shopping bag is empty.');
            return;
        }

        const checkoutSection = document.getElementById('checkout-section');
        checkoutSection.style.display = 'block';
        checkoutSection.scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
        alert(error.message);
        console.error('Checkout Error:', error);
    }
});
// Place Order Functionality
document.getElementById('checkout-form').addEventListener('submit', async (event) => {
    event.preventDefault();

    const token = sessionStorage.getItem('shopEasyToken');
    const orderButton = document.getElementById('place-order-btn');

    const shippingName = document.getElementById('shipping-name').value.trim();
    const shippingPhone = document.getElementById('shipping-phone').value.trim();
    const shippingAddress = document.getElementById('shipping-address').value.trim();

    if (!/^[0-9]{10}$/.test(shippingPhone)) {
        alert('Please enter a valid 10-digit mobile number.');
        return;
    }

    orderButton.disabled = true;
    orderButton.textContent = 'Placing Order...';

    try {
        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                shippingName,
                shippingPhone,
                shippingAddress
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to place order.');
        }

        alert(`Order placed successfully! Your Order ID is ${data.orderId}`);

        document.getElementById('checkout-form').reset();
        document.getElementById('checkout-section').style.display = 'none';

        await loadCart();

    } catch (error) {
        alert(error.message);
        console.error('Place Order Error:', error);
    } finally {
        orderButton.disabled = false;
        orderButton.textContent = 'Place Order →';
    }
});
// Load Customer Order History
async function loadOrders() {
    const ordersContainer = document.getElementById('orders-container');
    const token = sessionStorage.getItem('shopEasyToken');

    if (!token) {
        alert('Please login to view your orders.');
        openAuth('login');
        return;
    }

    ordersContainer.innerHTML = '<p>Loading your orders...</p>';

    try {
        const response = await fetch(`${API_URL}/orders`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to load orders.');
        }

        if (!data.orders || data.orders.length === 0) {
            ordersContainer.innerHTML = '<p>You have no orders yet.</p>';
            return;
        }

        ordersContainer.innerHTML = data.orders.map(order => `
            <div class="order-card">
                <h3>Order #${order.id}</h3>
                <p><strong>Date:</strong> ${new Date(order.created_at).toLocaleDateString('en-IN')}</p>
                <p><strong>Total Amount:</strong> ₹${order.total_amount}</p>
                <p><strong>Payment Method:</strong> ${order.payment_method || 'Not specified'}</p>
                <span class="order-status">${order.status}</span>
                <button class="view-order-btn"
    onclick="viewOrderDetails(${order.id})">
    View Details →
</button>
            </div>
        `).join('');

    } catch (error) {
        console.error('Order History Error:', error);
        ordersContainer.innerHTML = '<p>Unable to load your orders. Please try again.</p>';
    }
}

// My Orders Button Click
document.getElementById('orders-btn').addEventListener('click', () => {
    const ordersSection = document.getElementById('orders-section');

    ordersSection.style.display = 'block';
    loadOrders();

    ordersSection.scrollIntoView({ behavior: 'smooth' });
});
// View Order Details
async function viewOrderDetails(orderId) {
    const token = sessionStorage.getItem('shopEasyToken');
    const content = document.getElementById('order-details-content');
    const modal = document.getElementById('order-details-modal');

    content.innerHTML = '<p>Loading order details...</p>';
    modal.style.display = 'flex';

    try {
        const response = await fetch(`${API_URL}/orders/${orderId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to load order details');
        }

        const order = data.order;
        const items = data.items;

        const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[char]));

        content.innerHTML = `
            <div class="order-info">
                <p><strong>Order ID:</strong> #${escapeHTML(order.id)}</p>
                <p><strong>Date:</strong> ${escapeHTML(new Date(order.created_at).toLocaleDateString('en-IN'))}</p>
                <p><strong>Status:</strong> ${escapeHTML(order.status)}</p>
                <p><strong>Payment:</strong> ${escapeHTML(order.payment_method || 'Not specified')}</p>
                <p><strong>Total:</strong> ₹${escapeHTML(order.total_amount)}</p>
            </div>

            <hr>

            <h3>Shipping Details</h3>
            <p><strong>Name:</strong> ${escapeHTML(order.shipping_name)}</p>
            <p><strong>Phone:</strong> ${escapeHTML(order.shipping_phone)}</p>
            <p><strong>Address:</strong> ${escapeHTML(order.shipping_address)}</p>

            <hr>

            <h3>Ordered Items</h3>
            ${items.map(item => `
                <div class="order-item-detail">
                    <strong>${escapeHTML(item.name)}</strong>
                    <p>Quantity: ${escapeHTML(item.quantity)}</p>
                    <p>Price: ₹${escapeHTML(item.unit_price)}</p>
                    <p>Subtotal: ₹${escapeHTML(item.subtotal)}</p>
                </div>
            `).join('')}
        `;
} catch (error) {
    content.textContent = error.message;
}
}

// Close Order Details Modal
const orderDetailsModal = document.getElementById('order-details-modal');
const closeOrderDetailsBtn = document.getElementById('close-order-details');

closeOrderDetailsBtn.addEventListener('click', () => {
    orderDetailsModal.style.display = 'none';
});

// Close popup when clicking outside the modal
orderDetailsModal.addEventListener('click', (event) => {
    if (event.target === orderDetailsModal) {
        orderDetailsModal.style.display = 'none';
    }
});
// ===== ADMIN PRODUCT MANAGEMENT =====

async function loadAdminProducts() {
    const productList = document.getElementById('admin-products-list');

    try {
        const response = await fetch(`${API_URL}/products`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error('Unable to load admin products');
        }

        products = data.products;

        if (products.length === 0) {
            productList.innerHTML = '<p>No products available.</p>';
            return;
        }

        productList.innerHTML = products.map(product => `
            <div class="admin-item">
                <div>
                    <h4>${product.name}</h4>
                    <p>Price: ₹${product.price} | Stock: ${product.stock}</p>
                </div>
                <div class="admin-item-actions">
                    <button onclick="editAdminProduct(${product.id})">Edit</button>
                    <button onclick="deleteAdminProduct(${product.id})">Delete</button>
                </div>
            </div>
        `).join('');

    } catch (error) {
        productList.innerHTML = '<p>Unable to load products.</p>';
        console.error('Admin Products Error:', error);
    }
}
// Open Add Product Form
document.getElementById('add-product-btn').addEventListener('click', () => {
    document.getElementById('admin-product-form').style.display = 'block';

    document.getElementById('product-form-title').textContent = 'Add New Product';

    document.getElementById('admin-product-form').reset();

    document.getElementById('admin-product-id').value = '';
});
// Save New Product
document.getElementById('admin-product-form').addEventListener('submit', async (event) => {
    event.preventDefault();

    const productId = document.getElementById('admin-product-id').value;
    const token = sessionStorage.getItem('shopEasyToken');

    const productData = {
        name: document.getElementById('admin-product-name').value,
        description: document.getElementById('admin-product-description').value,
        price: Number(document.getElementById('admin-product-price').value),
        stock: Number(document.getElementById('admin-product-stock').value),
        categoryId: Number(document.getElementById('admin-product-category').value),
        imageUrl: document.getElementById('admin-product-image').value
    };

    try {
        const response = await fetch(
            productId ? `${API_URL}/admin/products/${productId}` : `${API_URL}/admin/products`,
            {
                method: productId ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(productData)
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to save product');
        }

        alert(productId ? 'Product updated successfully!' : 'Product added successfully!');

        document.getElementById('admin-product-form').reset();
        document.getElementById('admin-product-form').style.display = 'none';
        document.getElementById('admin-product-id').value = '';

        await loadAdminProducts();
        await loadProducts();

    } catch (error) {
        alert(error.message);
        console.error('Save Product Error:', error);
    }
});
// Cancel Product Form
document.getElementById('cancel-product-btn').addEventListener('click', () => {
    document.getElementById('admin-product-form').reset();
    document.getElementById('admin-product-form').style.display = 'none';
    document.getElementById('admin-product-id').value = '';
});
// Edit Existing Product
function editAdminProduct(productId) {
    const product = products.find(item => item.id === productId);

    if (!product) {
        alert('Product not found!');
        return;
    }

    document.getElementById('admin-product-id').value = product.id;
    document.getElementById('admin-product-name').value = product.name;
    document.getElementById('admin-product-description').value = product.description || '';
    document.getElementById('admin-product-price').value = product.price;
    document.getElementById('admin-product-stock').value = product.stock;
    document.getElementById('admin-product-category').value = product.category_id;
    document.getElementById('admin-product-image').value = product.image_url || '';

    document.getElementById('product-form-title').textContent = 'Edit Product';
    document.getElementById('admin-product-form').style.display = 'block';

    document.getElementById('admin-product-form').scrollIntoView({
        behavior: 'smooth'
    });
}
// Delete Product
async function deleteAdminProduct(productId) {
    const confirmed = confirm('Are you sure you want to delete this product?');

    if (!confirmed) {
        return;
    }

    const token = sessionStorage.getItem('shopEasyToken');

    try {
        const response = await fetch(`${API_URL}/admin/products/${productId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to delete product');
        }

        alert('Product deleted successfully!');

        await loadAdminProducts();
        await loadProducts();

    } catch (error) {
        alert(error.message);
        console.error('Delete Product Error:', error);
    }
}
// Admin Dashboard Tabs
document.querySelectorAll('.admin-tab').forEach(button => {
    button.addEventListener('click', () => {
        document.querySelectorAll('.admin-tab').forEach(tab => {
            tab.classList.remove('active');
        });

        button.classList.add('active');

        const selectedTab = button.dataset.tab;

        document.getElementById('admin-products-tab').style.display =
            selectedTab === 'products' ? 'block' : 'none';

        document.getElementById('admin-orders-tab').style.display =
            selectedTab === 'orders' ? 'block' : 'none';

        document.getElementById('admin-users-tab').style.display =
            selectedTab === 'users' ? 'block' : 'none';

        if (selectedTab === 'orders') {
            loadAdminOrders();
        }

        if (selectedTab === 'users') {
            loadAdminUsers();
        }
    });
});
// Load All Admin Orders
async function loadAdminOrders() {
    const orderList = document.getElementById('admin-orders-list');
    const token = sessionStorage.getItem('shopEasyToken');

    try {
        const response = await fetch(`${API_URL}/admin/orders`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to load orders');
        }

        if (!data.orders || data.orders.length === 0) {
            orderList.innerHTML = '<p>No orders found.</p>';
            return;
        }

        orderList.innerHTML = data.orders.map(order => `
            <div class="admin-item">
                <div>
                    <h4>Order #${order.id}</h4>
                    <p>Customer ID: ${order.user_id}</p>
                    <p>Total: ₹${order.total_amount}</p>
                    <p>Status: ${order.status}</p>
                </div>
            </div>
        `).join('');

    } catch (error) {
        orderList.innerHTML = '<p>Unable to load orders.</p>';
        console.error('Admin Orders Error:', error);
    }
}


// Load All Admin Customers
async function loadAdminUsers() {
    const userList = document.getElementById('admin-users-list');
    const token = sessionStorage.getItem('shopEasyToken');

    try {
        const response = await fetch(`${API_URL}/admin/users`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to load customers');
        }

        if (!data.users || data.users.length === 0) {
            userList.innerHTML = '<p>No customers found.</p>';
            return;
        }

        userList.innerHTML = data.users.map(user => `
            <div class="admin-item">
                <div>
                    <h4>${user.name}</h4>
                    <p>Email: ${user.email}</p>
                    <p>Role: ${user.role}</p>
                </div>
            </div>
        `).join('');

    } catch (error) {
        userList.innerHTML = '<p>Unable to load customers.</p>';
        console.error('Admin Users Error:', error);
    }
}