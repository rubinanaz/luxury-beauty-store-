import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  DollarSign,
  Package,
  Pencil,
  ShoppingCart,
  Trash2,
  Users,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { collection, onSnapshot } from 'firebase/firestore'
import StatCard from '../../components/admin/StatCard'
import { db } from '../../firebase/config'
import {
  deleteProductWithProjection,
  updateProductWithProjection,
} from '../../services/productProjectionWrites'
import { productDisplayImage } from '../../utils/productDisplayImage'

const MERLOT = '#2B0504'
const GOLD = '#B58E5F'
const CHAMPAGNE = '#F9F7F2'

const CHART_WEEK = [
  { day: 'Mon', revenue: 12400 },
  { day: 'Tue', revenue: 19800 },
  { day: 'Wed', revenue: 15200 },
  { day: 'Thu', revenue: 28400 },
  { day: 'Fri', revenue: 22100 },
  { day: 'Sat', revenue: 31500 },
  { day: 'Sun', revenue: 18900 },
]

const CHART_MONTH = [
  { day: 'W1', revenue: 82000 },
  { day: 'W2', revenue: 94500 },
  { day: 'W3', revenue: 78800 },
  { day: 'W4', revenue: 101200 },
]

const CHART_YEAR = [
  { day: 'Jan', revenue: 320000 },
  { day: 'Feb', revenue: 298000 },
  { day: 'Mar', revenue: 356000 },
  { day: 'Apr', revenue: 312000 },
  { day: 'May', revenue: 389000 },
  { day: 'Jun', revenue: 402000 },
  { day: 'Jul', revenue: 378000 },
  { day: 'Aug', revenue: 365000 },
  { day: 'Sep', revenue: 391000 },
  { day: 'Oct', revenue: 410000 },
  { day: 'Nov', revenue: 428000 },
  { day: 'Dec', revenue: 445000 },
]

const PIE_COLORS = ['#2B0504', '#B58E5F', '#4A7A49', '#5B8A8A', '#9B7A4A']

const toMillis = (t) => {
  if (!t) return 0
  if (typeof t === 'number') return t
  if (typeof t === 'object' && typeof t.seconds === 'number') return t.seconds * 1000
  if (typeof t.toMillis === 'function') return t.toMillis()
  return 0
}

const formatRs = (n) =>
  `Rs. ${Math.round(Number(n) || 0).toLocaleString('en-PK', { maximumFractionDigits: 0 })}`

const productLabel = (p) => p.name || p.title || 'Untitled'

const productThumb = (p) => productDisplayImage(p)

const orderTotal = (o) => Number(o.total ?? o.subtotal ?? 0)

const statusBadgeClass = (status) => {
  const s = String(status || 'pending').toLowerCase()
  if (s === 'delivered')
    return 'bg-[#D1FAE5] text-[#065F46]'
  if (s === 'processing') return 'bg-[#FEF9C3] text-[#854D0E]'
  if (s === 'cancelled') return 'bg-[#FEE2E2] text-[#991B1B]'
  if (s === 'shipped') return 'bg-[#E0E7FF] text-[#3730A3]'
  return 'bg-[#F3F4F6] text-[#374151]'
}

const ChartTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  return (
    <div className="rounded-[10px] border-0 bg-[#2B0504] px-3 py-2 text-sm text-white shadow-lg">
      <p className="font-medium">{row.day}</p>
      <p className="text-[#F9F7F2]/90">{formatRs(row.revenue)}</p>
    </div>
  )
}

