import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiMinus, FiPlus, FiShoppingBag, FiTrash2 } from 'react-icons/fi'
import ResponsiveImage from '../components/common/ResponsiveImage'
import { getCartLineId, useShopStore } from '../store/useShopStore'
import { productDisplayImage } from '../utils/productDisplayImage'

const MERLOT = '#2B0504'
const GOLD = '#B58E5F'
const CHAMPAGNE = '#F9F7F2'
const FREE_SHIPPING_THRESHOLD = 2999
const SHIPPING_FLAT = 200

const formatRs = (n) =>
  `Rs. ${Math.round(Number(n) || 0).toLocaleString('en-PK', { maximumFractionDigits: 0 })}`

const listContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
}

const listItem = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
}

const CartPage = () => {
  const navigate = useNavigate()
  const cart = useShopStore((s) => s.cart)
  const removeFromCart = useShopStore((s) => s.removeFromCart)
  const updateQuantity = useShopStore((s) => s.updateQuantity)

  const [promoInput, setPromoInput] = useState('')

  const subtotal = useMemo(
    () => cart.reduce((acc, item) => acc + (Number(item.price) || 0) * (Number(item.qty) || 0), 0),
    [cart],
  )

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FLAT
  const discount = 0
  const total = subtotal + shipping - discount

  const itemCount = useMemo(() => cart.reduce((a, i) => a + (Number(i.qty) || 0), 0), [cart])

  return (
    <>
      <section className="border-b border-[#F0EBE3] bg-[#F9F7F2] py-10 sm:py-12">
        <div className="container-lux px-4">
          <h1 className="font-[family-name:var(--font-display)] text-3xl text-[#2B0504] sm:text-4xl">
            Shopping Cart
          </h1>
          <p className="mt-2 text-sm text-[#666]">
            <Link to="/" className="hover:text-[#B58E5F]">
              Home
            </Link>
            <span className="mx-2">/</span>
            Cart
          </p>
        </div>
      </section>

      <section className="bg-[#F9F7F2] py-10 sm:py-14">
        <div className="container-lux px-4">
          {cart.length === 0 ? (
            <div className="mx-auto max-w-md py-12 text-center">
              <FiShoppingBag className="mx-auto text-7xl sm:text-8xl" style={{ color: GOLD }} aria-hidden />
              <p className="mt-8 font-[family-name:var(--font-display)] text-2xl text-[#2B0504] sm:text-3xl">
                Your cart is empty
              </p>
              <p className="mt-3 text-[#666]">Discover our luxury collection</p>
              <Link
                to="/shop"
                className="mt-8 inline-flex rounded-xl px-8 py-3 text-sm font-semibold tracking-[0.12em] text-white transition hover:opacity-95"
                style={{ backgroundColor: MERLOT }}
              >
                SHOP NOW
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[minmax(0,13fr)_minmax(0,7fr)] lg:items-start lg:gap-12">
              <div className="min-w-0 lg:max-w-none">
                <h2 className="font-[family-name:var(--font-display)] text-2xl text-[#2B0504] sm:text-3xl">
                  Your Cart
                  <span className="ml-2 text-base font-normal text-[#888] sm:text-lg">
                    ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                  </span>
                </h2>

                <motion.ul
                  className="mt-8 space-y-4"
                  variants={listContainer}
                  initial="hidden"
                  animate="show"
                >
                  {cart.map((item) => {
                    const lineId = item.cartLineId ?? getCartLineId(item)
                    const qty = Number(item.qty) || 1
                    const unit = Number(item.price) || 0
                    const lineSub = unit * qty
                    const shadeBits = [item.selectedShade, item.selectedSize, item.selectedBundle].filter(
                      Boolean,
                    )

                    return (
                      <motion.li
                        key={lineId}
                        variants={listItem}
                        layout
                        className="flex gap-4 rounded-2xl border border-[#F0EBE3] bg-white p-4 shadow-sm sm:gap-5 sm:p-5"
                      >
                        <Link
                          to={`/product/${item.id}`}
                          className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#F0EBE3]"
                        >
                          <ResponsiveImage
                            src={productDisplayImage(item)}
                            alt={item.title || 'Product'}
                            className="h-full w-full object-cover"
                            sizes="80px"
                          />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <Link
                                to={`/product/${item.id}`}
                                className="font-semibold text-[#2B0504] hover:text-[#B58E5F]"
                              >
                                {item.title}
                              </Link>
                              {shadeBits.length > 0 ? (
                                <p className="mt-1 text-xs text-[#888] sm:text-sm">{shadeBits.join(' · ')}</p>
                              ) : null}
                              <p className="mt-2 text-sm font-medium" style={{ color: GOLD }}>
                                {formatRs(unit)} <span className="font-normal text-[#999]">each</span>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(lineId)}
                              className="shrink-0 rounded-lg p-2 text-[#999] transition hover:bg-red-50 hover:text-red-600"
                              aria-label="Remove item"
                            >
                              <FiTrash2 className="h-5 w-5" />
                            </button>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                            <div className="inline-flex items-center gap-0 overflow-hidden rounded-xl border border-[#E8E0D8] bg-[#FAFAFA]">
                              <motion.button
                                type="button"
                                disabled={qty <= 1}
                                whileTap={qty > 1 ? { scale: 0.92 } : undefined}
                                onClick={() => updateQuantity(lineId, qty - 1)}
                                className="px-3 py-2 text-[#2B0504] transition enabled:hover:bg-[#EFE3D3] disabled:cursor-not-allowed disabled:opacity-35"
                                aria-label="Decrease quantity"
                              >
                                <FiMinus className="h-4 w-4" />
                              </motion.button>
                              <motion.span
                                key={qty}
                                initial={{ opacity: 0.4, y: 2 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2 }}
                                className="min-w-[2.25rem] text-center text-sm font-semibold tabular-nums text-[#2B0504]"
                              >
                                {qty}
                              </motion.span>
                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.92 }}
                                onClick={() => updateQuantity(lineId, qty + 1)}
                                className="px-3 py-2 text-[#2B0504] transition hover:bg-[#EFE3D3]"
                                aria-label="Increase quantity"
                              >
                                <FiPlus className="h-4 w-4" />
                              </motion.button>
                            </div>
                            <p className="text-sm font-semibold text-[#2B0504] sm:text-base">
                              Subtotal: <span style={{ color: GOLD }}>{formatRs(lineSub)}</span>
                            </p>
                          </div>
                        </div>
                      </motion.li>
                    )
                  })}
                </motion.ul>
              </div>

              <aside className="lg:sticky lg:top-28">
                <div
                  className="rounded-2xl border bg-white p-6 shadow-sm"
                  style={{ borderColor: '#F0EBE3', borderRadius: 16, padding: 24 }}
                >
                  <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#2B0504] sm:text-2xl">
                    Order Summary
                  </h3>

                  <dl className="mt-6 space-y-3 text-sm sm:text-[15px]">
                    <div className="flex justify-between gap-4 text-[#555]">
                      <dt>Subtotal</dt>
                      <dd className="font-medium text-[#2B0504]">{formatRs(subtotal)}</dd>
                    </div>
                    <div className="flex justify-between gap-4 text-[#555]">
                      <dt>Shipping</dt>
                      <dd>
                        {shipping === 0 && subtotal > 0 ? (
                          <span className="font-semibold text-emerald-600">FREE</span>
                        ) : subtotal === 0 ? (
                          <span className="text-[#999]">—</span>
                        ) : (
                          <span className="font-medium text-[#2B0504]">{formatRs(SHIPPING_FLAT)}</span>
                        )}
                      </dd>
                    </div>
                    {subtotal > 0 && subtotal < FREE_SHIPPING_THRESHOLD ? (
                      <p className="text-xs text-[#888]">
                        Add {formatRs(FREE_SHIPPING_THRESHOLD - subtotal)} more for free shipping (over{' '}
                        {formatRs(FREE_SHIPPING_THRESHOLD)}).
                      </p>
                    ) : null}
                    <div className="flex justify-between gap-4 text-[#555]">
                      <dt>Discount</dt>
                      <dd className="font-medium text-[#2B0504]">{formatRs(discount)}</dd>
                    </div>
                  </dl>

                  <div className="my-5 border-t border-[#F0EBE3]" />

                  <div className="flex justify-between gap-4">
                    <span className="text-base font-semibold text-[#2B0504] sm:text-lg">Total</span>
                    <span className="font-[family-name:var(--font-display)] text-xl font-bold text-[#2B0504] sm:text-2xl">
                      {formatRs(total)}
                    </span>
                  </div>

                  <div className="mt-6 flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Promo code"
                      className="min-w-0 flex-1 rounded-xl border border-[#E8E0D8] bg-[#FAFAFA] px-4 py-3 text-sm outline-none transition focus:border-[#B58E5F]"
                    />
                    <button
                      type="button"
                      className="shrink-0 rounded-xl border border-[#B58E5F] bg-[#F9F7F2] px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#2B0504] transition hover:bg-[#EFE3D3]"
                    >
                      Apply
                    </button>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => navigate('/checkout')}
                    className="mt-6 w-full rounded-xl py-4 text-[13px] font-semibold uppercase tracking-[0.15em] shadow-md transition hover:shadow-lg"
                    style={{ backgroundColor: MERLOT, color: CHAMPAGNE }}
                  >
                    Proceed to Checkout
                  </motion.button>

                  <div className="mt-5 text-center">
                    <Link to="/shop" className="text-sm font-semibold hover:underline" style={{ color: GOLD }}>
                      Continue Shopping
                    </Link>
                  </div>

                  <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 border-t border-[#F0EBE3] pt-6 text-center text-xs text-[#555] sm:text-sm">
                    <span>Secure Checkout</span>
                    <span>Free Returns</span>
                    <span>Authentic Products</span>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export default CartPage
