import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { collection, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc, where } from 'firebase/firestore'
import { FiShoppingBag, FiX } from 'react-icons/fi'
import ResponsiveImage from '../components/common/ResponsiveImage'
import OrderRecordLinks from '../components/common/OrderRecordLinks'
import { useAuth } from '../context/AuthContext'
import { db, isFirebaseConfigured } from '../firebase/config'
import { paymentMethodLabel } from '../utils/paymentMethodLabel'

const MERLOT = '#2B0504'
const GOLD = '#B58E5F'
const CHAMPAGNE = '#F9F7F2'

const STATUS_BORDER = {
  pending: '#9CA3AF',
  processing: '#B58E5F',
  shipped: '#2563EB',
  delivered: '#16A34A',
  cancelled: '#DC2626',
}

const TIMELINE_STEPS = [
  { key: 'pending', label: 'Pending' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
]

const normalizeStatus = (s) => String(s || 'pending').toLowerCase().trim()

const formatRs = (n) =>
  `Rs. ${Math.round(Number(n) || 0).toLocaleString('en-PK', { maximumFractionDigits: 0 })}`

const formatPlacedDate = (createdAt) => {
  if (!createdAt) return '—'
  const d = typeof createdAt.toDate === 'function' ? createdAt.toDate() : new Date(createdAt)
  if (Number.isNaN(d.getTime())) return '—'
  return new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(d)
}

const statusBadgeClass = (status) => {
  const s = normalizeStatus(status)
  if (s === 'delivered') return 'bg-emerald-100 text-emerald-800'
  if (s === 'shipped') return 'bg-blue-100 text-blue-800'
  if (s === 'processing') return 'bg-amber-100 text-amber-900'
  if (s === 'cancelled') return 'bg-red-100 text-red-800'
  return 'bg-gray-100 text-gray-800'
}

const timelineIndex = (status) => {
  const s = normalizeStatus(status)
  if (s === 'cancelled') return -1
  const i = TIMELINE_STEPS.findIndex((step) => step.key === s)
  return i >= 0 ? i : 0
}

const canCancelOrder = (order) => {
  const s = normalizeStatus(order?.status)
  return s === 'pending' || s === 'processing'
}

const canRequestReturn = (order) => {
  if (normalizeStatus(order?.status) !== 'delivered') return false
  const rs = order?.returnStatus
  return rs == null || rs === ''
}

const returnStatusLabel = (rs) => {
  const k = String(rs || '').toLowerCase()
  if (k === 'requested') return 'Return requested'
  if (k === 'approved') return 'Return approved'
  if (k === 'rejected') return 'Return not approved'
  if (k === 'completed') return 'Return completed'
  return k ? String(rs) : ''
}

const MyOrders = () => {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [queryError, setQueryError] = useState(false)
  const [detailOrderId, setDetailOrderId] = useState(null)

  useLayoutEffect(() => {
    if (authLoading) return
    if (!user) {
      navigate('/login', { replace: true, state: { from: '/my-orders' } })
    }
  }, [user, authLoading, navigate])

  useEffect(() => {
    if (!user || !db || !isFirebaseConfigured) {
      setOrdersLoading(false)
      return undefined
    }

    setOrdersLoading(true)
    setQueryError(false)
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
    )

    const unsub = onSnapshot(
      q,
      (snap) => {
        setOrders(snap.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() })))
        setOrdersLoading(false)
        setQueryError(false)
      },
      () => {
        setOrders([])
        setOrdersLoading(false)
        setQueryError(true)
      },
    )

    return () => unsub()
  }, [user])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setDetailOrderId(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const sortedOrders = useMemo(() => orders, [orders])
  const detailOrder = useMemo(
    () => sortedOrders.find((o) => o.id === detailOrderId) ?? null,
    [sortedOrders, detailOrderId],
  )

  if (authLoading || !user) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center" style={{ backgroundColor: CHAMPAGNE }}>
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#B58E5F] border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-16 pt-10 sm:pt-14" style={{ backgroundColor: CHAMPAGNE }}>
      <div className="container-lux px-4">
        <header className="mb-10 text-center sm:text-left">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[#2B0504] sm:text-4xl">
            My Orders
          </h1>
          <p className="mt-2 text-sm text-[#666] sm:text-base">View and manage your orders</p>
        </header>

        {queryError ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center text-sm text-amber-950">
            <p className="font-semibold">Unable to load orders</p>
            <p className="mt-2 text-amber-900/90">
              Confirm Firestore security rules and a composite index for{' '}
              <code className="rounded bg-white/80 px-1 font-mono text-[11px]">orders</code>:{' '}
              <code className="font-mono text-[11px]">userId</code> +{' '}
              <code className="font-mono text-[11px]">createdAt</code>.
            </p>
          </div>
        ) : ordersLoading ? (
          <div className="flex justify-center py-20">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#B58E5F] border-t-transparent" />
          </div>
        ) : sortedOrders.length === 0 ? (
          <div className="mx-auto max-w-md rounded-2xl border border-[#F0EBE3] bg-white px-8 py-14 text-center shadow-sm">
            <FiShoppingBag className="mx-auto text-6xl sm:text-7xl" style={{ color: GOLD }} aria-hidden />
            <p className="mt-6 font-[family-name:var(--font-display)] text-xl text-[#2B0504] sm:text-2xl">
              No orders yet
            </p>
            <p className="mt-2 text-sm text-[#666]">Start shopping to see your orders here</p>
            <Link
              to="/shop"
              className="mt-8 inline-flex rounded-xl px-8 py-3 text-sm font-semibold tracking-wide text-white transition hover:opacity-95"
              style={{ backgroundColor: MERLOT }}
            >
              Shop Now
            </Link>
          </div>
        ) : (
          <ul className="mx-auto flex max-w-3xl flex-col gap-5">
            {sortedOrders.map((order) => (
              <OrderCard key={order.id} order={order} onViewDetails={() => setDetailOrderId(order.id)} />
            ))}
          </ul>
        )}
      </div>

      <AnimatePresence>
        {detailOrder ? (
          <OrderDetailModal key={detailOrder.id} order={detailOrder} onClose={() => setDetailOrderId(null)} />
        ) : null}
      </AnimatePresence>
    </div>
  )
}

