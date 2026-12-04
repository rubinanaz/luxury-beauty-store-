import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { FiChevronDown } from 'react-icons/fi'
import Reveal from '../components/motion/Reveal'
import { usePageSeo } from '../hooks/usePageSeo'
import { staggerContainer, staggerItem } from '../utils/motionPresets'

const faqs = [
  {
    q: 'How do I track my order?',
    a: 'Once your order ships, we send tracking details by email or SMS when the carrier supports it. You can also contact our concierge with your order number.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'Available methods are shown at checkout (for example card, wallet, or cash on delivery where offered). Exact options may change by region.',
  },
  {
    q: 'Can I change or cancel my order?',
    a: 'Contact us as soon as possible. If the order has not yet shipped, we will try to accommodate changes or cancellation. After dispatch, our returns policy applies.',
  },
  {
    q: 'How do returns and exchanges work?',
    a: 'See our Shipping & Returns page for timelines, eligible products, and how to start a return. Hygiene-sensitive items may have additional restrictions.',
  },
  {
    q: 'Are your products authentic?',
    a: 'We source and sell genuine Luxury Beauty and partner-brand inventory. If you ever have a concern about authenticity, reach out with your proof of purchase.',
  },
  {
    q: 'Do you ship internationally?',
    a: 'Destinations available at checkout are where we currently ship. If your country is not listed, use the contact form — we may expand delivery over time.',
  },
  {
    q: 'How can I get shade or routine advice?',
    a: 'Book a consultation, message us on WhatsApp, or use the contact form with photos and product names. Our team helps with shade matching and routines.',
  },
  {
    q: 'How do I create an account?',
    a: 'Use Register in the header to create an account for faster checkout and order history. You can also sign in from the Account link.',
  },
]

const FaqPage = () => {
  usePageSeo(
    'FAQ — Luxury Beauty',
    'Answers about orders, shipping, returns, payments, and shopping with Luxury Beauty.',
  )

  const [open, setOpen] = useState(() => new Set([0]))

  const toggle = (i) => {
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
  }

  return (
    <article className="bg-[#f9f7f2] pb-20 pt-10 md:pb-28 md:pt-14">
      <div className="container-lux max-w-3xl px-4">
        <nav className="text-sm text-[#6f6558]" aria-label="Breadcrumb">
          <Link to="/" className="text-[#b58e5f] underline-offset-4 hover:underline">
            Home
          </Link>
          <span className="mx-2" aria-hidden>
            /
          </span>
          <span className="text-[#2b0504]">FAQ</span>
        </nav>

        <Reveal className="mt-8">
          <h1 className="font-display text-3xl text-[#2b0504] md:text-4xl lg:text-5xl">Frequently asked questions</h1>
          <p className="mt-4 text-lg text-[#5f5348]">
            Quick answers about shopping with us. For anything else, visit{' '}
            <Link to="/contact" className="font-medium text-[#b58e5f] underline-offset-4 hover:underline">
              Contact
            </Link>
            .
          </p>
        </Reveal>

        <motion.ul
          className="mt-12 space-y-3"
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.08 }}
        >
          {faqs.map((item, i) => {
            const isOpen = open.has(i)
            const panelId = `faq-panel-${i}`
            const buttonId = `faq-button-${i}`
            return (
              <motion.li
                key={item.q}
                variants={staggerItem}
                className="overflow-hidden rounded-2xl border border-[#e0cdb5] bg-white shadow-sm"
              >
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(i)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[#2b0504] transition hover:bg-[#fdfcfa] md:px-6 md:py-5"
                >
                  <span className="font-display text-lg md:text-xl">{item.q}</span>
                  <FiChevronDown
                    className={`shrink-0 text-xl text-[#b58e5f] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    aria-hidden
                  />
                </button>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className={isOpen ? 'border-t border-[#efe5d8] px-5 pb-5 pt-3 text-[#4a433a] md:px-6' : ''}
                >
                  {isOpen && <p className="leading-relaxed">{item.a}</p>}
                </div>
              </motion.li>
            )
          })}
        </motion.ul>

        <Reveal className="mt-12 text-center text-sm text-[#6f6558]">
          <Link to="/shipping-returns" className="text-[#b58e5f] underline-offset-4 hover:underline">
            Shipping &amp; returns policy
          </Link>
          <span aria-hidden className="mx-2">
            ·
          </span>
          <Link to="/privacy-policy" className="text-[#b58e5f] underline-offset-4 hover:underline">
            Privacy
          </Link>
        </Reveal>
      </div>
    </article>
  )
}

export default FaqPage
