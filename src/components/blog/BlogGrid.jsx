import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import ResponsiveImage from '../common/ResponsiveImage'
import { formatBlogDateShort } from '../../utils/formatDate'

const cardReveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.8, ease: 'easeOut' },
}

const BlogGrid = ({ posts }) => {
  if (!posts?.length) {
    return (
      <p className="py-16 text-center font-[family-name:var(--font-sans)] text-[#6F6F6F]">
        No articles match your filters yet.
      </p>
    )
  }

  return (
    <div
      id="blog-articles"
      className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3"
      role="feed"
      aria-label="Blog articles"
    >
      {posts.map((post, index) => (
        <motion.article
          key={post.id}
          {...cardReveal}
          transition={{ duration: 0.8, ease: 'easeOut', delay: index * 0.12 }}
          whileHover={{ y: -6 }}
          className="group flex flex-col overflow-hidden rounded-[32px] border border-[#E8D9C5] bg-[#F9F7F2] shadow-[0_10px_40px_rgba(0,0,0,0.06)] transition-shadow hover:border-[#B58E5F]/50 hover:shadow-[0_16px_48px_rgba(181,142,95,0.12)]"
        >
          <Link to={`/blog/${post.slug}`} className="relative block min-h-0 flex-1 outline-none focus-visible:ring-2 focus-visible:ring-[#B58E5F] focus-visible:ring-offset-2">
            <div className="relative h-52 overflow-hidden sm:h-56">
              <ResponsiveImage
                src={post.image}
                alt={post.imageAlt || post.title}
                className="h-full w-full transition-transform duration-[400ms] ease-out group-hover:scale-[1.05]"
                sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
              />
              <span className="absolute left-4 top-4 rounded-full bg-[#2B0504]/85 px-3 py-1 font-[Poppins,sans-serif] text-[10px] font-semibold tracking-[0.12em] text-[#F9F7F2] uppercase backdrop-blur-sm">
                {post.category}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-[family-name:var(--font-sans)] text-xs text-[#6F6F6F]">
                <time dateTime={new Date(post.publishedAt).toISOString()}>
                  {formatBlogDateShort(post.publishedAt)}
                </time>
                <span aria-hidden="true">·</span>
                <span>{post.readTimeMinutes ?? 5} min read</span>
              </div>
              <h3 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-semibold leading-snug text-[#1A1A1A]">
                {post.title}
              </h3>
              <p className="mt-2 line-clamp-3 flex-1 font-[family-name:var(--font-sans)] text-sm leading-relaxed text-[#6F6F6F]">
                {post.excerpt}
              </p>
              <p className="mt-4 font-[family-name:var(--font-sans)] text-xs tracking-wide text-[#6F6F6F]">
                By <span className="text-[#1A1A1A]">{post.author?.name || 'Luxury Beauty'}</span>
              </p>
              <span className="mt-4 inline-flex w-fit items-center font-[Poppins,sans-serif] text-sm font-semibold tracking-wide text-[#2B0504] underline decoration-[#B58E5F] decoration-2 underline-offset-4 transition-colors group-hover:text-[#B58E5F]">
                Read More
              </span>
            </div>
          </Link>
        </motion.article>
      ))}
    </div>
  )
}

export default BlogGrid
