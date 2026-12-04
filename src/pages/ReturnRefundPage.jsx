import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import Reveal from '../components/motion/Reveal'
import ReturnRequestForm from '../components/returns/ReturnRequestForm'
import { LEGAL_LAST_UPDATED, legalDocuments } from '../data/legalDocuments'
import { usePageSeo } from '../hooks/usePageSeo'
import { staggerContainer, staggerItem } from '../utils/motionPresets'

const doc = legalDocuments.returnRefund

const ReturnRefundPage = () => {
  usePageSeo(doc.title, doc.metaDescription)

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

        <Reveal className="mt-6 max-w-none">
          <ReturnRequestForm />
        </Reveal>

        <p className="mt-10 rounded-2xl border border-[#e0cdb5] bg-white/80 p-5 text-sm leading-relaxed text-[#5f5348]">
          This page is a general customer guide and does not constitute legal advice. Adapt timelines and exclusions for
          your business and local regulations.
        </p>

        <div className="mt-10 flex flex-wrap gap-4 text-sm">
          <Link to="/shipping-returns" className="text-[#b58e5f] underline-offset-4 hover:underline">
            Shipping &amp; delivery
          </Link>
          <Link to="/contact" className="text-[#b58e5f] underline-offset-4 hover:underline">
            Contact
          </Link>
          <Link to="/my-orders" className="text-[#b58e5f] underline-offset-4 hover:underline">
            My orders
          </Link>
          <Link to="/faq" className="text-[#b58e5f] underline-offset-4 hover:underline">
            FAQ
          </Link>
        </div>
      </div>
    </article>
  )
}

export default ReturnRefundPage
