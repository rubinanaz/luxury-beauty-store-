import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import ResponsiveImage from '../common/ResponsiveImage'
import { formatBlogDate } from '../../utils/formatDate'

const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.8, ease: 'easeOut' },
}

const FeaturedPost = ({ post }) => {
  if (!post) return null
  const readLabel = `${post.readTimeMinutes ?? 5} min read`

  return (
    <motion.section
      className="bg-[#F9F7F2] py-24 md:py-32"
      aria-labelledby="featured-post-heading"
      {...reveal}
    >
      <div className="container-lux max-w-7xl px-4">
        <p className="font-[Poppins,sans-serif] text-xs font-medium tracking-[0.22em] text-[#B58E5F] uppercase">
          Featured Story
        </p>
        <div className="mt-6 grid overflow-hidden rounded-[32px] border border-[#E8D9C5] bg-white shadow-[0_10px_40px_rgba(0,0,0,0.08)] lg:grid-cols-12 lg:gap-0">
          <motion.div
            className="relative min-h-[280px] lg:col-span-7"
            whileHover={{ scale: 1.01 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          >
            <ResponsiveImage
              src={post.image}
              alt={post.imageAlt || post.title}
              className="h-full min-h-[280px] w-full lg:min-h-[420px]"
              sizes="(min-width: 1024px) 58vw, 100vw"
              loading="eager"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#2B0504]/25 via-transparent to-transparent"
              aria-hidden="true"
            />
          </motion.div>
          <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-5 lg:p-12">
            <span className="w-fit rounded-full border border-[#E8D9C5] bg-[#F9F7F2] px-4 py-1.5 font-[Poppins,sans-serif] text-[11px] font-medium tracking-[0.14em] text-[#2B0504] uppercase">
              {post.category}
            </span>
            <p className="mt-4 font-[family-name:var(--font-sans)] text-sm text-[#6F6F6F]">
              {formatBlogDate(post.publishedAt)} · {readLabel}
            </p>
            <h2
              id="featured-post-heading"
              className="mt-3 font-[family-name:var(--font-display)] text-4xl font-semibold leading-tight text-[#1A1A1A] md:text-5xl"
            >
              {post.title}
            </h2>
            <p className="mt-5 font-[family-name:var(--font-sans)] text-base leading-relaxed text-[#6F6F6F]">
              {post.excerpt}
            </p>
            <motion.div className="mt-8" whileHover={{ x: 4 }} transition={{ duration: 0.4 }}>
              <Link
                to={`/blog/${post.slug}`}
                className="inline-flex items-center gap-2 rounded-3xl border border-[#B58E5F] bg-[#2B0504] px-6 py-3 font-[Poppins,sans-serif] text-sm font-semibold tracking-[0.1em] text-[#F9F7F2] uppercase shadow-[0_10px_40px_rgba(43,5,4,0.15)] transition-colors hover:bg-[#3d0f0d] focus-visible:outline focus-visible:ring-2 focus-visible:ring-[#B58E5F]"
              >
                Read More
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.section>
  )
}

export default FeaturedPost
