import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import Reveal from '../components/motion/Reveal'

const AccountPage = () => {
  const { user, logout } = useAuth()

  return (
    <section className="section-space bg-[#f9f7f2]">
      <div className="container-lux max-w-2xl px-4">
        <Reveal>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl">Your Account</h1>
        </Reveal>
        <Reveal delay={0.1}>
          <motion.article
            className="mt-8 rounded-2xl border border-[#d7c1a3] bg-white p-6"
            whileHover={{ y: -3 }}
            transition={{ duration: 0.25 }}
          >
            <p className="text-sm text-[#666]">Signed in as</p>
            <p className="mt-1 text-lg font-medium">{user?.email}</p>
            <motion.button
              onClick={logout}
              className="mt-6 w-full rounded-xl bg-[#2b0504] px-5 py-3 text-white sm:w-auto"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Logout
            </motion.button>
          </motion.article>
        </Reveal>
      </div>
    </section>
  )
}

export default AccountPage
