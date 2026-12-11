# ShopEasy – E-Commerce Website

## Project Overview
ShopEasy is a full-stack e-commerce web application that allows customers to browse products, manage their shopping cart, place orders, and view their order history. It also provides an admin dashboard to manage products, customers, and orders.

## Technologies Used
- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** SQLite
- **Authentication:** JSON Web Token (JWT)
- **Password Security:** bcrypt

## Main Features

### Customer Features
- User Registration and Login
- Secure Authentication
- Browse Products
- Search Products
- Filter Products by Category
- Add Products to Cart
- Update and Remove Cart Items
- Place Orders
- View My Orders
- View Order Details

### Admin Features
- Admin Dashboard
- Add New Products
- Edit Existing Products
- Delete Products
- View All Orders
- View Registered Customers

## Project Folder Structure
- `index.html` – Main website page
- `style.css` – Website styling
- `script.js` – Frontend functionality
- `server.js` – Express backend server
- `database.js` – Database connection and tables
- `authMiddleware.js` – Authentication and authorization
- `seed.js` – Initial sample data
- `makeAdmin.js` – Admin account setup
- `package.json` – Project dependencies
- `package-lock.json` – Dependency lock file
- `shopeasy.db` – SQLite database

## How to Run the Project

1. Install Node.js.
2. Open the project folder in VS Code.
3. Open the terminal.
4. Install dependencies:

   `npm install`

5. Start the server:

   `node server.js`

6. Open the browser and visit:

   `http://localhost:3000`

## Database
ShopEasy uses SQLite to store user accounts, product details, cart items, and order information.

## Project Purpose
This project was developed as part of the ACMEGRADE Web Development Internship to gain practical experience in full-stack web development.

## Developed Using
Node.js, Express.js, SQLite, HTML, CSS and JavaScript.
4