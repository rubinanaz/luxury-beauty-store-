import { motion } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import Reveal from '../components/motion/Reveal'
import { LEGAL_LAST_UPDATED, legalDocuments } from '../data/legalDocuments'
import { usePageSeo } from '../hooks/usePageSeo'
import { staggerContainer, staggerItem } from '../utils/motionPresets'

const pathToKey = {
  '/privacy-policy': 'privacy',
  '/terms-of-service': 'terms',
  '/shipping-returns': 'shipping',
  '/cookie-policy': 'cookies',
}

const LegalDocumentPage = () => {
  const { pathname } = useLocation()
  const key = pathToKey[pathname]
  const doc = key ? legalDocuments[key] : null

  usePageSeo(doc?.title ?? 'Policies — Luxury Beauty', doc?.metaDescription ?? '')

  if (!doc) {
    return (
      <section className="section-space bg-[#f9f7f2]">
        <div className="container-lux px-4 text-center">
          <h1 className="font-display text-2xl text-[#2b0504]">Page not found</h1>
          <Link to="/" className="mt-4 inline-block text-[#b58e5f] underline">
            Back home
          </Link>
        </div>
      </section>
    )
  }

  return (
    <article className="bg-[#f9f7f2] pb-20 pt-10 md:pb-28 md:pt-14">
      <div className="container-lux max-w-3xl px-4">
        <nav className="text-sm text-[#6f6558]" aria-label="Breadcrumb">
          <Link to="/" className="text-[#b58e5f] underline-offset-4 hover:underline">
            Home
          </Link>
          <span aria-hidden className="mx-2">
            /
          </span>
          <span className="text-[#2b0504]">{doc.title}</span>
        </nav>

        <Reveal className="mt-8 border-b border-[#e8d9c5] pb-8">
          <h1 className="font-display text-3xl text-[#2b0504] md:text-4xl lg:text-5xl">{doc.title}</h1>
          <p className="mt-3 text-sm text-[#6f6558]">Last updated: {LEGAL_LAST_UPDATED}</p>
        </Reveal>

        <motion.div
          className="prose prose-neutral mt-10 max-w-none text-[#3d362e] prose-p:leading-relaxed prose-p:text-[#4a433a] prose-headings:font-display prose-headings:text-[#2b0504]"
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.06 }}
        >
          {doc.sections.map((section) => (
            <motion.section key={section.heading} variants={staggerItem} className="mb-10">
              <h2 className="text-xl md:text-2xl">{section.heading}</h2>
              {section.paragraphs.map((p, idx) => (
                <p key={`${section.heading}-${idx}`} className="mt-4 text-base">
                  {p}
                </p>
              ))}
            </motion.section>
          ))}
        </motion.div>

        {key === 'shipping' ? (
          <p className="mt-8 rounded-2xl border border-[#dcc9b1] bg-[#faf8f5] px-5 py-4 text-sm leading-relaxed text-[#55483d]">
            For return windows, refunds, and the online request form, see our dedicated{' '}
            <Link to="/return-refund" className="font-semibold text-[#b58e5f] underline underline-offset-2 hover:text-[#2b0504]">
              Returns &amp; Refunds
            </Link>{' '}
            page.
          </p>
        ) : null}

        <p className="mt-12 rounded-2xl border border-[#e0cdb5] bg-white/80 p-5 text-sm leading-relaxed text-[#5f5348]">
          This page is provided as a general guide and does not constitute legal advice. Have your counsel
          review and adapt it for your business and jurisdiction.
        </p>

        <div className="mt-10 flex flex-wrap gap-4 text-sm">
          <Link to="/privacy-policy" className="text-[#b58e5f] underline-offset-4 hover:underline">
            Privacy
          </Link>
          <Link to="/terms-of-service" className="text-[#b58e5f] underline-offset-4 hover:underline">
            Terms
          </Link>
          <Link to="/return-refund" className="text-[#b58e5f] underline-offset-4 hover:underline">
            Returns &amp; refunds
          </Link>
          <Link to="/shipping-returns" className="text-[#b58e5f] underline-offset-4 hover:underline">
            Shipping &amp; returns
          </Link>
          <Link to="/cookie-policy" className="text-[#b58e5f] underline-offset-4 hover:underline">
            Cookies
          </Link>
          <Link to="/contact" className="text-[#b58e5f] underline-offset-4 hover:underline">
            Contact
          </Link>
        </div>
      </div>
    </article>
  )
}

export default LegalDocumentPage
