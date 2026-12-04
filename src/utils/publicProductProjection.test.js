import assert from 'node:assert/strict'
import test from 'node:test'
import { PUBLIC_PRODUCT_FIELDS, toPublicProduct } from './publicProductProjection.js'

test('projects explicit active products with storefront description and sale fields only', () => {
  const product = {
    status: 'active',
    title: 'Velvet Rose Serum',
    description: 'A lightweight daily serum.',
    category: 'skincare',
    price: 80,
    salePrice: 68,
    isOnSale: true,
    sale: '15% Off',
    rating: 4.9,
    reviews: 20,
    stock: 5,
    lowStockThreshold: 2,
    shades: ['rose'],
    weightGrams: 20,
    sku: 'INTERNAL-001',
  }

  assert.deepEqual(toPublicProduct(product), {
    status: 'active',
    title: 'Velvet Rose Serum',
    description: 'A lightweight daily serum.',
    category: 'skincare',
    price: 80,
    salePrice: 68,
    isOnSale: true,
    sale: '15% Off',
    rating: 4.9,
    reviews: 20,
  })
  assert.ok(
    Object.keys(toPublicProduct(product)).every((field) =>
      PUBLIC_PRODUCT_FIELDS.includes(field),
    ),
  )
})

test('keeps draft, archived, missing-status and unknown-status products private', () => {
  for (const product of [
    { status: 'draft', title: 'Draft' },
    { status: 'archived', title: 'Archived' },
    { title: 'Missing status' },
    { status: 'pending', title: 'Unknown status' },
    { status: 'ACTIVE', title: 'Wrong case' },
    { status: null, title: 'Null status' },
  ]) {
    assert.equal(toPublicProduct(product), null)
  }
})

test('rejects non-product values', () => {
  assert.equal(toPublicProduct(null), null)
  assert.equal(toPublicProduct('active'), null)
})
