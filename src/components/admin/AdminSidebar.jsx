import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  BookOpen,
  Camera,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Calendar,
  MessageSquare,
  Package,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Users,
  X,
} from 'lucide-react'
import { signOut } from 'firebase/auth'
import { doc, onSnapshot, query, collection, where } from 'firebase/firestore'
import { auth, db, storage } from '../../firebase/config'
import { saveAdminProfilePhoto } from '../../utils/saveAdminProfilePhoto'
import BrandLogo from '../common/BrandLogo'
import { CONTACT_EMAIL } from '../../config/contactInfo'
import { ADMIN_PROFILE_IMAGE, getStorefrontUrl } from '../../config/brand'
import { useOpenConsultationCount } from '../../hooks/useConsultationRequests'
import { usePendingReviewCount } from '../../hooks/useProductReviews'

const navItems = [
  { to: '/admin/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/admin/products', label: 'Products', Icon: Package },
  { to: '/admin/orders', label: 'Orders & returns', Icon: ShoppingCart, hasBadge: true, badgeKey: 'orders' },
  { to: '/admin/customers', label: 'Customers', Icon: Users },
  { to: '/admin/saved-carts', label: 'Saved carts', Icon: ShoppingBag },
  { to: '/admin/blog', label: 'Blog Manager', Icon: BookOpen },
  { to: '/admin/reviews', label: 'Reviews', Icon: MessageSquare, hasBadge: true, badgeKey: 'reviews' },
  {
    to: '/admin/consultations',
    label: 'Consultations',
    Icon: Calendar,
    hasBadge: true,
    badgeKey: 'consultations',
  },
]

const systemItems = [
  { to: '/admin/settings', label: 'Settings', Icon: Settings },
]

const linkBase =
  'group flex items-center gap-3 rounded-xl border-l-[3px] px-[14px] py-[11px] text-sm font-medium transition-all duration-200'

const scrollbarAside =
  '[scrollbar-color:#B58E5F_#2B0504] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#B58E5F]/80 [&::-webkit-scrollbar-track]:bg-[#2B0504]'

