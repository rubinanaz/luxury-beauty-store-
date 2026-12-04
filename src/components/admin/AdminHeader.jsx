import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bell,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
} from 'lucide-react'
import { signOut } from 'firebase/auth'
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore'
import { auth, db } from '../../firebase/config'

const BELL_LAST_READ_KEY = 'mv_admin_bell_last_read'

const titleFromPath = (pathname) => {
  if (pathname === '/admin/dashboard') return 'Dashboard'
  if (pathname.startsWith('/admin/products/add')) return 'Add Product'
  if (pathname.startsWith('/admin/products/edit')) return 'Edit Product'
  if (pathname.startsWith('/admin/products')) return 'Products'
  if (pathname.startsWith('/admin/orders')) return 'Orders & returns'
  if (pathname.startsWith('/admin/customers')) return 'Customers'
  if (pathname.startsWith('/admin/saved-carts')) return 'Saved carts'
  if (pathname.startsWith('/admin/blog')) return 'Blog Manager'
  if (pathname.startsWith('/admin/reviews')) return 'Reviews'
  if (pathname.startsWith('/admin/consultations')) return 'Consultations'
  if (pathname.startsWith('/admin/settings')) return 'Settings'
  return 'Admin'
}

const summarizeOrder = (data) => ({
  status: String(data?.status || 'pending').toLowerCase(),
  returnStatus: data?.returnStatus ? String(data.returnStatus).toLowerCase() : '',
})

const formatRs = (n) =>
  `Rs. ${Math.round(Number(n) || 0).toLocaleString('en-PK', { maximumFractionDigits: 0 })}`

const formatTimeAgo = (ts) => {
  const s = Math.floor((Date.now() - ts) / 1000)
  if (s < 60) return 'Just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} hr ago`
  return `${Math.floor(s / 86400)} day${Math.floor(s / 86400) === 1 ? '' : 's'} ago`
}

const QUICK_PAGES = [
  { keys: ['product', 'products'], path: '/admin/products', label: 'All products' },
  { keys: ['order', 'orders'], path: '/admin/orders', label: 'All orders' },
  { keys: ['customer', 'customers'], path: '/admin/customers', label: 'Customers' },
  { keys: ['blog', 'blogs'], path: '/admin/blog', label: 'Blog manager' },
  { keys: ['cart', 'carts', 'saved'], path: '/admin/saved-carts', label: 'Saved carts' },
  { keys: ['dashboard', 'home'], path: '/admin/dashboard', label: 'Dashboard' },
  { keys: ['setting', 'settings'], path: '/admin/settings', label: 'Settings' },
]

const productLabel = (p) => p.name || p.title || 'Untitled'
const orderLabel = (o) => o.orderId || `MV-${String(o.id).slice(0, 6).toUpperCase()}`

