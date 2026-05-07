# 🛒 ShopNow — E-Commerce Store
### CodeAlpha Full Stack Internship — Task 1

A full-stack e-commerce web application with product listings, shopping cart, user authentication, and order management.

---

## 🚀 Features
- **Product Listings** with search, filter by category, and sort
- **Product Detail Page** with reviews and ratings
- **Shopping Cart** (add, update, remove items)
- **User Registration & Login** (JWT auth)
- **Order Placement** with shipping address
- **My Orders** page with order status tracking
- **Admin** product management (CRUD)

## 🛠 Tech Stack
| Layer | Tech |
|-------|------|
| Frontend | HTML, CSS, JavaScript (Vanilla) |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) + bcrypt |

## 📁 Project Structure
```
CodeAlpha_EcommerceStore/
├── backend/
│   ├── models/        → User, Product, Order schemas
│   ├── routes/        → auth, products, cart, orders
│   ├── middleware/    → JWT auth middleware
│   └── server.js      → Express app entry point
├── frontend/
│   ├── index.html     → Single Page Application
│   ├── css/style.css  → All styles
│   └── js/app.js      → All frontend logic
├── .env.example
└── package.json
```

## ⚙️ Setup & Run

### Prerequisites
- Node.js (v16+)
- MongoDB (running locally or MongoDB Atlas URI)

### Steps
```bash
# 1. Clone and navigate
cd CodeAlpha_EcommerceStore

# 2. Install dependencies
npm install

# 3. Setup environment
cp .env.example .env
# Edit .env with your MongoDB URI and secrets

# 4. Start server
npm run dev      # development (nodemon)
npm start        # production

# 5. Open in browser
# http://localhost:5000
```

## 🔑 API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/products | Get all products |
| GET | /api/products/:id | Product detail |
| POST | /api/cart/add | Add to cart |
| GET | /api/orders/my | My orders |
| POST | /api/orders | Place order |

---
*Built by [Your Name] — CodeAlpha Full Stack Internship 2024*
