/** Primary URL for shop cards / PDP / blog — always prefers admin `mainImage`. */
export function productDisplayImage(product) {
  if (!product) return ''
  const images = Array.isArray(product.images) ? product.images.filter(Boolean) : []
  return (
    product.mainImage ||
    product.mainimage ||
    product.image ||
    images[0] ||
    ''
  )
}
