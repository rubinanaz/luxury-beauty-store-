import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FiCheckCircle, FiClock, FiXCircle } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { submitProductReview } from '../../services/submitProductReview'
import { REVIEW_STATUSES } from '../../utils/productReviewUtils'
import StarRatingInput from './StarRatingInput'

const inputCls =
  'w-full rounded-xl border border-[#d8c6b0] bg-white px-4 py-3 text-sm text-[#1A1A1A] outline-none transition focus:border-[#B58E5F] focus:shadow-[0_0_0_3px_rgba(181,142,95,0.15)]'

const WriteReviewForm = ({ productId, productTitle, myReview, myReviewLoading }) => {
  const { user, loading: authLoading } = useAuth()
  const location = useLocation()
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loginRedirect = `/login?redirect=${encodeURIComponent(location.pathname)}`

  if (authLoading || myReviewLoading) {
    return (
      <div className="mb-8 rounded-2xl border border-[#dfccb5] bg-[#f9f7f2] p-6 text-sm text-[#6e6051]">
        Loading review form…
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mb-8 rounded-2xl border border-[#dfccb5] bg-[#f9f7f2] p-6">
        <h3 className="font-display text-xl text-[#2B0504]">Write a review</h3>
        <p className="mt-2 text-sm text-[#55483d]">
          Sign in to share your experience. Reviews appear after our team approves them.
        </p>
        <Link
          to={loginRedirect}
          state={{ from: location.pathname }}
          className="mt-4 inline-flex rounded-full border border-[#2B0504] bg-[#2B0504] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#3d0f0d]"
        >
          Sign in to review
        </Link>
      </div>
    )
  }

  if (myReview?.status === REVIEW_STATUSES.PENDING) {
    return (
      <div className="mb-8 flex gap-3 rounded-2xl border border-[#d4be9f] bg-[#fff9f0] p-6">
        <FiClock className="mt-0.5 shrink-0 text-2xl text-[#B58E5F]" aria-hidden />
        <div>
          <h3 className="font-semibold text-[#2B0504]">Review submitted — awaiting approval</h3>
          <p className="mt-1 text-sm text-[#55483d]">
            Thank you, {myReview.userName || 'there'}! Your {myReview.rating}-star review will show here once
            admin approves it.
          </p>
        </div>
      </div>
    )
  }

  if (myReview?.status === REVIEW_STATUSES.APPROVED) {
    return (
      <div className="mb-8 flex gap-3 rounded-2xl border border-[#b58e5f]/40 bg-[#f9f7f2] p-6">
        <FiCheckCircle className="mt-0.5 shrink-0 text-2xl text-[#B58E5F]" aria-hidden />
        <div>
          <h3 className="font-semibold text-[#2B0504]">You reviewed this product</h3>
          <p className="mt-1 text-sm text-[#55483d]">Your approved review appears in the list below.</p>
        </div>
      </div>
    )
  }

  if (myReview?.status === REVIEW_STATUSES.REJECTED) {
    return (
      <div className="mb-8 rounded-2xl border border-red-200/80 bg-[#fff8f8] p-6">
        <div className="flex gap-3">
          <FiXCircle className="mt-0.5 shrink-0 text-2xl text-red-700" aria-hidden />
          <div>
            <h3 className="font-semibold text-[#2B0504]">Review not approved</h3>
            <p className="mt-1 text-sm text-[#55483d]">
              Our team did not publish this review. It will not appear on the product page.
            </p>
            {myReview.rejectionNote ? (
              <p className="mt-2 text-sm text-red-800">
                <span className="font-medium">Note:</span> {myReview.rejectionNote}
              </p>
            ) : null}
            <p className="mt-2 text-sm text-[#55483d]">You may submit a new review below.</p>
          </div>
        </div>
        <ReviewFields
          rating={rating}
          setRating={setRating}
          title={title}
          setTitle={setTitle}
          text={text}
          setText={setText}
          error={error}
          success={success}
          submitting={submitting}
          onSubmit={async () => {
            setError('')
            setSuccess('')
            setSubmitting(true)
            try {
              await submitProductReview({
                productId,
                productTitle,
                user,
                rating,
                title,
                text,
              })
              setSuccess('Thank you! Your review was sent for approval.')
              setTitle('')
              setText('')
              setRating(5)
            } catch (err) {
              setError(err.message || 'Could not submit review.')
            } finally {
              setSubmitting(false)
            }
          }}
        />
      </div>
    )
  }

  return (
    <div className="mb-8 rounded-2xl border border-[#dfccb5] bg-[#f9f7f2] p-6">
      <h3 className="font-display text-xl text-[#2B0504]">Write a review</h3>
      <p className="mt-1 text-sm text-[#55483d]">
        Share your honest experience. Reviews are published after admin approval.
      </p>
      <ReviewFields
        rating={rating}
        setRating={setRating}
        title={title}
        setTitle={setTitle}
        text={text}
        setText={setText}
        error={error}
        success={success}
        submitting={submitting}
        onSubmit={async () => {
          setError('')
          setSuccess('')
          setSubmitting(true)
          try {
            await submitProductReview({
              productId,
              productTitle,
              user,
              rating,
              title,
              text,
            })
            setSuccess('Thank you! Your review was sent for approval.')
            setTitle('')
            setText('')
            setRating(5)
          } catch (err) {
            setError(err.message || 'Could not submit review.')
          } finally {
            setSubmitting(false)
          }
        }}
      />
    </div>
  )
}

function ReviewFields({
  rating,
  setRating,
  title,
  setTitle,
  text,
  setText,
  error,
  success,
  submitting,
  onSubmit,
}) {
  return (
    <form
      className="mt-5 space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
    >
      <StarRatingInput value={rating} onChange={setRating} disabled={submitting} />
      <div>
        <label htmlFor="review-title" className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#7a6852]">
          Review title
        </label>
        <input
          id="review-title"
          className={inputCls}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Luxury finish and weightless feel"
          maxLength={120}
          disabled={submitting}
          required
        />
      </div>
      <div>
        <label htmlFor="review-text" className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#7a6852]">
          Your review
        </label>
        <textarea
          id="review-text"
          className={`${inputCls} min-h-[120px] resize-y`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Tell others what you loved and how it performed…"
          maxLength={2000}
          disabled={submitting}
          required
        />
      </div>
      {error ? (
        <p className="text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      {success ? (
        <p className="text-sm text-[#2B0504]" role="status">
          {success}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={submitting}
        className="rounded-full border border-[#2B0504] bg-[#2B0504] px-7 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#3d0f0d] disabled:opacity-60"
      >
        {submitting ? 'Submitting…' : 'Submit for approval'}
      </button>
    </form>
  )
}

export default WriteReviewForm
