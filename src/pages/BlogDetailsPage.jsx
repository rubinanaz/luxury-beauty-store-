import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiFacebook, FiLink, FiTwitter } from 'react-icons/fi'
import ResponsiveImage from '../components/common/ResponsiveImage'
import PremiumFooter from '../components/blog/PremiumFooter'
import Newsletter from '../components/blog/Newsletter'
import useBlogs from '../hooks/useBlogs'
import useProducts from '../hooks/useProducts'
import { usePageSeo } from '../hooks/usePageSeo'
import { formatBlogDate } from '../utils/formatDate'
import { productDisplayImage } from '../utils/productDisplayImage'
import { productTitle } from '../utils/normalizeStoreProduct'
import { blogPosts as fallbackPosts } from '../data/blogSeed'

const reveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.8, ease: 'easeOut' },
}

const formatRs = (value) => {
  const n = Math.round(Number(value) || 0)
  return `Rs. ${n.toLocaleString('en-PK', { maximumFractionDigits: 0 })}`
}

const BlogDetailsPage = () => {
  const { slug } = useParams()
  const { posts, loading } = useBlogs()
  const { products } = useProducts()

  const post = useMemo(() => {
    const list = posts.length ? posts : fallbackPosts
    return list.find((p) => p.slug === slug || p.id === slug)
  }, [posts, slug])

  const title = post ? `${post.title} | Luxury Beauty` : 'Article | Luxury Beauty'
  const desc = post?.excerpt || 'Luxury Beauty editorial beauty journal.'
  usePageSeo(title, desc)

  const related = useMemo(() => {
    if (!post) return []
    const list = posts.length ? posts : fallbackPosts
    return list
      .filter((p) => p.id !== post.id && p.category === post.category)
      .slice(0, 3)
  }, [post, posts])

  const recommended = useMemo(() => {
    if (!post) return products.slice(0, 4)
    const ids = post.relatedProductIds || []
    const picked = products.filter((p) => ids.includes(String(p.id)))
    if (picked.length) return picked.slice(0, 4)
    const cat = String(post.category || '').toLowerCase()
    const byCat = products.filter((p) => String(p.category || '').toLowerCase() === cat)
    if (byCat.length) return byCat.slice(0, 4)
    return products.slice(0, 4)
  }, [post, products])

  const onShare = async () => {
    if (!post) return
    const url =
      typeof window !== 'undefined' ? window.location.href : `/blog/${post.slug}`
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, text: post.excerpt, url })
      } else {
        await navigator.clipboard.writeText(url)
      }
    } catch {
      /* ignore */
    }
  }

  if (!loading && !post) {
    return (
      <>
        <section className="min-h-[60vh] bg-[#F9F7F2] px-4 py-24 text-center">
          <p className="font-[family-name:var(--font-poppins)] text-xs tracking-[0.2em] text-[#B58E5F] uppercase">
            Journal
          </p>
          <h1 className="mt-4 font-[family-name:var(--font-display)] text-4xl text-[#1A1A1A]">
            This story is unavailable
          </h1>
          <Link
            to="/blog"
            className="mt-8 inline-flex rounded-[32px] border border-[#2B0504] bg-[#2B0504] px-8 py-3 font-[family-name:var(--font-poppins)] text-sm font-semibold tracking-wide text-[#F9F7F2] uppercase"
          >
            Back to Journal
          </Link>
        </section>
        <PremiumFooter />
      </>
    )
  }

  if (!post) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#F9F7F2] text-[#6F6F6F]">
        Loading…
      </div>
    )
  }

  const body =
    Array.isArray(post.body) && post.body.length
      ? post.body
      : [
          { type: 'p', text: post.excerpt },
          {
            type: 'p',
            text: 'Continue exploring the Journal for rituals, science, and style notes curated by our editors.',
          },
        ]

  const shareTwitter = `https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`
  const shareFacebook = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`

  return (
    <>
      <article className="bg-[#F9F7F2]">
        <header className="relative min-h-[75vh] overflow-hidden bg-[#2B0504] text-[#F9F7F2] md:min-h-[85vh]">
          <motion.div
            initial={{ scale: 1.06 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="absolute inset-0 min-h-[75vh] md:min-h-[85vh]"
          >
            <ResponsiveImage
              src={post.image}
              alt={post.imageAlt || post.title}
              className="h-full min-h-[75vh] w-full object-cover opacity-45 md:min-h-[85vh]"
              sizes="100vw"
              loading="eager"
            />
          </motion.div>
          <div className="absolute inset-0 min-h-[75vh] bg-gradient-to-t from-[#2B0504] via-[#2B0504]/80 to-[#2B0504]/65 md:min-h-[85vh]" />
          <div className="container-lux relative z-10 mx-auto flex min-h-[75vh] max-w-4xl flex-col justify-center px-4 py-20 md:min-h-[85vh] md:py-32">
            <p className="font-[family-name:var(--font-poppins)] text-xs font-medium tracking-[0.24em] text-[#E8D9C5] uppercase">
              {post.category}
            </p>
            <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold leading-tight sm:text-4xl md:text-6xl">
              {post.title}
            </h1>
            <p className="mt-6 font-[family-name:var(--font-sans)] text-base leading-relaxed text-[#E8D9C5]/95 md:text-lg">
              {post.excerpt}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#E8D9C5]/25 pt-8 font-[family-name:var(--font-sans)] text-sm text-[#E8D9C5]">
              <div className="flex items-center gap-3">
                {post.author?.avatarUrl ? (
                  <img
                    src={post.author.avatarUrl}
                    alt=""
                    className="h-11 w-11 rounded-full object-cover ring-2 ring-[#B58E5F]/40"
                  />
                ) : null}
                <div>
                  <p className="font-medium text-[#F9F7F2]">{post.author?.name}</p>
                  <p className="text-xs text-[#E8D9C5]/85">{post.author?.role}</p>
                </div>
              </div>
              <span aria-hidden="true" className="hidden sm:inline">
                ·
              </span>
              <time dateTime={new Date(post.publishedAt).toISOString()}>{formatBlogDate(post.publishedAt)}</time>
              <span aria-hidden="true">
                ·
              </span>
              <span>{post.readTimeMinutes ?? 5} min read</span>
            </div>
          </div>
        </header>

        <div className="container-lux mx-auto max-w-3xl px-4 py-16 md:py-24">
          <div className="flex flex-wrap gap-3 border-b border-[#E8D9C5] pb-8" aria-label="Share article">
            <span className="w-full font-[family-name:var(--font-poppins)] text-xs font-semibold tracking-[0.14em] text-[#B58E5F] uppercase sm:w-auto">
              Share
            </span>
            <button
              type="button"
              onClick={onShare}
              className="inline-flex items-center gap-2 rounded-full border border-[#E8D9C5] bg-white px-4 py-2 text-sm text-[#1A1A1A] hover:border-[#B58E5F] focus-visible:outline focus-visible:ring-2 focus-visible:ring-[#B58E5F]"
            >
              <FiLink aria-hidden />
              Copy / Share
            </button>
            <a
              href={shareTwitter}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#E8D9C5] bg-white px-4 py-2 text-sm text-[#1A1A1A] hover:border-[#B58E5F]"
            >
              <FiTwitter aria-hidden />
              X
            </a>
            <a
              href={shareFacebook}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#E8D9C5] bg-white px-4 py-2 text-sm text-[#1A1A1A] hover:border-[#B58E5F]"
            >
              <FiFacebook aria-hidden />
              Facebook
            </a>
          </div>

          <div className="mt-12 max-w-none">
            {body.map((block, i) => {
              if (block.type === 'h2') {
                return (
                  <h2
                    key={i}
                    className="mt-12 font-[family-name:var(--font-display)] text-3xl font-semibold text-[#1A1A1A] first:mt-0 md:text-4xl"
                  >
                    {block.text}
                  </h2>
                )
              }
              if (block.type === 'quote') {
                return (
                  <blockquote
                    key={i}
                    className="my-10 border-l-4 border-[#B58E5F] bg-white/60 py-6 pl-6 pr-4 font-[family-name:var(--font-editorial)] text-2xl italic leading-relaxed text-[#2B0504] md:text-3xl"
                  >
                    “{block.text}”
                  </blockquote>
                )
              }
              return (
                <p
                  key={i}
                  className="mt-6 font-[family-name:var(--font-sans)] text-base leading-[1.85] text-[#1A1A1A]/90 first:mt-0 md:text-lg"
                >
                  {block.text}
                </p>
              )
            })}
          </div>

          {post.pullQuote ? (
            <motion.p
              {...reveal}
              className="mt-14 rounded-[32px] border border-[#E8D9C5] bg-white px-8 py-10 text-center font-[family-name:var(--font-editorial)] text-2xl italic text-[#2B0504] md:text-3xl"
            >
              {post.pullQuote}
            </motion.p>
          ) : null}
        </div>

        {recommended.length > 0 ? (
          <motion.section className="bg-white py-16 md:py-24" {...reveal} aria-labelledby="rec-heading">
            <div className="container-lux max-w-7xl px-4">
              <h2
                id="rec-heading"
                className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[#1A1A1A] md:text-4xl"
              >
                Beauty recommendations
              </h2>
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {recommended.map((p) => (
                  <Link
                    key={p.id}
                    to={`/product/${p.id}`}
                    className="group overflow-hidden rounded-[32px] border border-[#E8D9C5] bg-[#F9F7F2] shadow-[0_10px_40px_rgba(0,0,0,0.06)] transition hover:border-[#B58E5F]/40"
                  >
                    <div className="h-44 overflow-hidden">
                      <ResponsiveImage
                        src={productDisplayImage(p)}
                        alt={productTitle(p)}
                        className="h-full w-full transition-transform duration-[400ms] group-hover:scale-105"
                        sizes="(min-width: 1024px) 25vw, 50vw"
                      />
                    </div>
                    <div className="p-4">
                      <p className="font-[family-name:var(--font-poppins)] text-[10px] font-semibold tracking-[0.12em] text-[#B58E5F] uppercase">
                        {p.category}
                      </p>
                      <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-[#1A1A1A]">
                        {productTitle(p)}
                      </p>
                      <p className="mt-2 font-[family-name:var(--font-sans)] text-sm text-[#B58E5F]">{formatRs(p.price)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </motion.section>
        ) : null}

        {related.length > 0 ? (
          <motion.section className="bg-[#F9F7F2] py-16 md:py-24" {...reveal} aria-labelledby="related-heading">
            <div className="container-lux max-w-7xl px-4">
              <h2
                id="related-heading"
                className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[#1A1A1A] md:text-4xl"
              >
                Related articles
              </h2>
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {related.map((p) => (
                  <Link
                    key={p.id}
                    to={`/blog/${p.slug}`}
                    className="group overflow-hidden rounded-[32px] border border-[#E8D9C5] bg-white"
                  >
                    <div className="h-48 overflow-hidden">
                      <ResponsiveImage
                        src={p.image}
                        alt={p.imageAlt || p.title}
                        className="h-full w-full transition-transform duration-[400ms] group-hover:scale-105"
                        sizes="33vw"
                      />
                    </div>
                    <div className="p-5">
                      <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#1A1A1A]">
                        {p.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 font-[family-name:var(--font-sans)] text-sm text-[#6F6F6F]">
                        {p.excerpt}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </motion.section>
        ) : null}
      </article>

      <Newsletter />
      <PremiumFooter />
    </>
  )
}

export default BlogDetailsPage
