# Shopease-backend || E-Commerce Backend API

A RESTful backend API for an e-commerce application built with Node.js, Express, and MongoDB. It includes JWT authentication, product management, shopping cart functionality, and order management.

---

## Features

- JWT Authentication & Authorization
- Password Hashing with bcrypt
- User Registration & Login
- Product CRUD Operations
- Shopping Cart Management
- Order Placement
- Protected Routes
- Centralized Error Handling
- MongoDB with Mongoose ODM

---

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt

---

## Installation

```bash
git clone https://github.com/your-username/ecommerce-backend.git

cd ecommerce-backend

npm install

npm run dev
```

---

## Environment Variables

Create a `.env` file in the project root.

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=30d
```

---

## API Endpoints

### Authentication

| Method | Endpoint |
|--------|----------|
| POST | /api/auth/register |
| POST | /api/auth/login |

### Products

| Method | Endpoint |
|--------|----------|
| GET | /api/products |
| POST | /api/products |

### Cart

| Method | Endpoint |
|--------|----------|
| GET | /api/cart |
| POST | /api/cart |

### Orders

| Method | Endpoint |
|--------|----------|
| GET | /api/orders |
| POST | /api/orders |

---

## Project Structure

```
src/
├── controllers/
├── middleware/
├── models/
├── routes/
├── utils/
├── app.js
└── server.js
```

---

## Future Improvements

- Stripe Payment Integration
- Product Image Uploads
- Admin Dashboard
- Pagination
- Product Search & Filtering
- API Documentation (Swagger)
- Unit & Integration Testing

---

## License

This project is licensed under the MIT License.