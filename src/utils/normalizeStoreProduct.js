import { normalizeCategorySlug } from './normalizeCategorySlug'

/** Storefront-visible product row from Firestore `products` collection. */
export function normalizeStoreProduct(id, data = {}) {
  const images = Array.isArray(data.images) ? data.images.filter(Boolean) : []
  const primaryImage =
    data.mainImage ||
    data.mainimage ||
    data.image ||
    images[0] ||
    ''
  const title = String(data.title || data.name || 'Untitled').trim()
  const price = Number(data.price) || 0
  const salePrice = Number(data.salePrice)

  return {
    ...data,
    id,
    title,
    name: data.name || title,
    image: primaryImage,
    mainImage: primaryImage,
    images: images.length ? images : primaryImage ? [primaryImage] : [],
    price,
    salePrice: Number.isFinite(salePrice) ? salePrice : price,
    category: normalizeCategorySlug(data.category || 'skincare'),
    rating: data.rating ?? 4.8,
    reviews: data.reviews ?? 0,
  }
}

export function isStorefrontProduct(product) {
  return String(product?.status || 'active').toLowerCase() !== 'draft'
}

export function productTitle(product) {
  return product?.title || product?.name || 'Untitled'
}
