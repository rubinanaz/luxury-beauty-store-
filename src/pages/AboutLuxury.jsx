import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LuGem,
  LuHeart,
  LuLeaf,
  LuShieldCheck,
  LuSparkles,
  LuStar,
  LuTarget,
} from 'react-icons/lu'
import { easeLux, staggerContainer, staggerItem } from '../utils/motionPresets'

const easeOut = easeLux

const heroStagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.2 } },
}

const heroItem = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: easeLux } },
}

const useCountUp = (endValue, { duration = 1600, decimals = 0, enabled = true } = {}) => {
  const [value, setValue] = useState(0)
  const startedRef = useRef(false)

  useEffect(() => {
    if (!enabled || startedRef.current) return undefined
    startedRef.current = true
    const start = performance.now()

    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1)
      const eased = 1 - (1 - t) ** 3
      const next = eased * endValue
      setValue(next)
      if (t < 1) requestAnimationFrame(tick)
    }

    const id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [endValue, duration, enabled])

  return useMemo(() => {
    if (decimals > 0) return value.toFixed(decimals)
    return Math.round(value).toLocaleString('en-US')
  }, [value, decimals])
}

const useInViewOnce = () => {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || inView) return undefined
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setInView(true)
    }, { threshold: 0.35 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [inView])

  return [ref, inView]
}

const StatNumber = ({ end, decimals = 0, suffix = '', prefix = '' }) => {
  const [ref, active] = useInViewOnce()
  const display = useCountUp(end, { decimals, enabled: active })

  return (
    <div ref={ref} className="flex flex-col items-center text-center">
      <span className="font-[family-name:var(--font-editorial)] text-5xl font-semibold text-[#B58E5F] md:text-[64px] md:leading-none">
        {prefix}
        {display}
        {suffix}
      </span>
    </div>
  )
}

