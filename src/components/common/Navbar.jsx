import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiChevronDown, FiHeart, FiMenu, FiSearch, FiShoppingBag, FiUser, FiX } from 'react-icons/fi'
import { selectCartItemsCount, useShopStore } from '../../store/useShopStore'
import { useAuth } from '../../context/AuthContext'
import BrandLogo from './BrandLogo'

const mainLinks = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Shop', to: '/shop' },
  { label: 'Blog', to: '/blog' },
  { label: 'Contact Us', to: '/contact' },
]

const categoryLinks = ['Skincare', 'Makeup', 'Lipsticks', 'Fragrances', 'Haircare']

const Navbar = () => {
  const [open, setOpen] = useState(false)
  const [categoryOpen, setCategoryOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const categoryRef = useRef(null)
  const closeTimerRef = useRef(null)
  const { pathname } = useLocation()
  const { user } = useAuth()
  const cartCount = useShopStore(selectCartItemsCount)
  const wishlistCount = useShopStore((s) => s.wishlist.length)
  const categoryIsActive = pathname.startsWith('/shop/') && pathname !== '/shop'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 25)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!categoryRef.current?.contains(event.target)) {
        setCategoryOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  useEffect(
    () => () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current)
      }
    },
    [],
  )

  const openCategoryMenu = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    setCategoryOpen(true)
  }

  const scheduleCategoryClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
    }
    closeTimerRef.current = setTimeout(() => {
      setCategoryOpen(false)
    }, 180)
  }

  return (
    <header className="sticky top-0 z-50">
      <motion.nav
        animate={{
          backgroundColor: scrolled
            ? 'rgba(249,247,242,0.96)'
            : 'rgba(249,247,242,0.55)',
        }}
        className="backdrop-blur-md"
      >
        <div className="container-lux flex items-center justify-between px-4 py-2.5 md:py-3">
          <BrandLogo size="nav" />

          <div className="hidden items-center gap-1 rounded-full border border-[#d8c4a8] bg-[#f9f7f2] p-1.5 shadow-[0_10px_24px_rgba(43,5,4,0.08)] xl:flex">
            {mainLinks.map((link) => (
              <NavLink
                key={link.label}
                to={link.to}
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 text-sm tracking-[0.08em] uppercase transition-all duration-300 ${
                    isActive
                      ? 'bg-[#2b0504] text-[#f9f7f2] shadow-[0_8px_18px_rgba(43,5,4,0.25)]'
                      : 'text-[#2b0504] hover:bg-[#efe3d3] hover:text-[#2b0504]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}

            <div
              ref={categoryRef}
              className="relative"
              onMouseEnter={openCategoryMenu}
              onMouseLeave={scheduleCategoryClose}
            >
              <button
                type="button"
                className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm tracking-[0.08em] uppercase transition-all duration-300 ${
                  categoryIsActive
                    ? 'bg-[#2b0504] text-[#f9f7f2] shadow-[0_8px_18px_rgba(43,5,4,0.25)] hover:text-[#f0d8b8]'
                    : 'text-[#2b0504] hover:bg-[#2b0504] hover:text-[#f9f7f2] hover:shadow-[0_8px_18px_rgba(43,5,4,0.25)]'
                }`}
                onClick={() => setCategoryOpen((v) => !v)}
                aria-expanded={categoryOpen}
                aria-haspopup="menu"
              >
                Category <FiChevronDown size={14} />
              </button>

              {categoryOpen && (
                <div
                  className="absolute left-0 top-full z-20 mt-2 min-w-[220px] rounded-xl border border-[#e4d6c2] bg-[#f9f7f2] p-2 shadow-[0_12px_28px_rgba(0,0,0,0.08)]"
                  onMouseEnter={openCategoryMenu}
                  onMouseLeave={scheduleCategoryClose}
                >
                  {categoryLinks.map((link) => (
                    <NavLink
                      key={link}
                      to={`/shop/${link.toLowerCase()}`}
                      className="block rounded-lg px-3 py-2 text-sm transition-colors hover:bg-[#2b0504] hover:text-[#f9f7f2]"
                      onClick={() => setCategoryOpen(false)}
                    >
                      {link}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3.5 text-[1.12rem] sm:gap-4 sm:text-[1.25rem]">
            <NavLink aria-label="Search" to="/shop">
              <FiSearch />
            </NavLink>
            <NavLink aria-label="Wishlist" to="/wishlist" className="relative">
              <FiHeart />
              {!!wishlistCount && (
                <span className="absolute -right-2 -top-2 min-w-[1.125rem] rounded-full bg-[#2b0504] px-1 text-center text-[10px] font-semibold leading-tight text-white">
                  {wishlistCount > 99 ? '99+' : wishlistCount}
                </span>
              )}
            </NavLink>
            <NavLink aria-label="Cart" to="/cart" className="relative">
              <FiShoppingBag />
              {!!cartCount && (
                <span className="absolute -right-2 -top-2 min-w-[1.125rem] rounded-full bg-[#2b0504] px-1 text-center text-[10px] font-semibold leading-tight text-white">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </NavLink>
            <NavLink aria-label="Account" to={user ? '/account' : '/login'}>
              <FiUser />
            </NavLink>
            <button
              className="xl:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {open ? <FiX /> : <FiMenu />}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-[#d9c2a3] bg-[#f9f7f2] px-4 py-4 xl:hidden">
            <div className="grid gap-3">
              {mainLinks.map((link) => (
                <NavLink
                  key={link.label}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-2 py-1.5 hover:bg-[#efe3d3]"
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="mt-1 border-t border-[#dfcdb5] pt-2">
                <p className="mb-2 text-xs tracking-[0.18em] uppercase text-[#8a6a47]">
                  Category
                </p>
                <div className="grid gap-2">
                  {categoryLinks.map((link) => (
                    <NavLink
                      key={link}
                      to={`/shop/${link.toLowerCase()}`}
                      onClick={() => setOpen(false)}
                      className="rounded-lg px-2 py-1.5 hover:bg-[#efe3d3]"
                    >
                      {link}
                    </NavLink>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </motion.nav>
    </header>
  )
}

export default Navbar
