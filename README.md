# ARUVAPETTI – Premium E-Commerce Platform

**Tagline:** *Traditional Craftsmanship. Modern Shopping.*

Full-stack bilingual (**தமிழ் / English**) e-commerce platform for a traditional Tamil Nadu manufacturing business specializing exclusively in four core product categories:

1. **Aruvapetti (அருவாப்பெட்டி)**
2. **Palakathi (பாளைக்கத்தி)**
3. **Aruval Kathi (அருவாள் கத்தி)**
4. **Belts (பெல்ட்கள்)**

---

## Project Folder Structure

```text
aruvapetti-ecommerce/
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       ├── styles/
│       └── utils/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   └── server.js
├── .env.example
├── .gitignore
└── README.md
```

---

## Installation & Execution

### 1. Environment Variables
Review `.env.example` and configure `backend/.env` and `frontend/.env`.

### 2. Install Dependencies
```bash
cd aruvapetti-ecommerce/backend
npm install

cd ../frontend
npm install
```

### 3. Seed the Four Official Product Categories
> **Demo Data Note:** Seeded product prices are marked `isDemoPrice: true` ("Demo Price") and no dimensions or fake specifications are invented. Update real prices, upload your own workshop photographs, and manage specifications anytime via **Admin Dashboard → Products & Pricing**.

```bash
cd aruvapetti-ecommerce/backend
npm run seed
```

Default seeded credentials (from `backend/.env`):
- **Admin Dashboard (`/admin/login`):** `admin@aruvapetti.com` / `ChangeMeAdmin@123`
- **Demo Customer (`/login`):** `customer@aruvapetti.com` / `Customer@123`

### 4. Run Backend & Frontend
```bash
# Terminal 1 (API on http://localhost:5000)
cd aruvapetti-ecommerce/backend
npm run dev

# Terminal 2 (Frontend on http://localhost:5173)
cd aruvapetti-ecommerce/frontend
npm run dev
```

---

## Key Features Implemented

- **Bilingual Support (தமிழ் / English):** Persistent language toggle across navigation, hero, product cards, sections, and footer.
- **18+ Customer Pages:** Home, Our Products, Product Details, About Us, Manufacturing Process, Product Gallery, Customer Reviews, Contact Us, Wholesale Enquiry, Login, Register, Forgot/Reset Password, My Account, My Orders, Shopping Cart, Checkout, Order Confirmation, Order Tracking, Privacy Policy, and Terms & Conditions.
- **Persisted Cart & Server-Verified Checkout:** Guest carts persist in `localStorage` and automatically sync with MongoDB (`/api/cart`) on login. Checkout validates prices & inventory server-side and supports COD, UPI, and Test-Mode Online Payment with mandatory HMAC signature verification (`/api/payments/create` and `/api/payments/verify`).
- **Admin Dashboard:** Overview KPIs (Total Products, Total Orders, Pending, Completed, Customers, Revenue, Wholesale Enquiries, Low Stock), Product Management (with image upload & enable/disable), Order Management (with status updates & downloadable HTML invoice), Customer Order History, Wholesale Enquiries, Review Moderation, Contact Inbox, and Website Settings.

---

## GitHub & Cloud Deployment Guide

### 1. Push to GitHub
```bash
cd aruvapetti-ecommerce
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
git push -u origin main
```

### 2. Deploy Database (MongoDB Atlas)
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Copy the connection string (`MONGO_URI`) and allow network access (`0.0.0.0/0`) for your backend host.

### 3. Deploy Backend (Render)
1. Connect your GitHub repository on [Render](https://render.com) (using `render.yaml` Blueprint or a Web Service with Root Directory `backend`).
2. Set environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your deployed frontend URL), `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
3. Once deployed, run `npm run seed` from Render's Shell (or locally pointing `MONGO_URI` to Atlas) to initialize the 4 official categories and admin account.

### 4. Deploy Frontend (Vercel or Netlify)
1. Import the GitHub repository into [Vercel](https://vercel.com) or [Netlify](https://netlify.com) with Root Directory `frontend`.
2. Build Command: `npm run build` | Output Directory: `dist` (SPA rewrites are preconfigured in `frontend/vercel.json` and `frontend/netlify.toml`).
3. Set environment variable: `VITE_API_URL=https://<your-backend-domain>/api`.

### 5. Single-Command Full-Stack Deployment on Fly.io
This project includes a production `Dockerfile` and `fly.toml` (region `sin` / Singapore, port `8080`, health check `/api/health`) that serves both the React frontend and Express API from one Fly.io app:

```powershell
# 1. Install Fly CLI (if not installed) & sign in
irm https://fly.io/install.ps1 | iex
fly auth login

# 2. Launch & configure secrets (replace with your MongoDB Atlas URI & strong JWT secret)
cd aruvapetti-ecommerce
fly launch --no-deploy --copy-config
fly secrets set MONGO_URI="mongodb+srv://<user>:<pass>@cluster.mongodb.net/aruvapetti_ecommerce" JWT_SECRET="replace_with_strong_secret" CLIENT_URL="https://aruvapetti-ecommerce.fly.dev"

# 3. Deploy live
fly deploy

# 4. Seed the 4 categories & admin account on your deployed Fly.io machine
fly ssh console -C "node /app/backend/utils/seed.js"
```
