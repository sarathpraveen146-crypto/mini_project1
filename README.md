# TradeBridge – Role-Based B2B E-Commerce Platform

MERN stack (MongoDB, Express 5, React 19 + Vite, Node.js) B2B wholesale marketplace with Admin, Seller, and Buyer portals.

## Prerequisites
- Node.js & npm
- MongoDB (local service on `mongodb://127.0.0.1:27017/tradebridge` or MongoDB Atlas URI in `backend/.env`)

## Setup & Run in VS Code Terminal

1. **Install dependencies**
   ```bash
   npm --prefix backend install
   npm --prefix ecommerce-frontend install
   ```

2. **Seed demo data (29 products, 6 sellers, 5 buyers, 1 admin)**
   ```bash
   npm --prefix backend run seed-demo
   ```

3. **Start Backend (Port 5000)**
   ```bash
   npm --prefix backend start
   ```

4. **Start Frontend (Port 5173)**
   ```bash
   npm --prefix ecommerce-frontend run dev
   ```

5. **Open in Browser**: `http://localhost:5173`

## Demo Accounts (Password: `password123`)
- **Buyer**: `buyer@demo.local`
- **Seller**: `seller@demo.local`
- **Admin**: `admin@demo.local`
