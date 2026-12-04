import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Mail, Phone } from 'lucide-react'
import DataTable from '../../components/admin/DataTable'
import { toMillis, useConsultationRequests } from '../../hooks/useConsultationRequests'
import { updateConsultationRequest } from '../../services/updateConsultationRequest'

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
  { key: 'open', label: 'Open' },
  { key: 'closed', label: 'Closed' },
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

const Consultations = () => {
  const [tab, setTab] = useState('open')
  const [busyId, setBusyId] = useState('')
  const [toast, setToast] = useState(null)
  const statusFilter = tab === 'all' ? 'all' : tab
  const { requests, loading, error } = useConsultationRequests(statusFilter, { requireAuth: true })

  const openCount = useMemo(
    () => (tab === 'open' ? requests.length : null),
    [tab, requests.length],
  )

  useEffect(() => {
    if (!toast) return undefined
    const t = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(t)
  }, [toast])

  const handleMarkClosed = async (row) => {
    setBusyId(row.id)
    try {
      await updateConsultationRequest(row.id, { status: 'closed' })
      setToast({ type: 'success', message: `Marked closed — ${row.name}` })
      if (tab === 'open') setTab('closed')
    } catch (err) {
      console.error('[consultations] close failed', err)
      setToast({
        type: 'error',
        message: err.message || 'Could not update request.',
      })
    } finally {
      setBusyId('')
    }
  }

  const handleReopen = async (row) => {
    setBusyId(row.id)
    try {
      await updateConsultationRequest(row.id, { status: 'open' })
      setToast({ type: 'success', message: `Reopened — ${row.name}` })
      if (tab === 'closed') setTab('open')
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Could not update request.' })
    } finally {
      setBusyId('')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-[#2B0504] md:text-3xl">
          Consultation requests
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#666]">
          Submissions from the storefront{' '}
          <span className="font-medium text-[#2B0504]">/consultation</span> form are saved in
          Firestore collection{' '}
          <code className="rounded bg-[#F0EBE3] px-1.5 py-0.5 text-xs">consultationRequests</code>.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              tab === key
                ? 'bg-[#2B0504] text-white shadow-[0_8px_20px_rgba(43,5,4,0.2)]'
                : 'border border-[#E8E0D8] bg-white text-[#666] hover:border-[#B58E5F]'
            }`}
          >
            {label}
            {key === 'open' && openCount != null ? ` (${openCount})` : ''}
          </button>
        ))}
      </div>

      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}

      {loading ? (
        <p className="text-sm text-[#888]">Loading consultation requests…</p>
      ) : requests.length === 0 ? (
        <div className="rounded-[18px] border border-[#F0EBE3]/80 bg-white p-10 text-center shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          <p className="text-[#666]">No consultation requests in this tab yet.</p>
          <p className="mt-2 text-sm text-[#999]">
            Open{' '}
            <a
              href="/consultation"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[#B58E5F] underline"
            >
              /consultation
            </a>
            , fill the form, and submit — then refresh this page. Also check Firestore →{' '}
            <code className="text-xs">consultationRequests</code>.
          </p>
        </div>
      ) : (
        <DataTable tableClassName="min-w-[960px]">
          <thead>
            <tr className="border-b border-[#F0EBE3] bg-[#FAF8F5] text-[11px] font-semibold uppercase tracking-wide text-[#888]">
              <th className="px-4 py-3.5">When</th>
              <th className="px-4 py-3.5">Name</th>
              <th className="px-4 py-3.5">Contact</th>
              <th className="px-4 py-3.5">Beauty goals</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((row) => (
              <tr key={row.id} className="border-b border-[#F0EBE3]/80 align-top text-sm text-[#444]">
                <td className="px-4 py-4 whitespace-nowrap text-[#666]">{formatWhen(row.createdAt)}</td>
                <td className="px-4 py-4 font-medium text-[#2B0504]">{row.name || '—'}</td>
                <td className="px-4 py-4">
                  <div className="space-y-1.5">
                    {row.phone ? (
                      <a
                        href={`tel:${String(row.phone).replace(/\s/g, '')}`}
                        className="inline-flex items-center gap-1 text-[#2B0504] underline decoration-[#B58E5F]/60"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#B58E5F]" aria-hidden />
                        {row.phone}
                      </a>
                    ) : (
                      '—'
                    )}
                    {row.email ? (
                      <a
                        href={`mailto:${row.email}`}
                        className="inline-flex items-center gap-1 break-all text-[#666] underline"
                      >
                        <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden />
                        {row.email}
                      </a>
                    ) : null}
                  </div>
                </td>
                <td className="max-w-xs px-4 py-4 text-[#555]">
                  <p className="line-clamp-4 whitespace-pre-wrap">{row.goals || '—'}</p>
                </td>
                <td className="px-4 py-4">
                  <span
                    className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold uppercase ${
                      row.status === 'closed'
                        ? 'bg-[#F0EBE3] text-[#666]'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {row.status || 'open'}
                  </span>
                </td>
                <td className="px-4 py-4">
                  {row.status === 'closed' ? (
                    <button
                      type="button"
                      disabled={busyId === row.id}
                      onClick={() => handleReopen(row)}
                      className="rounded-lg border border-[#E8E0D8] bg-white px-3 py-2 text-xs font-semibold text-[#2B0504] hover:border-[#B58E5F] disabled:opacity-50"
                    >
                      Reopen
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === row.id}
                      onClick={() => handleMarkClosed(row)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#2B0504] px-3 py-2 text-xs font-semibold text-white hover:bg-[#3d0f0d] disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden />
                      Mark done
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}

      <AdminToast toast={toast} />
    </div>
  )
}

export default Consultations
