import { motion } from 'framer-motion'
import { FiDroplet, FiLayers, FiSun, FiClock } from 'react-icons/fi'

const tips = [
  {
    icon: FiClock,
    title: 'Makeup longevity',
    copy: 'Press — don’t swipe — base into skin; set only where light hits to preserve dimension.',
  },
  {
    icon: FiLayers,
    title: 'Layering skincare',
    copy: 'Ascend by texture: watery first, emulsions second, oils and balms last to seal.',
  },
  {
    icon: FiSun,
    title: 'Anti-aging habits',
    copy: 'Daily photoprotection and sleep regularity outperform sporadic intensive treatments.',
  },
  {
    icon: FiDroplet,
    title: 'Hydration techniques',
    copy: 'Mist between layers in dry climates; pair humectants with a lipid veil to prevent TEWL.',
  },
]

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.8, ease: 'easeOut' },
}

const BeautyTips = () => (
  <motion.section className="bg-[#F9F7F2] py-24 md:py-32" aria-labelledby="tips-heading" {...reveal}>
    <div className="container-lux max-w-7xl px-4">
      <p className="font-[Poppins,sans-serif] text-xs font-medium tracking-[0.22em] text-[#B58E5F] uppercase">
        Guidance
      </p>
      <h2
        id="tips-heading"
        className="mt-2 font-[family-name:var(--font-display)] text-4xl font-semibold text-[#1A1A1A] md:text-5xl"
      >
        Beauty Tips
      </h2>
      <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {tips.map((tip, i) => (
          <motion.article
            key={tip.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: i * 0.12, ease: 'easeOut' }}
            whileHover={{ y: -6 }}
            className="rounded-[32px] border border-[#E8D9C5] bg-white p-6 shadow-[0_10px_40px_rgba(0,0,0,0.06)] transition-shadow hover:shadow-[0_16px_48px_rgba(181,142,95,0.1)]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#B58E5F]/30 bg-[#F9F7F2] text-[#B58E5F]">
              <tip.icon className="text-xl" aria-hidden />
            </div>
            <h3 className="mt-5 font-[family-name:var(--font-display)] text-xl font-semibold text-[#1A1A1A]">
              {tip.title}
            </h3>
            <p className="mt-3 font-[family-name:var(--font-sans)] text-sm leading-relaxed text-[#6F6F6F]">
              {tip.copy}
            </p>
          </motion.article>
        ))}
      </div>
    </div>
  </motion.section>
)

export default BeautyTips
