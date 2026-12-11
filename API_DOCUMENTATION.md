
# ShopEasy - API Documentation

## 1. Introduction
ShopEasy uses REST APIs to connect the frontend
with the backend server.

Base URL: http://localhost:3000

## 2. Public APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Check server status |
| GET | /api/products | Get all active products |
| GET | /api/products/search?q=value | Search products |
| GET | /api/products/category/:categoryName | Filter by category |
| GET | /api/products/:id | Get product details |
| POST | /api/register | Register new user |
| POST | /api/login | Login user |

## 3. Customer APIs

Authentication: Bearer JWT Token

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/profile | Get user profile |
| POST | /api/cart | Add item to cart |
| GET | /api/cart | View cart |
| PUT | /api/cart/:id | Update cart quantity |
| DELETE | /api/cart/:id | Remove cart item |
| POST | /api/orders | Place an order |
| GET | /api/orders | View order history |
| GET | /api/orders/:id | View order details |

## 4. Admin APIs

Authentication: Bearer JWT Token
Authorization: Admin role required

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/admin/products | Add product |
| PUT | /api/admin/products/:id | Update product |
| DELETE | /api/admin/products/:id | Delete product |
| GET | /api/admin/users | View all users |
| GET | /api/admin/orders | View all orders |

## 5. Authentication
- User login generates a JWT token.
- Token validity is 1 hour.
- Protected APIs require a valid token.
- Admin APIs require admin authorization.

## 6. Response Format
APIs return JSON responses containing:
- success
- message
- data (where applicable)

## 7. Technologies
- Node.js
- Express.js
- SQLite
- JSON Web Token (JWT)
