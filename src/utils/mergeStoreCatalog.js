import { products as seedProducts } from '../data/products'
import { isStorefrontProduct } from './normalizeStoreProduct'

/**
 * Admin (Firestore) products first; add seed catalog items not replaced by same id.
 * So Shop + category pages always show skincare/makeup/etc. until you publish your own in that category.
 */
export function mergeStoreCatalog(firestoreProducts = []) {
  const fromDb = firestoreProducts.filter(isStorefrontProduct)
  const dbIds = new Set(fromDb.map((p) => String(p.id)))
  const seedExtras = seedProducts.filter(
    (p) => isStorefrontProduct(p) && !dbIds.has(String(p.id)),
  )
  const merged = [...fromDb, ...seedExtras]
  return merged.length ? merged : seedProducts.filter(isStorefrontProduct)
}
