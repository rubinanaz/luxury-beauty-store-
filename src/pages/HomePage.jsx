import { useEffect, useMemo, useRef, useState } from 'react'
import { animate, motion, useInView } from 'framer-motion'
import { staggerContainer, staggerItem } from '../utils/motionPresets'
import { RefreshCw, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiArrowDown, FiClock, FiStar } from 'react-icons/fi'
import ProductCard from '../components/common/ProductCard'
import ShopCategoryGrid from '../components/shop/ShopCategoryGrid'
import ResponsiveImage from '../components/common/ResponsiveImage'
import { productDisplayImage } from '../utils/productDisplayImage'
import useCMSContent from '../hooks/useCMSContent'
import { usePageSeo } from '../hooks/usePageSeo'
import useProducts from '../hooks/useProducts'
import { SITE_BRAND_NAME } from '../config/brand'

const formatRs = (value) => {
  const n = Math.round(Number(value) || 0)
  return `Rs. ${n.toLocaleString('en-PK', { maximumFractionDigits: 0 })}`
}

const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
}

/** whileInView for Featured grid, Testimonials, Why us, Newsletter (per product request) */
const homeSectionInView = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
}

function ResultsStatBlock({ end, decimals, suffix, label, delay }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.3 })
  const [text, setText] = useState(
    decimals > 0 ? `${Number(0).toFixed(decimals)}${suffix}` : `0${suffix}`,
  )

  useEffect(() => {
    if (!inView) return undefined
    const controls = animate(0, end, {
      duration: 1.35,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        if (decimals > 0) {
          setText(`${latest.toFixed(decimals)}${suffix}`)
        } else {
          setText(`${Math.round(latest)}${suffix}`)
        }
      },
    })
    return () => controls.stop()
  }, [inView, end, decimals, suffix, delay])

  return (
    <div ref={ref} className="flex flex-col items-center justify-center py-10 text-center md:px-8 md:py-14">
      <p
        className="font-serif text-[44px] leading-none tracking-tight text-[#B58E5F] sm:text-[56px] md:text-[64px]"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {text}
      </p>
      <p className="mt-4 text-[14px] uppercase tracking-[0.1em] text-[#F9F7F2]">{label}</p>
    </div>
  )
}

const featureItems = [
  { label: 'Free Shipping', Icon: Truck },
  { label: 'Secure Payment', Icon: ShieldCheck },
  { label: 'Easy Returns', Icon: RefreshCw },
  { label: 'Premium Quality', Icon: Sparkles },
]

const statStrip = [
  { value: '12K+', label: 'Happy clients' },
  { value: '50+', label: 'Curated SKUs' },
  { value: '4.9', label: 'Average rating', stars: true },
  { value: '24h', label: 'Concierge reply' },
]

