require('dotenv').config();
const express = require('express');
const path = require('path');
const db = require('./database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const authenticateToken = require('./authMiddleware');
const app = express();
app.use((req, res, next) => {
    console.log('REQUEST:', req.method, req.url);
    next();
});
const PORT = process.env.PORT || 3000;
// Automatically add default categories and products
const categories = [
    'Electronics',
    'Fashion',
    'Home & Kitchen',
    'Books'
];

const insertCategory = db.prepare(`
    INSERT OR IGNORE INTO categories (name)
    VALUES (?)
`);

categories.forEach(category => {
    insertCategory.run(category);
});

const productCount = db.prepare(
    'SELECT COUNT(*) AS total FROM products'
).get();

if (productCount.total === 0) {
    const products = [
        ['Electronics', 'Wireless Headphones', 'Comfortable wireless headphones', 1499, 20],
        ['Electronics', 'Smart Watch', 'Smart watch with fitness features', 1999, 15],
        ['Fashion', 'Casual T-Shirt', 'Comfortable cotton T-shirt', 499, 30],
        ['Home & Kitchen', 'Water Bottle', 'Reusable stainless steel bottle', 299, 25],
        ['Books', 'Programming Book', 'Learn programming basics', 599, 10]
    ];

    const insertProduct = db.prepare(`
        INSERT INTO products
        (category_id, name, description, price, stock)
        VALUES (?, ?, ?, ?, ?)
    `);

    products.forEach(product => {
        const category = db.prepare(
            'SELECT id FROM categories WHERE name = ?'
        ).get(product[0]);

        insertProduct.run(category.id, ...product.slice(1));
    });

    console.log('Default products added successfully!');
}
// Middleware
app.use(express.json());

// Frontend Files
app.use(express.static(__dirname));
// One-Time Admin Setup API
app.post('/api/admin/setup', (req, res) => {
    try {
        const { email, setupKey } = req.body;

        if (!process.env.ADMIN_SETUP_KEY || !process.env.ADMIN_EMAIL) {
            return res.status(500).json({
                success: false,
                message: 'Admin setup is not configured'
            });
        }
console.log(
    'Setup key matches:',
    setupKey === process.env.ADMIN_SETUP_KEY
);

console.log(
    'Admin email matches:',
    email?.trim().toLowerCase() ===
    process.env.ADMIN_EMAIL.trim().toLowerCase()
);
        if (
            setupKey !== process.env.ADMIN_SETUP_KEY ||
            email?.trim().toLowerCase() !==
            process.env.ADMIN_EMAIL.trim().toLowerCase()
        ) {
            return res.status(403).json({
                success: false,
                message: 'Invalid setup details'
            });
        }

        const result = db.prepare(
            "UPDATE users SET role = 'admin' WHERE email = ? AND role = 'customer'"
        ).run(process.env.ADMIN_EMAIL);

        if (result.changes === 0) {
            return res.status(409).json({
                success: false,
                message: 'Account not found or already Admin'
            });
        }

        res.json({
            success: true,
            message: 'Admin account setup successful'
        });

    } catch (error) {
        console.error('Admin setup error:', error);
        res.status(500).json({
            success: false,
            message: 'Admin setup failed'
        });
    }
});
// Health Check API
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'ShopEasy Backend is running!'
    });
});

// Get All Products API
app.get('/api/products', (req, res) => {
    try {
        const products = db.prepare(`
            SELECT
                products.id,
                products.name,
                products.description,
                products.price,
                products.stock,
                products.image_url,
                categories.name AS category
            FROM products
            LEFT JOIN categories
            ON products.category_id = categories.id
            WHERE products.is_active = 1
        `).all();

        res.json({
            success: true,
            count: products.length,
            products: products
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch products'
        });
    }
});

 // Search Products API
app.get('/api/products/search', (req, res) => {
    try {
        const search = req.query.q || '';

        const products = db.prepare(`
            SELECT *
            FROM products
            WHERE name LIKE ?
            AND is_active = 1
        `).all(`%${search}%`);

        res.json({
            success: true,
            count: products.length,
            products: products
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Search failed'
        });
    }
});

 // Filter Products by Category
