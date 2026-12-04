import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import ResponsiveImage from '../components/common/ResponsiveImage'
import { useAuth } from '../context/AuthContext'
import { getCartLineId, useShopStore } from '../store/useShopStore'
import { productDisplayImage } from '../utils/productDisplayImage'

const MERLOT = '#2B0504'
const GOLD = '#B58E5F'
const CHAMPAGNE = '#F9F7F2'
const BORDER = '#F0EBE3'
const FREE_SHIPPING_THRESHOLD = 2999
const SHIPPING_FLAT = 200

const PROVINCES = ['Punjab', 'Sindh', 'KPK', 'Balochistan', 'AJK', 'Gilgit Baltistan']

const formatRs = (n) =>
  `Rs. ${Math.round(Number(n) || 0).toLocaleString('en-PK', { maximumFractionDigits: 0 })}`

const inputCls =
  'w-full rounded-xl border border-[#E8E0D8] bg-white px-4 py-3 text-[15px] text-[#1A1A1A] outline-none transition placeholder:text-[#999] focus:border-[#B58E5F] focus:shadow-[0_0_0_4px_rgba(181,142,95,0.12)]'

const labelCls = 'mb-2 block text-[11px] font-medium uppercase tracking-[0.08em] text-[#555]'

/** Storefront checkout — test-only payment (replace with real methods + rules when going live). */
const paymentOptions = [
  {
    id: 'test',
    title: 'Test payment',
    icon: '🧪',
    subtitle: 'Simulated payment for development / QA — no real charge.',
    detail: 'No payment or order is submitted by this checkout.',
  },
]

