import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiHeart, FiShoppingCart, FiTrash2 } from 'react-icons/fi'
import ResponsiveImage from '../components/common/ResponsiveImage'
import { useShopStore } from '../store/useShopStore'
import { productDisplayImage } from '../utils/productDisplayImage'
import { showAddedToCartToast } from '../utils/showAddedToCartToast'

const MERLOT = '#2B0504'
const GOLD = '#B58E5F'
const CHAMPAGNE = '#F9F7F2'

const formatRs = (value) => {
  const n = Math.round(Number(value) || 0)
  return `Rs. ${n.toLocaleString('en-PK', { maximumFractionDigits: 0 })}`
}

const WishlistPage = () => {
  const wishlist = useShopStore((s) => s.wishlist)
  const addToCart = useShopStore((s) => s.addToCart)
  const removeFromWishlist = useShopStore((s) => s.removeFromWishlist)

  const handleAddToCart = (item) => {
    const { qty: _q, cartLineId: _c, ...rest } = item
    addToCart(rest)
    showAddedToCartToast()
  }

  return (
    <div className="min-h-screen pb-16" style={{ backgroundColor: CHAMPAGNE }}>
      <section className="border-b border-[#F0EBE3] bg-[#F9F7F2] py-10 sm:py-12">
        <div className="container-lux px-4 text-center sm:text-left">
          <h1 className="font-[family-name:var(--font-display)] text-3xl text-[#2B0504] sm:text-4xl">Wishlist</h1>
          <p className="mt-2 text-sm text-[#666]">
            <Link to="/" className="hover:text-[#B58E5F]">
              Home
            </Link>
            <span className="mx-2">/</span>
            Wishlist
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="container-lux px-4">
          {wishlist.length === 0 ? (
            <div className="mx-auto max-w-md rounded-2xl border border-[#F0EBE3] bg-white px-8 py-14 text-center shadow-sm">
              <FiHeart className="mx-auto text-6xl sm:text-7xl" style={{ color: GOLD }} aria-hidden />
              <p className="mt-6 font-[family-name:var(--font-display)] text-xl text-[#2B0504] sm:text-2xl">
                Your wishlist is empty
              </p>
              <p className="mt-2 text-sm text-[#666]">Save pieces you love — they&apos;ll appear here.</p>
              <Link
                to="/shop"
                className="mt-8 inline-flex rounded-xl px-8 py-3 text-sm font-semibold tracking-wide text-white transition hover:opacity-95"
                style={{ backgroundColor: MERLOT }}
              >
                Explore Products
              </Link>
            </div>
          ) : (
            <div className="mx-auto flex max-w-[1100px] flex-col gap-10 lg:grid lg:grid-cols-[minmax(0,13fr)_minmax(0,7fr)] lg:items-start lg:gap-12">
              <div className="min-w-0">
                <h2 className="font-[family-name:var(--font-display)] text-2xl text-[#2B0504] sm:text-3xl">
                  Saved items
                  <span className="ml-2 text-base font-normal text-[#888]">({wishlist.length})</span>
                </h2>
                <ul className="mt-8 space-y-4">
                  {wishlist.map((item) => (
                    <motion.li
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex flex-col gap-4 rounded-2xl border border-[#F0EBE3] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5"
                    >
                      <Link to={`/product/${item.id}`} className="flex min-w-0 flex-1 gap-4">
                        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[#F0EBE3]">
                          <ResponsiveImage
                            src={productDisplayImage(item)}
                            alt={item.title || ''}
                            className="h-full w-full object-cover"
                            sizes="96px"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#2B0504] hover:underline">{item.title}</p>
                          <p className="mt-2 text-lg font-bold" style={{ color: GOLD }}>
                            {formatRs(item.price)}
                          </p>
                        </div>
                      </Link>
                      <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col sm:items-stretch">
                        <button
                          type="button"
                          onClick={() => handleAddToCart(item)}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white sm:flex-none"
                          style={{ backgroundColor: MERLOT }}
                        >
                          <FiShoppingCart className="h-4 w-4" />
                          Add to Cart
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromWishlist(item.id)}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 sm:flex-none"
                        >
                          <FiTrash2 className="h-4 w-4" />
                          Remove
                        </button>
                      </div>
                    </motion.li>
                  ))}
                </ul>
              </div>

              <aside className="lg:sticky lg:top-24">
                <div
                  className="rounded-2xl border bg-white p-6 shadow-sm"
                  style={{ borderColor: '#F0EBE3', borderRadius: 16 }}
                >
                  <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#2B0504]">
                    Summary
                  </h3>
                  <p className="mt-4 text-sm text-[#666]">
                    <span className="font-semibold text-[#2B0504]">{wishlist.length}</span> saved{' '}
                    {wishlist.length === 1 ? 'item' : 'items'}. Syncs to your account when you&apos;re signed in.
                  </p>
                  <Link
                    to="/shop"
                    className="mt-6 block w-full rounded-xl border-2 py-3 text-center text-sm font-semibold text-[#2B0504] transition hover:bg-[#F9F7F2]"
                    style={{ borderColor: GOLD }}
                  >
                    Continue shopping
                  </Link>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default WishlistPage