const OrderCard = ({ order, onViewDetails }) => {
  const status = normalizeStatus(order.status)
  const borderLeft = STATUS_BORDER[status] || STATUS_BORDER.pending
  const items = Array.isArray(order.items) ? order.items : []
  const preview = items.slice(0, 2)
  const more = Math.max(0, items.length - 2)
  const returnLabel = order.returnStatus ? returnStatusLabel(order.returnStatus) : ''

  return (
    <li
      className="rounded-2xl border border-[#F0EBE3] border-l-[4px] bg-white p-6 shadow-sm sm:p-6"
      style={{ borderLeftColor: borderLeft }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="font-bold text-[#2B0504]">{order.orderId || order.id}</p>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {returnLabel ? (
            <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-900">
              {returnLabel}
            </span>
          ) : null}
          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${statusBadgeClass(status)}`}
          >
            {status}
          </span>
        </div>
      </div>
      <p className="mt-2 text-xs text-[#888] sm:text-sm">Placed on {formatPlacedDate(order.createdAt)}</p>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center">
          {preview.map((item, idx) => (
            <div
              key={`${order.id}-p-${idx}`}
              className="relative h-10 w-10 overflow-hidden rounded-lg border border-[#F0EBE3] bg-[#FAFAFA]"
              style={{ marginLeft: idx === 0 ? 0 : -10, zIndex: preview.length - idx }}
            >
              {item.image ? (
                <ResponsiveImage src={item.image} alt={item.title || 'Product'} className="h-full w-full object-cover" sizes="40px" />
              ) : (
                <div className="h-full w-full bg-[#EFE3D3]" />
              )}
            </div>
          ))}
          {more > 0 ? (
            <span className="ml-3 text-xs font-medium text-[#666]">+ {more} more items</span>
          ) : null}
        </div>
        <p className="ml-auto text-sm font-bold text-[#2B0504] sm:text-base">Total: {formatRs(order.total)}</p>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#888] sm:text-sm">
          Payment: <span className="text-[#555]">{paymentMethodLabel(order.paymentMethod)}</span>
        </p>
        <button
          type="button"
          onClick={onViewDetails}
          className="inline-flex w-full items-center justify-center rounded-xl border-2 px-5 py-2.5 text-sm font-semibold text-[#2B0504] transition hover:bg-[#F9F7F2] sm:w-auto"
          style={{ borderColor: GOLD }}
        >
          View Details
        </button>
      </div>
    </li>
  )
}

const OrderDetailModal = ({ order, onClose }) => {
  const items = Array.isArray(order.items) ? order.items : []
  const status = normalizeStatus(order.status)
  const addr = order.shippingAddress || {}
  const currentStep = timelineIndex(status)
  const allDelivered = status === 'delivered'
  const showCancel = canCancelOrder(order)
  const showReturn = canRequestReturn(order)
  const returnLabel = order.returnStatus ? returnStatusLabel(order.returnStatus) : ''

  const [submitting, setSubmitting] = useState(false)
  const [actionError, setActionError] = useState('')
  const [returnReason, setReturnReason] = useState('')
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [confirmReturn, setConfirmReturn] = useState(false)

  const stepVisual = (idx) => {
    if (allDelivered) return 'done'
    if (idx < currentStep) return 'done'
    if (idx === currentStep) return 'current'
    return 'future'
  }

  const handleCancelOrder = () => {
    setActionError('')
    setConfirmCancel(false)
    setActionError(
      'Online cancellations are temporarily unavailable because inventory must be updated securely. Please contact our team.',
    )
  }

  const handleRequestReturn = async () => {
    if (!db || !isFirebaseConfigured || !order.id) {
      setActionError('Unable to submit return. Firebase is not configured.')
      return
    }
    setActionError('')
    setSubmitting(true)
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        returnStatus: 'requested',
        returnRequestedAt: serverTimestamp(),
        returnReason: returnReason.trim().slice(0, 2000),
      })
      setConfirmReturn(false)
      setReturnReason('')
    } catch (e) {
      setActionError(e?.message || 'Could not submit return request. Check Firestore rules are deployed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal
        aria-labelledby="order-detail-title"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 24, opacity: 0 }}
        transition={{ type: 'spring', damping: 26, stiffness: 280 }}
        className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#F0EBE3] px-5 py-4">
          <h2 id="order-detail-title" className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#2B0504]">
            Order details
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[#666] transition hover:bg-[#F9F7F2]"
            aria-label="Close"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-5">
          <p className="text-sm font-bold text-[#2B0504]">{order.orderId || order.id}</p>
          <p className="mt-1 text-xs text-[#888]">Placed on {formatPlacedDate(order.createdAt)}</p>

          <section className="mt-6">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#888]">Items</h3>
            <ul className="mt-3 space-y-3">
              {items.map((item, idx) => (
                <li key={`${order.id}-d-${idx}`} className="flex gap-3 rounded-xl border border-[#F0EBE3] bg-[#FAFAFA] p-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-[#F0EBE3] bg-white">
                    {item.image ? (
                      <ResponsiveImage src={item.image} alt={item.title || 'Product'} className="h-full w-full object-cover" sizes="56px" />
                    ) : (
                      <div className="h-full w-full bg-[#EFE3D3]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-[#2B0504]">{item.title || 'Product'}</p>
                    <p className="text-xs text-[#888]">Qty {item.qty ?? 1}</p>
                    <p className="mt-1 text-sm font-semibold" style={{ color: GOLD }}>
                      {formatRs((Number(item.price) || 0) * (Number(item.qty) || 1))}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-6">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#888]">Shipping address</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#444]">
              {[addr.street, addr.city, addr.province, addr.postalCode].filter(Boolean).join(', ') || '—'}
            </p>
          </section>

          <section className="mt-6">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#888]">Payment</h3>
            <p className="mt-2 text-sm text-[#444]">{paymentMethodLabel(order.paymentMethod)}</p>
          </section>

          {order.id ? (
            <div className="mt-6">
              <OrderRecordLinks docId={order.id} />
            </div>
          ) : null}

          {returnLabel ? (
            <section className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-amber-900">Return</h3>
              <p className="mt-1 text-sm font-medium text-amber-950">{returnLabel}</p>
              {order.returnReason ? (
                <p className="mt-2 text-xs leading-relaxed text-amber-900/90">Your note: {order.returnReason}</p>
              ) : null}
            </section>
          ) : null}

          <section className="mt-8">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#888]">Order timeline</h3>
            {status === 'cancelled' ? (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
                This order was cancelled.
              </p>
            ) : (
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-3">
                {TIMELINE_STEPS.map((step, idx) => {
                  const visual = stepVisual(idx)
                  return (
                    <div key={step.key} className="flex flex-col items-center text-center">
                      {visual === 'done' ? (
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: GOLD }}
                        >
                          ✓
                        </span>
                      ) : visual === 'current' ? (
                        <motion.span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: MERLOT }}
                          animate={{ scale: [1, 1.08, 1] }}
                          transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
                        >
                          {idx + 1}
                        </motion.span>
                      ) : (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#D1D5DB] bg-white text-xs font-semibold text-[#9CA3AF]">
                          {idx + 1}
                        </span>
                      )}
                      <span
                        className={`mt-2 text-[10px] font-medium leading-tight sm:text-xs ${
                          visual === 'current'
                            ? 'text-[#2B0504]'
                            : visual === 'done'
                              ? 'text-[#B58E5F]'
                              : 'text-[#9CA3AF]'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {(showCancel || showReturn) && status !== 'cancelled' ? (
            <section className="mt-8 space-y-4 border-t border-[#F0EBE3] pt-6">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#888]">Manage order</h3>

              {showCancel ? (
                <div className="rounded-xl border border-red-100 bg-red-50/60 p-4">
                  {!confirmCancel ? (
                    <>
                      <p className="text-sm text-[#5c403d]">Cancel this order before it ships. This cannot be undone.</p>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => {
                          setActionError('')
                          setConfirmCancel(true)
                        }}
                        className="mt-3 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-800 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        Cancel order
                      </button>
                    </>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-sm font-medium text-red-900">Are you sure you want to cancel this order?</p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={handleCancelOrder}
                          className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-50"
                        >
                          {submitting ? 'Cancelling…' : 'Yes, cancel order'}
                        </button>
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => {
                            setConfirmCancel(false)
                            setActionError('')
                          }}
                          className="rounded-lg border border-[#d9cab7] bg-white px-4 py-2 text-sm font-semibold text-[#2B0504] transition hover:bg-[#faf8f5] disabled:opacity-50"
                        >
                          No, keep it
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}

              {showReturn ? (
                <div className="rounded-xl border border-[#dcc9b1] bg-[#faf8f5] p-4">
                  {!confirmReturn ? (
                    <>
                      <p className="text-sm text-[#55483d]">
                        Request a return for this delivered order. Our team will contact you with next steps. Read the{' '}
                        <Link to="/return-refund" className="font-semibold text-[#B58E5F] underline underline-offset-2 hover:text-[#2B0504]">
                          Returns &amp; Refunds
                        </Link>{' '}
                        policy any time.
                      </p>
                      <label htmlFor="return-reason" className="mt-3 block text-xs font-medium uppercase tracking-[0.08em] text-[#666]">
                        Reason (optional)
                      </label>
                      <textarea
                        id="return-reason"
                        rows={3}
                        value={returnReason}
                        onChange={(e) => setReturnReason(e.target.value)}
                        maxLength={2000}
                        className="mt-1 w-full resize-y rounded-xl border border-[#E8E0D8] bg-white px-3 py-2 text-sm text-[#1A1A1A] outline-none focus:border-[#B58E5F]"
                        placeholder="e.g. Wrong shade, damaged on arrival…"
                      />
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => {
                          setActionError('')
                          setConfirmReturn(true)
                        }}
                        className="mt-3 rounded-lg bg-[#2B0504] px-4 py-2 text-sm font-semibold text-[#F9F7F2] transition hover:opacity-95 disabled:opacity-50"
                      >
                        Request return
                      </button>
                    </>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-sm font-medium text-[#2B0504]">Submit return request to Luxury Beauty?</p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={handleRequestReturn}
                          className="rounded-lg bg-[#2B0504] px-4 py-2 text-sm font-semibold text-[#F9F7F2] transition hover:opacity-95 disabled:opacity-50"
                        >
                          {submitting ? 'Submitting…' : 'Yes, submit request'}
                        </button>
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => {
                            setConfirmReturn(false)
                            setActionError('')
                          }}
                          className="rounded-lg border border-[#d9cab7] bg-white px-4 py-2 text-sm font-semibold text-[#2B0504] transition hover:bg-white disabled:opacity-50"
                        >
                          Back
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </section>
          ) : null}

          {actionError ? (
            <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {actionError}
            </p>
          ) : null}

          <p className="mt-6 border-t border-[#F0EBE3] pt-4 text-right text-base font-bold text-[#2B0504]">
            Total {formatRs(order.total)}
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default MyOrders