const AdminSidebar = ({ mobileOpen = false, onClose }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const fileInputRef = useRef(null)

  const [pendingOrders, setPendingOrders] = useState(0)
  const [profile, setProfile] = useState({
    displayName: 'Admin',
    phone: '',
    bio: '',
    photoURL: '',
  })
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploading, setUploading] = useState(false)
  const pendingReviews = usePendingReviewCount()
  const openConsultations = useOpenConsultationCount()

  useEffect(() => {
    if (!db) return undefined
    const unsub = onSnapshot(doc(db, 'adminSettings', 'profile'), (snap) => {
      if (snap.exists()) {
        const data = snap.data()
        setProfile((prev) => ({
          ...prev,
          displayName: data.displayName || prev.displayName || 'Admin',
          phone: data.phone || '',
          bio: data.bio || '',
          photoURL: data.photoURL || '',
        }))
      }
    })
    return () => unsub()
  }, [])

  useEffect(() => {
    if (!db) return undefined
    const pendingQ = query(collection(db, 'orders'), where('status', '==', 'pending'))
    const unsub = onSnapshot(pendingQ, (snap) => setPendingOrders(snap.size))
    return () => unsub()
  }, [])

  const adminEmail = auth?.currentUser?.email || CONTACT_EMAIL
  const displayName = profile.displayName || 'Admin'

  const triggerUpload = () => fileInputRef.current?.click()

  const handlePhotoChange = async (event) => {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    const file = files[0]
    if (!file || !db) return
    setUploading(true)
    setUploadProgress(0)

    try {
      const photoURL = await saveAdminProfilePhoto(file, {
        db,
        storage,
        authUser: auth?.currentUser,
        profile,
        onProgress: setUploadProgress,
        onPreview: (url) => setProfile((prev) => ({ ...prev, photoURL: url })),
      })
      setProfile((prev) => ({ ...prev, photoURL }))
    } catch (err) {
      console.error('Profile photo upload failed', err)
    } finally {
      setUploading(false)
      setTimeout(() => setUploadProgress(0), 800)
    }
  }

  const handleLogout = async () => {
    try {
      if (auth) await signOut(auth)
    } finally {
      navigate('/admin/login')
    }
  }

  return (
    <>
      <aside
        className={`fixed left-0 top-0 z-[120] h-screen w-[260px] overflow-y-auto bg-[#2B0504] text-[#F9F7F2] shadow-[8px_0_40px_rgba(0,0,0,0.22)] transition-transform duration-300 ${scrollbarAside} md:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-[260px]'
        }`}
      >
        <div className="px-5 pb-5 pt-7">
          <div className="flex items-center justify-between gap-3">
            <BrandLogo variant="onDark" to="/admin/dashboard" size="compact" />
            <button
              type="button"
              className="rounded-lg p-1 text-[#F9F7F2]/80 hover:bg-white/10 md:hidden"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <X size={18} />
            </button>
          </div>
          <p className="mt-2 text-[11px] italic tracking-[0.06em] text-[#B58E5F]">Admin Portal</p>
          <div className="mt-5 h-px bg-[#B58E5F]/30" />
        </div>

        <div className="mx-3 rounded-[14px] border border-[#B58E5F]/25 bg-white/[0.06] p-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={triggerUpload}
              className="group relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#B58E5F]"
              aria-label="Upload admin photo"
            >
              <img
                src={profile.photoURL || ADMIN_PROFILE_IMAGE}
                alt={displayName}
                className="h-full w-full object-cover object-[center_18%]"
              />
              <span className="absolute bottom-0 right-0 grid h-5 w-5 place-items-center rounded-full bg-black/55 text-white opacity-0 transition group-hover:opacity-100">
                <Camera size={11} />
              </span>
            </button>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#F9F7F2]">{displayName}</p>
              <p className="truncate text-[11px] text-[#F9F7F2]/55">{adminEmail}</p>
              <span className="mt-1 inline-flex rounded-full border border-[#B58E5F]/70 px-2 py-0.5 text-[10px] text-[#B58E5F]">
                Super Admin
              </span>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhotoChange}
          />

          {uploading ? (
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-[#B58E5F] transition-[width] duration-150"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          ) : null}
        </div>

        <div className="mx-5 mt-4 h-px bg-[#B58E5F]/30" />

        <div className="px-3 pb-4 pt-2">
          <p className="px-2 pb-1 pt-2 text-[10px] tracking-[0.2em] text-[#B58E5F]/60">OVERVIEW</p>
          <nav className="space-y-0.5">
            {navItems.map(({ to, label, Icon, hasBadge, badgeKey }) => {
              const isActive =
                location.pathname === to ||
                (to !== '/admin/dashboard' && location.pathname.startsWith(`${to}/`))
              const badgeCount =
                badgeKey === 'reviews'
                  ? pendingReviews
                  : badgeKey === 'consultations'
                    ? openConsultations
                    : pendingOrders
              return (
                <NavLink
                  key={to}
                  to={to}
                  onClick={onClose}
                  className={`${linkBase} ${
                    isActive
                      ? 'border-[#B58E5F] bg-[#B58E5F]/18 pl-[11px] text-[#B58E5F]'
                      : 'border-transparent text-[#F9F7F2]/65 hover:translate-x-[3px] hover:bg-white/[0.07] hover:text-[#F9F7F2]'
                  }`}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                  {hasBadge && badgeCount > 0 ? (
                    <span className="ml-auto rounded-full bg-[#B58E5F] px-2 py-0.5 text-[10px] font-semibold text-[#2B0504]">
                      {badgeCount}
                    </span>
                  ) : null}
                </NavLink>
              )
            })}
          </nav>

          <p className="mt-4 px-2 pb-1 pt-2 text-[10px] tracking-[0.2em] text-[#B58E5F]/60">SYSTEM</p>
          <nav className="space-y-0.5">
            {systemItems.map(({ to, label, Icon }) => {
              const isActive = location.pathname === to || location.pathname.startsWith(`${to}/`)
              return (
                <NavLink
                  key={to}
                  to={to}
                  onClick={onClose}
                  className={`${linkBase} ${
                    isActive
                      ? 'border-[#B58E5F] bg-[#B58E5F]/18 pl-[11px] text-[#B58E5F]'
                      : 'border-transparent text-[#F9F7F2]/65 hover:translate-x-[3px] hover:bg-white/[0.07] hover:text-[#F9F7F2]'
                  }`}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </NavLink>
              )
            })}

            <a
              href={getStorefrontUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className={`${linkBase} border-transparent text-[#F9F7F2]/65 hover:translate-x-[3px] hover:bg-white/[0.07] hover:text-[#F9F7F2]`}
            >
              <ExternalLink size={18} />
              <span>View Store</span>
            </a>

            <motion.button
              type="button"
              onClick={handleLogout}
              whileTap={{ scale: 0.98 }}
              className={`${linkBase} w-full border-transparent text-[#F9F7F2]/70 hover:translate-x-[3px] hover:bg-white/[0.07] hover:text-[#F9F7F2]`}
            >
              <LogOut size={18} />
              <span>Logout</span>
            </motion.button>
          </nav>
        </div>

        <div className="px-5 pb-4 pt-2 text-[10px] text-[#F9F7F2]/30">v1.0.0</div>
      </aside>

      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-[110] bg-black/45 md:hidden"
          onClick={onClose}
          aria-label="Close sidebar overlay"
        />
      ) : null}
    </>
  )
}

export default AdminSidebar