const HomePage = () => {
  usePageSeo(
    `${SITE_BRAND_NAME} — curated skincare & beauty`,
    'Couture formulas, curated categories, and concierge support. Shop skincare, makeup, fragrances, and rituals.',
  )

  const { products } = useProducts()
  const { categories, testimonials } = useCMSContent()
  const instagramUrl = 'https://www.instagram.com/rubinanaz787/'

  const [nlEmail, setNlEmail] = useState('')
  const [nlDone, setNlDone] = useState(false)

  const onNewsletter = (e) => {
    e.preventDefault()
    const v = nlEmail.trim()
    if (!v) return
    try {
      localStorage.setItem('mv_newsletter_home', JSON.stringify({ email: v, at: Date.now() }))
    } catch {
      /* ignore */
    }
    setNlDone(true)
    setNlEmail('')
  }

  const bestPick = useMemo(
    () =>
      products
        .filter((p) => p.isBestSeller && String(p.status || 'active').toLowerCase() !== 'draft')
        .slice(0, 12),
    [products],
  )

  return (
    <>
      {/* Hero — aligned with Contact / Discover: full-bleed image + layered overlay */}
      <section className="relative min-h-[78vh] overflow-hidden md:min-h-[88vh]">
        <div className="absolute inset-0">
          <ResponsiveImage
            src="https://images.unsplash.com/photo-1612817288484-6f916006741a?q=80&w=1920&auto=format&fit=crop"
            alt={`${SITE_BRAND_NAME} — luxury skincare and soft golden light`}
            className="h-full min-h-[78vh] w-full md:min-h-[88vh]"
            sizes="100vw"
            loading="eager"
          />
        </div>
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#2b0504]/72 via-[#2b0504]/48 to-[#2b0504]/78"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_25%_15%,rgba(181,142,95,0.22),transparent_55%)]"
          aria-hidden
        />

        <div className="container-lux relative z-10 flex min-h-[78vh] flex-col justify-center px-4 py-20 md:min-h-[88vh] md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            <h1 className="font-display text-3xl leading-[1.08] text-white sm:text-5xl md:text-6xl lg:text-7xl xl:text-[5.25rem]">
            Luxury beauty for your signature presence
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#f1e6dc] md:text-xl">
              Couture textures, luminous skin, and rituals designed to feel as good as they look — the same
              cinematic craft you see across our story pages, now on the home you return to every day.
            </p>

            <div className="mt-8 flex flex-wrap gap-3 sm:mt-10 sm:gap-4">
              <Link
                to="/shop"
                className="inline-flex w-full items-center justify-center rounded-full border border-[#b58e5f] bg-[#b58e5f] px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.12em] text-[#2b0504] shadow-[0_14px_40px_rgba(181,142,95,0.35)] transition hover:bg-[#d4b48a] sm:w-auto"
              >
                Shop collection
              </Link>
              <Link
                to="/consultation"
                className="inline-flex w-full items-center justify-center rounded-full border border-white/40 bg-white/10 px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-sm transition hover:border-[#b58e5f] hover:bg-white/16 sm:w-auto"
              >
                Book consultation
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-4 text-sm text-[#f1e6dc]/95">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 backdrop-blur-sm">
                <FiClock className="text-[#b58e5f]" aria-hidden />
                New drops &amp; limited sets
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 backdrop-blur-sm">
                Concierge care at checkout
              </span>
            </div>
          </motion.div>

          <motion.a
            href="#shop-categories"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.5 }}
            className="mt-14 inline-flex items-center gap-2 self-start text-xs font-semibold uppercase tracking-[0.2em] text-[#e8d9c5]/90 transition hover:text-white"
          >
            Explore below
            <FiArrowDown className="animate-bounce text-base" aria-hidden />
          </motion.a>
        </div>
      </section>

      {/* Stats — equal side padding, centered columns */}
      <section className="border-b border-[#3d1512] bg-[#2b0504] py-10 text-[#f9f7f2] md:py-12">
        <div className="container-lux px-4 sm:px-6">
          <motion.div
            className="mx-auto grid w-full max-w-5xl grid-cols-2 place-items-center gap-y-10 md:grid-cols-4 md:gap-y-0"
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.25 }}
          >
            {statStrip.map((s) => (
              <motion.div
                key={s.label}
                variants={staggerItem}
                className="flex w-full flex-col items-center justify-center px-3 text-center sm:px-5"
              >
                <p className="font-display text-3xl text-[#d4b48a] md:text-4xl">{s.value}</p>
                {s.stars && (
                  <div className="mt-1 flex justify-center gap-0.5 text-[#b58e5f]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <FiStar key={i} className="fill-[#b58e5f]" aria-hidden />
                    ))}
                  </div>
                )}
                <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-[#c9b8a8]">{s.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section id="shop-categories" className="section-space scroll-mt-28">
        <div className="container-lux px-4">
          <motion.div {...reveal} className="mx-auto mb-10 max-w-2xl text-center md:mb-14">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#b58e5f] uppercase">Shop by mood</p>
            <h2 className="mt-3 font-display text-3xl text-[#2b0504] md:text-5xl lg:text-6xl">Find your category</h2>
            <p className="mt-4 text-base text-[#5f5348] md:text-lg">
              Every circle opens a dedicated edit — same navigation rhythm as the rest of the site, with a
              bolder visual entrance on home.
            </p>
          </motion.div>
          <ShopCategoryGrid categories={categories} />
        </div>
      </section>

      <section className="section-space bg-[#f4eee4]">
        <div className="container-lux px-4">
          <motion.div {...reveal} className="mb-10 flex flex-col justify-between gap-4 md:mb-14 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.22em] text-[#b58e5f] uppercase">Curated now</p>
              <h2 className="mt-3 font-display text-3xl text-[#2b0504] md:text-5xl lg:text-6xl">Featured products</h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 self-start rounded-full border border-[#2b0504] px-5 py-2.5 text-sm font-semibold uppercase tracking-wider text-[#2b0504] transition hover:bg-[#2b0504] hover:text-white md:self-auto"
            >
              View all
              <FiArrowRight aria-hidden />
            </Link>
          </motion.div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                {...homeSectionInView}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space overflow-hidden bg-[#f9f7f2]">
        <div className="container-lux px-4">
          <motion.div {...reveal} className="mb-8 md:mb-10">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#b58e5f] uppercase">Moving fast</p>
            <h2 className="mt-3 font-display text-3xl text-[#2b0504] md:text-5xl lg:text-6xl">Best sellers</h2>
            <p className="mt-3 max-w-2xl text-[#5f5348]">
              Swipe on mobile — each card opens the full product story. No endless loop; calm, shoppable motion.
            </p>
          </motion.div>
          {bestPick.length === 0 ? (
            <p className="text-[#6f6558]">
              New best sellers coming soon. Browse the{' '}
              <Link to="/shop" className="font-medium text-[#b58e5f] underline-offset-2 hover:underline">
                full shop
              </Link>
              .
            </p>
          ) : (
            <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-4 pt-1 [scrollbar-width:thin] md:gap-5">
              {bestPick.map((product) => (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  className="group relative w-[min(280px,78vw)] shrink-0 snap-start overflow-hidden rounded-2xl border border-[#e2d2bc] bg-white shadow-[0_12px_36px_rgba(43,5,4,0.06)] transition hover:-translate-y-1 hover:border-[#b58e5f]/50 hover:shadow-[0_20px_48px_rgba(43,5,4,0.1)]"
                >
                  <div className="relative overflow-hidden">
                    {product.sale ? (
                      <span className="absolute left-3 top-3 z-10 rounded-full bg-[#2b0504] px-3 py-1 text-xs text-white">
                        {product.sale}
                      </span>
                    ) : null}
                    <ResponsiveImage
                      src={productDisplayImage(product)}
                      alt=""
                      className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-105"
                      sizes="280px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2b0504]/55 to-transparent opacity-0 transition group-hover:opacity-100" />
                  </div>
                  <div className="p-4">
                    <p className="line-clamp-2 font-medium text-[#2b0504]">{product.title}</p>
                    <p className="mt-2 font-display text-lg text-[#b58e5f]">{formatRs(product.price)}</p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#2b0504] opacity-0 transition group-hover:opacity-100">
                      View product
                      <FiArrowRight aria-hidden />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-[#2B0504] py-16 md:py-20" aria-label="Results at a glance">
        <div className="container-lux px-4">
          <div className="grid grid-cols-1 divide-y divide-[#B58E5F] md:grid-cols-3 md:divide-x md:divide-y-0 md:divide-[#B58E5F]">
            <ResultsStatBlock end={97} decimals={0} suffix="%" label="Reported Smoother Skin" delay={0} />
            <ResultsStatBlock end={50} decimals={0} suffix="K+" label="Happy Customers" delay={0.12} />
            <ResultsStatBlock end={4.9} decimals={1} suffix="★" label="Average Rating" delay={0.24} />
          </div>
        </div>
      </section>

      <section className="section-space bg-[#2b0504] text-white">
        <div className="container-lux px-4">
          <motion.div {...reveal} className="mb-10 text-center md:mb-14">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#d4b48a] uppercase">Voices</p>
            <h2 className="mt-3 font-display text-3xl md:text-5xl lg:text-6xl">Customer love</h2>
          </motion.div>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((item, i) => (
              <motion.article
                key={item.id}
                {...homeSectionInView}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="rounded-2xl border border-[#9f7a4f]/60 bg-gradient-to-b from-[#371110] to-[#2b0c0c] p-6 shadow-[0_16px_48px_rgba(0,0,0,0.25)]"
              >
                <div className="mb-3 flex text-[#b58e5f]">
                  {Array.from({ length: 5 }).map((_, si) => (
                    <FiStar key={si} className="fill-[#b58e5f]" aria-hidden />
                  ))}
                </div>
                <ResponsiveImage
                  src={item.image}
                  alt=""
                  className="mb-4 h-14 w-14 rounded-full object-cover"
                  sizes="56px"
                />
                <p className="leading-relaxed text-[#f2e7d8]">{item.quote}</p>
                <p className="mt-4 text-sm font-semibold text-[#b58e5f]">{item.name}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial bridge — matches “full site” depth */}
      <section className="relative overflow-hidden bg-[#1a0a09] py-16 text-[#f9f7f2] md:py-24">
        <div className="pointer-events-none absolute inset-0 opacity-40">
          <ResponsiveImage
            src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=1920&auto=format&fit=crop"
            alt=""
            className="h-full min-h-[400px] w-full object-cover"
            sizes="100vw"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#2b0504]/95 via-[#2b0504]/88 to-[#2b0504]/65" />
        <div className="container-lux relative z-10 px-4">
          <motion.div {...reveal} className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#d4b48a] uppercase">The beauty journal</p>
            <h2 className="mt-4 font-display text-3xl leading-tight md:text-5xl">
              Editorials, rituals, and the science behind the glow
            </h2>
            <p className="mt-5 text-lg text-[#e8d9c5]/95">
              The same long-form craft as our blog experience — deep dives you can save, share, and return to
              between orders.
            </p>
            <Link
              to="/blog"
              className="mt-8 inline-flex items-center gap-2 rounded-full border border-[#b58e5f] bg-[#b58e5f] px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.12em] text-[#2b0504] transition hover:bg-[#d4b48a]"
            >
              Read the journal
              <FiArrowRight aria-hidden />
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="section-space bg-[#f4eee4]">
        <div className="container-lux px-4">
          <motion.div {...reveal} className="mb-10 text-center md:mb-14">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#b58e5f] uppercase">Why shop here</p>
            <h2 className="mt-3 font-display text-3xl text-[#2b0504] md:text-5xl lg:text-6xl">
              Why {SITE_BRAND_NAME}
            </h2>
          </motion.div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {featureItems.map((item, i) => {
              const Icon = item.Icon
              return (
              <motion.article
                key={item.label}
                {...homeSectionInView}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="group rounded-2xl border border-[#e8d9c5] bg-white p-6 text-center shadow-[0_10px_28px_rgba(43,5,4,0.05)] transition-colors duration-300 hover:border-[#b58e5f]/40 hover:bg-[#2B0504]"
              >
                <div
                  className="mx-auto mb-4 inline-flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-xl border-2 border-[#B58E5F] bg-[#fffaf5] text-[#B58E5F] transition-colors duration-300 group-hover:border-[#d4b48a] group-hover:bg-[#B58E5F] group-hover:text-white"
                  aria-hidden
                >
                  <Icon size={32} strokeWidth={1.75} className="h-8 w-8 shrink-0" />
                </div>
                <h3 className="font-display text-lg text-[#2b0504] transition-colors duration-300 group-hover:text-white">
                  {item.label}
                </h3>
              </motion.article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="container-lux overflow-hidden rounded-[28px] bg-gradient-to-br from-[#2b0504] via-[#3d1210] to-[#2b0504] px-6 py-14 text-center text-white shadow-[0_24px_80px_rgba(43,5,4,0.2)] sm:px-10 sm:py-16 md:px-16">
          <motion.div {...homeSectionInView} transition={{ duration: 0.6 }}>
            <h2 className="font-display text-3xl md:text-5xl lg:text-6xl">Join the private beauty edit</h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-[#f1e6dd]/95">
              Early access to limited launches — we&apos;ll only use your email for {SITE_BRAND_NAME} updates.
            </p>
            <form
              onSubmit={onNewsletter}
              className="mx-auto mt-8 flex w-full max-w-xl flex-col gap-3 sm:flex-row"
              aria-label="Newsletter on homepage"
            >
              <label className="sr-only" htmlFor="home-newsletter-email">
                Email
              </label>
              <input
                id="home-newsletter-email"
                type="email"
                required
                value={nlEmail}
                onChange={(e) => {
                  setNlEmail(e.target.value)
                  if (nlDone) setNlDone(false)
                }}
                className="w-full rounded-2xl border border-[#c4aa8a]/60 bg-white/10 px-5 py-3.5 text-[#f9f7f2] placeholder:text-[#e8d9c5]/70 outline-none focus:border-[#b58e5f] focus:ring-2 focus:ring-[#b58e5f]/30"
                placeholder="Enter your email"
              />
              <button
                type="submit"
                className="w-full rounded-2xl bg-[#b58e5f] px-8 py-3.5 text-sm font-semibold uppercase tracking-wider text-[#2b0504] transition hover:bg-[#d4b48a] sm:w-auto"
              >
                Subscribe
              </button>
            </form>
            {nlDone && (
              <p className="mt-4 text-sm text-[#d4b48a]" role="status" aria-live="polite">
                You&apos;re in — thank you. (Saved on this device until you connect an email service.)
              </p>
            )}
          </motion.div>
        </div>
      </section>

      <section className="section-space">
        <div className="container-lux px-4">
          <motion.div {...reveal} className="mb-10 text-center md:mb-14">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#b58e5f] uppercase">Social</p>
            <h2 className="mt-3 font-display text-3xl text-[#2b0504] md:text-5xl lg:text-6xl">Instagram gallery</h2>
          </motion.div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {(products.length ? products.slice(0, 4) : []).map((item) => (
              <motion.a
                key={item.id}
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open Instagram — ${item.title}`}
                {...reveal}
                className="group relative block overflow-hidden rounded-2xl"
              >
                <ResponsiveImage
                  src={productDisplayImage(item)}
                  alt=""
                  className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105"
                  sizes="(min-width: 768px) 25vw, 50vw"
                />
                <div className="absolute inset-0 grid place-items-center bg-[#2b0504]/0 text-white transition group-hover:bg-[#2b0504]/40">
                  <span className="translate-y-3 px-4 text-center text-sm font-medium opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
                    @rubinanaz787
                  </span>
                </div>
              </motion.a>
            ))}
          </div>
          {!products.length ? (
            <p className="mt-6 text-center text-sm text-[#6f6558]">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#b58e5f] underline-offset-2 hover:underline"
              >
                Follow @rubinanaz787 on Instagram
              </a>
            </p>
          ) : null}
        </div>
      </section>
    </>
  )
}

export default HomePage
