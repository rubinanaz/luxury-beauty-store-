import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiArrowRight } from 'react-icons/fi'
import ResponsiveImage from '../common/ResponsiveImage'
import { reveal } from '../../utils/motionPresets'

const categoryImageOverrides = {
  skincare:
    'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?q=80&w=1200&auto=format&fit=crop',
  makeup:
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=1200&auto=format&fit=crop',
  lipsticks:
    'https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=1200&auto=format&fit=crop',
  fragrances:
    'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=1200&auto=format&fit=crop',
  haircare:
    'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?q=80&w=1200&auto=format&fit=crop',
  eyes:
    'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=1200&auto=format&fit=crop',
  face:
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=1200&auto=format&fit=crop',
}

const ShopCategoryGrid = ({ categories }) => (
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
    {categories.map((category, i) => (
      <motion.div key={category.id} {...reveal} transition={{ ...reveal.transition, delay: 0.05 * i }}>
        <Link to={`/shop/${category.id}`} className="group block text-center">
          <div className="relative mx-auto aspect-square w-full max-w-[200px] overflow-hidden rounded-full border-2 border-[#b58e5f] shadow-[0_12px_32px_rgba(43,5,4,0.1)] transition duration-500 group-hover:border-[#d4b48a]">
            <ResponsiveImage
              src={categoryImageOverrides[category.id] || category.image}
              alt={category.name}
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              sizes="(min-width: 1280px) 18vw, 45vw"
            />
            <div className="absolute inset-0 rounded-full bg-gradient-to-t from-[#2b0504]/55 via-transparent to-transparent opacity-80" />
            <span className="absolute inset-x-0 bottom-4 px-2 font-display text-base text-white drop-shadow-md md:text-lg">
              {category.name}
            </span>
          </div>
          <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#b58e5f]">
            Shop {category.name}
            <FiArrowRight aria-hidden />
          </span>
        </Link>
      </motion.div>
    ))}
  </div>
)

export default ShopCategoryGrid