const Checkout = () => {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const cart = useShopStore((s) => s.cart)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [street, setStreet] = useState('')
  const [city, setCity] = useState('')
  const [province, setProvince] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [payment, setPayment] = useState('test')

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      navigate('/login', { replace: true, state: { from: '/checkout' } })
    }
  }, [user, authLoading, navigate])

  useEffect(() => {
    if (authLoading || !user) return
    if (cart.length === 0) {
      navigate('/cart', { replace: true })
    }
  }, [cart.length, authLoading, user, navigate])

  useEffect(() => {
    if (!user) return
    setEmail((prev) => (prev ? prev : user.email || ''))
    setName((prev) => (prev ? prev : (user.displayName || '').trim()))
  }, [user?.uid])

  const subtotal = useMemo(
    () => cart.reduce((acc, item) => acc + (Number(item.price) || 0) * (Number(item.qty) || 0), 0),
    [cart],
  )
  const shipping = subtotal > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT
  const total = subtotal + shipping

  if (authLoading || !user || cart.length === 0) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#F9F7F2] px-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#B58E5F] border-t-transparent" aria-hidden />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F9F7F2] pb-16 pt-8 sm:pt-12">
      <div className="container-lux px-4">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-3xl text-[#2B0504] sm:text-4xl">
              Checkout
            </h1>
            <p className="mt-2 text-sm text-[#666]">
              <Link to="/" className="hover:text-[#B58E5F]">
                Home
              </Link>
              <span className="mx-2">/</span>
              <Link to="/cart" className="hover:text-[#B58E5F]">
                Cart
              </Link>
              <span className="mx-2">/</span>
              Checkout
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[3fr_2fr] lg:items-start lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="min-w-0 space-y-10"
          >
            <section className="rounded-2xl border bg-white p-6 shadow-sm sm:p-8" style={{ borderColor: BORDER }}>
              <h2 className="font-[family-name:var(--font-display)] text-xl text-[#2B0504]">
                Contact information
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-1">
                <div>
                  <label htmlFor="co-name" className={labelCls}>
                    Full name
                  </label>
                  <input
                    id="co-name"
                    className={inputCls}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                  />
                </div>
                <div>
                  <label htmlFor="co-email" className={labelCls}>
                    Email
                  </label>
                  <input
                    id="co-email"
                    type="email"
                    className={inputCls}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </div>
                <div>
                  <label htmlFor="co-phone" className={labelCls}>
                    Phone number
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    className={inputCls}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    autoComplete="tel"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border bg-white p-6 shadow-sm sm:p-8" style={{ borderColor: BORDER }}>
              <h2 className="font-[family-name:var(--font-display)] text-xl text-[#2B0504]">
                Delivery address
              </h2>
              <div className="mt-6 grid gap-4">
                <div>
                  <label htmlFor="co-street" className={labelCls}>
                    Street address
                  </label>
                  <input
                    id="co-street"
                    className={inputCls}
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    autoComplete="street-address"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="co-city" className={labelCls}>
                      City
                    </label>
                    <input
                      id="co-city"
                      className={inputCls}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      autoComplete="address-level2"
                    />
                  </div>
                  <div>
                    <label htmlFor="co-province" className={labelCls}>
                      Province
                    </label>
                    <select
                      id="co-province"
                      className={inputCls}
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                    >
                      <option value="">Select province</option>
                      {PROVINCES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="sm:max-w-xs">
                  <label htmlFor="co-postal" className={labelCls}>
                    Postal code
                  </label>
                  <input
                    id="co-postal"
                    className={inputCls}
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    autoComplete="postal-code"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border bg-white p-6 shadow-sm sm:p-8" style={{ borderColor: BORDER }}>
              <h2 className="font-[family-name:var(--font-display)] text-xl text-[#2B0504]">
                Payment method
              </h2>
              <div className="mt-6 grid gap-3">
                {paymentOptions.map((opt) => {
                  const selected = payment === opt.id
                  return (
                    <label
                      key={opt.id}
                      className={`cursor-pointer rounded-xl border-2 p-4 transition ${
                        selected ? 'shadow-sm' : 'border-[#E8E0D8] bg-white hover:border-[#dcc4a4]'
                      }`}
                      style={
                        selected
                          ? {
                              borderColor: GOLD,
                              backgroundColor: 'rgba(181, 142, 95, 0.12)',
                            }
                          : undefined
                      }
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="payment"
                          value={opt.id}
                          checked={selected}
                          onChange={() => setPayment(opt.id)}
                          className="mt-1 accent-[#B58E5F]"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="text-lg" aria-hidden>
                            {opt.icon}
                          </span>{' '}
                          <span className="font-semibold text-[#2B0504]">{opt.title}</span>
                          <p className="mt-1 text-sm text-[#666]">{opt.subtitle}</p>
                          {selected && opt.detail ? (
                            <p className="mt-2 text-sm font-medium text-[#2B0504]">{opt.detail}</p>
                          ) : null}
                        </div>
                      </div>
                    </label>
                  )
                })}
              </div>
            </section>
          </motion.div>

          <motion.aside
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="lg:sticky lg:top-24"
          >
            <div
              className="rounded-2xl border bg-white p-6 shadow-sm sm:p-8"
              style={{ borderColor: BORDER, borderRadius: 16 }}
            >
              <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#2B0504] sm:text-2xl">
                Order summary
              </h2>
              <p className="mt-2 text-xs text-[#888]">
                Prices and stock shown here are estimates and are not used to create an order.
              </p>

              <ul className="mt-6 max-h-[min(50vh,420px)] space-y-4 overflow-y-auto pr-1">
                {cart.map((item) => {
                  const lineId = item.cartLineId ?? getCartLineId(item)
                  const q = Number(item.qty) || 1
                  const unit = Number(item.price) || 0
                  return (
                    <li key={lineId} className="flex gap-3 border-b border-[#F0EBE3] pb-4 last:border-0">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[#F0EBE3]">
                        <ResponsiveImage
                          src={productDisplayImage(item)}
                          alt={item.title || ''}
                          className="h-full w-full object-cover"
                          sizes="64px"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-[#2B0504]">{item.title}</p>
                        <p className="text-xs text-[#888]">Qty {q}</p>
                        <p className="mt-1 text-sm font-medium" style={{ color: GOLD }}>
                          {formatRs(unit * q)}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ul>

              <dl className="mt-6 space-y-2 border-t border-[#F0EBE3] pt-6 text-sm">
                <div className="flex justify-between text-[#555]">
                  <dt>Subtotal</dt>
                  <dd className="font-medium text-[#2B0504]">{formatRs(subtotal)}</dd>
                </div>
                <div className="flex justify-between text-[#555]">
                  <dt>Shipping</dt>
                  <dd>
                    {shipping === 0 ? (
                      <span className="font-semibold text-emerald-600">FREE</span>
                    ) : (
                      <span className="font-medium text-[#2B0504]">{formatRs(SHIPPING_FLAT)}</span>
                    )}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#F0EBE3] pt-3 text-base font-semibold text-[#2B0504]">
                  <dt>Total</dt>
                  <dd className="font-[family-name:var(--font-display)] text-xl">{formatRs(total)}</dd>
                </div>
              </dl>

              <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950" role="status">
                Secure order processing is not configured yet. No order will be placed until a trusted backend can
                verify prices and inventory.
              </p>

              <motion.button
                type="button"
                disabled
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl py-4 text-[13px] font-semibold uppercase tracking-[0.15em] shadow-md transition disabled:cursor-not-allowed disabled:opacity-70"
                style={{ backgroundColor: MERLOT, color: CHAMPAGNE }}
              >
                Checkout temporarily unavailable
              </motion.button>

              <p className="mt-4 text-center text-xs text-[#888]">
                By placing your order you agree to our terms of sale and shipping policy.
              </p>
            </div>
          </motion.aside>
        </div>
      </div>
    </div>
  )
}

export default Checkout
