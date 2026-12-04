import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { scrollToTopInstant } from '../utils/scrollToTop'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiCheckCircle,
  FiChevronDown,
  FiClock,
  FiHeart,
  FiPackage,
  FiPlay,
  FiShield,
  FiShoppingBag,
  FiStar,
  FiTruck,
  FiUsers,
} from 'react-icons/fi'
import ResponsiveImage from '../components/common/ResponsiveImage'
import WriteReviewForm from '../components/product/WriteReviewForm'
import { useAuth } from '../context/AuthContext'
import { useApprovedProductReviews, useMyProductReview } from '../hooks/useProductReviews'
import useProducts from '../hooks/useProducts'
import { markReviewHelpful } from '../services/markReviewHelpful'
import { productDisplayImage } from '../utils/productDisplayImage'
import { ratingDistribution, sortReviews } from '../utils/productReviewUtils'
import { showAddedToCartToast } from '../utils/showAddedToCartToast'
import { useShopStore } from '../store/useShopStore'
import { WISHLIST_BTN_ACTIVE_CLASS, WISHLIST_HEART_ACTIVE_CLASS } from '../config/brand'

const formatRs = (value) => {
  const n = Math.round(Number(value) || 0)
  return `Rs. ${n.toLocaleString('en-PK', { maximumFractionDigits: 0 })}`
}

const productVideo =
  'https://player.vimeo.com/progressive_redirect/playback/824804225/rendition/720p/file.mp4?loc=external&signature=f51353bc4f16ea2ad4f42d9926b67b340d034836005e4085d2d7bfaf5004a228'

const shadeVariants = ['Rose Petal', 'Warm Nude', 'Classic Berry', 'Midnight Plum']
const sizeVariants = ['30 ml', '50 ml', '90 ml']
const bundleVariants = ['Single', 'Duo Ritual', 'Limited Gift Set']

const faqItems = [
  {
    q: 'Is this suitable for sensitive skin?',
    a: 'Yes. The formula is dermatologist-tested and designed for normal, dry, oily, and sensitive skin types.',
  },
  {
    q: 'How soon can I see visible results?',
    a: 'Most customers notice improved glow and texture in 10-14 days with consistent daily use.',
  },
  {
    q: 'What is the return policy?',
    a: 'You can request a return within 14 days of delivery for unopened items in original condition.',
  },
  {
    q: 'Is this product authentic and original?',
    a: 'Every item is sourced directly from verified premium partners and quality checked before dispatch.',
  },
]

const reviewSeed = [
  {
    id: 'r1',
    name: 'Sana M.',
    avatar:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=300&auto=format&fit=crop',
    rating: 5,
    title: 'Luxury finish and weightless feel',
    text: 'I used this for 3 weeks and my skin looked smoother and naturally radiant. Texture is ultra-refined and premium.',
    verified: false,
    helpful: 18,
    hasPhoto: true,
  },
  {
    id: 'r2',
    name: 'Areeba K.',
    avatar:
      'https://images.unsplash.com/photo-1554151228-14d9def656e4?q=80&w=300&auto=format&fit=crop',
    rating: 4,
    title: 'Beautiful daily ritual',
    text: 'Absorbs quickly and layers perfectly under makeup. Packaging also feels very luxe on vanity.',
    verified: false,
    helpful: 9,
    hasPhoto: false,
  },
  {
    id: 'r3',
    name: 'Maham R.',
    avatar:
      'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?q=80&w=300&auto=format&fit=crop',
    rating: 5,
    title: 'Worth every rupee',
    text: 'The glow is immediate and long lasting. Shade match support was also excellent.',
    verified: false,
    helpful: 14,
    hasPhoto: true,
  },
  {
    id: 'r4',
    name: 'Iqra Z.',
    avatar:
      'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=300&auto=format&fit=crop',
    rating: 4,
    title: 'Premium but gentle',
    text: 'No irritation at all and finish stays fresh through the day. Definitely repurchasing.',
    verified: false,
    helpful: 6,
    hasPhoto: false,
  },
]

const sectionReveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: 'easeOut' },
  viewport: { once: true, amount: 0.2 },
}

const ProductDetailsPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { products, catalogReady } = useProducts()
  const product = useMemo(() => products.find((p) => p.id === id), [id, products])
  const { reviews: approvedCustomerReviews } = useApprovedProductReviews(product?.id)
  const { review: myReview, loading: myReviewLoading } = useMyProductReview(product?.id, user?.uid)
  const addToCart = useShopStore((s) => s.addToCart)
  const toggleWishlist = useShopStore((s) => s.toggleWishlist)
  const wishlist = useShopStore((s) => s.wishlist)

  const [activeMedia, setActiveMedia] = useState(0)
  const [showStickyBar, setShowStickyBar] = useState(false)
  const [shade, setShade] = useState(shadeVariants[0])
  const [size, setSize] = useState(sizeVariants[1])
  const [bundle, setBundle] = useState(bundleVariants[0])
  const [qty, setQty] = useState(1)
  const [isBuyingNow, setIsBuyingNow] = useState(false)
  const [faqOpen, setFaqOpen] = useState(0)
  const [reviewFilter, setReviewFilter] = useState('all')
  const [reviewSort, setReviewSort] = useState('top')
  const [reviewPage, setReviewPage] = useState(1)
  const [comparePosition, setComparePosition] = useState(50)
  const [rotatePreview, setRotatePreview] = useState(false)
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterMessage, setNewsletterMessage] = useState('')
  const [newsletterError, setNewsletterError] = useState('')
  const [isSubscribing, setIsSubscribing] = useState(false)
  const [relatedAddedId, setRelatedAddedId] = useState('')
  const [relatedWishlistedId, setRelatedWishlistedId] = useState('')
  const [helpfulBusyId, setHelpfulBusyId] = useState('')

  const isWishlisted = useMemo(
    () => wishlist.some((item) => String(item.id) === String(product?.id)),
    [wishlist, product?.id],
  )

  const mediaItems = useMemo(() => {
    if (!product) return []
    return [
      { type: 'image', src: productDisplayImage(product), alt: product.title },
      {
        type: 'image',
        src: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?q=80&w=1400&auto=format&fit=crop',
        alt: `${product.title} texture shot`,
      },
      {
        type: 'image',
        src: 'https://images.unsplash.com/photo-1631730486572-726c9ce60b73?q=80&w=1400&auto=format&fit=crop',
        alt: `${product.title} lifestyle`,
      },
      {
        type: 'video',
        src: productVideo,
        alt: `${product.title} product video`,
      },
    ]
  }, [product])

  const reviews = useMemo(() => {
    const seed = reviewSeed.map((entry) => ({
      ...entry,
      productId: product?.id,
      isSeed: true,
    }))
    const merged = [...seed, ...approvedCustomerReviews]

    const filtered =
      reviewFilter === 'photos'
        ? merged.filter((review) => review.hasPhoto)
        : merged

    return sortReviews(filtered, reviewSort)
  }, [product?.id, reviewFilter, reviewSort, approvedCustomerReviews])

  const starBars = useMemo(() => ratingDistribution(reviews), [reviews])

  const handleHelpful = async (review) => {
    if (review.isSeed) return
    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent(`/product/${id}`)}`)
      return
    }
    setHelpfulBusyId(review.id)
    try {
      await markReviewHelpful(review.id)
    } finally {
      setHelpfulBusyId('')
    }
  }

  const reviewsPerPage = 2
  const totalReviewPages = Math.max(1, Math.ceil(reviews.length / reviewsPerPage))
  const paginatedReviews = reviews.slice(
    (reviewPage - 1) * reviewsPerPage,
    reviewPage * reviewsPerPage,
  )

  const relatedProducts = useMemo(
    () =>
      products
        .filter((item) => item.id !== product?.id)
        .slice(0, 4),
    [products, product?.id],
  )

  const recentlyViewed = useMemo(() => {
    const ids = JSON.parse(localStorage.getItem('recentlyViewedProducts') || '[]')
    return ids
      .filter((itemId) => itemId !== product?.id)
      .map((itemId) => products.find((entry) => entry.id === itemId))
      .filter(Boolean)
      .slice(0, 5)
  }, [products, product?.id])

  useLayoutEffect(() => {
    scrollToTopInstant()
  }, [id])

  useEffect(() => {
    const onScroll = () => setShowStickyBar(window.scrollY > 520)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!product?.id) return
    const ids = JSON.parse(localStorage.getItem('recentlyViewedProducts') || '[]')
    const updated = [product.id, ...ids.filter((itemId) => itemId !== product.id)].slice(0, 12)
    localStorage.setItem('recentlyViewedProducts', JSON.stringify(updated))
  }, [product?.id])

  const priceNum = Number(product?.price || 0)
  const compareAtNum = priceNum * 1.22
  const lowStock = (product?.reviews || 0) < 140
  const viewingCount = 17 + ((product?.reviews || 0) % 9)

  const handleAddToCart = () => {
    if (!product) return
    for (let index = 0; index < qty; index += 1) {
      addToCart({ ...product, selectedShade: shade, selectedSize: size, selectedBundle: bundle })
    }
    showAddedToCartToast()
  }

  const handleBuyNow = () => {
    if (!product) return
    setIsBuyingNow(true)
    handleAddToCart()
    scrollToTopInstant()
    navigate('/cart')
  }

  const handleNewsletterSubmit = (event) => {
    event.preventDefault()
    if (!newsletterEmail.trim()) {
      setNewsletterError('Please enter your email first.')
      setNewsletterMessage('')
      return
    }
    setIsSubscribing(true)
    setNewsletterError('')
    setNewsletterMessage('Subscribed successfully. Welcome to the Private Beauty Edit.')
    setNewsletterEmail('')
    setTimeout(() => {
      setIsSubscribing(false)
    }, 500)
  }

  const handleRelatedWishlist = (event, item) => {
    event.preventDefault()
    event.stopPropagation()
    toggleWishlist(item)
    setRelatedWishlistedId(item.id)
  }

  const handleRelatedAddToCart = (event, item) => {
    event.preventDefault()
    event.stopPropagation()
    addToCart(item)
    showAddedToCartToast()
    setRelatedAddedId(item.id)
    setTimeout(() => setRelatedAddedId(''), 900)
  }

  if (!product && !catalogReady) {
    return <p className="container-lux px-4 py-20">Loading product...</p>
  }
  if (!product) return <p className="container-lux px-4 py-20">Product not found.</p>

  return (
    <>
      <section className="bg-[#f9f7f2] py-5">
        <div className="container-lux px-4 text-sm text-[#5f554b]">
          <Link className="hover:text-[#2B0504]" to="/">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link className="hover:text-[#2B0504]" to="/shop">
            Shop
          </Link>
          <span className="mx-2">/</span>
          <span className="capitalize">{product.category}</span>
        </div>
      </section>

      <section className="section-space bg-[#f9f7f2] pt-8">
        <div className="container-lux grid gap-10 px-4 xl:grid-cols-[1.04fr_0.96fr]">
          <div className="grid gap-4 md:grid-cols-[108px_1fr]">
            <div className="order-2 flex gap-3 overflow-x-auto pb-2 md:order-1 md:max-h-[640px] md:flex-col md:overflow-y-auto md:overflow-x-hidden md:pb-0">
              {mediaItems.map((media, index) => (
                <button
                  key={`${media.type}-${index}`}
                  onClick={() => setActiveMedia(index)}
                  className={`relative min-w-[92px] overflow-hidden rounded-xl border transition md:min-h-[102px] ${
                    activeMedia === index
                      ? 'border-[#B58E5F] ring-2 ring-[#B58E5F]/40'
                      : 'border-[#d9c8b3] hover:border-[#B58E5F]'
                  }`}
                  aria-label={`Show media ${index + 1}`}
                >
                  {media.type === 'video' ? (
                    <div className="grid h-20 place-items-center bg-[#2B0504] text-white md:h-full">
                      <FiPlay />
                    </div>
                  ) : (
                    <ResponsiveImage
                      src={media.src}
                      alt={media.alt}
                      className="h-20 w-full md:h-full"
                      sizes="96px"
                    />
                  )}
                </button>
              ))}
            </div>

            <div className="order-1 md:order-2">
              <motion.div
                key={activeMedia}
                initial={{ opacity: 0.25 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35 }}
                className="group relative overflow-hidden rounded-3xl border border-[#d9c8b3] bg-white shadow-[0_18px_42px_rgba(43,5,4,0.09)]"
              >
                {mediaItems[activeMedia]?.type === 'video' ? (
                  <video
                    controls
                    className="h-[62vw] min-h-[300px] max-h-[420px] w-full bg-black object-cover sm:h-[520px] sm:max-h-none lg:h-[640px]"
                    src={mediaItems[activeMedia].src}
                  />
                ) : (
                  <div
                    className={`h-[62vw] min-h-[300px] max-h-[420px] sm:h-[520px] sm:max-h-none lg:h-[640px] ${rotatePreview ? 'animate-[spin_11s_linear_infinite]' : ''}`}
                  >
                    <ResponsiveImage
                      src={mediaItems[activeMedia]?.src}
                      alt={mediaItems[activeMedia]?.alt}
                      className="h-full w-full transition duration-500 group-hover:scale-[1.08]"
                      sizes="(min-width: 1280px) 50vw, 100vw"
                      loading="eager"
                    />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_18%,rgba(181,142,95,0.16),transparent_42%)]" />
                <button
                  onClick={() => setRotatePreview((prev) => !prev)}
                  className="absolute bottom-4 right-4 rounded-full border border-[#B58E5F] bg-white/90 px-4 py-2 text-xs font-semibold tracking-[0.1em] text-[#2B0504] uppercase backdrop-blur"
                >
                  {rotatePreview ? 'Stop 360°' : '360° Preview'}
                </button>
              </motion.div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#2B0504] px-3 py-1 text-xs tracking-[0.14em] text-[#f9f7f2] uppercase">
                  {product.sale || 'Trending'}
                </span>
                <span className="rounded-full border border-[#d4be9f] bg-white px-3 py-1 text-xs tracking-[0.14em] text-[#775b38] uppercase">
                  Premium {product.category}
                </span>
              </div>
              <p className="text-sm tracking-[0.12em] text-[#7a6852] uppercase">Luxury Beauty Atelier</p>
              <h1 className="font-display text-2xl leading-tight text-[#1A1A1A] sm:text-4xl lg:text-[2.85rem]">
                {product.title}
              </h1>
              <p className="max-w-xl text-[#51473d]">
                {typeof product.description === 'string' && product.description.trim()
                  ? product.description
                  : 'A couture complexion essential crafted with luminous pigments and skincare actives for cinematic, soft-focus perfection.'}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <span className="inline-flex items-center gap-1 text-[#2B0504]">
                  <FiStar className="text-[#B58E5F]" />
                  {product.rating} rating
                </span>
                <span className="text-[#5f554b]">{product.reviews}+ customer reviews</span>
                <span className="inline-flex items-center gap-1 text-[#2B0504]">
                  <FiUsers className="text-[#B58E5F]" /> {viewingCount} people viewing now
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#dcc9b1] bg-white p-5">
              <div className="flex items-end gap-3">
                <p className="text-3xl font-semibold text-[#2B0504]">{formatRs(priceNum)}</p>
                <p className="text-lg text-[#8a7a67] line-through">{formatRs(compareAtNum)}</p>
              </div>
              <p className={`mt-2 text-sm ${lowStock ? 'text-[#7d100d]' : 'text-[#295937]'}`}>
                {lowStock ? 'Low stock. Only a few units left.' : 'In stock and ready to dispatch.'}
              </p>
              <p className="mt-1 text-sm text-[#5f554b]">
                Delivery estimate: <span className="font-medium text-[#2B0504]">2-4 business days</span>
              </p>
            </div>

            <div className="space-y-4 rounded-2xl border border-[#decbb4] bg-white p-5">
              <div>
                <p className="mb-2 text-sm font-semibold tracking-[0.08em] text-[#2B0504] uppercase">Shade</p>
                <div className="flex flex-wrap gap-2">
                  {shadeVariants.map((option) => (
                    <button
                      key={option}
                      onClick={() => setShade(option)}
                      className={`rounded-full border px-3 py-1.5 text-sm transition ${
                        shade === option
                          ? 'border-[#B58E5F] bg-[#f7f0e6] text-[#2B0504]'
                          : 'border-[#d9cab7] hover:border-[#B58E5F]'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-semibold tracking-[0.08em] text-[#2B0504] uppercase">Size</p>
                <div className="flex flex-wrap gap-2">
                  {sizeVariants.map((option) => (
                    <button
                      key={option}
                      onClick={() => setSize(option)}
                      className={`rounded-full border px-3 py-1.5 text-sm transition ${
                        size === option
                          ? 'border-[#B58E5F] bg-[#f7f0e6] text-[#2B0504]'
                          : 'border-[#d9cab7] hover:border-[#B58E5F]'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-semibold tracking-[0.08em] text-[#2B0504] uppercase">Bundle</p>
                <div className="flex flex-wrap gap-2">
                  {bundleVariants.map((option) => (
                    <button
                      key={option}
                      onClick={() => setBundle(option)}
                      className={`rounded-full border px-3 py-1.5 text-sm transition ${
                        bundle === option
                          ? 'border-[#B58E5F] bg-[#f7f0e6] text-[#2B0504]'
                          : 'border-[#d9cab7] hover:border-[#B58E5F]'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold tracking-[0.08em] text-[#2B0504] uppercase">Qty</span>
                <div className="inline-flex items-center rounded-full border border-[#d7c4ad]">
                  <button
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    className="px-3 py-1.5 text-[#2B0504]"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="min-w-9 text-center text-sm">{qty}</span>
                  <button
                    onClick={() => setQty((prev) => prev + 1)}
                    className="px-3 py-1.5 text-[#2B0504]"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  onClick={handleAddToCart}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#B58E5F] bg-[#2B0504] px-5 py-3 text-sm font-semibold tracking-[0.08em] text-white uppercase transition hover:shadow-[0_10px_26px_rgba(43,5,4,0.25)]"
                >
                  <FiShoppingBag /> Add to Cart
                </button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => toggleWishlist(product)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2B0504] bg-transparent px-5 py-3 text-sm font-semibold tracking-[0.08em] text-[#2B0504] uppercase transition hover:scale-[1.01]"
                >
                  <FiHeart
                    className={`transition-colors ${isWishlisted ? WISHLIST_HEART_ACTIVE_CLASS : ''}`}
                    strokeWidth={isWishlisted ? 0 : 1.75}
                  />{' '}
                  {isWishlisted ? 'Saved' : 'Wishlist'}
                </motion.button>
              </div>
              <button
                onClick={handleBuyNow}
                className={`w-full rounded-xl border px-5 py-3 text-sm font-semibold tracking-[0.08em] uppercase transition ${
                  isBuyingNow
                    ? 'border-[#2B0504] bg-[#2B0504] text-white'
                    : 'border-[#B58E5F] bg-[#B58E5F] text-[#2B0504] hover:border-[#2B0504] hover:bg-[#2B0504] hover:text-white active:border-[#2B0504] active:bg-[#2B0504] active:text-white'
                }`}
              >
                Buy Now
              </button>
            </div>

            <div className="grid gap-2 text-sm text-[#564a40]">
              <p className="inline-flex items-center gap-2">
                <FiPackage className="text-[#B58E5F]" /> SKU: MV-{product.id.toUpperCase()}-GL
              </p>
              <p className="inline-flex items-center gap-2">
                <FiCheckCircle className="text-[#B58E5F]" /> Tags: luxury, glow, {product.category}, editorial beauty
              </p>
              <p className="inline-flex items-center gap-2">
                <FiClock className="text-[#B58E5F]" /> Last purchased 2 minutes ago
              </p>
            </div>
          </div>
        </div>
      </section>

      <motion.section className="section-space bg-white" {...sectionReveal}>
        <div className="container-lux px-4">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="rounded-3xl border border-[#e1cfba] bg-[#f9f7f2] p-6">
              <h2 className="font-display text-3xl text-[#2B0504]">Editorial Product Story</h2>
              <p className="mt-4 text-[#4e4339]">
                Inspired by backstage artistry and skin-first beauty rituals, this formula delivers a naturally perfected finish with
                breathable coverage and long-wear comfort. It soft-focuses texture while maintaining skin realism.
              </p>
              <ul className="mt-5 grid gap-3 text-[#4e4339]">
                <li>• Key ingredients: niacinamide, peptide complex, rose bio-ferment</li>
                <li>• Benefits: blur pores, smooth texture, increase radiance</li>
                <li>• Compatibility: all skin types including sensitive</li>
                <li>• How to use: apply 1-2 pumps with brush or fingertips</li>
              </ul>
            </div>

            <div className="rounded-3xl border border-[#e1cfba] bg-[#f9f7f2] p-6">
              <h2 className="font-display text-3xl text-[#2B0504]">Before & After Results</h2>
              <div className="relative mt-5 h-[290px] overflow-hidden rounded-2xl sm:h-[340px]">
                <ResponsiveImage
                  src="https://images.unsplash.com/photo-1617897903246-719242758050?q=80&w=1200&auto=format&fit=crop"
                  alt="Before use"
                  className="absolute inset-0 h-full w-full"
                  sizes="(min-width: 1024px) 40vw, 100vw"
                />
                <div className="absolute inset-0 overflow-hidden" style={{ width: `${comparePosition}%` }}>
                  <ResponsiveImage
                    src="https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?q=80&w=1200&auto=format&fit=crop"
                    alt="After use"
                    className="h-full w-full"
                    sizes="(min-width: 1024px) 40vw, 100vw"
                  />
                </div>
                <div
                  className="absolute inset-y-0 w-0.5 bg-white"
                  style={{ left: `${comparePosition}%` }}
                  aria-hidden="true"
                />
              </div>
              <input
                type="range"
                min={15}
                max={85}
                value={comparePosition}
                onChange={(event) => setComparePosition(Number(event.target.value))}
                className="mt-4 w-full accent-[#2B0504]"
                aria-label="Before after slider"
              />
              <p className="mt-2 text-sm text-[#5e5349]">Visible smoothness and brightness after 14 days.</p>
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section className="section-space bg-[#f9f7f2]" {...sectionReveal}>
        <div className="container-lux px-4">
          <h2 className="font-display text-3xl text-[#2B0504] sm:text-4xl">Frequently Bought Together</h2>
          <div className="mt-7 flex items-center gap-3 overflow-x-auto pb-2">
            {[product, ...relatedProducts.slice(0, 2)].map((item, index, array) => (
              <div key={item.id} className="flex items-center gap-3">
                <motion.div
                  whileHover={{ y: -3 }}
                  className="min-w-[78vw] rounded-2xl border border-[#decab3] bg-white p-4 sm:min-w-[245px]"
                >
                <ResponsiveImage
                  src={productDisplayImage(item)}
                  alt={item.title}
                  className="h-40 rounded-xl"
                  sizes="220px"
                />
                <p className="mt-3 text-sm font-medium text-[#1A1A1A]">{item.title}</p>
                <p className="mt-1 text-[#2B0504]">{formatRs(item.price)}</p>
                </motion.div>
                {index < array.length - 1 && (
                  <div className="grid h-10 w-10 place-items-center rounded-full border border-[#d8c1a3] bg-white text-xl text-[#B58E5F]">
                    +
                  </div>
                )}
              </div>
            ))}

            <button
              onClick={handleAddToCart}
              className="min-h-[180px] min-w-[62vw] rounded-xl border border-[#B58E5F] bg-[#2B0504] px-5 py-3 text-sm font-semibold tracking-[0.08em] text-white uppercase transition hover:bg-[#3d0f0d] sm:min-h-[214px] sm:min-w-[170px]"
            >
              Add Bundle to Cart
            </button>
          </div>
          <p className="mt-3 text-sm text-[#6e6051]">Bundle savings: {formatRs(5900)}</p>
        </div>
      </motion.section>

      <motion.section className="section-space bg-white" {...sectionReveal}>
        <div className="container-lux px-4">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-3xl text-[#2B0504] sm:text-4xl">Customer Reviews</h2>
            <div className="flex gap-2">
              <select
                value={reviewFilter}
                onChange={(event) => {
                  setReviewFilter(event.target.value)
                  setReviewPage(1)
                }}
                className="rounded-lg border border-[#d8c6b0] bg-white px-3 py-2 text-sm"
                aria-label="Filter reviews"
              >
                <option value="all">All Reviews</option>
                <option value="photos">Photo Reviews</option>
              </select>
              <select
                value={reviewSort}
                onChange={(event) => {
                  setReviewSort(event.target.value)
                  setReviewPage(1)
                }}
                className="rounded-lg border border-[#d8c6b0] bg-white px-3 py-2 text-sm"
                aria-label="Sort reviews"
              >
                <option value="top">Top Helpful</option>
                <option value="highest">Highest Rating</option>
                <option value="recent">Most Recent</option>
              </select>
            </div>
          </div>

          <WriteReviewForm
            productId={product?.id}
            productTitle={product?.title}
            myReview={myReview}
            myReviewLoading={myReviewLoading}
          />

          <div className="mb-6 grid gap-4 rounded-2xl border border-[#dfccb5] bg-[#f9f7f2] p-5 sm:grid-cols-4">
            {[5, 4, 3, 2].map((star) => (
              <div key={star} className="rounded-xl bg-white p-3">
                <p className="text-sm text-[#2B0504]">{star} Star</p>
                <div className="mt-2 h-2 rounded-full bg-[#e7ddd0]">
                  <div
                    className="h-2 rounded-full bg-[#B58E5F] transition-[width] duration-500"
                    style={{ width: `${starBars[star] ?? 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            {paginatedReviews.length === 0 ? (
              <p className="rounded-2xl border border-[#decab2] bg-white p-6 text-sm text-[#6b5e50]">
                No reviews match this filter yet.
              </p>
            ) : (
              paginatedReviews.map((review) => (
                <article key={review.id} className="rounded-2xl border border-[#decab2] bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <ResponsiveImage src={review.avatar} alt={review.name} className="h-12 w-12 rounded-full object-cover" sizes="48px" />
                      <div>
                        <p className="font-medium text-[#1A1A1A]">{review.name}</p>
                        <p className="text-xs text-[#6b5e50]">
                          {review.verified ? 'Verified Purchase' : 'Customer Review'}
                        </p>
                      </div>
                    </div>
                    <p className="inline-flex items-center gap-1 text-sm text-[#2B0504]">
                      <FiStar className="text-[#B58E5F]" /> {review.rating}.0
                    </p>
                  </div>
                  <h3 className="mt-3 font-semibold text-[#2B0504]">{review.title}</h3>
                  <p className="mt-2 text-[#55483d]">{review.text}</p>
                  {review.isSeed ? (
                    <p className="mt-3 text-sm text-[#6b5e50]">Helpful ({review.helpful})</p>
                  ) : (
                    <button
                      type="button"
                      disabled={helpfulBusyId === review.id}
                      onClick={() => handleHelpful(review)}
                      className="mt-3 text-sm text-[#2B0504] underline disabled:opacity-50"
                    >
                      Helpful ({review.helpful})
                    </button>
                  )}
                </article>
              ))
            )}
          </div>

          <div className="mt-5 flex items-center gap-2">
            {Array.from({ length: totalReviewPages }, (_, index) => (
              <button
                key={index + 1}
                onClick={() => setReviewPage(index + 1)}
                className={`h-9 w-9 rounded-full border text-sm ${
                  reviewPage === index + 1
                    ? 'border-[#2B0504] bg-[#2B0504] text-white'
                    : 'border-[#d7c4ad] text-[#2B0504]'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>
      </motion.section>

      {relatedProducts.length > 0 && (
        <motion.section className="section-space bg-[#f9f7f2]" {...sectionReveal}>
          <div className="container-lux px-4">
            <h2 className="font-display text-3xl text-[#2B0504] sm:text-4xl">Related Products</h2>
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <motion.article
                  key={item.id}
                  whileHover={{ y: -4 }}
                  className="rounded-2xl border border-[#decab3] bg-white p-4 transition hover:shadow-[0_16px_30px_rgba(43,5,4,0.1)]"
                >
                  <Link to={`/product/${item.id}`}>
                    <ResponsiveImage src={productDisplayImage(item)} alt={item.title} className="h-52 rounded-xl" sizes="300px" />
                    <p className="mt-3 text-sm font-medium">{item.title}</p>
                    <p className="mt-1 text-[#2B0504]">{formatRs(item.price)}</p>
                  </Link>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={(event) => handleRelatedWishlist(event, item)}
                      className={`rounded-lg border px-3 py-2 text-xs uppercase transition ${
                        wishlist.some((entry) => String(entry.id) === String(item.id)) || relatedWishlistedId === item.id
                          ? WISHLIST_BTN_ACTIVE_CLASS
                          : 'border-[#d7c4ad]'
                      }`}
                    >
                      {wishlist.some((entry) => String(entry.id) === String(item.id)) || relatedWishlistedId === item.id
                        ? 'Wishlisted'
                        : 'Wishlist'}
                    </button>
                    <button
                      type="button"
                      onClick={(event) => handleRelatedAddToCart(event, item)}
                      className="rounded-lg border border-[#B58E5F] bg-[#2B0504] px-3 py-2 text-xs text-white uppercase"
                    >
                      {relatedAddedId === item.id ? 'Added' : 'Add'}
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </motion.section>
      )}

      {recentlyViewed.length > 0 && (
        <motion.section className="section-space bg-white pt-0" {...sectionReveal}>
          <div className="container-lux px-4">
            <h2 className="font-display text-3xl text-[#2B0504]">Recently Viewed</h2>
            <div className="mt-6 flex gap-4 overflow-x-auto pb-2">
              {recentlyViewed.map((item) => (
                <Link
                  key={item.id}
                  to={`/product/${item.id}`}
                  className="min-w-[68vw] rounded-2xl border border-[#dbc8b2] bg-[#f9f7f2] p-3 sm:min-w-[220px]"
                >
                  <ResponsiveImage src={productDisplayImage(item)} alt={item.title} className="h-36 rounded-xl" sizes="220px" />
                  <p className="mt-2 text-sm font-medium text-[#1A1A1A]">{item.title}</p>
                </Link>
              ))}
            </div>
          </div>
        </motion.section>
      )}

      <motion.section className="section-space bg-[#f9f7f2] pt-0" {...sectionReveal}>
        <div className="container-lux px-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[#dcc9b2] bg-white p-5">
              <p className="inline-flex items-center gap-2 text-[#2B0504]"><FiTruck className="text-[#B58E5F]" /> Shipping</p>
              <p className="mt-2 text-sm text-[#5b4f44]">Complimentary standard delivery on orders above Rs. 2,999.</p>
            </div>
            <div className="rounded-2xl border border-[#dcc9b2] bg-white p-5">
              <p className="inline-flex items-center gap-2 text-[#2B0504]"><FiShield className="text-[#B58E5F]" /> Secure Payment</p>
              <p className="mt-2 text-sm text-[#5b4f44]">All transactions are encrypted and protected.</p>
            </div>
            <div className="rounded-2xl border border-[#dcc9b2] bg-white p-5">
              <p className="inline-flex items-center gap-2 text-[#2B0504]"><FiPackage className="text-[#B58E5F]" /> Returns</p>
              <p className="mt-2 text-sm text-[#5b4f44]">14-day returns for unopened items with easy pickup support.</p>
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section className="section-space bg-white pt-0" {...sectionReveal}>
        <div className="container-lux px-4">
          <h2 className="font-display text-3xl text-[#2B0504]">FAQs</h2>
          <div className="mt-6 space-y-3">
            {faqItems.map((item, index) => (
              <div key={item.q} className="rounded-xl border border-[#dcc8b2] bg-[#f9f7f2]">
                <button
                  onClick={() => setFaqOpen((current) => (current === index ? -1 : index))}
                  className="flex w-full items-center justify-between px-4 py-3 text-left"
                  aria-expanded={faqOpen === index}
                >
                  <span className="font-medium text-[#2B0504]">{item.q}</span>
                  <FiChevronDown className={faqOpen === index ? 'rotate-180' : ''} />
                </button>
                <AnimatePresence>
                  {faqOpen === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden px-4 pb-4 text-sm text-[#56493e]"
                    >
                      {item.a}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      <motion.section className="pb-16 pt-4" {...sectionReveal}>
        <div className="container-lux px-4">
          <div className="rounded-3xl bg-gradient-to-r from-[#2B0504] to-[#5e2f2a] px-6 py-10 text-center text-white sm:px-10">
            <p className="text-xs tracking-[0.22em] text-[#d9bd99] uppercase">Private Beauty Edit</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl">Get Early Access to New Drops</h2>
            <p className="mx-auto mt-3 max-w-2xl text-[#f3e8d8]">
              Join our newsletter for insider launches, artist masterclasses, and curated luxury rituals.
            </p>
            <form
              onSubmit={handleNewsletterSubmit}
              className="mx-auto mt-6 flex max-w-xl flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                required
                placeholder="Enter your email"
                className="w-full rounded-xl border border-[#c8a67f] bg-white/10 px-4 py-3 text-white placeholder:text-[#eadcca]"
                aria-label="Email address"
                value={newsletterEmail}
                onChange={(event) => {
                  setNewsletterEmail(event.target.value)
                  if (newsletterMessage) setNewsletterMessage('')
                  if (newsletterError) setNewsletterError('')
                }}
              />
              <button
                type="submit"
                className="rounded-xl border border-[#B58E5F] bg-[#B58E5F] px-6 py-3 font-semibold text-[#2B0504] transition hover:bg-[#d0ac7e] disabled:cursor-not-allowed disabled:opacity-70"
                disabled={isSubscribing}
              >
                {isSubscribing ? 'Subscribing...' : 'Subscribe'}
              </button>
            </form>
            {newsletterMessage && (
              <p
                className="mx-auto mt-3 max-w-xl rounded-lg border border-[#d5bb99] bg-white/10 px-4 py-2 text-sm text-[#f8efe3]"
                role="status"
                aria-live="polite"
              >
                {newsletterMessage}
              </p>
            )}
            {newsletterError && (
              <p className="mx-auto mt-3 max-w-xl rounded-lg bg-[#7d1b15] px-4 py-2 text-sm text-[#fff1e9]">
                {newsletterError}
              </p>
            )}
          </div>
        </div>
      </motion.section>

      <AnimatePresence>
        {showStickyBar && (
          <motion.div
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed bottom-3 left-1/2 z-50 w-[calc(100%-1rem)] max-w-4xl -translate-x-1/2 rounded-2xl border border-[#d5bea1] bg-[#f9f7f2]/95 p-3 shadow-[0_14px_30px_rgba(43,5,4,0.18)] backdrop-blur"
          >
            <div className="flex flex-wrap items-center gap-3">
              <ResponsiveImage src={productDisplayImage(product)} alt={product.title} className="h-14 w-14 rounded-lg" sizes="56px" />
              <div className="mr-auto min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[#1A1A1A]">{product.title}</p>
                <p className="text-sm text-[#2B0504]">{formatRs(priceNum)}</p>
              </div>
              <select
                value={shade}
                onChange={(event) => setShade(event.target.value)}
                className="rounded-lg border border-[#d7c3ad] bg-white px-2 py-2 text-xs"
                aria-label="Select shade from sticky panel"
              >
                {shadeVariants.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              <button
                onClick={handleAddToCart}
                className="rounded-lg border border-[#B58E5F] bg-[#2B0504] px-4 py-2 text-xs font-semibold tracking-[0.08em] text-white uppercase"
              >
                Add to cart
              </button>
              <button
                onClick={handleBuyNow}
                className={`rounded-lg border px-4 py-2 text-xs font-semibold tracking-[0.08em] uppercase transition ${
                  isBuyingNow
                    ? 'border-[#2B0504] bg-[#2B0504] text-white'
                    : 'border-[#B58E5F] bg-[#B58E5F] text-[#2B0504] hover:border-[#2B0504] hover:bg-[#2B0504] hover:text-white active:border-[#2B0504] active:bg-[#2B0504] active:text-white'
                }`}
              >
                Buy now
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default ProductDetailsPage