app.get('/api/products/category/:categoryName', (req, res) => {
    try {
        const categoryName = req.params.categoryName;

        const products = db.prepare(`
            SELECT
                products.id,
                products.name,
                products.description,
                products.price,
                products.stock,
                categories.name AS category
            FROM products
            JOIN categories
            ON products.category_id = categories.id
            WHERE categories.name = ?
            AND products.is_active = 1
        `).all(categoryName);

        res.json({
            success: true,
            count: products.length,
            products: products
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Category filter failed'
        });
    }
});
// Get Single Product Details API
app.get('/api/products/:id', (req, res) => {
    try {
        const productId = req.params.id;

        const product = db.prepare(`
            SELECT
                products.id,
                products.name,
                products.description,
                products.price,
                products.stock,
                products.image_url,
                categories.name AS category
            FROM products
            LEFT JOIN categories
            ON products.category_id = categories.id
            WHERE products.id = ?
            AND products.is_active = 1
        `).get(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            product: product
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch product'
        });
    }
});
// User Registration API
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        // Check existing user
        const existingUser = db.prepare(
            'SELECT * FROM users WHERE email = ?'
        ).get(email);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email already registered'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert new user
        const result = db.prepare(`
            INSERT INTO users (name, email, password_hash)
            VALUES (?, ?, ?)
        `).run(name, email, hashedPassword);

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            userId: result.lastInsertRowid
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Registration failed'
        });
    }
});
// User Login API
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        // Find user by email
        const user = db.prepare(
            'SELECT * FROM users WHERE email = ?'
        ).get(email);
console.log('User found:', !!user);
console.log('User role:', user?.role);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Compare password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role
            },
           process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({
            success: true,
            message: 'Login successful',
            token: token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Login failed'
        });
    }
});
// Get Logged-in User Profile API
app.get('/api/profile', authenticateToken, (req, res) => {
    try {
        const user = db.prepare(`
            SELECT id, name, email, role
            FROM users
            WHERE id = ?
        `).get(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: 'Profile fetched successfully',
            user: user
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch profile'
        });
    }
});

// Add Product to Cart API
app.post('/api/cart', authenticateToken, (req, res) => {
    try {
        const { productId, quantity } = req.body;

        if (!productId || !quantity || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: 'Valid productId and quantity are required'
            });
        }

        const product = db.prepare(`
            SELECT id, stock FROM products
            WHERE id = ? AND is_active = 1
        `).get(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        if (quantity > product.stock) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient stock'
            });
        }

        const existingItem = db.prepare(`
            SELECT id, quantity FROM cart_items
            WHERE user_id = ? AND product_id = ?
        `).get(req.user.id, productId);

        if (existingItem) {
            const newQuantity = existingItem.quantity + quantity;

            if (newQuantity > product.stock) {
                return res.status(400).json({
                    success: false,
                    message: 'Insufficient stock'
                });
            }

            db.prepare(`
                UPDATE cart_items
                SET quantity = ?
                WHERE id = ?
            `).run(newQuantity, existingItem.id);

        } else {
            db.prepare(`
                INSERT INTO cart_items (user_id, product_id, quantity)
                VALUES (?, ?, ?)
            `).run(req.user.id, productId, quantity);
        }

        res.status(201).json({
            success: true,
            message: 'Product added to cart successfully'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Unable to add product to cart'
        });
    }
});

// Get User Cart API
app.get('/api/cart', authenticateToken, (req, res) => {
    try {
        const cartItems = db.prepare(`
            SELECT
                cart_items.id,
                products.id AS productId,
                products.name,
                products.price,
                cart_items.quantity,
                (products.price * cart_items.quantity) AS subtotal
            FROM cart_items
            JOIN products
            ON cart_items.product_id = products.id
            WHERE cart_items.user_id = ?
        `).all(req.user.id);

        const total = cartItems.reduce(
            (sum, item) => sum + item.subtotal,
            0
        );

        res.json({
            success: true,
            count: cartItems.length,
            items: cartItems,
            total: total
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch cart'
        });
    }
});

