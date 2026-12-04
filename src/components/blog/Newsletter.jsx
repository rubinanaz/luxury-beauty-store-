import { useState } from 'react'
import { motion } from 'framer-motion'

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.8, ease: 'easeOut' },
}

const Newsletter = () => {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)

  const onSubmit = (e) => {
    e.preventDefault()
    if (!email.trim()) return
    setDone(true)
    setEmail('')
  }

  return (
    <motion.section
      className="bg-[#F9F7F2] pb-24 pt-4 md:pb-32"
      aria-labelledby="newsletter-heading"
      {...reveal}
    >
      <div className="container-lux max-w-7xl px-4">
        <div className="relative overflow-hidden rounded-[32px] border border-[#E8D9C5] bg-gradient-to-br from-[#2B0504] via-[#3d0f0d] to-[#2B0504] px-8 py-14 text-center shadow-[0_10px_40px_rgba(0,0,0,0.12)] sm:px-16 sm:py-16">
          <div
            className="pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full bg-[#B58E5F]/25 blur-[100px]"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -left-16 bottom-0 h-48 w-48 rounded-full bg-[#E8D9C5]/10 blur-[80px]"
            aria-hidden
          />
          <h2
            id="newsletter-heading"
            className="relative font-[family-name:var(--font-display)] text-3xl font-semibold text-[#F9F7F2] sm:text-4xl md:text-5xl"
          >
            Join The Beauty Journal
          </h2>
          <p className="relative mx-auto mt-4 max-w-2xl font-[family-name:var(--font-sans)] text-[#E8D9C5]">
            Receive exclusive beauty insights, skincare rituals, luxury wellness inspiration, and
            editorial beauty stories.
          </p>
          <form
            onSubmit={onSubmit}
            className="relative mx-auto mt-8 flex max-w-lg flex-col gap-3 sm:flex-row sm:items-stretch"
          >
            <label className="sr-only" htmlFor="blog-newsletter-email">
              Email address
            </label>
            <input
              id="blog-newsletter-email"
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (done) setDone(false)
              }}
              placeholder="Your email"
              className="w-full rounded-[32px] border border-[#B58E5F]/50 bg-white/10 px-5 py-3.5 font-[family-name:var(--font-sans)] text-[#F9F7F2] placeholder:text-[#E8D9C5]/70 focus:border-[#B58E5F] focus:outline-none focus:ring-2 focus:ring-[#B58E5F]/40"
            />
            <motion.button
              type="submit"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.4 }}
              className="rounded-[32px] border border-[#B58E5F] bg-[#B58E5F] px-8 py-3.5 font-[Poppins,sans-serif] text-sm font-semibold tracking-[0.1em] text-[#2B0504] uppercase shadow-[0_10px_40px_rgba(181,142,95,0.35)] focus-visible:outline focus-visible:ring-2 focus-visible:ring-[#F9F7F2]"
            >
              Subscribe
            </motion.button>
          </form>
          {done && (
            <p className="relative mt-4 text-sm text-[#E8D9C5]" role="status">
              Thank you — welcome to the Journal.
            </p>
          )}
        </div>
      </div>
    </motion.section>
  )
}

export default Newsletter
