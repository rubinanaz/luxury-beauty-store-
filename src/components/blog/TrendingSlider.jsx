import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import ResponsiveImage from '../common/ResponsiveImage'
import { formatBlogDateShort } from '../../utils/formatDate'

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.8, ease: 'easeOut' },
}

const TrendingSlider = ({ posts }) => {
  const scrollerRef = useRef(null)
  const list = posts?.length ? posts : []

  if (!list.length) return null

  return (
    <motion.section className="bg-white py-24 md:py-32" aria-labelledby="trending-heading" {...reveal}>
      <div className="container-lux max-w-7xl px-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-[Poppins,sans-serif] text-xs font-medium tracking-[0.22em] text-[#B58E5F] uppercase">
              Now
            </p>
            <h2
              id="trending-heading"
              className="mt-2 font-[family-name:var(--font-display)] text-4xl font-semibold text-[#1A1A1A] md:text-5xl"
            >
              Trending Articles
            </h2>
          </div>
          <p className="max-w-md font-[family-name:var(--font-sans)] text-sm text-[#6F6F6F]">
            Swipe on mobile — a carousel of the stories our readers return to this week.
          </p>
        </div>

        <div
          ref={scrollerRef}
          className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Trending articles"
        >
          {list.map((post, i) => (
            <motion.article
              key={post.id}
              className="w-[min(100%,380px)] flex-shrink-0 snap-center sm:w-[420px]"
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, delay: i * 0.12, ease: 'easeOut' }}
              whileHover={{ y: -4 }}
            >
              <div className="overflow-hidden rounded-[32px] border border-[#E8D9C5] bg-[#F9F7F2] shadow-[0_10px_40px_rgba(0,0,0,0.06)]">
                <Link
                  to={`/blog/${post.slug}`}
                  className="block outline-none focus-visible:ring-2 focus-visible:ring-[#B58E5F] focus-visible:ring-offset-2"
                >
                  <div className="relative h-56">
                    <ResponsiveImage
                      src={post.image}
                      alt={post.imageAlt || post.title}
                      className="h-full w-full"
                      sizes="420px"
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-[#B58E5F] px-3 py-1 font-[Poppins,sans-serif] text-[10px] font-bold tracking-[0.14em] text-[#2B0504] uppercase">
                      Trending
                    </span>
                  </div>
                  <div className="p-6">
                    <p className="font-[family-name:var(--font-sans)] text-xs text-[#6F6F6F]">
                      {formatBlogDateShort(post.publishedAt)} · {post.readTimeMinutes ?? 5} min read
                    </p>
                    <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold text-[#1A1A1A]">
                      {post.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 font-[family-name:var(--font-sans)] text-sm text-[#6F6F6F]">
                      {post.excerpt}
                    </p>
                  </div>
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </motion.section>
  )
}

export default TrendingSlider