const AdminHeader = ({ onOpenMobileSidebar }) => {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const bellRef = useRef(null)
  const userRef = useRef(null)
  const searchRef = useRef(null)
  const orderPrevById = useRef(new Map())
  const ordersListenerReady = useRef(false)
  const returnsListenerReady = useRef(false)

  const [bellOpen, setBellOpen] = useState(false)
  const [userOpen, setUserOpen] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchProducts, setSearchProducts] = useState([])
  const [searchOrders, setSearchOrders] = useState([])
  const [profile, setProfile] = useState({ displayName: 'Admin', photoURL: '' })
  const [notifList, setNotifList] = useState([])
  const [lastReadTs, setLastReadTs] = useState(() => {
    try {
      const raw = localStorage.getItem(BELL_LAST_READ_KEY)
      const n = raw ? Number(raw) : 0
      return Number.isFinite(n) ? n : 0
    } catch {
      return 0
    }
  })

  const pageTitle = useMemo(() => titleFromPath(location.pathname), [location.pathname])
  const breadcrumb = `Admin / ${pageTitle}`

  const pushNotif = useCallback((message) => {
    const id = `n-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
    const entry = { id, message, ts: Date.now() }
    setNotifList((prev) => [entry, ...prev].slice(0, 60))
  }, [])

  useEffect(() => {
    if (!db) return undefined
    const unsub = onSnapshot(doc(db, 'adminSettings', 'profile'), (snap) => {
      if (!snap.exists()) return
      const data = snap.data()
      setProfile((prev) => ({
        displayName: data.displayName || prev.displayName || 'Admin',
        photoURL: data.photoURL || '',
      }))
    })
    return () => unsub()
  }, [])

  useEffect(() => {
    if (!db) return undefined
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(50))
    return onSnapshot(
      q,
      (snap) => {
        if (!ordersListenerReady.current) {
          snap.docs.forEach((d) => {
            orderPrevById.current.set(d.id, summarizeOrder(d.data()))
          })
          ordersListenerReady.current = true
          return
        }
        snap.docChanges().forEach((ch) => {
          const id = ch.doc.id
          const data = ch.doc.data()
          const label = data.orderId || id.slice(0, 8)
          const name = data.customerName || 'Customer'
          const total = formatRs(data.total ?? data.subtotal ?? 0)

          if (ch.type === 'added') {
            pushNotif(`New order ${label} — ${name} · ${total}`)
            orderPrevById.current.set(id, summarizeOrder(data))
            return
          }

          if (ch.type === 'modified') {
            const prev = orderPrevById.current.get(id)
            const next = summarizeOrder(data)
            if (prev) {
              if (prev.status !== next.status) {
                pushNotif(`Order ${label}: status ${prev.status} → ${next.status}`)
              }
              if (prev.returnStatus !== next.returnStatus) {
                if (next.returnStatus === 'requested') {
                  pushNotif(`Return requested — order ${label}`)
                } else if (next.returnStatus === 'approved' || next.returnStatus === 'rejected') {
                  pushNotif(`Return ${next.returnStatus} — order ${label}`)
                }
              }
            }
            orderPrevById.current.set(id, next)
          }
        })
      },
      () => {
        ordersListenerReady.current = false
        orderPrevById.current.clear()
      },
    )
  }, [pushNotif])

  useEffect(() => {
    if (!db) return undefined
    const q = query(collection(db, 'returnRequests'), orderBy('createdAt', 'desc'), limit(30))
    return onSnapshot(
      q,
      (snap) => {
        if (!returnsListenerReady.current) {
          returnsListenerReady.current = true
          return
        }
        snap.docChanges().forEach((ch) => {
          if (ch.type === 'added') {
            const data = ch.doc.data()
            const oid = data.orderId || '—'
            const typ = data.requestType || 'return'
            pushNotif(`Return / refund form — ${oid} (${typ})`)
          }
        })
      },
      () => {
        returnsListenerReady.current = false
      },
    )
  }, [pushNotif])

  useEffect(() => {
    if (!db) return undefined
    const unsubProducts = onSnapshot(collection(db, 'products'), (snap) => {
      setSearchProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
    const orderQ = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(80))
    const unsubOrders = onSnapshot(orderQ, (snap) => {
      setSearchOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
    return () => {
      unsubProducts()
      unsubOrders()
    }
  }, [])

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (q.length < 1) {
      return { quick: [], products: [], orders: [] }
    }

    const quick = QUICK_PAGES.filter((page) => page.keys.some((k) => k.includes(q) || q.includes(k)))

    const products = searchProducts
      .filter((p) => {
        const blob = `${productLabel(p)} ${p.category || ''} ${p.sku || ''} ${p.id}`.toLowerCase()
        return blob.includes(q)
      })
      .slice(0, 6)

    const orders = searchOrders
      .filter((o) => {
        const blob = [
          o.id,
          o.orderId,
          o.customerName,
          o.customerEmail,
          o.customerPhone,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        return blob.includes(q)
      })
      .slice(0, 6)

    return { quick, products, orders }
  }, [searchQuery, searchProducts, searchOrders])

  const closeSearch = useCallback(() => {
    setSearchOpen(false)
    setSearchQuery('')
  }, [])

  const goProducts = useCallback(
    (q) => {
      closeSearch()
      const trimmed = String(q || '').trim()
      if (location.pathname.startsWith('/admin/products')) {
        const next = new URLSearchParams(searchParams)
        if (trimmed) next.set('q', trimmed)
        else next.delete('q')
        setSearchParams(next, { replace: true })
        return
      }
      navigate(trimmed ? `/admin/products?q=${encodeURIComponent(trimmed)}` : '/admin/products')
    },
    [closeSearch, location.pathname, navigate, searchParams, setSearchParams],
  )

  const goOrders = useCallback(
    (q) => {
      closeSearch()
      const trimmed = String(q || '').trim()
      if (location.pathname.startsWith('/admin/orders')) {
        const next = new URLSearchParams(searchParams)
        if (trimmed) next.set('q', trimmed)
        else next.delete('q')
        setSearchParams(next, { replace: true })
        return
      }
      navigate(trimmed ? `/admin/orders?q=${encodeURIComponent(trimmed)}` : '/admin/orders')
    },
    [closeSearch, location.pathname, navigate, searchParams, setSearchParams],
  )

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const q = searchQuery.trim().toLowerCase()
    if (!q) return

    const exactPage = QUICK_PAGES.find((page) => page.keys.includes(q))
    if (exactPage) {
      closeSearch()
      navigate(exactPage.path)
      return
    }

    const { products, orders } = searchResults
    if (products.length && !orders.length) {
      goProducts(q)
      return
    }
    if (orders.length && !products.length) {
      goOrders(q)
      return
    }
    if (orders.length) {
      goOrders(q)
      return
    }
    goProducts(q)
  }

  useEffect(() => {
    const close = (e) => {
      const t = e.target
      if (bellRef.current?.contains(t) || userRef.current?.contains(t)) return
      if (searchRef.current?.contains(t)) return
      setBellOpen(false)
      setUserOpen(false)
      setSearchOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const displayName = profile.displayName || 'Admin'

  const initials = useMemo(() => {
    const txt = displayName.trim()
    if (!txt) return 'A'
    return txt
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('')
  }, [displayName])

  const unreadCount = useMemo(
    () => notifList.filter((n) => n.ts > lastReadTs).length,
    [notifList, lastReadTs],
  )

  const markBellRead = useCallback(() => {
    const t = Date.now()
    setLastReadTs(t)
    try {
      localStorage.setItem(BELL_LAST_READ_KEY, String(t))
    } catch {
      /* ignore */
    }
  }, [])

  const toggleBell = () => {
    setBellOpen((v) => {
      const opening = !v
      if (opening) markBellRead()
      return opening
    })
    setUserOpen(false)
  }

  const signOutAdmin = async () => {
    setUserOpen(false)
    try {
      if (auth) await signOut(auth)
    } finally {
      navigate('/admin/login')
    }
  }

  return (
    <header className="fixed left-0 right-0 top-0 z-[100] flex h-[68px] items-center justify-between border-b border-[#F0EBE3] bg-white px-5 shadow-[0_2px_12px_rgba(0,0,0,0.05)] md:left-[260px] md:px-7">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[#2B0504] hover:bg-[#F4F1EC] md:hidden"
          aria-label="Open menu"
          onClick={() => onOpenMobileSidebar?.()}
        >
          <Menu size={22} strokeWidth={1.75} />
        </button>
        <div className="min-w-0">
          <h1 className="truncate font-[family-name:var(--font-display)] text-xl text-[#2B0504]">
            {pageTitle}
          </h1>
          <p className="truncate text-xs text-[#999]">{breadcrumb}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <div className="relative min-w-0 max-w-[min(100vw-11rem,320px)] flex-1 sm:max-w-[280px] lg:max-w-[320px]" ref={searchRef}>
          <form
            onSubmit={handleSearchSubmit}
            className={`flex items-center gap-2 rounded-[20px] bg-[#F4F1EC] py-2 pl-3 pr-3 ${
              searchFocused ? 'ring-1 ring-[#B58E5F]' : ''
            }`}
          >
            <Search size={16} className="shrink-0 text-[#B58E5F]" aria-hidden />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setSearchOpen(true)
              }}
              placeholder="Search products, orders..."
              className="min-w-0 flex-1 border-0 bg-transparent text-[13px] text-[#1A1A1A] placeholder:text-[#999] focus:outline-none"
              onFocus={() => {
                setSearchFocused(true)
                setSearchOpen(true)
              }}
              onBlur={() => setSearchFocused(false)}
              aria-label="Search admin"
              aria-expanded={searchOpen && Boolean(searchQuery.trim())}
              aria-controls="admin-global-search-results"
              autoComplete="off"
            />
          </form>

          <AnimatePresence>
            {searchOpen && searchQuery.trim() ? (
              <motion.div
                id="admin-global-search-results"
                role="listbox"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-[calc(100%+6px)] z-[110] max-h-[min(70vh,420px)] w-[min(100vw-2rem,360px)] overflow-y-auto rounded-xl border border-[#F0EBE3] bg-white py-2 shadow-xl"
              >
                {searchResults.quick.length > 0 ? (
                  <div className="border-b border-[#F4F1EC] px-2 pb-2">
                    <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#999]">Go to</p>
                    {searchResults.quick.map((page) => (
                      <button
                        key={page.path}
                        type="button"
                        role="option"
                        className="flex w-full rounded-lg px-3 py-2 text-left text-sm text-[#2B0504] hover:bg-[#F4F1EC]"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          closeSearch()
                          navigate(page.path)
                        }}
                      >
                        {page.label}
                      </button>
                    ))}
                  </div>
                ) : null}

                {searchResults.products.length > 0 ? (
                  <div className="border-b border-[#F4F1EC] px-2 py-2">
                    <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#999]">Products</p>
                    {searchResults.products.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        role="option"
                        className="flex w-full rounded-lg px-3 py-2 text-left hover:bg-[#F4F1EC]"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          closeSearch()
                          navigate(`/admin/products/edit/${p.id}`)
                        }}
                      >
                        <span className="block truncate text-sm font-medium text-[#2B0504]">{productLabel(p)}</span>
                        <span className="text-xs capitalize text-[#888]">{p.category || '—'}</span>
                      </button>
                    ))}
                    <button
                      type="button"
                      className="mt-1 w-full px-3 py-1.5 text-left text-xs font-medium text-[#B58E5F] hover:underline"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => goProducts(searchQuery.trim())}
                    >
                      View all product matches →
                    </button>
                  </div>
                ) : null}

                {searchResults.orders.length > 0 ? (
                  <div className="px-2 py-2">
                    <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#999]">Orders</p>
                    {searchResults.orders.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        role="option"
                        className="flex w-full rounded-lg px-3 py-2 text-left hover:bg-[#F4F1EC]"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          closeSearch()
                          navigate(`/admin/orders?orderId=${encodeURIComponent(o.orderId || o.id)}`)
                        }}
                      >
                        <span className="block text-sm font-medium text-[#2B0504]">{orderLabel(o)}</span>
                        <span className="text-xs text-[#888]">
                          {o.customerName || 'Customer'} · {formatRs(o.total ?? o.subtotal)}
                        </span>
                      </button>
                    ))}
                    <button
                      type="button"
                      className="mt-1 w-full px-3 py-1.5 text-left text-xs font-medium text-[#B58E5F] hover:underline"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => goOrders(searchQuery.trim())}
                    >
                      View all order matches →
                    </button>
                  </div>
                ) : null}

                {searchResults.quick.length === 0 &&
                searchResults.products.length === 0 &&
                searchResults.orders.length === 0 ? (
                  <p className="px-4 py-6 text-center text-sm text-[#888]">
                    No matches. Press Enter to search products, or try &quot;orders&quot; / &quot;products&quot;.
                  </p>
                ) : null}

                <div className="border-t border-[#F4F1EC] px-3 py-2 text-center">
                  <span className="text-[11px] text-[#999]">Press Enter to search</span>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="relative" ref={bellRef}>
          <button
            type="button"
            className="relative grid h-10 w-10 place-items-center rounded-xl text-[#666] hover:bg-[#F4F1EC]"
            aria-expanded={bellOpen}
            aria-haspopup="true"
            aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
            onClick={toggleBell}
          >
            <Bell size={20} strokeWidth={1.75} />
            {unreadCount > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-bold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            ) : null}
          </button>

          <AnimatePresence>
            {bellOpen ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.2 }}
                className="absolute right-0 top-[calc(100%+8px)] w-[min(100vw-2rem,320px)] overflow-hidden rounded-xl border border-[#F0EBE3] bg-white py-2 shadow-lg"
                role="menu"
              >
                {notifList.length === 0 ? (
                  <p className="px-4 py-6 text-center text-[13px] text-[#888]">
                    No activity yet. New orders, status changes, returns, and return-form submissions appear here live.
                  </p>
                ) : (
                  notifList.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      className="flex w-full items-start gap-3 border-b border-[#F4F1EC] px-4 py-3 text-left last:border-0 hover:bg-[#FAFAF8]"
                      onClick={() => {
                        setBellOpen(false)
                        navigate('/admin/orders')
                      }}
                    >
                      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#2B0504]/5 text-[#B58E5F]">
                        <Bell size={14} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[13px] leading-snug text-[#1A1A1A]">{n.message}</span>
                        <span className="mt-0.5 block text-[11px] text-[#999]">{formatTimeAgo(n.ts)}</span>
                      </span>
                    </button>
                  ))
                )}
                <div className="border-t border-[#F4F1EC] px-3 py-2 text-center">
                  <button
                    type="button"
                    className="text-[13px] font-medium text-[#B58E5F] hover:underline"
                    onClick={() => {
                      setBellOpen(false)
                      navigate('/admin/orders')
                    }}
                  >
                    Open orders &amp; returns
                  </button>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="relative" ref={userRef}>
          <button
            type="button"
            className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#B58E5F] bg-[#2B0504] text-white"
            aria-expanded={userOpen}
            aria-haspopup="true"
            aria-label="Account menu"
            onClick={() => {
              setUserOpen((v) => !v)
              setBellOpen(false)
            }}
          >
            {profile.photoURL ? (
              <img src={profile.photoURL} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="text-xs font-semibold">{initials}</span>
            )}
          </button>

          <AnimatePresence>
            {userOpen ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.2 }}
                className="absolute right-0 top-[calc(100%+8px)] w-52 overflow-hidden rounded-xl border border-[#F0EBE3] bg-white py-1 shadow-lg"
                role="menu"
              >
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-[#1A1A1A] hover:bg-[#F4F1EC]"
                  onClick={() => {
                    setUserOpen(false)
                    navigate('/admin/settings')
                  }}
                >
                  <User size={16} className="text-[#666]" />
                  My Profile
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-[#1A1A1A] hover:bg-[#F4F1EC]"
                  onClick={() => {
                    setUserOpen(false)
                    navigate('/admin/settings')
                  }}
                >
                  <Settings size={16} className="text-[#666]" />
                  Settings
                </button>
                <div className="my-1 h-px bg-[#F0EBE3]" />
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
                  onClick={signOutAdmin}
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}

export default AdminHeader
