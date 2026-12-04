import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Mail, X } from 'lucide-react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../../firebase/config'
import DataTable from '../../components/admin/DataTable'

const VIP_THRESHOLD = 10_000

const toMillis = (t) => {
  if (!t) return 0
  if (typeof t === 'number') return t
  if (typeof t === 'object' && typeof t.seconds === 'number') return t.seconds * 1000
  if (typeof t.toMillis === 'function') return t.toMillis()
  return 0
}

const formatRs = (n) =>
  `Rs. ${Math.round(Number(n) || 0).toLocaleString('en-PK', { maximumFractionDigits: 0 })}`

const formatDate = (t) => {
  const ms = toMillis(t)
  if (!ms) return '—'
  return new Date(ms).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const initials = (name) => {
  const p = String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((x) => x[0]?.toUpperCase() || '')
    .join('')
  return p || '?'
}

const startOfMonth = () => {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime()
}

const weekAgo = () => Date.now() - 7 * 24 * 60 * 60 * 1000

const orderTotal = (o) => Number(o.total ?? o.subtotal ?? 0)

const MiniStat = ({ label, value, sub }) => (
  <div className="rounded-[18px] border border-[#F0EBE3]/80 bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
    <p className="text-[11px] font-medium uppercase tracking-wide text-[#888]">{label}</p>
    <p className="mt-2 font-[family-name:var(--font-display)] text-2xl text-[#2B0504]">{value}</p>
    {sub ? <p className="mt-1 text-xs text-[#999]">{sub}</p> : null}
  </div>
)

const Customers = () => {
  const [customers, setCustomers] = useState([])
  const [orders, setOrders] = useState([])
  const [drawerCustomer, setDrawerCustomer] = useState(null)

  useEffect(() => {
    if (!db) return undefined
    const unSub = onSnapshot(
      collection(db, 'customers'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        list.sort((a, b) => toMillis(b.joinedAt) - toMillis(a.joinedAt))
        setCustomers(list)
      },
      () => setCustomers([]),
    )
    const unOrd = onSnapshot(
      collection(db, 'orders'),
      (snap) => setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => setOrders([]),
    )
    return () => {
      unSub()
      unOrd()
    }
  }, [])

  const directoryRows = useMemo(() => {
    const statsByEmail = new Map()
    for (const o of orders) {
      const em = String(o.customerEmail || '').toLowerCase().trim()
      if (!em) continue
      const st = statsByEmail.get(em) || { orders: 0, spent: 0, lastAt: 0 }
      st.orders += 1
      st.spent += orderTotal(o)
      const tm = toMillis(o.createdAt)
      if (tm > st.lastAt) st.lastAt = tm
      statsByEmail.set(em, st)
    }

    const rows = []
    const seenEmails = new Set()
    for (const c of customers) {
      const em = String(c.email || '').toLowerCase().trim()
      if (em) seenEmails.add(em)
      const st = statsByEmail.get(em) || { orders: 0, spent: 0, lastAt: 0 }
      rows.push({
        ...c,
        displayOrders: Math.max(Number(c.totalOrders || 0), st.orders),
        displaySpent: Math.max(Number(c.totalSpent || 0), st.spent),
        lastOrderAt: st.lastAt || null,
        kind: 'crm',
      })
    }
    for (const [em, st] of statsByEmail) {
      if (seenEmails.has(em)) continue
      const sample = orders.find((o) => String(o.customerEmail || '').toLowerCase().trim() === em)
      rows.push({
        id: `from-orders:${em}`,
        name: sample?.customerName || 'Guest / checkout',
        email: sample?.customerEmail,
        phone: sample?.customerPhone || '',
        joinedAt: sample?.createdAt,
        totalOrders: st.orders,
        totalSpent: st.spent,
        displayOrders: st.orders,
        displaySpent: st.spent,
        lastOrderAt: st.lastAt,
        kind: 'orders',
      })
    }
    rows.sort((a, b) => {
      const tb = (b.lastOrderAt || 0) || toMillis(b.joinedAt)
      const ta = (a.lastOrderAt || 0) || toMillis(a.joinedAt)
      return tb - ta
    })
    return rows
  }, [customers, orders])

  const stats = useMemo(() => {
    const total = directoryRows.length
    const monthStart = startOfMonth()
    const wk = weekAgo()

    const emailsThisMonth = new Set()
    orders.forEach((o) => {
      if (toMillis(o.createdAt ?? o.updatedAt) >= monthStart) {
        const em = String(o.customerEmail || '').toLowerCase().trim()
        if (em) emailsThisMonth.add(em)
      }
    })

    const activeThisMonth = directoryRows.filter((row) => {
      const em = String(row.email || '').toLowerCase().trim()
      if (em && emailsThisMonth.has(em)) return true
      const j = toMillis(row.joinedAt)
      return j >= monthStart
    }).length

    const newThisWeek = customers.filter((c) => toMillis(c.joinedAt) >= wk).length

    const vip = directoryRows.filter((c) => Number(c.displaySpent ?? c.totalSpent ?? 0) > VIP_THRESHOLD).length

    return { total, activeThisMonth, newThisWeek, vip }
  }, [customers, directoryRows, orders])

  const customerOrders = useMemo(() => {
    if (!drawerCustomer) return []
    const id = drawerCustomer.id
    const email = String(drawerCustomer.email || '').toLowerCase().trim()
    return orders
      .filter((o) => {
        if (o.customerId && o.customerId === id) return true
        const oe = String(o.customerEmail || '').toLowerCase().trim()
        return email && oe === email
      })
      .sort((a, b) => toMillis(b.createdAt ?? b.updatedAt) - toMillis(a.createdAt ?? a.updatedAt))
  }, [drawerCustomer, orders])

  const drawerLifetime = useMemo(() => {
    if (!drawerCustomer) return 0
    const fromRow = Number(drawerCustomer.displaySpent ?? 0)
    if (fromRow > 0) return fromRow
    return customerOrders.reduce((s, o) => s + orderTotal(o), 0)
  }, [drawerCustomer, customerOrders])

  return (
    <div className="space-y-6">
      <h1 className="font-[family-name:var(--font-display)] text-[22px] text-[#2B0504]">Customers</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MiniStat label="Total profiles" value={stats.total} sub="CRM records + unique emails from orders" />
        <MiniStat
          label="Active this month"
          value={stats.activeThisMonth}
          sub="Joined this month or ordered this month"
        />
        <MiniStat label="New this week" value={stats.newThisWeek} sub="By join date" />
        <MiniStat
          label="VIP"
          value={stats.vip}
          sub={`Spent over ${formatRs(VIP_THRESHOLD)}`}
        />
      </div>

      <DataTable tableClassName="min-w-[920px]">
            <thead>
              <tr className="bg-[#F9F7F2] text-[12px] font-medium uppercase tracking-wide text-[#888]">
                <th className="px-4 py-3.5 pl-5">Customer</th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Phone</th>
                <th className="px-4 py-3.5">Orders</th>
                <th className="px-4 py-3.5">Total spent</th>
                <th className="px-4 py-3.5">Joined</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!db ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-[#888]">
                    Firebase is not configured.
                  </td>
                </tr>
              ) : directoryRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-[#888]">
                    No customer profiles yet — orders with an email will appear here automatically.
                  </td>
                </tr>
              ) : (
                directoryRows.map((c) => (
                  <tr key={c.id} className="border-b border-[#F4F1EC] hover:bg-[#FAFAF8]">
                    <td className="px-4 py-4 pl-5 align-middle">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#2B0504] text-xs font-semibold text-white">
                          {initials(c.name)}
                        </span>
                        <div className="min-w-0">
                          <span className="font-medium text-[#2B0504]">{c.name || '—'}</span>
                          {c.kind === 'orders' ? (
                            <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-900">
                              From orders
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="max-w-[200px] truncate px-4 py-4 align-middle text-sm text-[#666]">
                      {c.email || '—'}
                    </td>
                    <td className="px-4 py-4 align-middle text-sm text-[#666]">{c.phone || '—'}</td>
                    <td className="px-4 py-4 align-middle text-sm font-medium text-[#2B0504]">
                      {c.displayOrders ?? c.totalOrders ?? 0}
                    </td>
                    <td className="px-4 py-4 align-middle text-sm font-semibold text-[#2B0504]">
                      {formatRs(c.displaySpent ?? c.totalSpent ?? 0)}
                    </td>
                    <td className="px-4 py-4 align-middle text-sm text-[#888]">{formatDate(c.joinedAt)}</td>
                    <td className="px-5 py-4 align-middle text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setDrawerCustomer(c)}
                          className="rounded-full border border-[#E8E0D8] px-3 py-1.5 text-xs font-semibold text-[#2B0504] hover:border-[#B58E5F] hover:text-[#B58E5F]"
                        >
                          View
                        </button>
                        {c.email ? (
                          <a
                            href={`mailto:${encodeURIComponent(c.email)}`}
                            className="grid h-8 w-8 place-items-center rounded-full border border-[#E8E0D8] text-[#666] hover:border-[#B58E5F] hover:text-[#B58E5F]"
                            aria-label="Email customer"
                          >
                            <Mail size={16} />
                          </a>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
      </DataTable>

      <AnimatePresence>
        {drawerCustomer ? (
          <div key={drawerCustomer.id} className="fixed inset-0 z-[180] md:left-[260px]">
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40"
              aria-label="Close"
              onClick={() => setDrawerCustomer(null)}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="absolute bottom-0 right-0 top-0 z-[1] flex w-full max-w-[440px] flex-col bg-white shadow-[-8px_0_40px_rgba(0,0,0,0.12)]"
            >
              <header className="flex shrink-0 items-center justify-between border-b border-[#F0EBE3] px-5 py-4">
                <h2 className="font-[family-name:var(--font-display)] text-lg text-[#2B0504]">Customer</h2>
                <button
                  type="button"
                  onClick={() => setDrawerCustomer(null)}
                  className="rounded-lg p-2 text-[#666] hover:bg-[#F4F1EC]"
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </header>

              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
                <div className="flex gap-4 border-b border-[#F4F1EC] pb-5">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#2B0504] text-lg font-semibold text-white">
                    {initials(drawerCustomer.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-lg font-semibold text-[#2B0504]">{drawerCustomer.name || '—'}</p>
                    <p className="text-sm text-[#666]">{drawerCustomer.email || '—'}</p>
                    <p className="text-sm text-[#666]">{drawerCustomer.phone || '—'}</p>
                    <p className="mt-2 text-xs text-[#888]">Joined {formatDate(drawerCustomer.joinedAt)}</p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl bg-[#F9F7F2] p-4">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-[#888]">Orders</p>
                    <p className="text-lg font-semibold text-[#2B0504]">
                      {drawerCustomer.displayOrders ?? drawerCustomer.totalOrders ?? 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-[#888]">Lifetime value</p>
                    <p className="text-lg font-semibold text-[#B58E5F]">{formatRs(drawerLifetime)}</p>
                  </div>
                </div>

                <h3 className="mt-8 text-xs font-semibold uppercase tracking-wide text-[#888]">Order history</h3>
                {customerOrders.length === 0 ? (
                  <p className="mt-3 text-sm text-[#888]">No linked orders in Firestore.</p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {customerOrders.map((o) => (
                      <li
                        key={o.id}
                        className="flex items-center justify-between rounded-xl border border-[#F0EBE3] px-3 py-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#2B0504]">
                            #MV-{o.id.slice(0, 6).toUpperCase()}
                          </p>
                          <p className="text-xs text-[#888]">{formatDate(o.createdAt)}</p>
                          <p className="mt-1 text-[11px] capitalize text-[#666]">{o.status || 'pending'}</p>
                        </div>
                        <p className="text-sm font-bold text-[#2B0504]">{formatRs(orderTotal(o))}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export default Customers