const Dashboard = () => {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [customers, setCustomers] = useState([])
  const [blogPosts, setBlogPosts] = useState([])
  const [chartTab, setChartTab] = useState('week')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  useEffect(() => {
    if (!db) return undefined

    const mapDocs = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }))

    const unsubs = [
      onSnapshot(
        collection(db, 'products'),
        (snap) => setProducts(mapDocs(snap)),
        () => setProducts([]),
      ),
      onSnapshot(
        collection(db, 'orders'),
        (snap) => {
          const rows = mapDocs(snap)
          rows.sort((a, b) => toMillis(b.createdAt ?? b.updatedAt) - toMillis(a.createdAt ?? a.updatedAt))
          setOrders(rows)
        },
        () => setOrders([]),
      ),
      onSnapshot(
        collection(db, 'customers'),
        (snap) => setCustomers(mapDocs(snap)),
        () => setCustomers([]),
      ),
      onSnapshot(
        collection(db, 'blogPosts'),
        (snap) => setBlogPosts(mapDocs(snap)),
        () => setBlogPosts([]),
      ),
    ]

    return () => unsubs.forEach((u) => u())
  }, [])

  const totalRevenue = useMemo(
    () =>
      orders.reduce((sum, o) => {
        const st = String(o.status || '').toLowerCase()
        if (st === 'cancelled') return sum
        return sum + orderTotal(o)
      }, 0),
    [orders],
  )

  const activeProductCount = useMemo(
    () => products.filter((p) => !p.status || p.status === 'active').length,
    [products],
  )

  const recentOrders = useMemo(() => orders.slice(0, 5), [orders])

  const bestSelling = useMemo(() => {
    const flagged = products.filter((p) => p.isBestSeller)
    const scored = flagged.map((p) => ({
      ...p,
      _sales: Number(p.sales ?? p.sold ?? p.reviews ?? 0),
    }))
    scored.sort((a, b) => b._sales - a._sales)
    const top = scored.slice(0, 8)
    const max = Math.max(1, ...top.map((p) => p._sales))
    const totalSales = top.reduce((s, p) => s + p._sales, 0) || 1
    return top.map((p) => ({
      ...p,
      pctOfMax: (p._sales / max) * 100,
      revenueShare: totalRevenue > 0 ? (p._sales / totalSales) * totalRevenue : 0,
    }))
  }, [products, totalRevenue])

  const removeFromBestSellers = async (product) => {
    if (!db || !product?.id) return
    try {
      await updateProductWithProjection(product.id, {
        isBestSeller: false,
        updatedAt: Date.now(),
      })
    } catch (e) {
      console.error(e)
    }
  }

  const deleteProduct = async () => {
    if (!db || !deleteTarget?.id) return
    setDeleteLoading(true)
    try {
      await deleteProductWithProjection(deleteTarget.id)
      setDeleteTarget(null)
    } catch (e) {
      console.error(e)
    } finally {
      setDeleteLoading(false)
    }
  }

  const categoryPie = useMemo(() => {
    const map = new Map()
    products.forEach((p) => {
      const cat = String(p.category || 'Other').replace(/^\w/, (c) => c.toUpperCase())
      map.set(cat, (map.get(cat) || 0) + 1)
    })
    const rows = [...map.entries()].map(([name, value]) => ({ name, value }))
    rows.sort((a, b) => b.value - a.value)
    return rows.length ? rows : [{ name: 'No data', value: 1 }]
  }, [products])

  const pieTotal = categoryPie.reduce((s, r) => s + r.value, 0)

  const chartData = chartTab === 'week' ? CHART_WEEK : chartTab === 'month' ? CHART_MONTH : CHART_YEAR

  const now = new Date()
  const hour = now.getHours()
  const greeting =
    hour < 12 ? 'Good Morning, Admin' : hour < 18 ? 'Good Afternoon, Admin' : 'Good Evening, Admin'
  const dateStr = now.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="space-y-6">
      <section
        className="relative overflow-hidden rounded-[20px] bg-gradient-to-br from-[#2B0504] to-[#4A1A19] px-6 py-7 text-[#F9F7F2] md:px-9"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 20%, rgba(181,142,95,0.12) 0, transparent 45%),
            radial-gradient(circle at 80% 0%, rgba(181,142,95,0.08) 0, transparent 35%),
            linear-gradient(135deg, #2B0504 0%, #4A1A19 100%)`,
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: `radial-gradient(${GOLD} 1px, transparent 1px)`,
            backgroundSize: '14px 14px',
          }}
          aria-hidden
        />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-[#F9F7F2] md:text-3xl">
              {greeting} <span aria-hidden>✨</span>
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#F9F7F2]/70">
              Here&apos;s what&apos;s happening with your store today.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-4 md:flex-col md:items-end">
            <p className="text-sm font-medium text-[#B58E5F]">{dateStr}</p>
            <div className="grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10 font-[family-name:var(--font-display)] text-lg text-white">
              MV
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Revenue"
          value={totalRevenue}
          formatValue={(n) => formatRs(n)}
          Icon={DollarSign}
          gradientClass="from-[#2B0504] to-[#4A1A19]"
          cornerIcon={DollarSign}
        />
        <StatCard
          label="Total Orders"
          value={orders.length}
          Icon={ShoppingCart}
          gradientClass="from-[#B58E5F] to-[#9B7A4A]"
          cornerIcon={ShoppingCart}
          trendUp
        />
        <StatCard
          label="Active Products"
          value={activeProductCount}
          Icon={Package}
          gradientClass="from-[#1A3A5C] to-[#2A8C5A]"
          cornerIcon={Package}
        />
        <StatCard
          label="Registered Customers"
          value={customers.length}
          Icon={Users}
          gradientClass="from-[#1A5C3A] to-[#2A8C5A]"
          cornerIcon={Users}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]">
        <div className="rounded-[18px] border border-[#F0EBE3]/80 bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="font-[family-name:var(--font-display)] text-lg text-[#2B0504]">
                Revenue Overview
              </h3>
              <p className="text-sm text-[#888]">
                {chartTab === 'week'
                  ? 'Last 7 days performance (sample curve)'
                  : chartTab === 'month'
                    ? 'Monthly performance (sample curve)'
                    : 'Annual performance (sample curve)'}
              </p>
            </div>
            <div className="flex gap-1 rounded-xl bg-[#F4F1EC] p-1">
              {['week', 'month', 'year'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setChartTab(tab)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition ${
                    chartTab === tab
                      ? 'bg-[#2B0504] text-[#F9F7F2]'
                      : 'text-[#888] hover:text-[#2B0504]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="mvRevenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={GOLD} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={GOLD} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="#F0EBE3" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#888' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 12, fill: '#888' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `Rs.${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#E8E0D8' }} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke={GOLD}
                  strokeWidth={2.5}
                  fill="url(#mvRevenueFill)"
                  dot={false}
                  activeDot={{ r: 4, fill: MERLOT, stroke: CHAMPAGNE, strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[18px] border border-[#F0EBE3]/80 bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-[family-name:var(--font-display)] text-lg text-[#2B0504]">Recent Orders</h3>
            <Link
              to="/admin/orders"
              className="shrink-0 text-[13px] font-medium text-[#B58E5F] hover:underline"
            >
              View All →
            </Link>
          </div>
          <ul className="mt-2 divide-y divide-[#F4F1EC]">
            {recentOrders.length === 0 ? (
              <li className="py-8 text-center text-sm text-[#888]">No orders yet</li>
            ) : (
              recentOrders.map((o) => (
                <li key={o.id} className="flex flex-wrap items-start justify-between gap-2 py-3">
                  <div>
                    <p className="text-[13px] font-bold text-[#2B0504]">#MV-{o.id.slice(0, 6).toUpperCase()}</p>
                    <p className="text-[12px] text-[#888]">{o.customerName || o.customerEmail || '—'}</p>
                    <span
                      className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ${statusBadgeClass(o.status)}`}
                    >
                      {o.status || 'pending'}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-[13px] font-bold text-[#2B0504]">{formatRs(orderTotal(o))}</p>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]">
        <div className="rounded-[18px] border border-[#F0EBE3]/80 bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-[family-name:var(--font-display)] text-lg text-[#2B0504]">
                Best selling products
              </h3>
              <p className="mt-1 text-xs text-[#888]">Shown on your store homepage — manage or delete below.</p>
            </div>
            <Link
              to="/admin/products"
              className="shrink-0 text-[13px] font-medium text-[#B58E5F] hover:underline"
            >
              All products →
            </Link>
          </div>
          <ul className="mt-4 space-y-4">
            {bestSelling.length === 0 ? (
              <li className="py-8 text-center text-sm text-[#888]">
                No best sellers yet. Edit a product and turn on &quot;Best seller&quot;, or filter{' '}
                <Link to="/admin/products" className="text-[#B58E5F] underline">
                  Products
                </Link>
                .
              </li>
            ) : (
              bestSelling.map((p) => (
                <li key={p.id} className="rounded-xl border border-[#F4F1EC] p-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={productThumb(p) || '/uploads/Lipstick.jpg'}
                      alt=""
                      className="h-10 w-10 rounded-lg border border-[#F0EBE3] object-cover bg-[#F4F1EC]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#1A1A1A]">{productLabel(p)}</p>
                      <p className="text-xs capitalize text-[#888]">{p.category || '—'}</p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/products/edit/${p.id}`)}
                        className="grid h-8 w-8 place-items-center rounded-full border border-[#E8E0D8] text-[#666] hover:border-[#B58E5F] hover:text-[#B58E5F]"
                        aria-label={`Edit ${productLabel(p)}`}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        className="grid h-8 w-8 place-items-center rounded-full border border-[#E8E0D8] text-[#666] hover:border-red-400 hover:text-red-600"
                        aria-label={`Delete ${productLabel(p)}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#F4F1EC]">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-[#B58E5F] to-[#C9A96E]"
                      initial={{ width: 0 }}
                      animate={{ width: `${p.pctOfMax}%` }}
                      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromBestSellers(p)}
                    className="mt-2 text-[11px] font-medium text-[#888] underline-offset-2 hover:text-[#B58E5F] hover:underline"
                  >
                    Remove from homepage (keep product in store)
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="rounded-[18px] border border-[#F0EBE3]/80 bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          <h3 className="font-[family-name:var(--font-display)] text-lg text-[#2B0504]">Sales by Category</h3>
          <p className="text-xs text-[#888]">Based on active catalog mix</p>
          <div className="relative mx-auto mt-2 h-[280px] w-full max-w-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryPie}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {categoryPie.map((_, i) => (
                    <Cell key={`cat-${i}`} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [value, 'Products']}
                  contentStyle={{
                    borderRadius: 10,
                    border: 'none',
                    background: MERLOT,
                    color: CHAMPAGNE,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
              <p className="text-xs text-[#888]">Total</p>
              <p className="font-[family-name:var(--font-display)] text-xl text-[#2B0504]">{pieTotal}</p>
            </div>
          </div>
          <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs">
            {categoryPie.map((row, i) => (
              <li key={row.name} className="flex items-center gap-2 text-[#555]">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                />
                {row.name}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <p className="sr-only" aria-live="polite">
        Blog posts in Firestore: {blogPosts.length}
      </p>
      {deleteTarget ? (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4"
          role="presentation"
          onClick={() => !deleteLoading && setDeleteTarget(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-[20px] bg-white p-8 text-center shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-[family-name:var(--font-display)] text-xl text-[#2B0504]">Delete product?</h2>
            <p className="mt-2 text-sm text-[#666]">
              Delete &quot;{productLabel(deleteTarget)}&quot; permanently? It will be removed from the store and best
              sellers.
            </p>
            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                className="rounded-xl border border-[#E8E0D8] px-6 py-3 text-sm font-medium"
                disabled={deleteLoading}
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                disabled={deleteLoading}
                onClick={deleteProduct}
              >
                {deleteLoading ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Dashboard
