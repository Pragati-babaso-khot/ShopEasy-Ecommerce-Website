
-- ShopEasy Seed Data

PRAGMA foreign_keys = ON;

-- Insert Categories
INSERT OR IGNORE INTO categories (name) VALUES
('Electronics'),
('Fashion'),
('Home & Kitchen'),
('Books');

-- Insert Products only when products table is empty
INSERT INTO products
(category_id, name, description, price, stock, image_url)
SELECT 1, 'Wireless Headphones',
'Comfortable wireless headphones', 1499, 20, ''
WHERE NOT EXISTS (SELECT 1 FROM products);

INSERT INTO products
(category_id, name, description, price, stock, image_url)
SELECT 1, 'Smart Watch',
'Smart watch with fitness features', 1999, 15, ''
WHERE NOT EXISTS (SELECT 1 FROM products);

INSERT INTO products
(category_id, name, description, price, stock, image_url)
SELECT 2, 'Casual T-Shirt',
'Comfortable cotton T-shirt', 499, 30, ''
WHERE NOT EXISTS (SELECT 1 FROM products);

INSERT INTO products
(category_id, name, description, price, stock, image_url)
SELECT 3, 'Water Bottle',
'Reusable stainless steel bottle', 299, 25, ''
WHERE NOT EXISTS (SELECT 1 FROM products);

INSERT INTO products
(category_id, name, description, price, stock, image_url)
SELECT 4, 'Programming Book',
'Learn programming basics', 599, 10, ''
WHERE NOT EXISTS (SELECT 1 FROM products);
