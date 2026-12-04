import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { FiHeart, FiShoppingBag, FiStar } from 'react-icons/fi'
import ResponsiveImage from '../components/common/ResponsiveImage'
import { useShopStore } from '../store/useShopStore'
import { showAddedToCartToast } from '../utils/showAddedToCartToast'
import { WISHLIST_BTN_ACTIVE_CLASS, WISHLIST_HEART_ACTIVE_CLASS } from '../config/brand'

const formatRs = (value) => {
  const n = Math.round(Number(value) || 0)
  return `Rs. ${n.toLocaleString('en-PK', { maximumFractionDigits: 0 })}`
}

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.45, ease: 'easeOut' },
}

const ritualSteps = [
  {
    step: 'Cleanse',
    text: 'Purify skin with a velvet foam that removes residue while preserving moisture balance.',
    benefit: 'Fresh, calm, and clarified skin canvas.',
    image:
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=1200&auto=format&fit=crop',
  },
  {
    step: 'Hydrate',
    text: 'Layer weightless hydration to replenish comfort and lock in dewy softness.',
    benefit: 'Immediate plumpness and moisture glow.',
    image:
      'https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?q=80&w=1200&auto=format&fit=crop',
  },
  {
    step: 'Nourish',
    text: 'Feed skin with active-rich serums for radiance, elasticity, and texture refinement.',
    benefit: 'Visible smoothness and tone enhancement.',
    image:
      'https://images.unsplash.com/photo-1629198727640-3f62b6f6d06f?q=80&w=1200&auto=format&fit=crop',
  },
  {
    step: 'Restore',
    text: 'Use recovery creams and eye concentrates to support overnight repair rhythms.',
    benefit: 'Renewed firmness with rested skin appearance.',
    image:
      'https://images.unsplash.com/photo-1631730486572-726c9ce60b73?q=80&w=1200&auto=format&fit=crop',
  },
  {
    step: 'Glow',
    text: 'Finish with illuminating oils and SPF veil for a refined, lit-from-within complexion.',
    benefit: 'Cinematic glow with daytime protection.',
    image:
      'https://images.unsplash.com/photo-1612817288484-6f916006741a?q=80&w=1200&auto=format&fit=crop',
  },
]

const ingredients = [
  { name: 'Hyaluronic Acid', note: 'Deep hydration binding for plump, supple comfort.' },
  { name: 'Vitamin C', note: 'Brightening support for more luminous, even-looking tone.' },
  { name: 'Niacinamide', note: 'Texture refinement with balanced skin barrier support.' },
  { name: 'Peptides', note: 'Elasticity support for visibly smoother skin contours.' },
  { name: 'Botanical Extracts', note: 'Soothing sensorial finish with calming plant actives.' },
]

const ritualProducts = [
  {
    id: 'r-cleanse',
    title: 'Velvet Cloud Cleanser',
    description: 'Silk-foam cleanser with botanical comfort complex.',
    price: 42,
    image:
      'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?q=80&w=900&auto=format&fit=crop',
  },
  {
    id: 'r-serum',
    title: 'Luminous Peptide Serum',
    description: 'Hydrating peptide treatment for refined radiance.',
    price: 78,
    image:
      'https://images.unsplash.com/photo-1625772452859-1c03d5bf1137?q=80&w=900&auto=format&fit=crop',
  },
  {
    id: 'r-moisture',
    title: 'Satin Barrier Moisturizer',
    description: 'Weightless cream that locks hydration all day.',
    price: 59,
    image:
      'https://images.unsplash.com/photo-1556228578-dd5b5ff11408?q=80&w=900&auto=format&fit=crop',
  },
  {
    id: 'r-eye',
    title: 'Golden Eye Renewal',
    description: 'Peptide eye balm for smooth, rested under-eyes.',
    price: 64,
    image:
      'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=900&auto=format&fit=crop',
  },
  {
    id: 'r-night',
    title: 'Midnight Repair Treatment',
    description: 'Overnight nourishing concentrate for visible renewal.',
    price: 88,
    image:
      'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?q=80&w=900&auto=format&fit=crop',
  },
]

const testimonials = [
  {
    name: 'Hira S.',
    image:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=300&auto=format&fit=crop',
    quote: 'This ritual transformed my evenings into peaceful luxury moments.',
  },
  {
    name: 'Ayesha R.',
    image:
      'https://images.unsplash.com/photo-1554151228-14d9def656e4?q=80&w=300&auto=format&fit=crop',
    quote: 'Texture and glow results are visible, and every step feels premium.',
  },
  {
    name: 'Noor K.',
    image:
      'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?q=80&w=300&auto=format&fit=crop',
    quote: 'My skin feels calmer, brighter, and beautifully hydrated each morning.',
  },
]

