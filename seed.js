
const db = require('./database');

// Add Categories
const insertCategory = db.prepare(`
    INSERT OR IGNORE INTO categories (name)
    VALUES (?)
`);

const categories = [
    'Electronics',
    'Fashion',
    'Home & Kitchen',
    'Books'
];

categories.forEach(category => {
    insertCategory.run(category);
});

// Add Products
const insertProduct = db.prepare(`
    INSERT INTO products
    (category_id, name, description, price, stock, image_url)
    VALUES (?, ?, ?, ?, ?, ?)
`);

const products = [
    [1, 'Wireless Headphones', 'Comfortable wireless headphones', 1499, 20, ''],
    [1, 'Smart Watch', 'Smart watch with fitness features', 1999, 15, ''],
    [2, 'Casual T-Shirt', 'Comfortable cotton T-shirt', 499, 30, ''],
    [3, 'Water Bottle', 'Reusable stainless steel bottle', 299, 25, ''],
    [4, 'Programming Book', 'Learn programming basics', 599, 10, '']
];

const count = db.prepare('SELECT COUNT(*) AS total FROM products').get();

if (count.total === 0) {
    products.forEach(product => {
        insertProduct.run(...product);
    });
}

console.log('ShopEasy Seed Data added successfully!');

db.close();
