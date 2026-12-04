import { useState } from 'react'
import { FiEye, FiHeart, FiShoppingCart, FiStar } from 'react-icons/fi'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useShopStore } from '../../store/useShopStore'
import { showAddedToCartToast } from '../../utils/showAddedToCartToast'
import ResponsiveImage from './ResponsiveImage'
import { productDisplayImage } from '../../utils/productDisplayImage'
import { scrollToTopInstant } from '../../utils/scrollToTop'
import { WISHLIST_HEART_ACTIVE_CLASS } from '../../config/brand'

const formatRs = (value) => {
  const n = Math.round(Number(value) || 0)
  return `Rs. ${n.toLocaleString('en-PK', { maximumFractionDigits: 0 })}`
}

const ProductCard = ({ product }) => {
  const addToCart = useShopStore((s) => s.addToCart)
  const toggleWishlist = useShopStore((s) => s.toggleWishlist)
  const openQuickView = useShopStore((s) => s.openQuickView)
  const isWishlisted = useShopStore((s) => s.wishlist.some((item) => String(item.id) === String(product.id)))
  const [added, setAdded] = useState(false)

  const handleWishlist = (e) => {
    e.preventDefault()
    e.stopPropagation()
    toggleWishlist(product)
  }

  const handleQuickView = (e) => {
    e.preventDefault()
    e.stopPropagation()
    openQuickView(product)
  }

  const handleAddToCart = () => {
    addToCart(product)
    showAddedToCartToast()
    setAdded(true)
    setTimeout(() => setAdded(false), 700)
  }

  return (
    <motion.article whileHover={{ y: -5 }} className="rounded-2xl border border-[#e5d8c8] bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
      <Link to={`/product/${product.id}`} className="block" onClick={scrollToTopInstant}>
        <div className="group relative overflow-hidden rounded-2xl">
          {product.sale && <span className="absolute left-3 top-3 z-10 rounded-full bg-[#2b0504] px-3 py-1 text-xs text-white">{product.sale}</span>}
          <ResponsiveImage
            src={productDisplayImage(product)}
            alt={product.title}
            className="h-72 w-full transition duration-500 group-hover:scale-105"
            sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw"
          />
          <div className="absolute right-3 top-3 flex flex-col gap-2">
            <motion.button
              type="button"
              onClick={handleWishlist}
              whileTap={{ scale: 0.88 }}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className="rounded-full bg-white/95 p-2 shadow-sm ring-1 ring-black/5 transition hover:bg-white"
            >
              <FiHeart
                className={`transition-colors ${isWishlisted ? WISHLIST_HEART_ACTIVE_CLASS : 'text-[#2b0504]'}`}
                strokeWidth={isWishlisted ? 0 : 1.75}
              />
            </motion.button>
            <button
              type="button"
              onClick={handleQuickView}
              aria-label="Quick view"
              className="rounded-full bg-white p-2"
            >
              <FiEye />
            </button>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <h3 className="font-medium">{product.title}</h3>
          <div className="flex items-center justify-between text-sm text-[#5f5f5f]">
            <span className="flex items-center gap-1"><FiStar className="text-[#b58e5f]" /> {product.rating} ({product.reviews})</span>
            <span className="font-semibold text-[#2b0504]">{formatRs(product.price)}</span>
          </div>
        </div>
      </Link>
      <button
        type="button"
        onClick={handleAddToCart}
        className="mt-4 w-full rounded-xl border border-[#b58e5f] bg-[#2b0504] px-4 py-3 text-sm text-white transition hover:shadow-[0_10px_30px_rgba(181,142,95,0.3)]"
      >
        <span className="inline-flex items-center gap-2">
          <FiShoppingCart /> {added ? 'Added' : 'Add to Cart'}
        </span>
      </button>
      <Link
        to={`/product/${product.id}`}
        className="mt-3 inline-block text-sm text-[#2b0504] underline"
        onClick={scrollToTopInstant}
      >
        View Details
      </Link>
    </motion.article>
  )
}

export default ProductCard
