# Luxury Beauty Store – React & Firebase E-commerce

A premium beauty and skincare e-commerce store with a full shopping experience, customer accounts and an admin dashboard. Built with **React 19**, **Firebase** and **Tailwind CSS**.

🔗 **Live Demo:** [rubinaluxurybeauty.web.app](https://rubinaluxurybeauty.web.app)

---

## ✨ Features

### For customers
- 🛍️ Product catalog with categories, sale prices and best sellers
- 🔍 Detailed product pages with ratings and verified reviews
- 🛒 Cart, wishlist and checkout flow
- 👤 Account sign up, login and order history
- 🔁 Return and refund requests
- 💬 Beauty consultation booking and contact form
- 📝 Blog, FAQ and legal pages

### For admins
- 📦 Product, category and blog management
- 📋 Order status updates with customer notifications
- ✅ Review moderation (approve or reject)
- 📨 Manage consultations, inquiries and return requests

### Security
- 🔐 Role-based access using Firebase custom claims for admins
- 🛡️ Strict Firestore and Storage rules with field-level validation
- 🔑 All secrets kept in `.env`, never committed

## 🛠️ Tech Stack

| Category  | Technology                                 |
|-----------|--------------------------------------------|
| Frontend  | React 19, React Router 7, JavaScript       |
| Styling   | Tailwind CSS 4                             |
| Build     | Vite                                       |
| Backend   | Firebase Authentication, Firestore, Storage |
| Hosting   | Firebase Hosting                           |

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/rubinanaz/luxury-beauty-store.git
cd luxury-beauty-store
```

### 2. Install dependencies

```bash
npm install
```

### 3. Add environment variables

Copy `.env.example` to `.env` and fill in your Firebase project config.

### 4. Run locally

```bash
npm run dev
```

### 5. Set up an admin account

After deploying the Firestore and Storage rules, give your account admin access:

```bash
npm run admin:set-claim -- your@email.com
```

### 6. Build and deploy

```bash
npm run build
firebase deploy
```

## 📁 Project Structure

```
src/
├── components/   # Shop, product, blog, admin and shared UI
├── pages/        # Store, account, checkout and admin pages
├── services/     # Firestore read/write helpers
└── assets/       # Images and icons
scripts/          # Firestore seeding and admin setup scripts
```

## 📄 License

This project is available for portfolio and learning purposes.
