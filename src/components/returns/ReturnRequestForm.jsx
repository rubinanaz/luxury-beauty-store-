import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiCheck, FiLoader } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { submitReturnRequest } from '../../services/submitReturnRequest'

const inputCls =
  'w-full rounded-xl border border-[#E8E0D8] bg-white px-4 py-3 text-[15px] text-[#1A1A1A] outline-none transition placeholder:text-[#999] focus:border-[#B58E5F] focus:shadow-[0_0_0_4px_rgba(181,142,95,0.12)]'

const labelCls = 'mb-2 block text-[11px] font-medium uppercase tracking-[0.08em] text-[#555]'

const REQUEST_OPTIONS = [
  { value: 'return', label: 'Return product(s)' },
  { value: 'refund', label: 'Refund status / question' },
  { value: 'exchange', label: 'Exchange for another item' },
  { value: 'damaged', label: 'Damaged or wrong item' },
  { value: 'other', label: 'Other' },
]

const ReturnRequestForm = () => {
  const formId = useId()
  const { user } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [orderId, setOrderId] = useState('')
  const [requestType, setRequestType] = useState('return')
  const [reason, setReason] = useState('')
  const [status, setStatus] = useState({ state: 'idle', error: '' })

  useEffect(() => {
    if (!user) return
    setEmail((e) => (e ? e : user.email || ''))
    setName((n) => (n ? n : (user.displayName || '').trim()))
  }, [user?.uid])

  const onSubmit = async (e) => {
    e.preventDefault()
    setStatus({ state: 'idle', error: '' })

    if (name.trim().length < 2) {
      setStatus({ state: 'error', error: 'Please enter your name.' })
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus({ state: 'error', error: 'Please enter a valid email address.' })
      return
    }
    if (orderId.trim().length < 2) {
      setStatus({ state: 'error', error: 'Please enter your order number (e.g. MV-…).' })
      return
    }
    if (reason.trim().length < 10) {
      setStatus({ state: 'error', error: 'Please describe your request in at least 10 characters.' })
      return
    }

    setStatus({ state: 'submitting', error: '' })
    try {
      await submitReturnRequest({
        name,
        email,
        phone,
        orderId,
        reason,
        requestType,
        userId: user?.uid || null,
      })
      setStatus({ state: 'success', error: '' })
      setOrderId('')
      setReason('')
      setPhone('')
    } catch (err) {
      setStatus({
        state: 'error',
        error: err?.message || 'Something went wrong. Please try again or email us.',
      })
    }
  }

  const submitting = status.state === 'submitting'

  if (status.state === 'success') {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/90 p-8 text-center">
        <FiCheck className="mx-auto h-12 w-12 text-emerald-700" aria-hidden />
        <p className="mt-4 font-[family-name:var(--font-display)] text-xl text-[#14532d]">Request received</p>
        <p className="mt-2 text-sm text-emerald-900/90">
          Our team will review your message and reply by email. If your device opened an email draft instead, please
          send it so we have your details.
        </p>
        <button
          type="button"
          onClick={() => setStatus({ state: 'idle', error: '' })}
          className="mt-6 rounded-xl bg-[#2B0504] px-6 py-3 text-sm font-semibold text-[#F9F7F2] transition hover:opacity-95"
        >
          Submit another request
        </button>
      </div>
    )
  }

  return (
    <form
      id={`${formId}-return-form`}
      onSubmit={onSubmit}
      className="rounded-2xl border border-[#e0cdb5] bg-white p-6 shadow-sm sm:p-8"
    >
      <h2 className="font-[family-name:var(--font-display)] text-xl text-[#2B0504] sm:text-2xl">Submit a request</h2>
      <p className="mt-2 text-sm text-[#666]">
        Signed in with a <strong className="text-[#2B0504]">delivered</strong> order? You can also start a return from{' '}
        <Link to="/my-orders" className="font-semibold text-[#B58E5F] underline underline-offset-2 hover:text-[#2B0504]">
          My Orders
        </Link>
        .
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-1">
          <label htmlFor={`${formId}-name`} className={labelCls}>
            Full name
          </label>
          <input
            id={`${formId}-name`}
            className={inputCls}
            value={name}
            onChange={(ev) => setName(ev.target.value)}
            autoComplete="name"
            required
            maxLength={200}
          />
        </div>
        <div className="sm:col-span-1">
          <label htmlFor={`${formId}-email`} className={labelCls}>
            Email
          </label>
          <input
            id={`${formId}-email`}
            type="email"
            className={inputCls}
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
            autoComplete="email"
            required
            maxLength={320}
          />
        </div>
        <div className="sm:col-span-1">
          <label htmlFor={`${formId}-phone`} className={labelCls}>
            Phone <span className="font-normal lowercase text-[#888]">(optional)</span>
          </label>
          <input
            id={`${formId}-phone`}
            type="tel"
            className={inputCls}
            value={phone}
            onChange={(ev) => setPhone(ev.target.value)}
            autoComplete="tel"
            maxLength={39}
          />
        </div>
        <div className="sm:col-span-1">
          <label htmlFor={`${formId}-order`} className={labelCls}>
            Order number
          </label>
          <input
            id={`${formId}-order`}
            className={inputCls}
            value={orderId}
            onChange={(ev) => setOrderId(ev.target.value)}
            placeholder="e.g. MV-1730000000000"
            autoComplete="off"
            required
            maxLength={80}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${formId}-type`} className={labelCls}>
            Request type
          </label>
          <select
            id={`${formId}-type`}
            className={inputCls}
            value={requestType}
            onChange={(ev) => setRequestType(ev.target.value)}
          >
            {REQUEST_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${formId}-reason`} className={labelCls}>
            Tell us what happened
          </label>
          <textarea
            id={`${formId}-reason`}
            className={`${inputCls} min-h-[140px] resize-y`}
            value={reason}
            onChange={(ev) => setReason(ev.target.value)}
            placeholder="Order details, items, photos sent separately, preferred outcome…"
            maxLength={8000}
            required
          />
          <p className="mt-1 text-xs text-[#888]">Minimum 10 characters. Max 8,000.</p>
        </div>
      </div>

      {status.state === 'error' ? (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {status.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2B0504] py-4 text-sm font-semibold uppercase tracking-[0.12em] text-[#F9F7F2] transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:px-10"
      >
        {submitting ? (
          <>
            <FiLoader className="h-4 w-4 animate-spin" aria-hidden />
            Sending…
          </>
        ) : (
          'Send request'
        )}
      </button>
    </form>
  )
}

export default ReturnRequestForm
