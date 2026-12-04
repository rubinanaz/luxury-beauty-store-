import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Star, X } from 'lucide-react'
import { auth } from '../../firebase/config'
import DataTable from '../../components/admin/DataTable'
import { useAdminProductReviews } from '../../hooks/useProductReviews'
import {
  approveProductReview,
  rejectProductReview,
} from '../../services/moderateProductReview'
import { REVIEW_STATUSES } from '../../utils/productReviewUtils'

const toMillis = (t) => {
  if (!t) return 0
  if (typeof t === 'number') return t
  if (typeof t?.seconds === 'number') return t.seconds * 1000
  if (typeof t?.toMillis === 'function') return t.toMillis()
  return 0
}

const formatWhen = (t) => {
  const ms = toMillis(t)
  if (!ms) return '—'
  return new Date(ms).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const tabs = [
  { key: REVIEW_STATUSES.PENDING, label: 'Pending' },
  { key: REVIEW_STATUSES.APPROVED, label: 'Approved' },
  { key: REVIEW_STATUSES.REJECTED, label: 'Rejected' },
  { key: 'all', label: 'All' },
]

const AdminToast = ({ toast }) => (
  <AnimatePresence>
    {toast ? (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        className={`fixed bottom-6 right-6 z-[200] max-w-sm rounded-xl border px-4 py-3 text-sm shadow-lg ${
          toast.type === 'success'
            ? 'border-emerald-500/40 bg-white text-emerald-900'
            : 'border-red-500/40 bg-white text-red-900'
        }`}
        role="status"
      >
        {toast.message}
      </motion.div>
    ) : null}
  </AnimatePresence>
)

const Reviews = () => {
  const [tab, setTab] = useState(REVIEW_STATUSES.PENDING)
  const [busyId, setBusyId] = useState('')
  const [toast, setToast] = useState(null)
  const [rejectModal, setRejectModal] = useState(null)
  const [rejectNote, setRejectNote] = useState('')
  const { reviews, loading, error } = useAdminProductReviews(tab)

  const pendingCount = useMemo(
    () => (tab === REVIEW_STATUSES.PENDING ? reviews.length : null),
    [tab, reviews.length],
  )

  useEffect(() => {
    if (!toast) return undefined
    const t = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(t)
  }, [toast])

  const adminEmail = auth?.currentUser?.email || ''

  const handleApprove = async (row) => {
    setBusyId(row.id)
    try {
      await approveProductReview(row.id, adminEmail)
      setToast({
        type: 'success',
        message: `Approved — "${row.title}" will show on the product page.`,
      })
      if (tab === REVIEW_STATUSES.PENDING || tab === REVIEW_STATUSES.REJECTED) {
        setTab(REVIEW_STATUSES.APPROVED)
      }
    } catch (err) {
      console.error('[reviews] approve failed', err)
      setToast({
        type: 'error',
        message: err.message || 'Could not approve review. Please try again.',
      })
    } finally {
      setBusyId('')
    }
  }

  const openRejectModal = (row) => {
    setRejectNote('')
    setRejectModal(row)
  }

  const handleRejectConfirm = async () => {
    if (!rejectModal) return
    const row = rejectModal
    setBusyId(row.id)
    try {
      await rejectProductReview(row.id, { adminEmail, note: rejectNote })
      setRejectModal(null)
      setRejectNote('')
      setToast({
        type: 'success',
        message: `Rejected — "${row.title}" will not appear on the store.`,
      })
      setTab(REVIEW_STATUSES.REJECTED)
    } catch (err) {
      console.error('[reviews] reject failed', err)
      setToast({
        type: 'error',
        message: err.message || 'Could not reject review. Please try again.',
      })
    } finally {
      setBusyId('')
    }
  }

  const handleUnpublish = async (row) => {
    if (
      !window.confirm(
        `Unpublish "${row.title}"? It will be removed from the product page and marked as rejected.`,
      )
    ) {
      return
    }
    openRejectModal(row)
  }

  return (
    <div className="space-y-6">
      <AdminToast toast={toast} />

      {rejectModal ? (
        <div
          className="fixed inset-0 z-[190] flex items-center justify-center bg-[#2B0504]/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-review-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E8E0D8] bg-white p-6 shadow-xl">
            <h2 id="reject-review-title" className="font-display text-xl text-[#2B0504]">
              Reject review?
            </h2>
            <p className="mt-2 text-sm text-[#666]">
              <span className="font-medium text-[#2B0504]">{rejectModal.userName}</span> —{' '}
              {rejectModal.title}
            </p>
            <p className="mt-1 text-sm text-[#888]">
              This review will not appear on the product page. The customer can submit a new review
              later.
            </p>
            <label className="mt-4 block text-xs font-semibold uppercase tracking-wide text-[#888]">
              Note for customer (optional)
              <textarea
                className="mt-2 w-full resize-y rounded-xl border border-[#E8E0D8] px-3 py-2 text-sm normal-case text-[#2B0504] outline-none focus:border-[#B58E5F]"
                rows={3}
                value={rejectNote}
                onChange={(e) => setRejectNote(e.target.value)}
                placeholder="e.g. Please keep reviews focused on this product."
                maxLength={300}
              />
            </label>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={busyId === rejectModal.id}
                onClick={() => {
                  setRejectModal(null)
                  setRejectNote('')
                }}
                className="rounded-lg border border-[#E8E0D8] px-4 py-2 text-sm font-medium text-[#2B0504] hover:bg-[#FAF8F5]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === rejectModal.id}
                onClick={handleRejectConfirm}
                className="inline-flex items-center gap-1 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden />
                {busyId === rejectModal.id ? 'Rejecting…' : 'Reject review'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[#2B0504]">Product Reviews</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#666]">
          Approve customer reviews before they appear on product pages. Demo reviews on the site stay
          as they are.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              tab === t.key
                ? 'bg-[#2B0504] text-white'
                : 'border border-[#E8E0D8] bg-white text-[#2B0504] hover:border-[#B58E5F]'
            }`}
          >
            {t.label}
            {t.key === REVIEW_STATUSES.PENDING && pendingCount != null && pendingCount > 0
              ? ` (${pendingCount})`
              : ''}
          </button>
        ))}
      </div>

      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}

      <DataTable tableClassName="min-w-[1000px]">
        <thead>
          <tr className="border-b border-[#F0EBE3] bg-[#FAF8F5] text-[11px] font-semibold uppercase tracking-wide text-[#888]">
            <th className="px-5 py-4">Product</th>
            <th className="px-5 py-4">Customer</th>
            <th className="px-5 py-4">Rating</th>
            <th className="px-5 py-4">Review</th>
            <th className="px-5 py-4">Submitted</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={7} className="px-5 py-12 text-center text-sm text-[#888]">
                Loading reviews…
              </td>
            </tr>
          ) : reviews.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-5 py-12 text-center text-sm text-[#888]">
                No reviews in this tab.
              </td>
            </tr>
          ) : (
            reviews.map((row) => (
              <motion.tr
                key={row.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="border-b border-[#F0EBE3]/80 align-top"
              >
                <td className="px-5 py-4 text-sm text-[#2B0504]">
                  <p className="font-medium">{row.productTitle || row.productId}</p>
                  <p className="mt-0.5 text-xs text-[#999]">ID: {row.productId}</p>
                </td>
                <td className="px-5 py-4 text-sm">
                  <p className="font-medium text-[#2B0504]">{row.userName}</p>
                  <p className="text-xs text-[#999]">{row.userEmail}</p>
                  {row.verified ? (
                    <span className="mt-1 inline-block rounded-full bg-[#f0ebe3] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#775b38]">
                      Verified purchase
                    </span>
                  ) : null}
                </td>
                <td className="px-5 py-4">
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-[#2B0504]">
                    <Star className="h-4 w-4 fill-[#B58E5F] text-[#B58E5F]" aria-hidden />
                    {row.rating}.0
                  </span>
                </td>
                <td className="max-w-xs px-5 py-4 text-sm text-[#444]">
                  <p className="font-semibold text-[#2B0504]">{row.title}</p>
                  <p className="mt-1 line-clamp-3">{row.text}</p>
                  {row.rejectionNote ? (
                    <p className="mt-2 text-xs text-red-700">Note: {row.rejectionNote}</p>
                  ) : null}
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-sm text-[#666]">
                  {formatWhen(row.createdAt)}
                  {row.rejectedAt ? (
                    <p className="mt-1 text-xs text-red-600">Rejected {formatWhen(row.rejectedAt)}</p>
                  ) : null}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${
                      row.status === REVIEW_STATUSES.APPROVED
                        ? 'bg-emerald-100 text-emerald-800'
                        : row.status === REVIEW_STATUSES.REJECTED
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {row.status}
                  </span>
                </td>
                <td className="px-5 py-4 text-right">
                  {row.status === REVIEW_STATUSES.PENDING ? (
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        disabled={busyId === row.id}
                        onClick={() => handleApprove(row)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#2B0504] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#3d0f0d] disabled:opacity-50"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden />
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busyId === row.id}
                        onClick={() => openRejectModal(row)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800 transition hover:bg-red-100 disabled:opacity-50"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden />
                        Reject
                      </button>
                    </div>
                  ) : row.status === REVIEW_STATUSES.APPROVED ? (
                    <button
                      type="button"
                      disabled={busyId === row.id}
                      onClick={() => handleUnpublish(row)}
                      className="text-xs font-medium text-red-700 underline hover:text-red-900 disabled:opacity-50"
                    >
                      Reject / unpublish
                    </button>
                  ) : (
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-red-700">
                        Not published
                      </span>
                      <button
                        type="button"
                        disabled={busyId === row.id}
                        onClick={() => handleApprove(row)}
                        className="text-xs font-medium text-[#2B0504] underline disabled:opacity-50"
                      >
                        Approve instead
                      </button>
                    </div>
                  )}
                </td>
              </motion.tr>
            ))
          )}
        </tbody>
      </DataTable>
    </div>
  )
}

export default Reviews