/** Luxury About — 9 sections (prompt). Imported directly by router to avoid stale lazy chunks. */
const AboutLuxury = () => {
  const featuredStoryRef = useRef(null)
  const brandStoryRef = useRef(null)
  const founderSectionRef = useRef(null)

  /** Offset for fixed TopBar + Navbar so section titles stay visible */
  const scrollOffsetPx = 100

  const scrollToRef = (ref) => () => {
    const el = ref.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY - scrollOffsetPx
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
  }

  useEffect(() => {
    document.title = 'Notre Histoire | Luxury Beauty'
    document.documentElement.style.scrollBehavior = 'smooth'
    const id = 'about-page-cinzel-font'
    if (!document.getElementById(id)) {
      const link = document.createElement('link')
      link.id = id
      link.rel = 'stylesheet'
      link.href =
        'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600&display=swap'
      document.head.appendChild(link)
    }
    return () => {
      document.documentElement.style.scrollBehavior = ''
    }
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: easeLux }}
    >
      <section
        data-page="about-luxury-9"
        className="relative flex min-h-[75vh] w-full flex-col items-center justify-center overflow-hidden px-4 py-16 text-center md:min-h-[85vh] md:py-24"
      >
        <motion.img
          src="/uploads/about-hero-maison-verelle.png"
          alt=""
          className="absolute inset-0 h-full min-h-[75vh] w-full object-cover md:min-h-[85vh]"
          loading="eager"
          width={1920}
          height={1080}
          initial={{ scale: 1.14, opacity: 0.5 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.35, ease: easeLux }}
        />
        <motion.div
          className="absolute inset-0 bg-[rgba(43,5,4,0.72)]"
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, ease: easeLux }}
        />
        <motion.div
          className="relative z-10 mx-auto flex min-h-[60vh] w-full max-w-[900px] flex-col items-center justify-center px-2 py-8 md:min-h-[85vh]"
          variants={heroStagger}
          initial="hidden"
          animate="show"
        >
          <motion.p
            variants={heroItem}
            className="mb-5 font-[family-name:var(--font-sans)] text-[12px] font-medium tracking-[0.25em] text-[#B58E5F]"
          >
            THE BEAUTY JOURNAL
          </motion.p>
          <motion.h1
            variants={heroItem}
            className="mx-auto mb-6 max-w-[900px] font-[family-name:var(--font-display)] text-[32px] font-bold leading-[1.1] text-[#F9F7F2] sm:text-[38px] md:text-[58px] lg:text-[72px]"
          >
            <span className="block">Crafted For The Woman</span>
            <span className="block">Who Demands Excellence</span>
          </motion.h1>
          <motion.p
            variants={heroItem}
            className="mx-auto mb-10 max-w-[620px] font-[family-name:var(--font-sans)] text-[17px] leading-[1.7] text-[rgba(249,247,242,0.85)]"
          >
            We blend couture beauty artistry with skin-first innovation — delivering cosmetics that feel
            timeless, intentional, and elevated in every detail.
          </motion.p>
          <motion.div
            variants={heroItem}
            className="flex w-full max-w-xl flex-col gap-4 sm:mx-auto sm:max-w-none sm:flex-row sm:justify-center sm:gap-4"
          >
            <motion.button
              type="button"
              onClick={scrollToRef(featuredStoryRef)}
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="w-full rounded-[50px] border-none bg-[#B58E5F] px-8 py-[14px] font-[family-name:var(--font-sans)] text-[12px] font-medium uppercase tracking-[0.15em] text-white transition-colors duration-300 hover:bg-[#9B7A4A] sm:w-auto"
            >
              Explore our story
            </motion.button>
            <motion.button
              type="button"
              onClick={scrollToRef(founderSectionRef)}
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="w-full rounded-[50px] border-[1.5px] border-[#F9F7F2] bg-transparent px-8 py-[14px] font-[family-name:var(--font-sans)] text-[12px] font-medium uppercase tracking-[0.15em] text-[#F9F7F2] transition-colors duration-300 hover:bg-white hover:text-[#2B0504] sm:w-auto"
            >
              Meet our founder
            </motion.button>
          </motion.div>
        </motion.div>
      </section>

      <section ref={featuredStoryRef} className="scroll-mt-24 bg-[#F9F7F2] px-4 py-16 md:scroll-mt-28 md:py-24">
        <div className="mx-auto max-w-[1100px]">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="mb-5 font-[family-name:var(--font-sans)] text-[11px] font-medium uppercase tracking-[0.2em] text-[#B58E5F]"
          >
            In the spotlight
          </motion.p>
          <motion.article
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="overflow-hidden rounded-[20px] bg-white shadow-[0_4px_40px_rgba(0,0,0,0.08)]"
          >
            <div className="flex flex-col md:grid md:min-h-[380px] md:grid-cols-2 md:items-stretch">
              <div className="relative min-h-[260px] overflow-hidden rounded-t-[20px] bg-[#2B0504] md:min-h-[380px] md:rounded-none md:rounded-l-[20px] md:rounded-tl-[20px] md:rounded-bl-[20px] md:rounded-tr-none">
                <motion.div
                  className="absolute inset-0 origin-center"
                  whileHover={{ scale: 1.03 }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                >
                  <img
                    src="/uploads/aboutus.png"
                    alt="About Us — Luxury Beauty"
                    className="h-full w-full object-cover object-right"
                    loading="lazy"
                    width={800}
                    height={600}
                  />
                </motion.div>
              </div>
              <motion.div
                className="flex min-h-0 flex-col justify-center rounded-b-[20px] bg-white px-7 py-7 md:min-h-[380px] md:rounded-b-none md:rounded-r-[20px] md:px-11 md:py-12"
                variants={staggerContainer}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.25 }}
              >
                <motion.p
                  variants={staggerItem}
                  className="mb-3 font-[family-name:var(--font-sans)] text-[13px] tracking-wide text-[#888888]"
                >
                  Est. 2026 · Pakistan · Skin-first luxury
                </motion.p>
                <motion.h2
                  variants={staggerItem}
                  className="mb-4 font-[family-name:var(--font-display)] text-[28px] font-bold leading-[1.2] text-[#1A1A1A] sm:text-[30px]"
                >
                  Beauty worthy of your trust — and your vanity.
                </motion.h2>
                <motion.p
                  variants={staggerItem}
                  className="mb-7 max-w-md font-[family-name:var(--font-sans)] text-[15px] leading-[1.65] text-[#555555]"
                >
                  For women who refuse to choose between allure and integrity — couture textures, honest
                  labels, and shades built for real skin. Below, read how purpose and craft meet in every
                  Luxury Beauty formula.
                </motion.p>
                <motion.button
                  type="button"
                  variants={staggerItem}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() =>
                    document.getElementById('brand-story')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="w-fit cursor-pointer rounded-[50px] border-none bg-[#2B0504] px-7 py-[13px] font-[family-name:var(--font-sans)] text-[11px] font-medium uppercase tracking-[0.15em] text-[#F9F7F2] transition-[background-color] duration-300 ease-out hover:bg-[#4A1A19] focus-visible:outline focus-visible:ring-2 focus-visible:ring-[#B58E5F] focus-visible:ring-offset-2"
                >
                  Discover our purpose
                </motion.button>
              </motion.div>
            </div>
          </motion.article>
        </div>
      </section>

      <section
        ref={brandStoryRef}
        id="brand-story"
        className="scroll-mt-24 bg-[#2B0504] py-24 md:scroll-mt-28 md:py-32"
      >
        <div className="container-lux max-w-6xl px-4">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.75, ease: easeOut }}
            className="text-center font-[family-name:var(--font-sans)] text-xs font-semibold tracking-[0.28em] text-[#B58E5F] uppercase"
          >
            Our Purpose
          </motion.p>
          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {[
              {
                icon: LuTarget,
                title: 'Our Mission',
                text: 'To craft luxury cosmetics that celebrate every woman — with formulas so honest, you can read every ingredient with confidence.',
              },
              {
                icon: LuSparkles,
                title: 'Our Vision',
                text: 'A world where luxury beauty has no compromise — where elegance and integrity exist in the same beautiful bottle.',
              },
            ].map((card, i) => (
              <motion.article
                key={card.title}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.8, delay: i * 0.12, ease: easeOut }}
                whileHover={{ y: -6 }}
                className="group relative border-l-[3px] border-[#B58E5F] bg-[#2B0504] px-8 py-10 shadow-[0_10px_40px_rgba(0,0,0,0.12)] transition-shadow duration-300 hover:shadow-[0_16px_48px_rgba(181,142,95,0.22)]"
              >
                <card.icon className="text-3xl text-[#B58E5F]" aria-hidden />
                <h3 className="mt-5 font-[family-name:var(--font-display)] text-[28px] font-semibold text-[#B58E5F]">
                  {card.title}
                </h3>
                <p className="mt-4 font-[family-name:var(--font-sans)] text-[15px] leading-relaxed text-[#F9F7F2]">
                  {card.text}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#F9F7F2] py-24 md:py-32">
        <div className="container-lux max-w-7xl px-4">
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.75 }}
            className="text-center font-[family-name:var(--font-display)] text-4xl font-semibold text-[#2B0504] md:text-5xl"
          >
            The Luxury Beauty Difference
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.75, delay: 0.05 }}
            className="mt-3 text-center font-[family-name:var(--font-sans)] text-sm font-medium tracking-wide text-[#B58E5F]"
          >
            Four pillars that define everything we do
          </motion.p>
          <motion.div
            className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.1 }}
          >
            {[
              {
                Icon: LuLeaf,
                title: 'Clean Ingredients',
                text: 'No parabens. No sulfates. No compromises. Every formula is free from harmful chemicals.',
              },
              {
                Icon: LuGem,
                title: 'Luxury Formulas',
                text: 'Premium quality ingredients chosen for visible results — not just beautiful packaging.',
              },
              {
                Icon: LuHeart,
                title: 'Made for Everyone',
                text: 'Every shade, every undertone, every skin type. Our range celebrates all women.',
              },
              {
                Icon: LuShieldCheck,
                title: '100% Cruelty Free',
                text: 'We never test on animals. Ever. Our ethics are as premium as our products.',
              },
            ].map((item) => (
              <motion.article
                key={item.title}
                variants={staggerItem}
                whileHover={{ y: -8 }}
                transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                className="group cursor-default rounded-[24px] border border-[#B58E5F]/45 bg-white px-6 py-8 text-center shadow-[0_10px_40px_rgba(0,0,0,0.06)] transition-all duration-300 ease-out hover:border-[#B58E5F] hover:bg-[#2B0504] hover:shadow-[0_22px_52px_rgba(43,5,4,0.28)]"
              >
                <item.Icon
                  className="mx-auto text-3xl text-[#B58E5F] transition-colors duration-300 group-hover:text-[#d4b48a]"
                  aria-hidden
                />
                <h3 className="mt-5 font-[family-name:var(--font-display)] text-xl font-semibold text-[#2B0504] transition-colors duration-300 group-hover:text-[#F9F7F2]">
                  {item.title}
                </h3>
                <p className="mt-3 font-[family-name:var(--font-sans)] text-sm leading-relaxed text-[#1A1A1A]/85 transition-colors duration-300 group-hover:text-[#F9F7F2]/90">
                  {item.text}
                </p>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="bg-[#FAF6EF] py-24 md:py-32">
        <div className="container-lux max-w-7xl px-4">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center font-[family-name:var(--font-display)] text-4xl font-semibold text-[#2B0504] md:text-5xl"
          >
            What We Stand For
          </motion.h2>
          <motion.div
            className="mt-14 grid gap-8 md:grid-cols-3"
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.12 }}
          >
            {[
              {
                num: '01',
                title: 'Radical Honesty',
                text: 'We list every ingredient clearly. No hidden chemicals, no misleading claims. Your skin deserves complete transparency.',
              },
              {
                num: '02',
                title: 'Beauty Without Limits',
                text: 'Our shades and formulas are designed for every skin tone. Representation is not optional — it is our foundation.',
              },
              {
                num: '03',
                title: 'Conscious Luxury',
                text: 'From eco-conscious packaging to responsible sourcing, we protect the planet while creating products you love.',
              },
            ].map((v) => (
              <motion.article
                key={v.num}
                variants={staggerItem}
                whileHover={{ y: -6 }}
                className="relative overflow-hidden rounded-[28px] border border-[#B58E5F]/35 bg-[#F9F7F2] px-8 py-10"
              >
                <span
                  className="pointer-events-none absolute -right-2 -top-4 font-[family-name:var(--font-display)] text-[72px] font-semibold leading-none text-[#B58E5F]/15 select-none sm:text-[96px]"
                  aria-hidden
                >
                  {v.num}
                </span>
                <h3 className="relative font-[family-name:var(--font-display)] text-2xl font-semibold text-[#2B0504]">
                  {v.title}
                </h3>
                <p className="relative mt-4 font-[family-name:var(--font-sans)] text-sm leading-relaxed text-[#1A1A1A]/88">
                  {v.text}
                </p>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="bg-[#2B0504] py-24 md:py-32">
        <div className="container-lux max-w-7xl px-4">
          <motion.div
            className="grid grid-cols-2 gap-10 md:grid-cols-4 md:gap-6"
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
          >
            {[
              { end: 50000, suffix: '+', label: 'Women Trust Us', decimals: 0 },
              { end: 4.9, suffix: '★', label: 'Average Rating', decimals: 1, prefix: '' },
              { end: 100, suffix: '%', label: 'Cruelty Free', decimals: 0 },
              { end: 3, suffix: '+', label: 'Years of Excellence', decimals: 0 },
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                variants={staggerItem}
                className="relative flex flex-col items-center"
              >
                {idx > 0 ? (
                  <div
                    className="absolute -left-3 top-1/2 hidden h-16 w-px -translate-y-1/2 bg-[#B58E5F]/45 md:block"
                    aria-hidden
                  />
                ) : null}
                <StatNumber end={stat.end} decimals={stat.decimals} suffix={stat.suffix} />
                <p className="mt-3 max-w-[140px] text-center font-[family-name:var(--font-sans)] text-[13px] font-medium uppercase tracking-[0.14em] text-[#F9F7F2]">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section
        ref={founderSectionRef}
        id="founder"
        className="scroll-mt-24 bg-[#F9F7F2] py-24 md:scroll-mt-28 md:py-32"
      >
        <div className="container-lux max-w-3xl px-4 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.9, ease: easeOut }}
            className="mx-auto"
          >
            <motion.div
              className="relative mx-auto inline-block p-2"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <motion.div
                className="rounded-full border-[3px] border-[#B58E5F] p-1.5 ring-[6px] ring-[#F9F7F2] ring-offset-0"
                animate={{ boxShadow: ['0 0 0 0 rgba(181,142,95,0.35)', '0 0 0 14px rgba(181,142,95,0)'] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeOut' }}
              >
                <img
                  src="/uploads/rubina-founder.png"
                  alt="Rubina Naz, Founder"
                  width={200}
                  height={200}
                  className="h-48 w-48 rounded-full object-cover object-top md:h-56 md:w-56"
                  loading="lazy"
                />
              </motion.div>
            </motion.div>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.75 }}
            className="mt-10 font-[family-name:var(--font-display)] text-[30px] font-semibold text-[#2B0504]"
          >
            Rubina Naz
          </motion.h2>
          <p className="mt-2 font-[family-name:var(--font-sans)] text-xs font-semibold uppercase tracking-[0.2em] text-[#B58E5F]">
            Founder &amp; Creative Director
          </p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15, duration: 0.8 }}
            className="relative mx-auto mt-10 max-w-2xl"
          >
            <span
              className="pointer-events-none absolute -left-2 -top-8 font-[family-name:var(--font-display)] text-[80px] leading-none text-[#B58E5F]/25"
              aria-hidden
            >
              “
            </span>
            <blockquote className="relative font-[family-name:var(--font-editorial)] text-[22px] italic leading-relaxed text-[#2B0504]">
              I created Luxury Beauty because I believed luxury beauty should never ask you to choose
              between elegance and the health of your skin.
            </blockquote>
            <p className="mt-6 font-[family-name:var(--font-sans)] text-sm italic text-[#B58E5F]">
              — Rubina Naz, 2026
            </p>
          </motion.div>
        </div>
      </section>

      <section className="bg-white py-24 md:py-32">
        <div className="container-lux max-w-7xl px-4">
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center font-[family-name:var(--font-display)] text-4xl font-semibold text-[#2B0504] md:text-5xl"
          >
            You Can Trust Every Drop
          </motion.h2>
          <motion.div
            className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.1 }}
          >
            {[
              {
                Icon: LuShieldCheck,
                title: 'Dermatologist Tested',
                sub: 'Clinically validated formulas',
              },
              { Icon: LuLeaf, title: 'Paraben & Sulfate Free', sub: 'No harmful chemicals' },
              { Icon: LuHeart, title: 'Vegan & Cruelty Free', sub: 'No animal testing. Ever.' },
              { Icon: LuStar, title: 'Halal Certified', sub: 'Certified for all communities' },
            ].map((b) => (
              <motion.article
                key={b.title}
                variants={staggerItem}
                whileHover={{ y: -8 }}
                transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                className="group cursor-default rounded-[24px] border border-[#B58E5F]/45 bg-white px-6 py-8 text-center shadow-[0_10px_40px_rgba(0,0,0,0.06)] transition-all duration-300 ease-out hover:border-[#B58E5F] hover:bg-[#2B0504] hover:shadow-[0_22px_52px_rgba(43,5,4,0.28)]"
              >
                <b.Icon
                  className="mx-auto text-3xl text-[#B58E5F] transition-colors duration-300 group-hover:text-[#d4b48a]"
                  aria-hidden
                />
                <h3 className="mt-5 font-[family-name:var(--font-display)] text-lg font-semibold text-[#2B0504] transition-colors duration-300 group-hover:text-[#F9F7F2]">
                  {b.title}
                </h3>
                <p className="mt-2 font-[family-name:var(--font-sans)] text-sm text-[#6F6F6F] transition-colors duration-300 group-hover:text-[#F9F7F2]/90">
                  {b.sub}
                </p>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="bg-gradient-to-br from-[#B58E5F] to-[#9B7A4A] py-20 md:py-28">
        <div className="container-lux max-w-4xl px-4 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.45 }}
            transition={{ duration: 0.8 }}
            className="font-[family-name:var(--font-display)] text-[32px] font-semibold text-white md:text-[48px]"
          >
            Ready to Experience Luxury Beauty?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08, duration: 0.7 }}
            className="mx-auto mt-5 max-w-xl font-[family-name:var(--font-sans)] text-base text-[#F9F7F2]"
          >
            Explore our full collection of luxury cosmetics — crafted for the woman you are.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.12, duration: 0.55, ease: easeOut }}
            className="mt-10"
          >
            <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-[32px] border border-[#B58E5F] bg-[#2B0504] px-10 py-4 font-[family-name:var(--font-sans)] text-sm font-semibold tracking-wide text-[#F9F7F2] shadow-[0_10px_40px_rgba(0,0,0,0.2)] transition-all duration-300 hover:bg-[#3d1210] hover:shadow-[0_12px_40px_rgba(181,142,95,0.45)] focus-visible:outline focus-visible:ring-2 focus-visible:ring-[#F9F7F2]"
              >
                Explore the Collection
                <span aria-hidden>→</span>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </motion.div>
  )
}

export default AboutLuxury