// Update Cart Quantity API
app.put('/api/cart/:id', authenticateToken, (req, res) => {
    try {
        const cartItemId = req.params.id;
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: 'Valid quantity is required'
            });
        }

        const cartItem = db.prepare(`
            SELECT cart_items.id, products.stock
            FROM cart_items
            JOIN products
            ON cart_items.product_id = products.id
            WHERE cart_items.id = ? AND cart_items.user_id = ?
        `).get(cartItemId, req.user.id);

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: 'Cart item not found'
            });
        }

        if (quantity > cartItem.stock) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient stock'
            });
        }

        db.prepare(`
            UPDATE cart_items
            SET quantity = ?
            WHERE id = ?
        `).run(quantity, cartItemId);

        res.json({
            success: true,
            message: 'Cart quantity updated successfully'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Unable to update cart'
        });
    }
});

// Remove Product from Cart API
app.delete('/api/cart/:id', authenticateToken, (req, res) => {
    try {
        const cartItemId = req.params.id;

        const result = db.prepare(`
            DELETE FROM cart_items
            WHERE id = ? AND user_id = ?
        `).run(cartItemId, req.user.id);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: 'Cart item not found'
            });
        }

        res.json({
            success: true,
            message: 'Product removed from cart successfully'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Unable to remove product from cart'
        });
    }
});


// Place Order API
app.post('/api/orders', authenticateToken, (req, res) => {
    try {
        const userId = req.user.id;

        const {
            shippingName,
            shippingPhone,
            shippingAddress
        } = req.body;

        if (!shippingName || !shippingPhone || !shippingAddress) {
            return res.status(400).json({
                success: false,
                message: 'Shipping name, phone and address are required'
            });
        }

        const cartItems = db.prepare(`
            SELECT
                cart_items.product_id,
                cart_items.quantity,
                products.price,
                products.stock
            FROM cart_items
            JOIN products
            ON cart_items.product_id = products.id
            WHERE cart_items.user_id = ?
        `).all(userId);

        if (cartItems.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Your cart is empty'
            });
        }

        for (const item of cartItems) {
            if (item.quantity > item.stock) {
                return res.status(400).json({
                    success: false,
                    message: 'Insufficient stock for a product'
                });
            }
        }

        const totalAmount = cartItems.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        const placeOrder = db.transaction(() => {
            const orderResult = db.prepare(`
                INSERT INTO orders (
                    user_id,
                    total_amount,
                    shipping_name,
                    shipping_phone,
                    shipping_address
                )
                VALUES (?, ?, ?, ?, ?)
            `).run(
                userId,
                totalAmount,
                shippingName,
                shippingPhone,
                shippingAddress
            );

            const orderId = orderResult.lastInsertRowid;

            for (const item of cartItems) {
                db.prepare(`
                    INSERT INTO order_items (
                        order_id,
                        product_id,
                        quantity,
                        unit_price
                    )
                    VALUES (?, ?, ?, ?)
                `).run(
                    orderId,
                    item.product_id,
                    item.quantity,
                    item.price
                );

                db.prepare(`
                    UPDATE products
                    SET stock = stock - ?
                    WHERE id = ?
                `).run(item.quantity, item.product_id);
            }

            db.prepare(`
                DELETE FROM cart_items
                WHERE user_id = ?
            `).run(userId);

            return orderId;
        });

        const orderId = placeOrder();

        res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            orderId: orderId,
            totalAmount: totalAmount
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Unable to place order'
        });
    }
});


// Get Order History API
app.get('/api/orders', authenticateToken, (req, res) => {
    try {
        const userId = req.user.id;

        const orders = db.prepare(`
            SELECT
                id,
                total_amount,
                status,
                shipping_name,
                shipping_phone,
                shipping_address,
                payment_method,
                created_at
            FROM orders
            WHERE user_id = ?
            ORDER BY created_at DESC
        `).all(userId);

        res.json({
            success: true,
            count: orders.length,
            orders: orders
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch order history'
        });
    }
});

 // Get Single Order Details API
app.get('/api/orders/:id', authenticateToken, (req, res) => {
    try {
        const userId = req.user.id;
        const orderId = Number(req.params.id);

        if (!Number.isInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order ID'
            });
        }

        const order = db.prepare(`
            SELECT *
            FROM orders
            WHERE id = ? AND user_id = ?
        `).get(orderId, userId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const items = db.prepare(`
            SELECT
                order_items.product_id,
                products.name,
                order_items.quantity,
                order_items.unit_price,
                (order_items.quantity * order_items.unit_price) AS subtotal
            FROM order_items
            JOIN products
            ON order_items.product_id = products.id
            WHERE order_items.order_id = ?
        `).all(orderId);

        res.json({
            success: true,
            order: order,
            items: items
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch order details'
        });
    }
});
// Admin Authorization Middleware
const authorizeAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Admin access required'
        });
    }

    next();
};