const DiscoverRitualPage = () => {
  const addToCart = useShopStore((s) => s.addToCart)
  const toggleWishlist = useShopStore((s) => s.toggleWishlist)
  const wishlist = useShopStore((s) => s.wishlist)
  const [slide, setSlide] = useState(0)
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide((prev) => (prev + 1) % testimonials.length)
    }, 4200)
    return () => clearInterval(timer)
  }, [])

  const onSubscribe = (event) => {
    event.preventDefault()
    if (!email.trim()) return
    setMessage('You have joined The Ritual. Welcome to the private beauty edit.')
    setEmail('')
  }

  return (
    <>
      <section className="relative min-h-[75vh] overflow-hidden bg-[#2b0504] md:min-h-[85vh]">
        <ResponsiveImage
          src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=1920&auto=format&fit=crop"
          alt="Discover the ritual cinematic hero"
          className="absolute inset-0 h-full min-h-[75vh] w-full object-cover md:min-h-[85vh]"
          sizes="100vw"
          loading="eager"
        />
        <div className="absolute inset-0 bg-[#2b0504]/62" />
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="container-lux relative z-10 flex min-h-[75vh] items-center justify-center px-4 py-16 md:min-h-[85vh]"
        >
          <div className="w-full max-w-3xl rounded-3xl border border-[#d9bb96]/50 bg-white/10 p-8 text-center text-white backdrop-blur-md sm:p-10">
            <p className="text-xs tracking-[0.22em] text-[#e1c39f] uppercase">Discover The Ritual</p>
            <h1 className="mt-3 font-display text-3xl leading-tight sm:text-5xl md:text-6xl">
              Elevate Everyday Beauty Into A Luxury Ritual
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-[#f3e8d8]">
              Experience skincare designed to slow down time, awaken confidence, and
              transform self-care into an intentional daily ritual.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a href="#ritual-steps" className="rounded-xl border border-[#b58e5f] bg-[#2b0504] px-6 py-3 text-sm uppercase tracking-[0.08em]">
                Begin The Ritual
              </a>
              <Link to="/shop" className="rounded-xl border border-white/70 px-6 py-3 text-sm uppercase tracking-[0.08em]">
                Explore Collection
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      <motion.section id="ritual-steps" className="section-space bg-[#f9f7f2]" {...reveal}>
        <div className="container-lux px-4">
          <h2 className="font-display text-3xl text-[#2b0504] sm:text-5xl">The Ritual Steps</h2>
          <div className="mt-9 space-y-8">
            {ritualSteps.map((item, index) => (
              <article key={item.step} className="grid items-center gap-6 rounded-3xl border border-[#dcc4a4] bg-white p-5 lg:grid-cols-2 lg:p-7">
                <div className={index % 2 === 0 ? 'lg:order-1' : 'lg:order-2'}>
                  <ResponsiveImage
                    src={item.image}
                    alt={item.step}
                    className="h-64 rounded-2xl sm:h-80"
                    sizes="(min-width: 1024px) 45vw, 100vw"
                  />
                </div>
                <div className={index % 2 === 0 ? 'lg:order-2' : 'lg:order-1'}>
                  <p className="text-xs tracking-[0.2em] text-[#8e6b45] uppercase">Step {index + 1}</p>
                  <h3 className="mt-2 font-display text-3xl text-[#2b0504]">{item.step}</h3>
                  <p className="mt-3 text-[#584b3f]">{item.text}</p>
                  <p className="mt-3 text-sm text-[#2b0504]">{item.benefit}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </motion.section>

      <motion.section className="section-space bg-white" {...reveal}>
        <div className="container-lux grid gap-7 px-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h2 className="font-display text-3xl text-[#2b0504] sm:text-5xl">Sensory Experience</h2>
            <p className="mt-4 text-[#5e5145]">
              From water-light essences to velvet cream finishes, each texture is created to
              calm the senses and elevate routine into luxury wellness.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <ResponsiveImage
                src="https://images.unsplash.com/photo-1626014171033-5f17bc86b0ac?q=80&w=900&auto=format&fit=crop"
                alt="Texture visual"
                className="h-52 rounded-2xl"
                sizes="300px"
              />
              <ResponsiveImage
                src="https://images.unsplash.com/photo-1505576391880-b3f9d713dc4f?q=80&w=900&auto=format&fit=crop"
                alt="Spa ambience"
                className="h-52 rounded-2xl"
                sizes="300px"
              />
            </div>
          </div>
          <div className="rounded-3xl border border-[#dcc4a4] bg-[#f9f7f2] p-6">
            <h3 className="font-display text-2xl text-[#2b0504]">Clinical Results</h3>
            <ul className="mt-4 space-y-3">
              {[
                '97% smoother texture',
                '94% improved hydration',
                '92% radiant glow enhancement',
                '89% visible skin renewal',
              ].map((item) => (
                <li key={item} className="rounded-xl border border-[#dcc4a4] bg-white px-4 py-3 text-[#2b0504]">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.section>

      <motion.section className="section-space bg-[#f9f7f2] pt-0" {...reveal}>
        <div className="container-lux px-4">
          <h2 className="font-display text-3xl text-[#2b0504] sm:text-4xl">Ingredient Philosophy</h2>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {ingredients.map((item) => (
              <motion.article
                key={item.name}
                whileHover={{ y: -4 }}
                className="rounded-2xl border border-[#d9be9a] bg-white/80 p-4 shadow-[0_12px_24px_rgba(43,5,4,0.06)] backdrop-blur"
              >
                <div className="mb-3 h-9 w-9 rounded-full bg-[#f3e5d2]" />
                <h3 className="font-medium text-[#2b0504]">{item.name}</h3>
                <p className="mt-2 text-sm text-[#615446]">{item.note}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </motion.section>

      <motion.section className="section-space bg-white pt-0" {...reveal}>
        <div className="container-lux px-4">
          <div className="relative overflow-hidden rounded-3xl">
            <ResponsiveImage
              src="https://images.unsplash.com/photo-1505575972945-280f7b4f8a87?q=80&w=1700&auto=format&fit=crop"
              alt="Beauty ritual campaign"
              className="h-[300px] sm:h-[430px]"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-[#2b0504]/48" />
            <div className="absolute inset-0 grid place-items-center px-4 text-center text-white">
              <div>
                <p className="text-xs tracking-[0.2em] text-[#e0c29d] uppercase">Beauty Ritual Campaign</p>
                <h2 className="mt-3 font-display text-3xl sm:text-5xl">Cinematic Self-Care Starts Here</h2>
                <Link
                  to="/shop"
                  className="mt-6 inline-block rounded-xl border border-[#b58e5f] bg-[#2b0504] px-6 py-3 text-sm tracking-[0.08em] uppercase"
                >
                  Start Your Ritual
                </Link>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section className="section-space bg-[#f9f7f2] pt-0" {...reveal}>
        <div className="container-lux px-4">
          <div className="grid items-center gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <h2 className="font-display text-3xl text-[#2b0504] sm:text-5xl">Self-Care Philosophy</h2>
              <p className="mt-5 text-lg text-[#5a4d40]">
                "Slow beauty is not a trend; it is the art of honoring your skin with mindful, luxurious intention."
              </p>
              <p className="mt-3 text-[#5a4d40]">
                Our ritual is built around calm moments, skin empathy, and confidence that grows with consistency.
              </p>
            </div>
            <ResponsiveImage
              src="https://images.unsplash.com/photo-1515377905703-c4788e51af15?q=80&w=1200&auto=format&fit=crop"
              alt="Luxury self care"
              className="h-72 rounded-3xl sm:h-96"
              sizes="(min-width: 1024px) 38vw, 100vw"
            />
          </div>
        </div>
      </motion.section>

      <motion.section className="section-space bg-white pt-0" {...reveal}>
        <div className="container-lux px-4">
          <h2 className="font-display text-3xl text-[#2b0504] sm:text-4xl">Featured Ritual Collection</h2>
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {ritualProducts.map((item) => {
              const wished = wishlist.some((entry) => String(entry.id) === String(item.id))
              return (
                <motion.article
                  key={item.id}
                  whileHover={{ y: -4 }}
                  className="rounded-2xl border border-[#dcc4a4] bg-[#f9f7f2] p-4 transition hover:shadow-[0_14px_28px_rgba(43,5,4,0.08)]"
                >
                  <ResponsiveImage src={item.image} alt={item.title} className="h-48 rounded-xl" sizes="240px" />
                  <h3 className="mt-3 font-medium text-[#2b0504]">{item.title}</h3>
                  <p className="mt-1 text-sm text-[#625548]">{item.description}</p>
                  <p className="mt-2 font-semibold text-[#2b0504]">{formatRs(item.price)}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        addToCart(item)
                        showAddedToCartToast()
                      }}
                      className="rounded-lg border border-[#b58e5f] bg-[#2b0504] px-3 py-2 text-xs text-white uppercase"
                    >
                      <span className="inline-flex items-center gap-1"><FiShoppingBag /> Add</span>
                    </button>
                    <button
                      onClick={() => toggleWishlist(item)}
                      className={`rounded-lg border px-3 py-2 text-xs uppercase transition ${
                        wished ? WISHLIST_BTN_ACTIVE_CLASS : 'border-[#d4bea2] text-[#2b0504]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        <FiHeart className={wished ? WISHLIST_HEART_ACTIVE_CLASS : ''} strokeWidth={wished ? 0 : 1.75} />
                        {wished ? 'Saved' : 'Wishlist'}
                      </span>
                    </button>
                  </div>
                </motion.article>
              )
            })}
          </div>
        </div>
      </motion.section>

      <motion.section className="section-space bg-[#f9f7f2] pt-0" {...reveal}>
        <div className="container-lux px-4">
          <h2 className="font-display text-3xl text-[#2b0504] sm:text-4xl">Customer Ritual Experiences</h2>
          <div className="mt-7 overflow-hidden rounded-2xl border border-[#dcc4a4] bg-white p-6">
            <motion.article
              key={testimonials[slide].name}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35 }}
              className="grid items-center gap-4 md:grid-cols-[80px_1fr]"
            >
              <ResponsiveImage src={testimonials[slide].image} alt={testimonials[slide].name} className="h-16 w-16 rounded-full" sizes="64px" />
              <div>
                <p className="inline-flex items-center gap-1 text-[#2b0504]"><FiStar className="text-[#b58e5f]" /> 5.0</p>
                <p className="mt-2 text-[#55493d]">{testimonials[slide].quote}</p>
                <p className="mt-3 text-sm font-medium text-[#2b0504]">{testimonials[slide].name} • Verified Ritual Experience</p>
              </div>
            </motion.article>
          </div>
        </div>
      </motion.section>

      <motion.section className="section-space bg-white pt-0" {...reveal}>
        <div className="container-lux px-4">
          <h2 className="font-display text-3xl text-[#2b0504] sm:text-4xl">Luxury Ambience</h2>
          <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {[
              'https://images.unsplash.com/photo-1600454309261-3dc9b7597637?q=80&w=800&auto=format&fit=crop',
              'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=800&auto=format&fit=crop',
              'https://images.unsplash.com/photo-1552046122-03184de85e08?q=80&w=800&auto=format&fit=crop',
              'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?q=80&w=800&auto=format&fit=crop',
            ].map((src, index) => (
              <motion.div key={src} whileHover={{ scale: 1.02 }} className={index === 0 ? 'col-span-2 md:col-span-2' : ''}>
                <ResponsiveImage src={src} alt="Luxury ambience visual" className="h-44 rounded-2xl sm:h-56 md:h-64" sizes="(min-width: 768px) 25vw, 50vw" />
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      <motion.section className="pb-16 pt-4" {...reveal}>
        <div className="container-lux px-4">
          <div className="rounded-3xl bg-gradient-to-r from-[#2b0504] to-[#60312c] px-6 py-10 text-center text-white sm:px-10">
            <h2 className="font-display text-3xl sm:text-4xl">Join The Ritual</h2>
            <p className="mx-auto mt-3 max-w-2xl text-[#f3e8d8]">
              Receive exclusive beauty rituals, luxury skincare insights, and premium self-care inspiration.
            </p>
            <form onSubmit={onSubscribe} className="mx-auto mt-6 flex max-w-xl flex-col gap-3 sm:flex-row">
              <input
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  if (message) setMessage('')
                }}
                type="email"
                required
                placeholder="Enter your email"
                className="w-full rounded-xl border border-[#c8a67f] bg-white/10 px-4 py-3 text-white placeholder:text-[#eadcca]"
                aria-label="Email address"
              />
              <button className="rounded-xl border border-[#b58e5f] bg-[#2b0504] px-6 py-3 font-semibold text-white transition hover:shadow-[0_10px_26px_rgba(181,142,95,0.26)]">
                Subscribe
              </button>
            </form>
            {message && (
              <p className="mx-auto mt-3 max-w-xl rounded-lg border border-[#d5bb99] bg-white/10 px-4 py-2 text-sm text-[#f8efe3]">
                {message}
              </p>
            )}
          </div>
        </div>
      </motion.section>
    </>
  )
}

export default DiscoverRitualPage
