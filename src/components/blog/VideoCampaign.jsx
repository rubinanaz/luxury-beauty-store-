import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.8, ease: 'easeOut' },
}

const VideoCampaign = () => (
  <motion.section className="py-24 md:py-32" aria-labelledby="campaign-heading" {...reveal}>
    <div className="container-lux max-w-7xl px-4">
      <div className="relative overflow-hidden rounded-[32px] border border-[#E8D9C5] bg-[#2B0504] shadow-[0_10px_40px_rgba(0,0,0,0.12)]">
        <div className="relative aspect-video w-full min-h-[280px] md:min-h-[420px]">
          <iframe
            title="Luxury Beauty beauty campaign film"
            className="absolute inset-0 h-full w-full border-0"
            src="https://www.youtube.com/embed/Scxs7L0vhZ4?rel=0&modestbranding=1"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
          <div
            className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#2B0504]/45 via-transparent to-[#2B0504]/20"
            aria-hidden="true"
          />
        </div>
        <div className="relative z-[2] flex flex-col items-start gap-6 px-8 py-10 md:pointer-events-none md:absolute md:bottom-0 md:left-0 md:right-0 md:flex-row md:items-end md:justify-between md:bg-gradient-to-t md:from-[#2B0504] md:via-[#2B0504]/85 md:to-transparent md:px-12 md:py-12">
          <div className="max-w-xl text-[#F9F7F2]">
            <p className="font-[Poppins,sans-serif] text-xs font-medium tracking-[0.22em] text-[#E8D9C5] uppercase">
              Campaign
            </p>
            <h2
              id="campaign-heading"
              className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold md:text-4xl"
            >
              The Art of the Ritual
            </h2>
            <p className="mt-3 font-[family-name:var(--font-sans)] text-sm text-[#E8D9C5]/95 md:text-base">
              A cinematic study of texture, light, and the quiet confidence of a routine well kept.
            </p>
          </div>
          <motion.div
            className="md:pointer-events-auto"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.4 }}
          >
            <Link
              to="/discover-ritual"
              className="inline-flex rounded-[32px] border border-[#B58E5F] bg-[#B58E5F] px-8 py-3.5 font-[family-name:var(--font-poppins)] text-sm font-semibold tracking-[0.12em] text-[#2B0504] uppercase shadow-[0_10px_40px_rgba(0,0,0,0.2)] focus-visible:outline focus-visible:ring-2 focus-visible:ring-[#F9F7F2]"
            >
              Discover The Ritual
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  </motion.section>
)

export default VideoCampaign
