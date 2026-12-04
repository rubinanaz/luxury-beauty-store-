import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiInstagram, FiTwitter } from 'react-icons/fi'
import { BLOG_CATEGORY_FILTERS } from '../../data/blogSeed'
import { SITE_BRAND_NAME } from '../../config/brand'
import BrandLogo from '../common/BrandLogo'
import { CONTACT_EMAIL } from '../../config/contactInfo'

const PremiumFooter = () => {
  const [email, setEmail] = useState('')

  const onSubmit = (e) => {
    e.preventDefault()
    setEmail('')
  }

  const categories = BLOG_CATEGORY_FILTERS.filter((c) => c !== 'All')

  return (
    <footer className="bg-[#2B0504] text-[#F9F7F2]" role="contentinfo">
      <div className="container-lux max-w-7xl px-4 py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <BrandLogo variant="onDark" size="footer" />
            <p className="mt-3 font-[family-name:var(--font-sans)] text-sm leading-relaxed text-[#E8D9C5]/90">
              A luxury editorial beauty publication — rituals, science, and style for modern icons.
            </p>
          </div>
          <div>
            <p className="font-[Poppins,sans-serif] text-xs font-semibold tracking-[0.16em] text-[#B58E5F] uppercase">
              Blog Categories
            </p>
            <ul className="mt-4 space-y-2 font-[family-name:var(--font-sans)] text-sm">
              {categories.map((c) => (
                <li key={c}>
                  <Link to="/blog" className="text-[#E8D9C5] transition hover:text-[#B58E5F]">
                    {c}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-[Poppins,sans-serif] text-xs font-semibold tracking-[0.16em] text-[#B58E5F] uppercase">
              Quick Links
            </p>
            <ul className="mt-4 space-y-2 font-[family-name:var(--font-sans)] text-sm">
              <li>
                <Link className="text-[#E8D9C5] hover:text-[#B58E5F]" to="/shop">
                  Shop
                </Link>
              </li>
              <li>
                <Link className="text-[#E8D9C5] hover:text-[#B58E5F]" to="/about">
                  About
                </Link>
              </li>
              <li>
                <Link className="text-[#E8D9C5] hover:text-[#B58E5F]" to="/contact">
                  Contact
                </Link>
              </li>
              <li>
                <Link className="text-[#E8D9C5] hover:text-[#B58E5F]" to="/discover-ritual">
                  Discover Ritual
                </Link>
              </li>
            </ul>
            <p className="mt-6 font-[Poppins,sans-serif] text-xs font-semibold tracking-[0.16em] text-[#B58E5F] uppercase">
              Contact
            </p>
            <p className="mt-2 font-[family-name:var(--font-sans)] text-sm text-[#E8D9C5]">
              <a href={`mailto:${CONTACT_EMAIL}`} className="transition hover:text-[#B58E5F]">
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
          <div>
            <p className="font-[Poppins,sans-serif] text-xs font-semibold tracking-[0.16em] text-[#B58E5F] uppercase">
              Mini Newsletter
            </p>
            <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
              <label className="sr-only" htmlFor="footer-mini-email">
                Email
              </label>
              <input
                id="footer-mini-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full rounded-2xl border border-[#8e6c45] bg-transparent px-4 py-2.5 text-sm text-[#F9F7F2] placeholder:text-[#E8D9C5]/60"
              />
              <button
                type="submit"
                className="rounded-2xl bg-[#B58E5F] px-4 py-2.5 font-[Poppins,sans-serif] text-sm font-semibold text-[#2B0504] hover:bg-[#d0ac7e]"
              >
                Join
              </button>
            </form>
            <div className="mt-6 flex gap-4 text-xl">
              <a
                href="https://www.instagram.com/rubinanaz787"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="text-[#E8D9C5] hover:text-[#B58E5F]"
              >
                <FiInstagram />
              </a>
              <a
                href="https://x.com/rubinanaz787"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="text-[#E8D9C5] hover:text-[#B58E5F]"
              >
                <FiTwitter />
              </a>
            </div>
            <ul className="mt-6 flex flex-wrap gap-4 font-[family-name:var(--font-sans)] text-xs text-[#E8D9C5]/80">
              <li>
                <a href="#" className="hover:text-[#B58E5F]">
                  Privacy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-[#B58E5F]">
                  Terms
                </a>
              </li>
            </ul>
          </div>
        </div>
        <p className="mt-12 border-t border-[#B58E5F]/25 pt-8 text-center font-[family-name:var(--font-sans)] text-xs text-[#E8D9C5]/70">
          © {new Date().getFullYear()} {SITE_BRAND_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  )
}

export default PremiumFooter