// Admin Add Product API
app.post('/api/admin/products', authenticateToken, authorizeAdmin, (req, res) => {
    try {
        const { name, description, price, stock, categoryId, imageUrl } = req.body;

        if (!name || price == null || stock == null || !categoryId) {
            return res.status(400).json({
                success: false,
                message: 'Name, price, stock and categoryId are required'
            });
        }

        if (
            Number(price) <= 0 ||
            Number(stock) < 0 ||
            !Number.isFinite(Number(price)) ||
            !Number.isInteger(Number(stock)) ||
            !Number.isInteger(Number(categoryId))
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product details'
            });
        }

        const categoryExists = db.prepare(
            'SELECT id FROM categories WHERE id = ?'
        ).get(Number(categoryId));

        if (!categoryExists) {
            return res.status(400).json({
                success: false,
                message: 'Category not found'
            });
        }

        const result = db.prepare(`
            INSERT INTO products (
                category_id, name, description, price, stock, image_url
            )
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(
            Number(categoryId),
            name,
            description || '',
            Number(price),
            Number(stock),
            imageUrl || null
        );

        res.status(201).json({
            success: true,
            message: 'Product added successfully',
            productId: result.lastInsertRowid
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Unable to add product'
        });
    }
});
// Admin Update Product API
app.put('/api/admin/products/:id', authenticateToken, authorizeAdmin, (req, res) => {
    try {
        const productId = Number(req.params.id);
        const { name, description, price, stock, categoryId, imageUrl } = req.body;

        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID'
            });
        }

        const product = db.prepare(
            'SELECT id FROM products WHERE id = ?'
        ).get(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        if (
            !name || price == null || stock == null || !categoryId ||
            Number(price) <= 0 ||
            !Number.isFinite(Number(price)) ||
            !Number.isInteger(Number(stock)) ||
            Number(stock) < 0 ||
            !Number.isInteger(Number(categoryId))
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product details'
            });
        }

        const category = db.prepare(
            'SELECT id FROM categories WHERE id = ?'
        ).get(Number(categoryId));

        if (!category) {
            return res.status(400).json({
                success: false,
                message: 'Category not found'
            });
        }

        db.prepare(`
            UPDATE products
            SET category_id = ?,
                name = ?,
                description = ?,
                price = ?,
                stock = ?,
                image_url = ?
            WHERE id = ?
        `).run(
            Number(categoryId),
            name,
            description || '',
            Number(price),
            Number(stock),
            imageUrl || null,
            productId
        );

        res.json({
            success: true,
            message: 'Product updated successfully'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Unable to update product'
        });
    }
});
// Admin Delete Product API
app.delete('/api/admin/products/:id', authenticateToken, authorizeAdmin, (req, res) => {
    try {
        const productId = Number(req.params.id);

        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID'
            });
        }

        const product = db.prepare(
            'SELECT id FROM products WHERE id = ?'
        ).get(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        db.prepare(`
            UPDATE products
            SET is_active = 0
            WHERE id = ?
        `).run(productId);

        res.json({
            success: true,
            message: 'Product deleted successfully'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Unable to delete product'
        });
    }
});
// Admin View All Users API
app.get('/api/admin/users', authenticateToken, authorizeAdmin, (req, res) => {
    try {
        const users = db.prepare(`
            SELECT id, name, email, role, created_at
            FROM users
            ORDER BY id DESC
        `).all();

        res.json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Unable to fetch users'
        });
    }
});
// Admin View All Orders API
app.get('/api/admin/orders', authenticateToken, authorizeAdmin, (req, res) => {
    try {
        const orders = db.prepare(`
            SELECT
                orders.*,
                users.name AS customer_name,
                users.email AS customer_email
            FROM orders
            JOIN users ON orders.user_id = users.id
            ORDER BY orders.id DESC
        `).all();

        res.json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch orders'
        });
    }
});
// Start Server
app.listen(PORT, () => {
    console.log(`ShopEasy server running at http://localhost:${PORT}`);
});
