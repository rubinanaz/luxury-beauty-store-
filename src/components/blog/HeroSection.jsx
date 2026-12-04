import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import ResponsiveImage from '../common/ResponsiveImage'

const easeOut = [0.16, 1, 0.3, 1]

const HeroSection = () => {
  const sectionRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.08])
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 48])

  const scrollToArticles = () => {
    document.getElementById('blog-articles')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[75vh] items-center justify-center overflow-hidden bg-[#2B0504] md:min-h-[85vh]"
      aria-labelledby="blog-hero-heading"
    >
      <motion.div
        style={{ scale: imageScale }}
        className="absolute inset-0 min-h-[75vh] md:min-h-[85vh]"
      >
        <ResponsiveImage
          src="https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?q=80&w=1920&auto=format&fit=crop"
          alt=""
          className="h-full min-h-[75vh] w-full object-cover opacity-50 md:min-h-[85vh]"
          sizes="100vw"
          loading="eager"
        />
      </motion.div>
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#2B0504]/85 via-[#2B0504]/70 to-[#2B0504]/95"
        aria-hidden="true"
      />
      <motion.div
        className="pointer-events-none absolute -left-32 top-1/4 h-72 w-72 rounded-full bg-[#B58E5F]/20 blur-[100px]"
        animate={{ opacity: [0.35, 0.55, 0.35] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      />
      <motion.div
        className="pointer-events-none absolute -right-24 bottom-1/4 h-64 w-64 rounded-full bg-[#E8D9C5]/15 blur-[90px]"
        animate={{ opacity: [0.25, 0.45, 0.25] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      />

      <motion.div
        style={{ y: contentY }}
        className="container-lux relative z-10 mx-auto flex min-h-[85vh] w-full max-w-7xl flex-col items-center justify-center px-4 py-16 text-center text-[#F9F7F2]"
      >
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: easeOut }}
          className="font-[Poppins,sans-serif] text-xs font-medium tracking-[0.28em] text-[#E8D9C5] uppercase"
        >
          The Beauty Journal
        </motion.p>
        <motion.h1
          id="blog-hero-heading"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.08, ease: easeOut }}
          className="mt-5 font-[family-name:var(--font-display)] text-5xl font-semibold leading-[1.05] tracking-tight text-[#F9F7F2] md:text-7xl"
        >
          Luxury Beauty, Skincare &amp; Self-Care Stories
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.16, ease: easeOut }}
          className="mx-auto mt-8 max-w-2xl font-[family-name:var(--font-sans)] text-base leading-relaxed text-[#E8D9C5]/95 md:text-lg"
        >
          Discover expert skincare rituals, beauty trends, premium wellness insights, and editorial
          beauty inspiration crafted for modern luxury living.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.24, ease: easeOut }}
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <motion.button
            type="button"
            onClick={scrollToArticles}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="pointer-events-auto rounded-[32px] border border-[#B58E5F] bg-[#B58E5F] px-8 py-3.5 font-[Poppins,sans-serif] text-sm font-semibold tracking-[0.12em] text-[#2B0504] uppercase shadow-[0_10px_40px_rgba(0,0,0,0.12)] outline-none focus-visible:ring-2 focus-visible:ring-[#E8D9C5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#2B0504]"
          >
            Explore Articles
          </motion.button>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} transition={{ duration: 0.4 }}>
            <Link
              to="/discover-ritual"
              className="inline-flex rounded-[32px] border border-[#E8D9C5]/50 bg-transparent px-8 py-3.5 font-[Poppins,sans-serif] text-sm font-semibold tracking-[0.12em] text-[#F9F7F2] uppercase outline-none transition-colors hover:border-[#B58E5F] hover:text-[#E8D9C5] focus-visible:ring-2 focus-visible:ring-[#B58E5F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#2B0504]"
            >
              Discover Rituals
            </Link>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  )
}

export default HeroSection
