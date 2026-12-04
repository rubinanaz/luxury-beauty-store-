import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useParams } from 'react-router-dom'
import ProductCard from '../components/common/ProductCard'
import Reveal from '../components/motion/Reveal'
import useCMSContent from '../hooks/useCMSContent'
import useProducts from '../hooks/useProducts'
import { useShopStore } from '../store/useShopStore'
import { normalizeCategorySlug, productMatchesCategory } from '../utils/normalizeCategorySlug'
import { productTitle } from '../utils/normalizeStoreProduct'
import { reveal, staggerContainer, staggerItem } from '../utils/motionPresets'

const ShopPage = () => {
  const { category } = useParams()
  const { products, catalogReady } = useProducts()
  const { categories } = useCMSContent()
  const search = useShopStore((s) => s.search)
  const setSearch = useShopStore((s) => s.setSearch)

  const categorySlug = normalizeCategorySlug(category)

  useEffect(() => {
    setSearch('')
  }, [categorySlug, setSearch])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return products.filter((product) => {
      const byCategory = categorySlug
        ? productMatchesCategory(product, categorySlug, categories)
        : true
      const title = productTitle(product).toLowerCase()
      const bySearch = !q || title.includes(q)
      return byCategory && bySearch
    })
  }, [categorySlug, search, products, categories])

  const heading = category
    ? categories.find((c) => normalizeCategorySlug(c.id) === categorySlug)?.name || category
    : 'All Products'

  return (
    <section className="section-space">
      <div className="container-lux px-4">
        <Reveal className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-display text-3xl capitalize text-[#2b0504] sm:text-4xl md:text-5xl">{heading}</h1>
            <p className="mt-2 text-sm text-[#666]">
              <Link to="/" className="hover:text-[#b58e5f]">
                Home
              </Link>
              <span className="mx-2">/</span>
              <Link to="/shop" className="hover:text-[#b58e5f]">
                Shop
              </Link>
              {category ? (
                <>
                  <span className="mx-2">/</span>
                  <span className="text-[#2b0504]">{heading}</span>
                </>
              ) : null}
            </p>
          </div>
          <motion.input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-[10px] border border-[#ceb494] bg-white px-4 py-3 md:max-w-sm"
            aria-label="Search products"
            whileFocus={{ scale: 1.01, boxShadow: '0 8px 24px rgba(181,142,95,0.15)' }}
            transition={{ duration: 0.2 }}
          />
        </Reveal>

        {!catalogReady ? (
          <p className="text-[#666]">Loading products…</p>
        ) : filtered.length === 0 ? (
          <motion.p {...reveal} className="mt-8 text-[#555]">
            No products found for this filter.
          </motion.p>
        ) : (
          <motion.div
            className="grid gap-6 md:grid-cols-2 xl:grid-cols-3"
            variants={staggerContainer}
            initial="hidden"
            animate="show"
          >
            {filtered.map((product, i) => (
              <motion.div key={product.id} variants={staggerItem} transition={{ delay: i * 0.04 }}>
                <ProductCard product={product} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  )
}

export default ShopPage
