import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useShopStore } from '../../store/useShopStore'
import { showAddedToCartToast } from '../../utils/showAddedToCartToast'
import { productDisplayImage } from '../../utils/productDisplayImage'

const formatRs = (value) => {
  const n = Math.round(Number(value) || 0)
  return `Rs. ${n.toLocaleString('en-PK', { maximumFractionDigits: 0 })}`
}

const QuickViewModal = () => {
  const product = useShopStore((s) => s.quickViewProduct)
  const closeQuickView = useShopStore((s) => s.closeQuickView)
  const addToCart = useShopStore((s) => s.addToCart)
  const [added, setAdded] = useState(false)

  const handleAddToCart = (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (!product) return
    addToCart(product)
    showAddedToCartToast()
    setAdded(true)
    setTimeout(() => {
      setAdded(false)
      closeQuickView()
    }, 350)
  }

  return (
    <AnimatePresence>
      {product && (
        <motion.div className="fixed inset-0 z-[80] grid place-items-center bg-black/50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeQuickView}>
          <motion.div className="w-full max-w-2xl rounded-2xl bg-[#f9f7f2] p-6" initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={(e) => e.stopPropagation()}>
            <div className="grid gap-6 md:grid-cols-2">
              <img
                src={productDisplayImage(product)}
                alt={product.title}
                className="aspect-[4/5] w-full rounded-xl object-cover md:aspect-auto md:h-72"
              />
              <div className="space-y-4">
                <h3 className="font-display text-2xl leading-tight sm:text-3xl">{product.title}</h3>
                <p className="text-[#5d5d5d]">A couture-grade formula designed for luminous performance and skin-first comfort.</p>
                <p className="text-2xl font-semibold text-[#2b0504]">{formatRs(product.price)}</p>
                <button onClick={handleAddToCart} className="rounded-xl bg-[#2b0504] px-5 py-3 text-white transition hover:bg-[#3d0f0d]">
                  {added ? 'Added to Cart' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default QuickViewModal
