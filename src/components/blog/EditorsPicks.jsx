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

const EditorsPicks = ({ posts }) => {
  const [lead, ...rest] = posts?.length ? posts : []
  if (!lead) return null

  return (
    <motion.section className="bg-[#F9F7F2] py-24 md:py-32" aria-labelledby="editors-heading" {...reveal}>
      <div className="container-lux max-w-7xl px-4">
        <p className="font-[Poppins,sans-serif] text-xs font-medium tracking-[0.22em] text-[#B58E5F] uppercase">
          Curated
        </p>
        <h2
          id="editors-heading"
          className="mt-2 font-[family-name:var(--font-display)] text-4xl font-semibold text-[#1A1A1A] md:text-5xl"
        >
          Editor&apos;s Picks
        </h2>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-start">
          <motion.div
            className="lg:col-span-7"
            whileHover={{ y: -4 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          >
            <Link
              to={`/blog/${lead.slug}`}
              className="group block overflow-hidden rounded-[32px] border border-[#E8D9C5] bg-white shadow-[0_10px_40px_rgba(0,0,0,0.08)] outline-none focus-visible:ring-2 focus-visible:ring-[#B58E5F] focus-visible:ring-offset-2"
            >
              <div className="relative min-h-[320px]">
                <ResponsiveImage
                  src={lead.image}
                  alt={lead.imageAlt || lead.title}
                  className="min-h-[320px] w-full transition-transform duration-[400ms] group-hover:scale-[1.03]"
                  sizes="(min-width: 1024px) 55vw, 100vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2B0504]/70 via-[#2B0504]/10 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-8 text-[#F9F7F2]">
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase backdrop-blur-md">
                    {lead.category}
                  </span>
                  <h3 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold leading-tight md:text-4xl">
                    {lead.title}
                  </h3>
                  <p className="mt-2 font-[family-name:var(--font-sans)] text-sm text-[#E8D9C5]">
                    {formatBlogDateShort(lead.publishedAt)} · {lead.readTimeMinutes ?? 5} min read
                  </p>
                </div>
              </div>
            </Link>
          </motion.div>

          <div className="flex flex-col gap-6 lg:col-span-5">
            {rest.slice(0, 3).map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.12 }}
              >
                <Link
                  to={`/blog/${post.slug}`}
                  className="group flex gap-4 rounded-3xl border border-[#E8D9C5] bg-white p-4 shadow-[0_8px_30px_rgba(0,0,0,0.05)] transition hover:border-[#B58E5F]/40 focus-visible:outline focus-visible:ring-2 focus-visible:ring-[#B58E5F]"
                >
                  <div className="relative h-28 w-28 flex-shrink-0 overflow-hidden rounded-2xl">
                    <ResponsiveImage
                      src={post.image}
                      alt=""
                      className="h-full w-full"
                      sizes="112px"
                    />
                  </div>
                  <div>
                    <p className="font-[Poppins,sans-serif] text-[10px] font-semibold tracking-[0.12em] text-[#B58E5F] uppercase">
                      {post.category}
                    </p>
                    <h4 className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-[#1A1A1A] group-hover:text-[#2B0504]">
                      {post.title}
                    </h4>
                    <p className="mt-1 font-[family-name:var(--font-sans)] text-xs text-[#6F6F6F]">
                      {post.readTimeMinutes ?? 5} min read
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  )
}

export default EditorsPicks
