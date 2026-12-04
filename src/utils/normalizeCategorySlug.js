/** Canonical category ids used in URLs (`/shop/skincare`) and admin. */
const CATEGORY_ALIASES = {
  skincare: ['skincare', 'skin-care', 'skin'],
  makeup: ['makeup', 'make-up'],
  lipsticks: ['lipsticks', 'lips', 'lip'],
  fragrances: ['fragrances', 'fragrance', 'perfume'],
  haircare: ['haircare', 'hair-care', 'hair'],
  eyes: ['eyes', 'eye'],
  face: ['face'],
}

/** Match `/shop/:category` URLs with Firestore `category` values (any casing). */
export function normalizeCategorySlug(value) {
  const slug = String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')

  for (const [canonical, aliases] of Object.entries(CATEGORY_ALIASES)) {
    if (slug === canonical || aliases.includes(slug)) return canonical
  }
  return slug
}

/** True when product belongs to the category slug from the URL. */
export function productMatchesCategory(product, categorySlug, categoryList = []) {
  const slug = normalizeCategorySlug(categorySlug)
  if (!slug) return true

  const productCat = normalizeCategorySlug(product?.category)
  if (productCat === slug) return true

  const meta = categoryList.find((c) => normalizeCategorySlug(c.id) === slug)
  if (meta && normalizeCategorySlug(meta.name) === productCat) return true

  return false
}
