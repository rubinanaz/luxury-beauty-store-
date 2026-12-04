export const PUBLIC_PRODUCT_FIELDS = Object.freeze([
  'title',
  'name',
  'description',
  'category',
  'price',
  'salePrice',
  'isOnSale',
  'rating',
  'reviews',
  'sale',
  'image',
  'images',
  'mainImage',
  'status',
  'isBestSeller',
])

export function toPublicProduct(product) {
  if (!product || typeof product !== 'object') return null

  if (
    !Object.prototype.hasOwnProperty.call(product, 'status') ||
    product.status !== 'active'
  ) {
    return null
  }

  const projection = { status: 'active' }
  for (const field of PUBLIC_PRODUCT_FIELDS) {
    if (
      field !== 'status' &&
      Object.prototype.hasOwnProperty.call(product, field)
    ) {
      projection[field] = product[field]
    }
  }
  return projection
}
