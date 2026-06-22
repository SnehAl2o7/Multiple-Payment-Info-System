# 🛡️ PayFlow — Multiple Payment Info System

PayFlow is a secure, professional, and lightweight web application designed to store and manage multiple payment methods. Users can securely add, update, delete, and set primary options for 5 distinct payment types (Bank Accounts, Paytm, UPI, PayPal, and USDT).

All sensitive financial credentials are encrypted at-rest using AES-256-GCM and decrypted dynamically in responses.

---

## ✨ Features

- **🔐 Secure Authentication**: Token-based user authentication (Register & Login) with automatic secure session management using JWT.
- **🏦 Multiple Payment Types Support**:
  - **Bank Account**: Account number, account holder name, bank name, IFSC code, and branch name.
  - **Paytm**: Registered mobile number.
  - **UPI**: UPI ID (e.g. username@upi).
  - **PayPal**: Connected PayPal email.
  - **USDT**: Crypto wallet address and network selector (TRC20 / ERC20).
- **🔒 AES-256-GCM Encryption**: High-security encryption at-rest for all sensitive numbers, IDs, and email addresses.
- **⭐ Primary Payment Logic**: Users can designate a default "Primary" method. The app ensures there is always exactly one primary method (automatic reassignment on deletion or toggle).
- **🛡️ Administrative Management**: Role-based access control with built-in admin dashboard routes to browse and filter all system payments securely.
- **🎨 Modern Visual Design**: Sleek dark-mode aesthetic built using custom CSS, micro-interactions, layout components, and toast notifications.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, React Router v7, React Icons, Vanilla CSS (Variables-based Design System), Vite.
- **Backend**: Node.js, Express, Mongoose (MongoDB), JSON Web Tokens (JWT), `crypto` module (for encryption).
- **Production Hostings Ready**: Netlify (Frontend) & Vercel (Backend).

---

## 📂 Project Structure

```
├── client/                 # React Frontend (Vite)
│   ├── public/             # Static assets & routing redirect configs
│   └── src/
│       ├── api/            # Axios API config with JWT interceptor
│       ├── components/     # UI elements (Auth, Payment panels, Common layouts)
│       ├── context/        # React Auth Context (User, Admin status)
│       └── utils/          # Formatting & data masking utilities
│
└── server/                 # Express Backend API
    ├── config/             # DB connectivity & setup
    ├── controllers/        # Business logic controllers
    ├── middleware/         # Auth checkers & Admin authorization
    ├── models/             # Mongoose schemas & encryption hooks
    └── seeds/              # Database seed scripts
```

---

## 🚀 Local Development Setup

### 1. Prerequisites
- **Node.js** (v18+)
- **MongoDB** (Local instance or MongoDB Atlas cluster)

### 2. Backend Installation & Config
1. Navigate to the server folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on the `.env.example` template:
   ```ini
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/dbname
   JWT_SECRET=your_super_secret_jwt_key
   ENCRYPTION_KEY=64_character_hex_encryption_key
   ALLOWED_ORIGIN=http://localhost:5173
   ```
   *(Note: You can generate a 64-character hex key using node: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)*

4. **Seed the Admin User**:
   Run the database seed script to create the default administrator user:
   ```bash
   npm run seed:admin
   ```
   - **Default Admin Email**: `admin@admin.com`
   - **Default Admin Password**: `Admin@123`

5. Start the backend developer server:
   ```bash
   npm run dev
   ```

### 3. Frontend Installation & Config
1. Navigate to the client folder:
   ```bash
   cd ../client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite server:
   ```bash
   npm run dev
   ```
4. Access the site locally at `http://localhost:5173`.

---

## ☁️ Deployment Instructions

This repository is optimized for one-click serverless deployment.

### 🌐 Backend Deployment (Vercel)
The `server/` directory contains a pre-configured `vercel.json` and exports the application instance to support Vercel Serverless Functions.

1. Connect your repository to **Vercel**.
2. Select the **Root Directory** as `server` (or set up a monorepo config).
3. Set the **Framework Preset** to `Other` / `None` (Vercel automatically reads `vercel.json`).
4. Add the following **Environment Variables** in Vercel settings:
   - `MONGO_URI`: Your MongoDB Atlas URI.
   - `JWT_SECRET`: A long secure string.
   - `ENCRYPTION_KEY`: A 64-character hex string.
   - `ALLOWED_ORIGIN`: The URL of your deployed Netlify frontend (e.g. `https://payflow-app.netlify.app`).
5. Click **Deploy**. Vercel will give you a backend API URL (e.g., `https://payflow-api.vercel.app`).

### 💻 Frontend Deployment (Netlify)
The `client/` directory contains a `_redirects` file under `public/` to prevent React Router from breaking (404 errors) on browser refreshes.

1. Connect your repository to **Netlify**.
2. Select the **Base Directory** as `client`.
3. Set the **Build Command** to:
   ```bash
   npm run build
   ```
4. Set the **Publish Directory** to:
   ```
   dist
   ```
5. Add the following **Environment Variable** in Netlify settings:
   - `VITE_API_URL`: Your deployed Vercel API URL with `/api` path (e.g. `https://payflow-api.vercel.app/api`).
6. Click **Deploy**.

---

## 🔒 Security Practices & Data Encryption
- **At-Rest Encryption**: Sensitive fields (e.g., Bank Account Numbers, Paytm phone numbers, UPI IDs, PayPal emails, USDT wallet addresses) are encrypted using **AES-256-GCM** inside the database pre-save model hooks.
- **Authentication**: JWT token storage in client-side `localStorage` with Bearer headers on request interception.
- **Horizontal Privilege Escalation Protection**: The backend verifies user ownership (`req.user.id === payment.user`) on all CRUD queries before updating, fetching, or deleting data.
