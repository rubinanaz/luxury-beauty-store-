import { motion } from 'framer-motion'
import { FiInstagram } from 'react-icons/fi'

const images = [
  {
    src: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=800&auto=format&fit=crop',
    alt: 'Luxury beauty flatlay',
  },
  {
    src: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=800&auto=format&fit=crop',
    alt: 'Editorial makeup',
  },
  {
    src: 'https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?q=80&w=800&auto=format&fit=crop',
    alt: 'Skincare texture',
  },
  {
    src: 'https://images.unsplash.com/photo-1612817288484-6f916006741a?q=80&w=800&auto=format&fit=crop',
    alt: 'Self-care ritual',
  },
  {
    src: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=800&auto=format&fit=crop',
    alt: 'Spa skincare',
  },
  {
    src: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?q=80&w=800&auto=format&fit=crop',
    alt: 'Campaign still',
  },
]

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.8, ease: 'easeOut' },
}

const SocialGallery = () => (
  <motion.section className="bg-white py-24 md:py-32" aria-labelledby="gallery-heading" {...reveal}>
    <div className="container-lux max-w-7xl px-4">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="font-[Poppins,sans-serif] text-xs font-medium tracking-[0.22em] text-[#B58E5F] uppercase">
            @rubinanaz787
          </p>
          <h2
            id="gallery-heading"
            className="mt-2 font-[family-name:var(--font-display)] text-4xl font-semibold text-[#1A1A1A] md:text-5xl"
          >
            Instagram Gallery
          </h2>
        </div>
        <a
          href="https://www.instagram.com/rubinanaz787"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 font-[Poppins,sans-serif] text-sm font-semibold tracking-wide text-[#2B0504] underline decoration-[#B58E5F] decoration-2 underline-offset-4 hover:text-[#B58E5F] focus-visible:outline focus-visible:ring-2 focus-visible:ring-[#B58E5F]"
        >
          <FiInstagram aria-hidden className="text-lg" />
          Follow on Instagram
        </a>
      </div>

      <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6">
        {images.map((img, i) => (
          <motion.a
            key={img.src}
            href="https://www.instagram.com/rubinanaz787"
            target="_blank"
            rel="noreferrer"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: i * 0.12 }}
            whileHover={{ scale: 1.02 }}
            className={`group relative aspect-square overflow-hidden rounded-[32px] border border-[#E8D9C5] bg-[#F9F7F2] shadow-[0_10px_40px_rgba(0,0,0,0.06)] focus-visible:outline focus-visible:ring-2 focus-visible:ring-[#B58E5F] ${
              i === 0 ? 'md:col-span-2 md:row-span-2 md:aspect-auto md:min-h-[320px]' : ''
            }`}
          >
            <img
              src={img.src}
              alt={img.alt}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-[400ms] group-hover:scale-105"
            />
            <span className="absolute inset-0 bg-[#B58E5F]/0 transition-colors duration-400 group-hover:bg-[#2B0504]/35" />
            <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-400 group-hover:opacity-100">
              <FiInstagram className="text-3xl text-[#F9F7F2] drop-shadow-lg" aria-hidden />
            </span>
          </motion.a>
        ))}
      </div>
    </div>
  </motion.section>
)

export default SocialGallery
