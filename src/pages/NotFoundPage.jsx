import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import Reveal from '../components/motion/Reveal'

const NotFoundPage = () => (
  <section className="section-space">
    <div className="container-lux px-4 text-center">
      <Reveal>
        <motion.h1
          className="font-display text-6xl"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          404
        </motion.h1>
        <p className="mt-4">The page you are looking for does not exist.</p>
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} className="mt-8 inline-block">
          <Link to="/" className="rounded-xl bg-[#2b0504] px-6 py-3 text-white">
            Return Home
          </Link>
        </motion.div>
      </Reveal>
    </div>
  </section>
)

export default NotFoundPage
