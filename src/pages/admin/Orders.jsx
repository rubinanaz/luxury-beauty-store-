import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, X } from 'lucide-react'
import { collection, query, orderBy, onSnapshot, doc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../../firebase/config'
import DataTable from '../../components/admin/DataTable'
import OrderRecordLinks from '../../components/common/OrderRecordLinks'
import { paymentMethodLabel } from '../../utils/paymentMethodLabel'
import { orderStatusLabel, sendOrderStatusNotification } from '../../services/sendOrderStatusNotification'

const STATUSES = ['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled']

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

const orderTotal = (o) => Number(o.total ?? o.subtotal ?? 0)

const IMG_FALLBACK =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect fill="#F4F1EC" width="48" height="48"/><path fill="#B58E5F" d="M14 32h20v2H14zm4-16l4 8 4-8 4 16H18z"/></svg>`,
  )

const statusBadge = (status) => {
  const s = String(status || 'pending').toLowerCase()
  const map = {
    delivered: 'bg-[#D1FAE5] text-[#065F46]',
    processing: 'bg-[#FEF9C3] text-[#854D0E]',
    pending: 'bg-[#F3F4F6] text-[#374151]',
    shipped: 'bg-[#E0E7FF] text-[#3730A3]',
    cancelled: 'bg-[#FEE2E2] text-[#991B1B]',
  }
  return map[s] || map.pending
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

/** Current step index for vertical stepper; 99 = all complete (delivered). */
const currentStepIndex = (status) => {
  const s = String(status || 'pending').toLowerCase()
  if (s === 'cancelled') return -1
  if (s === 'delivered') return 99
  if (s === 'shipped') return 3
  if (s === 'processing') return 2
  if (s === 'pending') return 0
  return 0
}

const ORDER_STEPS = [
  { key: 'placed', label: 'Order placed' },
  { key: 'payment', label: 'Payment confirmed' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
]

const Orders = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [orders, setOrders] = useState([])
  const [returnRequests, setReturnRequests] = useState([])
  const [adminView, setAdminView] = useState('orders')
  const [tab, setTab] = useState('all')
  const [drawerOrder, setDrawerOrder] = useState(null)
  const [draftStatus, setDraftStatus] = useState('pending')
  const [saving, setSaving] = useState(false)
  const [notifyFeedback, setNotifyFeedback] = useState('')
  const [returnSaving, setReturnSaving] = useState(false)
  const [rejectNote, setRejectNote] = useState('')
  const [returnReqSavingId, setReturnReqSavingId] = useState(null)
  const [search, setSearch] = useState(() => searchParams.get('q') || '')

  useEffect(() => {
    const q = searchParams.get('q')
    if (q != null) setSearch(q)
  }, [searchParams])

  useEffect(() => {
    if (!db) return undefined
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        setOrders(list)
      },
      (err) => {
        console.error('Orders fetch error:', err)
        setOrders([])
      },
    )
  }, [])

  useEffect(() => {
    if (!db) return undefined
    return onSnapshot(
      collection(db, 'returnRequests'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
        setReturnRequests(list)
      },
      () => setReturnRequests([]),
    )
  }, [])

  useEffect(() => {
    if (!drawerOrder?.id) return
    const next = orders.find((o) => o.id === drawerOrder.id)
    if (next) setDrawerOrder(next)
  }, [orders, drawerOrder?.id])

  const counts = useMemo(() => {
    const c = { all: orders.length, pending: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0 }
    orders.forEach((o) => {
      const s = String(o.status || 'pending').toLowerCase()
      if (c[s] !== undefined) c[s] += 1
    })
    return c
  }, [orders])

  const filtered = useMemo(() => {
    let list = tab === 'all' ? orders : orders.filter((o) => String(o.status || 'pending').toLowerCase() === tab)
    const q = search.trim().toLowerCase()
    if (!q) return list
    return list.filter((o) => {
      const blob = [
        o.id,
        o.orderId,
        o.customerName,
        o.customerEmail,
        o.customerPhone,
        o.shippingAddress,
        o.shippingCity,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return blob.includes(q)
    })
  }, [orders, tab, search])

  const openDrawer = (o) => {
    setDrawerOrder(o)
    setDraftStatus(String(o.status || 'pending').toLowerCase())
    setNotifyFeedback('')
  }

  const closeDrawer = () => {
    setDrawerOrder(null)
    setSaving(false)
    setNotifyFeedback('')
    setRejectNote('')
  }

  const saveOrder = async () => {
    if (!db || !drawerOrder) return
    const previousStatus = String(drawerOrder.status || 'pending').toLowerCase()
    const nextStatus = draftStatus
    setSaving(true)
    setNotifyFeedback('')
    try {
      await updateDoc(doc(db, 'orders', drawerOrder.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
        lastStatusNotified: nextStatus,
        lastStatusNotifiedAt: serverTimestamp(),
      })
      if (previousStatus !== nextStatus) {
        const { channel } = await sendOrderStatusNotification(drawerOrder, nextStatus, previousStatus)
        if (channel === 'email') {
          setNotifyFeedback(
            'Order updated. Gmail opened with a prefilled message — click Send to notify the customer.',
          )
        } else if (channel === 'sms') {
          setNotifyFeedback(
            'Order updated. Your messaging app opened with a prefilled SMS — send to notify the customer.',
          )
        } else {
          setNotifyFeedback('Order updated. No valid email or phone on file — notification was not opened.')
        }
      } else {
        setNotifyFeedback('Order status saved (unchanged).')
      }
    } catch (e) {
      console.error(e)
      setNotifyFeedback('Could not update order. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const resolveOrderReturn = async (decision) => {
    if (!db || !drawerOrder?.id) return
    setReturnSaving(true)
    try {
      const patch = {
        returnStatus: decision === 'approve' ? 'approved' : 'rejected',
        returnReviewedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
      if (decision === 'reject' && rejectNote.trim()) {
        patch.returnRejectReason = rejectNote.trim().slice(0, 1000)
      }
      await updateDoc(doc(db, 'orders', drawerOrder.id), patch)
      setRejectNote('')
    } catch (e) {
      console.error(e)
    } finally {
      setReturnSaving(false)
    }
  }

  const markReturnRequestReviewed = async (reqId) => {
    if (!db || !reqId) return
    setReturnReqSavingId(reqId)
    try {
      await updateDoc(doc(db, 'returnRequests', reqId), {
        status: 'reviewed',
        reviewedAt: serverTimestamp(),
      })
    } catch (e) {
      console.error(e)
    } finally {
      setReturnReqSavingId(null)
    }
  }

  const openOrderByOrderId = (orderIdStr) => {
    const needle = String(orderIdStr || '').trim()
    if (!needle) return
    const found =
      orders.find((o) => String(o.orderId || '').trim() === needle) ||
      orders.find((o) => needle && o.id && needle.includes(o.id.slice(0, 8)))
    if (found) {
      setAdminView('orders')
      openDrawer(found)
    }
  }

  useEffect(() => {
    if (!orders.length) return
    const doc = searchParams.get('doc')?.trim()
    const oid = searchParams.get('orderId')?.trim()
    if (doc) {
      const found = orders.find((o) => o.id === doc)
      if (found) {
        setAdminView('orders')
        openDrawer(found)
        setSearchParams({}, { replace: true })
      }
      return
    }
    if (oid) {
      const found =
        orders.find((o) => String(o.orderId || '').trim() === oid) ||
        orders.find((o) => oid && o.id && oid.includes(o.id.slice(0, 8)))
      if (found) {
        setAdminView('orders')
        openDrawer(found)
        setSearchParams({}, { replace: true })
      }
    }
  }, [orders, searchParams, setSearchParams])

  const timelineCur = drawerOrder ? currentStepIndex(draftStatus) : -1
  const pendingReturnCount = useMemo(
    () => orders.filter((o) => String(o.returnStatus || '').toLowerCase() === 'requested').length,
    [orders],
  )
  const openReturnRequestsCount = useMemo(
    () => returnRequests.filter((r) => String(r.status || 'open').toLowerCase() === 'open').length,
    [returnRequests],
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-[family-name:var(--font-display)] text-[22px] text-[#2B0504]">Orders &amp; returns</h1>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setAdminView('orders')}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              adminView === 'orders' ? 'bg-[#2B0504] text-[#F9F7F2]' : 'bg-white text-[#666] shadow-sm ring-1 ring-[#E8E0D8]'
            }`}
          >
            Orders
            {pendingReturnCount > 0 ? (
              <span className="ml-2 rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-[#422006]">
                {pendingReturnCount} return{pendingReturnCount === 1 ? '' : 's'}
              </span>
            ) : null}
          </button>
          <button
            type="button"
            onClick={() => setAdminView('returns')}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              adminView === 'returns' ? 'bg-[#2B0504] text-[#F9F7F2]' : 'bg-white text-[#666] shadow-sm ring-1 ring-[#E8E0D8]'
            }`}
          >
            Request forms
            {openReturnRequestsCount > 0 ? (
              <span className="ml-2 rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-[#422006]">
                {openReturnRequestsCount} open
              </span>
            ) : null}
          </button>
        </div>
      </div>

      {adminView === 'returns' ? (
        <div className="overflow-hidden rounded-2xl border border-[#E8E0D8] bg-white shadow-sm">
          <DataTable tableClassName="min-w-[880px]">
            <thead>
              <tr className="bg-[#F9F7F2] text-[12px] font-medium uppercase tracking-wide text-[#888]">
                <th className="px-4 py-3.5 pl-5">Date</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Order ID</th>
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5">Reason</th>
                <th className="px-4 py-3.5">Status</th>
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
              ) : returnRequests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-[#888]">
                    No return / refund form submissions yet.
                  </td>
                </tr>
              ) : (
                returnRequests.map((r) => {
                  const st = String(r.status || 'open').toLowerCase()
                  const busy = returnReqSavingId === r.id
                  return (
                    <tr key={r.id} className="border-b border-[#F4F1EC] align-top hover:bg-[#FAFAF8]">
                      <td className="px-4 py-4 pl-5 text-sm text-[#666]">{formatDate(r.createdAt)}</td>
                      <td className="px-4 py-4 text-sm">
                        <p className="font-medium text-[#2B0504]">{r.name || '—'}</p>
                        <p className="text-xs text-[#888]">{r.email || ''}</p>
                        {r.phone ? <p className="text-xs text-[#888]">{r.phone}</p> : null}
                      </td>
                      <td className="px-4 py-4 font-mono text-xs text-[#2B0504]">{r.orderId || '—'}</td>
                      <td className="px-4 py-4 text-sm capitalize text-[#555]">{r.requestType || 'return'}</td>
                      <td className="max-w-[240px] px-4 py-4 text-xs leading-relaxed text-[#666]">
                        {(r.reason || '').slice(0, 160)}
                        {(r.reason || '').length > 160 ? '…' : ''}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                            st === 'open' ? 'bg-amber-100 text-amber-900' : 'bg-[#E8E8E8] text-[#444]'
                          }`}
                        >
                          {st}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex flex-wrap justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openOrderByOrderId(r.orderId)}
                            className="rounded-full border border-[#E8E0D8] px-3 py-1 text-xs font-semibold text-[#2B0504] hover:border-[#B58E5F]"
                          >
                            Find order
                          </button>
                          {st === 'open' ? (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => markReturnRequestReviewed(r.id)}
                              className="rounded-full bg-[#2B0504] px-3 py-1 text-xs font-semibold text-[#F9F7F2] hover:bg-[#3D0A08] disabled:opacity-50"
                            >
                              {busy ? '…' : 'Mark reviewed'}
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </DataTable>
        </div>
      ) : null}

      {adminView === 'orders' ? (
        <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-[20px] bg-[#F4F1EC] px-3 py-2 focus-within:ring-1 focus-within:ring-[#B58E5F] sm:max-w-md">
          <Search size={16} className="shrink-0 text-[#B58E5F]" aria-hidden />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search orders, customer, email…"
            className="min-w-0 flex-1 border-0 bg-transparent text-[13px] text-[#1A1A1A] placeholder:text-[#999] focus:outline-none"
            aria-label="Search orders"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUSES.map((s) => {
          const label = s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)
          const active = tab === s
          const count = counts[s] ?? 0
          return (
            <button
              key={s}
              type="button"
              onClick={() => setTab(s)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                active ? 'bg-[#2B0504] text-[#F9F7F2]' : 'bg-white text-[#666] shadow-sm ring-1 ring-[#E8E0D8] hover:bg-[#FAFAF8]'
              }`}
            >
              {label}
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  active ? 'bg-[#B58E5F] text-[#2B0504]' : 'bg-[#F4F1EC] text-[#555]'
                }`}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      <DataTable tableClassName="min-w-[960px]">
            <thead>
              <tr className="bg-[#F9F7F2] text-[12px] font-medium uppercase tracking-wide text-[#888]">
                <th className="px-4 py-3.5 pl-5">Order ID</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Items</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {!db ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-[#888]">
                    Firebase is not configured.
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-[#888]">
                    No orders in this view.
                  </td>
                </tr>
              ) : (
                filtered.map((o) => {
                  const items = Array.isArray(o.items) ? o.items : []
                  const n = items.length
                  const preview = items.slice(0, 3)
                  return (
                    <tr key={o.id} className="border-b border-[#F4F1EC] hover:bg-[#FAFAF8]">
                      <td className="px-4 py-4 pl-5 align-middle">
                        <span className="text-sm font-bold text-[#B58E5F]">#MV-{o.id.slice(0, 6).toUpperCase()}</span>
                      </td>
                      <td className="px-4 py-4 align-middle">
                        <div className="flex items-center gap-3">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#2B0504] text-xs font-semibold text-white">
                            {initials(o.customerName)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#2B0504]">{o.customerName || '—'}</p>
                            <p className="truncate text-xs text-[#888]">{o.customerEmail || ''}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 align-middle">
                        <div className="flex items-center gap-2">
                          <div className="flex -space-x-2">
                            {preview.map((it, i) => (
                              <img
                                key={`${it.productId || i}-${i}`}
                                src={it.image || IMG_FALLBACK}
                                alt=""
                                className="h-8 w-8 rounded-md border-2 border-white object-cover ring-1 ring-[#E8E0D8]"
                                onError={(e) => {
                                  e.currentTarget.src = IMG_FALLBACK
                                }}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-[#666]">{n} item{n === 1 ? '' : 's'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 align-middle text-sm font-bold text-[#2B0504]">
                        {formatRs(orderTotal(o))}
                      </td>
                      <td className="px-4 py-4 align-middle text-sm text-[#888]">{formatDate(o.createdAt)}</td>
                      <td className="px-4 py-4 align-middle">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ${statusBadge(o.status)}`}
                          >
                            {o.status || 'pending'}
                          </span>
                          {String(o.returnStatus || '').toLowerCase() === 'requested' ? (
                            <span className="inline-block rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-950">
                              Return req
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-5 py-4 align-middle text-right">
                        <button
                          type="button"
                          onClick={() => openDrawer(o)}
                          className="rounded-full border border-[#E8E0D8] px-4 py-1.5 text-xs font-semibold text-[#2B0504] hover:border-[#B58E5F] hover:text-[#B58E5F]"
                        >
                          View details
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
      </DataTable>

      <AnimatePresence>
        {drawerOrder ? (
          <div key={drawerOrder.id} className="fixed inset-0 z-[180] md:left-[260px]">
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40"
              aria-label="Close drawer"
              onClick={closeDrawer}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="absolute bottom-0 right-0 top-0 z-[1] flex w-full max-w-[480px] flex-col bg-white shadow-[-8px_0_40px_rgba(0,0,0,0.12)]"
            >
              <header className="flex shrink-0 items-center justify-between border-b border-[#F0EBE3] px-5 py-4">
                <h2 className="font-[family-name:var(--font-display)] text-lg text-[#2B0504]">
                  Order #MV-{drawerOrder.id.slice(0, 6).toUpperCase()}
                </h2>
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="rounded-lg p-2 text-[#666] hover:bg-[#F4F1EC]"
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </header>

              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
                <section className="flex gap-3 border-b border-[#F4F1EC] pb-5">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#2B0504] text-sm font-semibold text-white">
                    {initials(drawerOrder.customerName)}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-[#2B0504]">{drawerOrder.customerName || '—'}</p>
                    <p className="text-sm text-[#666]">{drawerOrder.customerEmail || '—'}</p>
                    {drawerOrder.customerPhone ? (
                      <p className="text-sm text-[#666]">{drawerOrder.customerPhone}</p>
                    ) : null}
                  </div>
                </section>

                {drawerOrder.id ? (
                  <div className="mt-5">
                    <OrderRecordLinks docId={drawerOrder.id} />
                  </div>
                ) : null}

                <section className="mt-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#888]">Shipping address</h3>
                  <div className="mt-2 rounded-xl bg-[#F9F7F2] p-4 text-sm leading-relaxed text-[#2B0504]">
                    {drawerOrder.shippingAddress ? (
                      <>
                        <p>{drawerOrder.shippingAddress.street}</p>
                        <p>
                          {drawerOrder.shippingAddress.city}
                          {drawerOrder.shippingAddress.province
                            ? `, ${drawerOrder.shippingAddress.province}`
                            : ''}{' '}
                          {drawerOrder.shippingAddress.postalCode || drawerOrder.shippingAddress.zip || ''}
                        </p>
                      </>
                    ) : (
                      <p className="text-[#888]">No address on file</p>
                    )}
                  </div>
                </section>

                <section className="mt-6">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#888]">Items</h3>
                  <ul className="mt-3 space-y-3">
                    {(Array.isArray(drawerOrder.items) ? drawerOrder.items : []).map((it, idx) => (
                      <li key={`${it.productId}-${idx}`} className="flex gap-3">
                        <img
                          src={it.image || IMG_FALLBACK}
                          alt=""
                          className="h-12 w-12 shrink-0 rounded-lg border border-[#F0EBE3] object-cover"
                          onError={(e) => {
                            e.currentTarget.src = IMG_FALLBACK
                          }}
                        />
                        <div className="min-w-0 flex-1 text-sm">
                          <p className="font-medium text-[#2B0504]">{it.title || it.name || 'Product'}</p>
                          {it.selectedShade || it.shade ? (
                            <p className="text-xs text-[#888]">Shade: {it.selectedShade || it.shade}</p>
                          ) : null}
                          {it.selectedSize ? (
                            <p className="text-xs text-[#888]">Size: {it.selectedSize}</p>
                          ) : null}
                          {it.selectedBundle ? (
                            <p className="text-xs text-[#888]">Bundle: {it.selectedBundle}</p>
                          ) : null}
                          <p className="text-xs text-[#666]">
                            {it.qty || 1} × {formatRs(it.price)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 space-y-1 border-t border-[#F4F1EC] pt-4 text-sm">
                    <div className="flex justify-between text-[#666]">
                      <span>Subtotal</span>
                      <span>{formatRs(drawerOrder.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-[#666]">
                      <span>Shipping</span>
                      <span>{formatRs(drawerOrder.shipping)}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-[#2B0504]">
                      <span>Total</span>
                      <span>{formatRs(orderTotal(drawerOrder))}</span>
                    </div>
                    <div className="space-y-1 pt-3 text-xs text-[#555]">
                      <p>
                        <span className="font-medium text-[#888]">Payment method: </span>
                        {drawerOrder.paymentSummary?.label ||
                          paymentMethodLabel(drawerOrder.paymentMethod)}
                      </p>
                      {drawerOrder.paymentStatus ? (
                        <p>
                          <span className="font-medium text-[#888]">Payment status: </span>
                          {String(drawerOrder.paymentStatus)}
                        </p>
                      ) : null}
                      {drawerOrder.customerAuthEmail ? (
                        <p>
                          <span className="font-medium text-[#888]">Account email: </span>
                          {drawerOrder.customerAuthEmail}
                        </p>
                      ) : null}
                      {drawerOrder.accountDisplayName ? (
                        <p>
                          <span className="font-medium text-[#888]">Account name: </span>
                          {drawerOrder.accountDisplayName}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </section>

                {drawerOrder.checkoutClient?.userAgent || drawerOrder.orderId ? (
                  <section className="mt-6 rounded-xl border border-[#F0EBE3] bg-[#FAFAF8] p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[#888]">Checkout context</h3>
                    {drawerOrder.orderId ? (
                      <p className="mt-2 break-all font-mono text-[11px] text-[#2B0504]">Store order id: {drawerOrder.orderId}</p>
                    ) : null}
                    {drawerOrder.checkoutClient?.language ? (
                      <p className="mt-1 text-xs text-[#666]">Browser language: {drawerOrder.checkoutClient.language}</p>
                    ) : null}
                    {drawerOrder.checkoutClient?.userAgent ? (
                      <p className="mt-2 max-h-24 overflow-y-auto text-[11px] leading-snug text-[#666]">
                        User-agent: {drawerOrder.checkoutClient.userAgent}
                      </p>
                    ) : null}
                  </section>
                ) : null}

                <section className="mt-8">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#888]">Order timeline</h3>
                  {String(drawerOrder.status).toLowerCase() === 'cancelled' ? (
                    <p className="mt-3 text-sm text-red-600">This order was cancelled.</p>
                  ) : (
                    <ol className="relative mt-4 pl-1">
                      {ORDER_STEPS.map((step, idx) => {
                        const allDone = timelineCur === 99
                        const done = allDone || idx < timelineCur
                        const current = !allDone && idx === timelineCur
                        const connectorGold = allDone || idx < timelineCur
                        return (
                          <li key={step.key} className="relative flex gap-4 pb-6 last:pb-0">
                            {idx < ORDER_STEPS.length - 1 ? (
                              <span
                                className={`absolute left-[11px] top-7 w-0.5 ${
                                  connectorGold ? 'bg-[#B58E5F]' : 'bg-[#E8E0D8]'
                                }`}
                                style={{ height: 'calc(100% - 8px)' }}
                                aria-hidden
                              />
                            ) : null}
                            <span
                              className={`relative z-[1] mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 text-[10px] font-bold ${
                                done
                                  ? 'border-[#B58E5F] bg-[#B58E5F] text-[#2B0504]'
                                  : current
                                    ? 'border-[#2B0504] bg-white text-[#2B0504] shadow-[0_0_0_4px_rgba(43,5,4,0.12)]'
                                    : 'border-[#E8E0D8] bg-white text-[#AAA]'
                              } ${current ? 'animate-pulse' : ''}`}
                            >
                              {done ? '✓' : idx + 1}
                            </span>
                            <div>
                              <p
                                className={`text-sm font-medium ${
                                  done || current ? 'text-[#2B0504]' : 'text-[#999]'
                                }`}
                              >
                                {step.label}
                              </p>
                              {idx === 0 ? (
                                <p className="text-xs text-[#888]">{formatDate(drawerOrder.createdAt)}</p>
                              ) : null}
                            </div>
                          </li>
                        )
                      })}
                    </ol>
                  )}
                </section>

                {drawerOrder.returnStatus || drawerOrder.returnReason ? (
                  <section className="mt-8 rounded-xl border border-amber-200 bg-amber-50/80 p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-amber-900">Customer return</h3>
                    <p className="mt-2 text-sm font-medium capitalize text-[#2B0504]">
                      Status: {String(drawerOrder.returnStatus || '—').toLowerCase()}
                    </p>
                    {drawerOrder.returnRequestedAt ? (
                      <p className="mt-1 text-xs text-[#666]">Requested: {formatDate(drawerOrder.returnRequestedAt)}</p>
                    ) : null}
                    {drawerOrder.returnReason ? (
                      <p className="mt-3 text-sm leading-relaxed text-[#422006]">
                        <span className="font-semibold">Customer note:</span> {drawerOrder.returnReason}
                      </p>
                    ) : null}
                    {drawerOrder.returnRejectReason ? (
                      <p className="mt-2 text-xs text-red-800">Reject note: {drawerOrder.returnRejectReason}</p>
                    ) : null}
                    {String(drawerOrder.returnStatus || '').toLowerCase() === 'requested' ? (
                      <div className="mt-4 space-y-3 border-t border-amber-200/80 pt-4">
                        <label className="block text-xs font-medium text-[#555]">
                          Reject note (optional, shown in admin / customer email follow-up)
                        </label>
                        <textarea
                          value={rejectNote}
                          onChange={(e) => setRejectNote(e.target.value)}
                          rows={2}
                          maxLength={1000}
                          className="w-full rounded-lg border border-amber-300/80 bg-white px-3 py-2 text-sm"
                          placeholder="Reason if rejecting…"
                        />
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={returnSaving}
                            onClick={() => resolveOrderReturn('approve')}
                            className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                          >
                            {returnSaving ? 'Saving…' : 'Approve return'}
                          </button>
                          <button
                            type="button"
                            disabled={returnSaving}
                            onClick={() => resolveOrderReturn('reject')}
                            className="rounded-xl border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-800 hover:bg-red-50 disabled:opacity-50"
                          >
                            {returnSaving ? 'Saving…' : 'Reject return'}
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </section>
                ) : null}

                <section className="mt-8 rounded-xl border border-[#F0EBE3] bg-[#FAFAF8] p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#888]">Update status</h3>
                  <label className="mt-2 block text-xs text-[#555]">Status</label>
                  <select
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E8E0D8] bg-white px-3 py-2 text-sm"
                  >
                    {STATUSES.filter((s) => s !== 'all').map((s) => (
                      <option key={s} value={s}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </select>
                  <p className="mt-3 text-xs leading-relaxed text-[#666]">
                    Saving as <span className="font-medium text-[#2B0504]">{orderStatusLabel(draftStatus)}</span>
                    {' '}opens Gmail (email) or SMS (phone) with a prefilled customer message when the status changes.
                  </p>
                  {notifyFeedback ? (
                    <p
                      className="mt-3 rounded-lg border border-[#E8E0D8] bg-white px-3 py-2 text-xs leading-relaxed text-[#2B0504]"
                      role="status"
                    >
                      {notifyFeedback}
                    </p>
                  ) : null}
                  <button
                    type="button"
                    disabled={saving}
                    onClick={saveOrder}
                    className="mt-4 w-full rounded-xl bg-[#2B0504] py-3 text-sm font-semibold text-[#F9F7F2] hover:bg-[#3D0A08] disabled:opacity-50"
                  >
                    {saving ? 'Updating…' : 'Update order'}
                  </button>
                </section>
              </div>
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
        </>
      ) : null}
    </div>
  )
}

export default Orders
