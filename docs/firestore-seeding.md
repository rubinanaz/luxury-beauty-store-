# Firestore Seeding Guide

This project includes a one-command seeder for:

- `products`
- `categories`
- `testimonials`

Data source: `src/data/products.js`

## 1) Prepare credentials

1. In Firebase Console, create a service account key JSON.
2. Save it in the project root (example: `service-account.json`).
3. Copy `.env.example` to `.env` and fill:

```bash
FIREBASE_ADMIN_PROJECT_ID=your_project_id
FIREBASE_SERVICE_ACCOUNT_PATH=./service-account.json
```

## 2) Run seeding

```bash
npm run seed:firestore
```

Expected output:

- count of seeded `products`
- count of seeded `categories`
- count of seeded `testimonials`

## 3) Reset then reseed

Use this when you want to clear these three collections and repopulate them:

```bash
npm run seed:firestore:reset
```

This command only clears:

- `products`
- `categories`
- `testimonials`

## Notes

- Seeding is **idempotent**: it upserts documents by `id`.
- Existing docs with matching IDs are merged and updated.
- Do not commit `service-account.json` to version control.
