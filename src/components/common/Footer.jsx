import { useCallback, useState } from 'react'
import { motion } from 'framer-motion'
import { reveal } from '../../utils/motionPresets'
import { FaFacebookF, FaInstagram, FaPinterestP, FaWhatsapp, FaXTwitter } from 'react-icons/fa6'
import { FiArrowUp, FiMail, FiMapPin, FiPhone } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import { categories } from '../../data/products'
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_WHATSAPP_URL,
} from '../../config/contactInfo'
import { SITE_BRAND_NAME } from '../../config/brand'
import BrandLogo from './BrandLogo'
import PhoneLink from './PhoneLink'

const customerCare = [
  { label: 'Contact us', to: '/contact' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Return & refund', to: '/return-refund' },
  { label: 'Shipping & returns', to: '/shipping-returns' },
  { label: 'Book consultation', to: '/consultation' },
  { label: 'Discover ritual', to: '/discover-ritual' },
]

const legalLinks = [
  { label: 'Privacy policy', to: '/privacy-policy' },
  { label: 'Terms of service', to: '/terms-of-service' },
  { label: 'Cookie policy', to: '/cookie-policy' },
]

const socialLinks = [
  { label: 'WhatsApp', href: CONTACT_WHATSAPP_URL, Icon: FaWhatsapp },
  { label: 'Instagram', href: 'https://www.instagram.com/rubinanaz787', Icon: FaInstagram },
  { label: 'Facebook', href: 'https://www.facebook.com/rubinanaz787', Icon: FaFacebookF },
  { label: 'Pinterest', href: 'https://www.pinterest.com/rubinanaz787', Icon: FaPinterestP },
  { label: 'X', href: 'https://x.com/rubinanaz787', Icon: FaXTwitter },
]

const Footer = () => {
  const year = new Date().getFullYear()
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterDone, setNewsletterDone] = useState(false)

  const scrollTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const onNewsletterSubmit = (e) => {
    e.preventDefault()
    const v = newsletterEmail.trim()
    if (!v) return
    try {
      localStorage.setItem(
        'mv_newsletter_footer',
        JSON.stringify({ email: v, savedAt: Date.now() }),
      )
    } catch {
      /* ignore quota / private mode */
    }
    setNewsletterDone(true)
    setNewsletterEmail('')
  }

  return (
    <footer className="border-t border-[#3d1512] bg-[#2b0504] text-[#f9f7f2]">
      <motion.div
        className="container-lux px-4 py-14 md:py-16"
        {...reveal}
        viewport={{ once: true, amount: 0.08 }}
      >
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-5 lg:col-span-3">
            <BrandLogo variant="onDark" size="footer" />
            <p className="max-w-sm text-sm leading-relaxed text-[#e8d9c5]/95">
              Curated luxury beauty and skincare — secure checkout, careful packing, and concierge support
              from cart to delivery.
            </p>
            <ul className="space-y-2.5 text-sm text-[#e8d9c5]/90">
              <li className="flex items-start gap-2">
                <FiMapPin className="mt-0.5 shrink-0 text-[#b58e5f]" aria-hidden />
                <span>Pakistan — online orders &amp; nationwide delivery where available</span>
              </li>
              <li>
                <PhoneLink className="inline-flex items-center gap-2 transition hover:text-[#b58e5f]">
                  <FiPhone className="text-[#b58e5f]" aria-hidden />
                  {CONTACT_PHONE_DISPLAY}
                </PhoneLink>
              </li>
              <li>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="inline-flex items-center gap-2 break-all transition hover:text-[#b58e5f]"
                >
                  <FiMail className="shrink-0 text-[#b58e5f]" aria-hidden />
                  {CONTACT_EMAIL}
                </a>
              </li>
            </ul>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b58e5f]">Shop</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link className="text-[#efe3d5] transition hover:text-[#b58e5f]" to="/shop">
                    All products
                  </Link>
                </li>
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link
                      className="text-[#efe3d5] transition hover:text-[#b58e5f]"
                      to={`/shop/${c.id}`}
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b58e5f]">
                Customer care
              </p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {customerCare.map((item) => (
                  <li key={item.to}>
                    <Link className="text-[#efe3d5] transition hover:text-[#b58e5f]" to={item.to}>
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link className="text-[#efe3d5] transition hover:text-[#b58e5f]" to="/account">
                    My account
                  </Link>
                </li>
                <li>
                  <Link className="text-[#efe3d5] transition hover:text-[#b58e5f]" to="/cart">
                    Shopping cart
                  </Link>
                </li>
                <li>
                  <Link className="text-[#efe3d5] transition hover:text-[#b58e5f]" to="/wishlist">
                    Wishlist
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b58e5f]">Legal</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {legalLinks.map((item) => (
                  <li key={item.to}>
                    <Link className="text-[#efe3d5] transition hover:text-[#b58e5f]" to={item.to}>
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link className="text-[#efe3d5] transition hover:text-[#b58e5f]" to="/return-refund">
                    Return &amp; refund
                  </Link>
                </li>
                <li>
                  <Link className="text-[#efe3d5] transition hover:text-[#b58e5f]" to="/shipping-returns">
                    Shipping &amp; returns
                  </Link>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-[#5a3028] bg-[#34120f]/60 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b58e5f]">Newsletter</p>
              <p className="mt-2 text-sm text-[#e8d9c5]/90">Launches, rituals, and member-only notes — no spam.</p>
              <form
                className="mt-4 flex flex-col gap-2 sm:flex-row"
                onSubmit={onNewsletterSubmit}
                aria-label="Newsletter signup"
              >
                <label className="sr-only" htmlFor="footer-newsletter-email">
                  Email for newsletter
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value)
                    if (newsletterDone) setNewsletterDone(false)
                  }}
                  placeholder="Your email"
                  className="min-w-0 flex-1 rounded-xl border border-[#8e6c45]/80 bg-[#2b0504]/80 px-3 py-2.5 text-sm text-[#f9f7f2] placeholder:text-[#c4b5a8] outline-none focus:border-[#b58e5f] focus:ring-1 focus:ring-[#b58e5f]"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#b58e5f] px-4 py-2.5 text-sm font-semibold uppercase tracking-wider text-[#2b0504] transition hover:bg-[#d4b48a]"
                >
                  Join
                </button>
              </form>
              {newsletterDone && (
                <p className="mt-3 text-sm text-[#d4b48a]" role="status" aria-live="polite">
                  Thank you — you&apos;re on the list. (Saved on this device; connect email marketing when ready.)
                </p>
              )}
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b58e5f]">Follow us</p>
              <div className="mt-3 flex flex-wrap gap-3">
                {socialLinks.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${label} (opens in new tab)`}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-lg text-[#f9f7f2] transition hover:border-[#b58e5f] hover:bg-white/10 hover:text-[#b58e5f]"
                  >
                    <Icon aria-hidden />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-4 border-t border-white/10 pt-8 text-center text-xs text-[#d9c9b8]/90 md:text-sm">
          <span className="rounded-full border border-white/10 px-3 py-1">Secure checkout</span>
          <span className="rounded-full border border-white/10 px-3 py-1">Authentic products</span>
          <span className="rounded-full border border-white/10 px-3 py-1">Careful packaging</span>
          <span className="rounded-full border border-white/10 px-3 py-1">Helpful returns policy</span>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#c4b5a8] sm:flex-row sm:text-sm">
          <p>
            © {year} {SITE_BRAND_NAME}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link to="/privacy-policy" className="hover:text-[#b58e5f]">
              Privacy
            </Link>
            <Link to="/terms-of-service" className="hover:text-[#b58e5f]">
              Terms
            </Link>
            <Link to="/cookie-policy" className="hover:text-[#b58e5f]">
              Cookies
            </Link>
            <Link to="/faq" className="hover:text-[#b58e5f]">
              FAQ
            </Link>
            <button
              type="button"
              onClick={scrollTop}
              aria-label="Back to top"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#b58e5f]/70 bg-[#b58e5f]/15 text-[#f0e4d4] shadow-[0_2px_14px_rgba(0,0,0,0.25)] transition hover:border-[#d4b48a] hover:bg-[#b58e5f]/30 hover:text-[#f9f7f2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b58e5f]"
            >
              <FiArrowUp className="h-4 w-4" strokeWidth={2.25} aria-hidden />
            </button>
          </div>
        </div>
      </motion.div>
    </footer>
  )
}

export default Footer
