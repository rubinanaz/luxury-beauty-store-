import { motion } from 'framer-motion'

const CategoryFilters = ({ categories, active, onChange }) => (
  <div
    className="flex flex-wrap justify-center gap-2 sm:justify-start"
    role="tablist"
    aria-label="Filter articles by category"
  >
    {categories.map((cat) => {
      const selected = active === cat
      return (
        <motion.button
          key={cat}
          type="button"
          role="tab"
          aria-selected={selected}
          onClick={() => onChange(cat)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className={`rounded-full border px-5 py-2.5 font-[Poppins,sans-serif] text-sm font-medium tracking-wide transition-shadow focus-visible:outline focus-visible:ring-2 focus-visible:ring-[#B58E5F] focus-visible:ring-offset-2 ${
            selected
              ? 'border-[#B58E5F] bg-[#2B0504] text-[#F9F7F2] shadow-[0_8px_30px_rgba(181,142,95,0.35)]'
              : 'border-[#E8D9C5] bg-[#F9F7F2] text-[#1A1A1A] hover:border-[#B58E5F]/60 hover:shadow-[0_10px_40px_rgba(0,0,0,0.06)]'
          }`}
        >
          {cat}
        </motion.button>
      )
    })}
  </div>
)

export default CategoryFilters
